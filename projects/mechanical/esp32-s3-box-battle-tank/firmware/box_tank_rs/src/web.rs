//! The HTTP side: the phone page, settings kept in NVS, and the last RFID card.
//!
//! Settings come in as a POST form (never in the URL) and every field is checked
//! before it is saved. A POST from a page on another site is refused, so a web
//! page the phone happens to open can't change the tank's Wi-Fi.

use std::sync::atomic::AtomicBool;
use std::sync::{Arc, Mutex};
use std::time::Instant;

use anyhow::{ensure, Result};
use embedded_svc::http::Headers;
use esp_idf_svc::http::server::EspHttpServer;
use esp_idf_svc::http::Method;
use esp_idf_svc::io::Write;
use esp_idf_svc::nvs::{EspNvs, NvsDefault};
use log::{error, info};

use crate::lock;

/// Default password for the tank's own network. It is in a public repo, so change it
/// from the page's settings; the serial log warns until you do.
pub const DEFAULT_AP_PASSWORD: &str = "battle123";

/// Set by a settings change that needs a restart; the drive loop brakes, then restarts.
pub static RESTART: AtomicBool = AtomicBool::new(false);

pub struct Settings {
    pub cam: String,
    pub ssid: String,
    pub pass: String,
    pub ap_pass: String,
    pub sta_ip: String, // "" when not on home Wi-Fi
}

impl Settings {
    pub fn load(nvs: &EspNvs<NvsDefault>) -> Self {
        let get = |k: &str| {
            let mut b = [0u8; 160];
            nvs.get_str(k, &mut b).ok().flatten().unwrap_or("").to_string()
        };
        let ap_pass = Some(get("appass")).filter(|p| wpa_ok(p)).unwrap_or(DEFAULT_AP_PASSWORD.into());
        Self { cam: get("cam"), ssid: get("ssid"), pass: get("pass"), ap_pass, sta_ip: String::new() }
    }
}

#[derive(Default)]
pub struct CardState {
    pub reader: bool,
    pub id: String, // last card as hex, "" if none yet
    pub at: Option<Instant>,
}

pub type SharedSettings = Arc<Mutex<Settings>>;
pub type Card = Arc<Mutex<CardState>>;

/// A WPA2 passphrase: 8 to 63 printable ASCII characters.
fn wpa_ok(p: &str) -> bool {
    (8..=63).contains(&p.len()) && p.bytes().all(|b| (0x20..0x7f).contains(&b))
}

#[derive(Debug, PartialEq)]
struct Form {
    cam: String,
    ssid: String,
    pass: String,    // "" = keep the saved one
    ap_pass: String, // "" = keep the saved one
}

/// Checks a settings form. Returns the cleaned values, or a message for the phone.
fn validate(body: &str) -> Result<Form, &'static str> {
    let mut cam = form_arg(body, "cam").trim().to_string();
    if !cam.is_empty() && !cam.contains("://") {
        cam = format!("http://{cam}");
    }
    if !cam.is_empty() && !(cam.starts_with("http://") || cam.starts_with("https://")) {
        return Err("The camera address must start with http:// or https://");
    }
    if cam.len() > 128 || cam.chars().any(|c| c.is_control()) {
        return Err("The camera address is too long (128 characters at most)");
    }
    let ssid = form_arg(body, "ssid").trim().to_string();
    if ssid.len() > 32 {
        return Err("The Wi-Fi name can be 32 characters at most");
    }
    let pass = form_arg(body, "pass");
    if !pass.is_empty() && !wpa_ok(&pass) {
        return Err("The Wi-Fi password must be 8 to 63 plain characters");
    }
    let ap_pass = form_arg(body, "appass");
    if !ap_pass.is_empty() && !wpa_ok(&ap_pass) {
        return Err("The tank password must be 8 to 63 plain characters");
    }
    Ok(Form { cam, ssid, pass, ap_pass })
}

/// Saves a checked form. Returns true if Wi-Fi changed, so the tank must restart.
fn save(f: Form, s: &mut Settings, nvs: &EspNvs<NvsDefault>) -> Result<bool> {
    let home = f.ssid != s.ssid || (!f.pass.is_empty() && f.pass != s.pass);
    let tank = !f.ap_pass.is_empty() && f.ap_pass != s.ap_pass;
    nvs.set_str("cam", &f.cam)?;
    s.cam = f.cam;
    if home {
        nvs.set_str("ssid", &f.ssid)?;
        if f.ssid.is_empty() {
            nvs.set_str("pass", "")?;
        } else if !f.pass.is_empty() {
            nvs.set_str("pass", &f.pass)?;
        }
    }
    if tank {
        nvs.set_str("appass", &f.ap_pass)?;
    }
    Ok(home || tank)
}

/// True if a browser request comes from the tank's own page. Requests with no
/// Origin (curl, a script) pass: they already had to join the tank's network.
pub fn same_origin(origin: Option<&str>, host: Option<&str>) -> bool {
    let name = |h: &str| {
        let h = h.trim().trim_end_matches('/');
        match h.rsplit_once(':') {
            Some((n, p)) if p.chars().all(|c| c.is_ascii_digit()) => n.to_ascii_lowercase(),
            _ => h.to_ascii_lowercase(),
        }
    };
    match origin {
        None => true,
        Some(o) => match (o.split_once("://"), host) {
            (Some((_, o)), Some(h)) => name(o) == name(h),
            _ => false, // "null" origin (a local file) or no Host
        },
    }
}

fn json_esc(s: &str) -> String {
    s.chars()
        .map(|c| match c {
            '"' | '\\' => format!("\\{c}"),
            c if (c as u32) < 0x20 => " ".into(),
            c => c.to_string(),
        })
        .collect()
}

/// Decodes one application/x-www-form-urlencoded value ('+' is a space, %XX a byte).
fn url_decode(s: &str) -> String {
    let b = s.as_bytes();
    let mut out = Vec::with_capacity(b.len());
    let mut i = 0;
    while i < b.len() {
        match b[i] {
            b'+' => out.push(b' '),
            b'%' if i + 2 < b.len() => match (char::from(b[i + 1]).to_digit(16), char::from(b[i + 2]).to_digit(16)) {
                (Some(h), Some(l)) => {
                    out.push((h * 16 + l) as u8);
                    i += 2;
                }
                _ => out.push(b'%'),
            },
            c => out.push(c),
        }
        i += 1;
    }
    String::from_utf8_lossy(&out).into_owned()
}

fn form_arg(body: &str, name: &str) -> String {
    body.split('&')
        .map(|kv| kv.split_once('=').unwrap_or((kv, "")))
        .find(|(k, _)| *k == name)
        .map(|(_, v)| url_decode(v))
        .unwrap_or_default()
}

/// The phone page: the HTML inside page.h's raw string literal R"HTML( ... )HTML".
fn page() -> &'static str {
    // ponytail: sliced from the Arduino header so the page has one source; a copy
    // would drift. If the markers ever change, self_test's page check fails at boot.
    let s: &'static str = include_str!("../../box_tank_4wd/page.h");
    let a = s.find("R\"HTML(").map(|i| i + 7).unwrap_or(0);
    let b = s.rfind(")HTML\"").unwrap_or(s.len());
    &s[a..b]
}

pub fn register(
    http: &mut EspHttpServer<'static>,
    settings: SharedSettings,
    nvs: Arc<Mutex<EspNvs<NvsDefault>>>,
    card: Card,
) -> Result<()> {
    let page = page();
    http.fn_handler("/", Method::Get, move |req| {
        req.into_response(200, None, &[("Content-Type", "text/html"), ("Cache-Control", "no-store")])?
            .write_all(page.as_bytes())?;
        Ok::<(), anyhow::Error>(())
    })?;

    let s = settings.clone();
    http.fn_handler("/cfg", Method::Get, move |req| {
        // never sends a password back
        let js = {
            let s = lock(&s);
            format!(
                "{{\"cam\":\"{}\",\"ssid\":\"{}\",\"sta\":\"{}\",\"host\":\"\"}}",
                json_esc(&s.cam),
                json_esc(&s.ssid),
                s.sta_ip
            )
        };
        req.into_response(200, None, &[("Content-Type", "application/json")])?.write_all(js.as_bytes())?;
        Ok::<(), anyhow::Error>(())
    })?;

    http.fn_handler("/save", Method::Post, move |mut req| {
        let reply = |req: esp_idf_svc::http::server::Request<_>, code, text: &str| -> Result<()> {
            req.into_response(code, None, &[("Content-Type", "text/plain")])?.write_all(text.as_bytes())?;
            Ok(())
        };
        if !same_origin(req.header("Origin"), req.header("Host")) {
            return reply(req, 403, "Refused: not from the tank's own page");
        }
        let len = req.content_len().unwrap_or(0) as usize;
        if len > 1024 {
            return reply(req, 413, "Too much data");
        }
        let mut body = vec![0u8; len];
        let mut got = 0;
        while got < len {
            match req.read(&mut body[got..])? {
                0 => break,
                n => got += n,
            }
        }
        let form = match validate(&String::from_utf8_lossy(&body[..got])) {
            Ok(f) => f,
            Err(msg) => return reply(req, 400, msg),
        };
        let saved = {
            let mut s = lock(&settings);
            save(form, &mut s, &lock(&nvs))
        };
        let restart = match saved {
            Ok(r) => r,
            Err(e) => {
                error!("saving settings failed: {e:#}");
                return reply(req, 500, "Could not save to flash, try again");
            }
        };
        info!("settings saved{}", if restart { ", Wi-Fi changed: restarting" } else { "" });
        reply(req, 200, if restart { "restart" } else { "ok" })?;
        RESTART.store(restart, std::sync::atomic::Ordering::SeqCst);
        Ok(())
    })?;

    http.fn_handler("/card", Method::Get, move |req| {
        let js = {
            let c = lock(&card);
            let age = c.at.filter(|_| !c.id.is_empty()).map_or("null".into(), |t| t.elapsed().as_secs().to_string());
            format!("{{\"reader\":{},\"card\":\"{}\",\"seconds_ago\":{age}}}", c.reader, c.id)
        };
        req.into_response(200, None, &[("Content-Type", "application/json")])?.write_all(js.as_bytes())?;
        Ok::<(), anyhow::Error>(())
    })?;

    // Anything else: back to the page.
    http.fn_handler("/*", Method::Get, |req| {
        req.into_response(302, None, &[("Location", "/")])?;
        Ok::<(), anyhow::Error>(())
    })?;
    Ok(())
}

pub fn self_test() -> Result<()> {
    ensure!(form_arg("cam=http%3A%2F%2Fa&ssid=My+Net&pass=", "ssid") == "My Net", "form decoding");
    ensure!(url_decode("caf%C3%A9%2") == "café%2", "URL decoding");
    let f = validate("cam=192.168.4.200%2Fstream&ssid=Home&pass=&appass=");
    let want = Form { cam: "http://192.168.4.200/stream".into(), ssid: "Home".into(), pass: "".into(), ap_pass: "".into() };
    ensure!(f == Ok(want), "a good form gave {f:?}");
    ensure!(validate("cam=ftp%3A%2F%2Fx").is_err(), "ftp camera accepted");
    ensure!(validate("pass=short").is_err(), "short Wi-Fi password accepted");
    ensure!(validate("appass=12345678").is_ok(), "good tank password refused");
    ensure!(validate(&format!("ssid={}", "x".repeat(33))).is_err(), "33-character Wi-Fi name accepted");
    ensure!(same_origin(None, Some("192.168.4.1")), "no-Origin request refused");
    ensure!(same_origin(Some("http://192.168.4.1"), Some("192.168.4.1:81")), "own page refused");
    ensure!(!same_origin(Some("https://evil.example"), Some("192.168.4.1")), "other site accepted");
    ensure!(!same_origin(Some("null"), Some("192.168.4.1")), "null origin accepted");
    ensure!(json_esc("a\"b\\c\n") == "a\\\"b\\\\c ", "JSON escaping");
    ensure!(page().starts_with("<!doctype html>") && page().trim_end().ends_with("</html>"), "page.h markers moved");
    Ok(())
}
