//! Tiny WebSocket server on port 81, in its own thread.
//!
//! Just enough of RFC 6455 for one phone: text frames under 126 bytes, ping/pong
//! and close. The newest phone takes over. A browser page from another site is
//! refused (Origin check), and a phone that goes silent for 2 s is dropped.

use std::io::{ErrorKind, Read, Write};
use std::net::{TcpListener, TcpStream};
use std::time::{Duration, Instant};

use anyhow::{ensure, Result};
use log::{info, warn};

use crate::drive::{Shared, MAXD};
use crate::lock;
use crate::web::same_origin;

const MAX_BUF: usize = 256;
const SILENT: Duration = Duration::from_secs(2); // the page sends 20 commands a second

pub fn spawn(shared: Shared, id: u8) -> Result<()> {
    let listener = TcpListener::bind("0.0.0.0:81")?;
    listener.set_nonblocking(true)?;
    std::thread::Builder::new()
        .name("ws".into())
        .stack_size(8 * 1024)
        .spawn(move || serve(listener, shared, id))?;
    Ok(())
}

struct Client {
    s: TcpStream,
    buf: Vec<u8>,
    last_rx: Instant,
}

fn serve(listener: TcpListener, shared: Shared, id: u8) -> ! {
    let mut client: Option<Client> = None;
    let mut t_status = Instant::now();
    loop {
        if let Ok((s, peer)) = listener.accept() {
            match handshake(s) {
                Ok(s) => {
                    info!("phone connected ({peer})");
                    client = Some(Client { s, buf: Vec::new(), last_rx: Instant::now() });
                    let mut st = lock(&shared);
                    (st.phone, st.x, st.y, st.last_cmd) = (true, 0, 0, None);
                }
                Err(why) => warn!("refused a WebSocket from {peer}: {why}"),
            }
        }

        let mut gone = None;
        if let Some(c) = client.as_mut() {
            match c.poll() {
                Ok(msgs) => {
                    for m in msgs {
                        if let Some((x, y)) = parse_cmd(&m) {
                            let mut st = lock(&shared);
                            (st.x, st.y, st.last_cmd) = (x, y, Some(Instant::now()));
                        }
                    }
                }
                Err(why) => gone = Some(why),
            }
            if gone.is_none() && t_status.elapsed() >= Duration::from_millis(200) {
                t_status = Instant::now();
                let js = {
                    let st = lock(&shared);
                    format!(
                        "{{\"id\":\"{id:02X}\",\"l\":{},\"r\":{},\"fs\":{}}}",
                        st.l * 100 / MAXD,
                        st.r * 100 / MAXD,
                        st.failsafe as u8
                    )
                };
                if c.send(0x1, js.as_bytes()).is_err() {
                    gone = Some("send failed");
                }
            }
        }
        if let Some(why) = gone {
            info!("phone gone ({why})");
            client = None;
            lock(&shared).phone = false;
        }
        std::thread::sleep(Duration::from_millis(2));
    }
}

impl Client {
    fn send(&mut self, opcode: u8, data: &[u8]) -> std::io::Result<()> {
        let mut f = vec![0x80 | opcode, data.len().min(125) as u8];
        f.extend_from_slice(&data[..data.len().min(125)]);
        self.s.write_all(&f)
    }

    /// Reads what has arrived and returns the text messages, or why the phone is gone.
    fn poll(&mut self) -> Result<Vec<String>, &'static str> {
        let mut tmp = [0u8; 128];
        while self.buf.len() < MAX_BUF {
            match self.s.read(&mut tmp[..(MAX_BUF - self.buf.len()).min(128)]) {
                Ok(0) => return Err("closed"),
                Ok(n) => {
                    self.buf.extend_from_slice(&tmp[..n]);
                    self.last_rx = Instant::now();
                }
                Err(e) if e.kind() == ErrorKind::WouldBlock => break,
                Err(_) => return Err("read failed"),
            }
        }
        if self.last_rx.elapsed() > SILENT {
            return Err("silent for 2 s");
        }
        let mut msgs = Vec::new();
        while self.buf.len() >= 2 {
            let op = self.buf[0] & 0x0F;
            let masked = self.buf[1] & 0x80 != 0;
            let plen = (self.buf[1] & 0x7F) as usize;
            let hdr = 2 + if masked { 4 } else { 0 };
            if plen >= 126 {
                return Err("frame too big"); // we never need big frames
            }
            if self.buf.len() < hdr + plen {
                break;
            }
            let msg: Vec<u8> = (0..plen)
                .map(|i| self.buf[hdr + i] ^ if masked { self.buf[2 + (i & 3)] } else { 0 })
                .collect();
            self.buf.drain(..hdr + plen);
            match op {
                0x1 => msgs.push(String::from_utf8_lossy(&msg).into_owned()),
                0x9 => self.send(0xA, &msg).map_err(|_| "send failed")?, // ping -> pong
                0x8 => {
                    self.send(0x8, &[]).ok();
                    return Err("closed by the phone");
                }
                _ => {}
            }
        }
        if self.buf.len() >= MAX_BUF {
            return Err("garbage");
        }
        Ok(msgs)
    }
}

fn header<'a>(req: &'a str, name: &str) -> Option<&'a str> {
    req.lines().find_map(|l| {
        let (k, v) = l.split_once(':')?;
        k.trim().eq_ignore_ascii_case(name).then(|| v.trim())
    })
}

fn handshake(mut s: TcpStream) -> Result<TcpStream, &'static str> {
    s.set_nonblocking(false).map_err(|_| "socket")?;
    s.set_read_timeout(Some(Duration::from_secs(1))).map_err(|_| "socket")?;
    let mut req = Vec::new();
    let mut b = [0u8; 256];
    while !req.windows(4).any(|w| w == b"\r\n\r\n") {
        if req.len() > 2048 {
            return Err("request too long");
        }
        match s.read(&mut b) {
            Ok(n) if n > 0 => req.extend_from_slice(&b[..n]),
            _ => return Err("no request within 1 s"),
        }
    }
    let req = String::from_utf8_lossy(&req);
    let refuse = |s: &mut TcpStream, why| {
        s.write_all(b"HTTP/1.1 403 Forbidden\r\nContent-Length: 0\r\n\r\n").ok();
        Err(why)
    };
    if !same_origin(header(&req, "Origin"), header(&req, "Host")) {
        return refuse(&mut s, "page from another site");
    }
    let Some(key) = header(&req, "Sec-WebSocket-Key") else {
        return refuse(&mut s, "not a WebSocket request");
    };
    let resp = format!(
        "HTTP/1.1 101 Switching Protocols\r\nUpgrade: websocket\r\nConnection: Upgrade\r\nSec-WebSocket-Accept: {}\r\n\r\n",
        accept_key(key)
    );
    s.write_all(resp.as_bytes()).map_err(|_| "write failed")?;
    s.set_nonblocking(true).map_err(|_| "socket")?;
    s.set_nodelay(true).ok();
    Ok(s)
}

fn accept_key(key: &str) -> String {
    let mut h = sha1_smol::Sha1::new();
    h.update(key.as_bytes());
    h.update(b"258EAFA5-E914-47DA-95CA-C5AB0DC85B11");
    base64(&h.digest().bytes())
}

fn base64(data: &[u8]) -> String {
    const T: &[u8; 64] = b"ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/";
    let mut out = String::new();
    for c in data.chunks(3) {
        let n = (c[0] as u32) << 16 | (*c.get(1).unwrap_or(&0) as u32) << 8 | *c.get(2).unwrap_or(&0) as u32;
        for i in 0..4 {
            out.push(if i <= c.len() { T[(n >> (18 - 6 * i) & 63) as usize] as char } else { '=' });
        }
    }
    out
}

/// "x,y,f", e.g. "35,-80,0" (f = fire, unused for now). Out-of-range values are clamped.
fn parse_cmd(msg: &str) -> Option<(i32, i32)> {
    let mut it = msg.trim().split(',').map(|v| v.trim().parse::<i32>());
    let (x, y, _f) = (it.next()?.ok()?, it.next()?.ok()?, it.next()?.ok()?);
    Some((x.clamp(-100, 100), y.clamp(-100, 100)))
}

pub fn self_test() -> Result<()> {
    // RFC 6455's own example key and answer.
    let k = accept_key("dGhlIHNhbXBsZSBub25jZQ==");
    ensure!(k == "s3pPLMBiTxaQ9kYGzzhZRbK+xOo=", "WebSocket accept key gave {k}");
    let b = (base64(b"a"), base64(b"ab"), base64(b"abc"));
    ensure!(b == ("YQ==".into(), "YWI=".into(), "YWJj".into()), "base64 gave {b:?}");
    ensure!(parse_cmd("35,-180,0") == Some((35, -100)), "command not clamped");
    ensure!(parse_cmd("35,abc,0").is_none(), "bad command accepted");
    let h = header("GET / HTTP/1.1\r\nsec-websocket-key: k1 \r\n\r\n", "Sec-WebSocket-Key");
    ensure!(h == Some("k1"), "header lookup gave {h:?}");
    Ok(())
}
