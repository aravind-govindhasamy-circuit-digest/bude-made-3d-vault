//! The Jetson game's link: the Grid rover's HTTP protocol, so Jetson_Projects'
//! 04_autonomous_rover/game/rover_arcade.py drives this tank with
//! `--rover http://<box-ip>` and no change to the game.
//!
//! - `POST /cmd`: `{"cmd":"vel","v":m/s,"w":deg/s,"hold":1}`, `{"cmd":"stop"}` or plain `stop`.
//!   Every command holds for drive::FAILSAFE (0.5 s); the game sends one every 100 ms.
//! - `GET /status`: `{"x","y","yaw",...}`. The game stops the tank if this goes quiet or
//!   lacks x/y/yaw. No `bv` or `imu`: this tank reads neither, and the game skips both
//!   checks when they are missing.
//!
//! No page and no settings. A POST that carries an Origin header (any browser page) is
//! refused, so a web page opened on the office network can't drive the tank.

use std::time::Instant;

use anyhow::{ensure, Result};
use embedded_svc::http::Headers;
use esp_idf_svc::http::server::{EspHttpConnection, EspHttpServer, Request};
use esp_idf_svc::http::Method;
use esp_idf_svc::io::Write;
use serde_json::{json, Value};

use crate::drive::{Shared, State, FULL_SPEED_MPS, FULL_TURN_DPS, MAXD};
use crate::{lock, Info, SharedInfo};

const MAX_BODY: usize = 256; // a vel command is about 50 bytes

/// A command body -> (v m/s, w deg/s), clamped to what the tank does. Stop is (0, 0).
fn parse(body: &str) -> Result<(f32, f32), &'static str> {
    let body = body.trim();
    if body == "stop" {
        return Ok((0.0, 0.0));
    }
    let j: Value = serde_json::from_str(body).map_err(|_| "not JSON, and not `stop`")?;
    match j.get("cmd").and_then(Value::as_str) {
        Some("stop") => Ok((0.0, 0.0)),
        Some("vel") => {
            let num = |k| j.get(k).and_then(Value::as_f64).filter(|n| n.is_finite()).map(|n| n as f32);
            let (Some(v), Some(w)) = (num("v"), num("w")) else {
                return Err("vel needs numbers v and w");
            };
            Ok((v.clamp(-FULL_SPEED_MPS, FULL_SPEED_MPS), w.clamp(-FULL_TURN_DPS, FULL_TURN_DPS)))
        }
        _ => Err("cmd must be vel or stop"),
    }
}

/// A browser always sends Origin on a cross-site POST; the game's urllib never does.
fn from_browser(origin: Option<&str>) -> bool {
    origin.is_some()
}

fn round(a: f32, places: i32) -> f64 {
    let k = 10f64.powi(places);
    (f64::from(a) * k).round() / k
}

fn status_json(st: &State, info: &Info, name: &str, rst: &str, up: u64, errors: &[String]) -> String {
    json!({
        "x": round(st.x, 3), "y": round(st.y, 3), "yaw": round(st.yaw, 1),
        "v": round(st.v, 3), "w": round(st.w, 1),
        "l": st.l * 100 / MAXD, "r": st.r * 100 / MAXD, "fs": st.failsafe,
        "card": info.card, "rst": rst, "name": name,
        "up": up, "errors": errors,
    })
    .to_string()
}

fn reply(req: Request<&mut EspHttpConnection<'_>>, code: u16, body: &str) -> Result<()> {
    req.into_response(code, None, &[("Content-Type", "application/json")])?.write_all(body.as_bytes())?;
    Ok(())
}

pub fn register(
    http: &mut EspHttpServer<'static>,
    shared: Shared,
    info: SharedInfo,
    name: String,
    rst: &'static str,
) -> Result<()> {
    let s = shared.clone();
    http.fn_handler("/cmd", Method::Post, move |mut req| {
        if from_browser(req.header("Origin")) {
            return reply(req, 403, r#"{"ok":false,"error":"browser pages may not drive the tank"}"#);
        }
        let len = req.content_len().unwrap_or(0) as usize;
        if len > MAX_BODY {
            return reply(req, 413, r#"{"ok":false,"error":"too big"}"#);
        }
        let mut body = [0u8; MAX_BODY];
        let mut got = 0;
        while got < len {
            match req.read(&mut body[got..len])? {
                0 => break,
                n => got += n,
            }
        }
        match parse(&String::from_utf8_lossy(&body[..got])) {
            Ok((v, w)) => {
                let mut st = lock(&s);
                (st.v, st.w, st.last_cmd) = (v, w, Some(Instant::now()));
                drop(st);
                reply(req, 200, r#"{"ok":true}"#)
            }
            Err(why) => reply(req, 400, &json!({ "ok": false, "error": why }).to_string()),
        }
    })?;

    http.fn_handler("/status", Method::Get, move |req| {
        let st = lock(&shared).clone();
        let inf = lock(&info).clone();
        reply(req, 200, &status_json(&st, &inf, &name, rst, crate::uptime_s(), &crate::recent_errors()))
    })?;
    Ok(())
}

pub fn self_test() -> Result<()> {
    let vel = r#"{"cmd":"vel","v":0.2,"w":-30,"hold":1}"#;
    ensure!(parse(vel) == Ok((0.2, -30.0)), "vel gave {:?}", parse(vel));
    ensure!(parse("stop\n") == Ok((0.0, 0.0)), "plain stop refused");
    ensure!(parse(r#"{"cmd":"stop"}"#) == Ok((0.0, 0.0)), "JSON stop refused");
    let big = r#"{"cmd":"vel","v":5,"w":-900}"#;
    ensure!(parse(big) == Ok((FULL_SPEED_MPS, -FULL_TURN_DPS)), "vel not clamped: {:?}", parse(big));
    ensure!(parse(r#"{"cmd":"vel","v":"fast","w":0}"#).is_err(), "text speed accepted");
    ensure!(parse(r#"{"cmd":"vel","v":0.1}"#).is_err(), "vel without w accepted");
    ensure!(parse(r#"{"cmd":"fire"}"#).is_err(), "unknown cmd accepted");
    ensure!(parse("go").is_err(), "garbage accepted");
    ensure!(from_browser(Some("http://evil.example")) && !from_browser(None), "Origin check");
    let st = State { x: 1.23456, yaw: -90.04, l: MAXD, failsafe: true, ..Default::default() };
    let inf = Info { card: "04A1B2".into(), ..Default::default() };
    let errs = ["5s WARN screen: \"x\"".to_string()];
    let js: Value = serde_json::from_str(&status_json(&st, &inf, "BoxTank-EA", "POWERON", 42, &errs)).map_err(anyhow::Error::from)?;
    ensure!(js["x"] == 1.235 && js["y"] == 0.0 && js["yaw"] == -90.0, "status pose: {js}");
    ensure!(js["l"] == 100 && js["fs"] == true && js["card"] == "04A1B2" && js.get("bv").is_none(), "status: {js}");
    ensure!(js["up"] == 42 && js["errors"][0] == errs[0], "status errors: {js}");
    Ok(())
}
