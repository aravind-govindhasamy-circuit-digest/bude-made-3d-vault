//! BOX Tank 4WD drive firmware: Rust on ESP-IDF, for the ESP32-S3-BOX-3 on its DOCK.
//!
//! A port of ../box_tank_4wd/box_tank_4wd.ino. It keeps the same pins, the same Wi-Fi
//! network ("BoxTank-XX", 192.168.4.1), and the same phone page (read straight from
//! ../box_tank_4wd/page.h, so there is only one copy). It also keeps the WebSocket on
//! port 81, the 300 ms failsafe, the soft start, the settings in flash and the RC522.
//! Not ported: mDNS (boxtank-xx.local), so open the IP address instead.
//! Build and flash: flash.ps1. Pins and wiring: ../../CHASSIS-4WD.md.
//! Not tested with motors yet.

use std::io::{ErrorKind, Read, Write as _};
use std::net::{Ipv4Addr, TcpListener, TcpStream};
use std::sync::atomic::{AtomicBool, Ordering};
use std::sync::{Arc, Mutex};
use std::time::{Duration, Instant};

use anyhow::Result;
use esp_idf_svc::eventloop::EspSystemEventLoop;
use esp_idf_svc::hal::gpio::{Level, Output, PinDriver};
use esp_idf_svc::hal::ledc::{config::TimerConfig, LedcDriver, LedcTimerDriver, Resolution};
use esp_idf_svc::hal::peripherals::Peripherals;
use esp_idf_svc::hal::spi::{config, SpiDeviceDriver, SpiDriver};
use esp_idf_svc::hal::units::Hertz;
use esp_idf_svc::http::server::{Configuration as HttpConfig, EspHttpServer};
use esp_idf_svc::http::Method;
use esp_idf_svc::io::Write as _;
use esp_idf_svc::ipv4;
use esp_idf_svc::netif::{EspNetif, NetifConfiguration, NetifStack};
use esp_idf_svc::nvs::{EspDefaultNvsPartition, EspNvs, NvsDefault};
use esp_idf_svc::sys;
use esp_idf_svc::wifi::{
    AccessPointConfiguration, AuthMethod, ClientConfiguration, Configuration, EspWifi, WifiDriver,
};
use log::{info, warn};
use mfrc522::comm::blocking::spi::SpiInterface;
use mfrc522::Mfrc522;

// ======================= settings you may want to change ===================
/// true = L298N (options B, C, D: 1 kHz, higher start duty, brake with EN high).
/// false = 2 x TB6612FNG (20 kHz).
const L298N: bool = true;
const AP_PASSWORD: &str = "battle123"; // 8+ characters
const FAILSAFE: Duration = Duration::from_millis(300); // brake if the phone goes quiet
const INVERT_LEFT: bool = false; // flip if a side runs backwards
const INVERT_RIGHT: bool = false;
const SWAP_SIDES: bool = false; // flip if left/right are swapped
/// Of 1023: below this the TT motors just hum. A guess; tune it on the bench.
const MIN_DUTY: i32 = if L298N { 450 } else { 350 };
const TURN_GAIN: f32 = 0.7; // how hard sideways stick turns
const RAMP_STEP: i32 = 25; // duty change per 10 ms: 0 -> full in ~0.4 s

const MOTOR_HZ: u32 = if L298N { 1_000 } else { 20_000 };
const MAXD: i32 = 1023; // 10-bit PWM

// Pins (BOX-3 DOCK Pmod headers), same as the Arduino firmware:
//   left:  speed 10 (ENA), direction 11 (IN1) and 12 (IN2)
//   right: speed 13 (ENB), direction 14 (IN3) and 21 (IN4)
//   RC522: SDA/CS 9, SCK 40, MOSI 41, MISO 42, RST to 3V3
// Never use GPIO 19/20 (USB) or 43/44 (serial).

static RESTART: AtomicBool = AtomicBool::new(false);

// ======================= motors ===========================================
struct Motor<'d> {
    pwm: LedcDriver<'d>,
    in1: PinDriver<'d, Output>,
    in2: PinDriver<'d, Output>,
}

impl Motor<'_> {
    /// IN1/IN2 set the direction and PWM the speed. Stop = brake (IN1 = IN2 = HIGH);
    /// the L298N only brakes with EN high too (EN low just lets the wheels coast).
    fn set(&mut self, duty: i32) -> Result<()> {
        let d = duty.clamp(-MAXD, MAXD);
        let (a, b, pwm) = match d {
            d if d > 0 => (Level::High, Level::Low, d),
            d if d < 0 => (Level::Low, Level::High, -d),
            _ => (Level::High, Level::High, if L298N { MAXD } else { 0 }),
        };
        self.in1.set_level(a)?;
        self.in2.set_level(b)?;
        self.pwm.set_duty(pwm as u32)?;
        Ok(())
    }
}

fn apply(left: &mut Motor, right: &mut Motor, l: i32, r: i32) -> Result<()> {
    let (l, r) = if SWAP_SIDES { (r, l) } else { (l, r) };
    left.set(if INVERT_LEFT { -l } else { l })?;
    right.set(if INVERT_RIGHT { -r } else { r })
}

/// -100..100 -> duty, jumping straight to MIN_DUTY past a small dead band.
fn to_duty(pct: i32) -> i32 {
    if pct.abs() < 3 {
        return 0;
    }
    pct.signum() * (MIN_DUTY + (pct.abs() - 3) * (MAXD - MIN_DUTY) / 97)
}

fn ramp_to(cur: i32, target: i32) -> i32 {
    if target == 0 || (cur > 0 && target < 0) || (cur < 0 && target > 0) {
        return 0; // stopping is immediate, and a reversal passes through stop
    }
    if cur < target {
        (cur + RAMP_STEP).min(target)
    } else {
        (cur - RAMP_STEP).max(target)
    }
}

/// Joystick (-100..100 each) -> left and right target duty.
fn mix(x: i32, y: i32) -> (i32, i32) {
    let x = if x.abs() < 8 { 0 } else { x } as f32; // stick dead zone
    let y = if y.abs() < 8 { 0 } else { y } as f32;
    let (mut l, mut r) = (y + x * TURN_GAIN, y - x * TURN_GAIN);
    let m = l.abs().max(r.abs());
    if m > 100.0 {
        l = l * 100.0 / m;
        r = r * 100.0 / m;
    }
    (to_duty(l as i32), to_duty(r as i32))
}

// ======================= tiny WebSocket server (port 81) ===================
// Just enough of RFC 6455 for one phone: text frames under 126 bytes, ping/pong and
// close. The newest phone takes over. Same protocol as the Arduino firmware.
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

fn ws_accept(key: &str) -> String {
    let mut h = sha1_smol::Sha1::new();
    h.update(key.as_bytes());
    h.update(b"258EAFA5-E914-47DA-95CA-C5AB0DC85B11");
    base64(&h.digest().bytes())
}

fn ws_handshake(s: &mut TcpStream) -> bool {
    s.set_nonblocking(false).ok();
    s.set_read_timeout(Some(Duration::from_secs(1))).ok();
    let mut req = Vec::new();
    let mut b = [0u8; 256];
    while !req.windows(4).any(|w| w == b"\r\n\r\n") && req.len() < 2048 {
        match s.read(&mut b) {
            Ok(n) if n > 0 => req.extend_from_slice(&b[..n]),
            _ => return false,
        }
    }
    let req = String::from_utf8_lossy(&req);
    let Some(key) = req.lines().find_map(|l| {
        let (k, v) = l.split_once(':')?;
        k.trim().eq_ignore_ascii_case("sec-websocket-key").then(|| v.trim().to_string())
    }) else {
        return false;
    };
    let resp = format!(
        "HTTP/1.1 101 Switching Protocols\r\nUpgrade: websocket\r\nConnection: Upgrade\r\nSec-WebSocket-Accept: {}\r\n\r\n",
        ws_accept(&key)
    );
    s.write_all(resp.as_bytes()).is_ok() && s.set_nonblocking(true).is_ok()
}

struct Ws {
    listener: TcpListener,
    client: Option<TcpStream>,
    buf: Vec<u8>,
}

impl Ws {
    fn send(&mut self, opcode: u8, data: &[u8]) {
        if data.len() > 125 {
            return;
        }
        if let Some(c) = self.client.as_mut() {
            let mut f = vec![0x80 | opcode, data.len() as u8];
            f.extend_from_slice(data);
            if c.write_all(&f).is_err() {
                self.drop_client();
            }
        }
    }

    fn drop_client(&mut self) {
        if self.client.take().is_some() {
            info!("phone gone");
        }
    }

    /// Accepts a new phone, reads its frames, and returns every text message received.
    fn poll(&mut self) -> (bool, Vec<String>) {
        let mut connected = false;
        if let Ok((mut s, _)) = self.listener.accept() {
            if ws_handshake(&mut s) {
                s.set_nodelay(true).ok();
                self.client = Some(s);
                self.buf.clear();
                connected = true;
                info!("phone connected");
            }
        }
        let mut msgs = Vec::new();
        let Some(c) = self.client.as_mut() else { return (connected, msgs) };
        let mut tmp = [0u8; 128];
        while self.buf.len() < 256 {
            match c.read(&mut tmp[..(256 - self.buf.len()).min(128)]) {
                Ok(0) => {
                    self.drop_client();
                    return (connected, msgs);
                }
                Ok(n) => self.buf.extend_from_slice(&tmp[..n]),
                Err(e) if e.kind() == ErrorKind::WouldBlock => break,
                Err(_) => {
                    self.drop_client();
                    return (connected, msgs);
                }
            }
        }
        while self.buf.len() >= 2 {
            let op = self.buf[0] & 0x0F;
            let masked = self.buf[1] & 0x80 != 0;
            let plen = (self.buf[1] & 0x7F) as usize;
            let hdr = 2 + if masked { 4 } else { 0 };
            if plen >= 126 {
                self.drop_client(); // we never need big frames
                return (connected, msgs);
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
                0x9 => self.send(0xA, &msg), // ping -> pong
                0x8 => {
                    self.send(0x8, &[]);
                    self.drop_client();
                    return (connected, msgs);
                }
                _ => {}
            }
        }
        if self.buf.len() >= 256 {
            self.buf.clear(); // garbage, start over
        }
        (connected, msgs)
    }
}

/// "x,y,f", e.g. "35,-80,0" (f = fire, unused for now).
fn parse_cmd(msg: &str) -> Option<(i32, i32)> {
    let mut it = msg.trim().split(',').map(|v| v.trim().parse::<i32>());
    let (x, y, _f) = (it.next()?.ok()?, it.next()?.ok()?, it.next()?.ok()?);
    Some((x.clamp(-100, 100), y.clamp(-100, 100)))
}

// ======================= settings and the HTTP side ========================
struct Settings {
    cam: String,
    ssid: String,
    pass: String,
    sta_ip: String, // "" when not on home Wi-Fi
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

fn query_arg(uri: &str, name: &str) -> String {
    let q = uri.split_once('?').map(|(_, q)| q).unwrap_or("");
    q.split('&')
        .filter_map(|kv| kv.split_once('=').or(Some((kv, ""))))
        .find(|(k, _)| *k == name)
        .map(|(_, v)| url_decode(v))
        .unwrap_or_default()
}

fn nvs_get(nvs: &EspNvs<NvsDefault>, key: &str) -> String {
    let mut b = [0u8; 160];
    nvs.get_str(key, &mut b).ok().flatten().unwrap_or("").to_string()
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

/// Runs once at boot: fails loudly if the protocol or drive maths is ever broken.
fn self_test() {
    // RFC 6455's own example key and answer.
    assert_eq!(ws_accept("dGhlIHNhbXBsZSBub25jZQ=="), "s3pPLMBiTxaQ9kYGzzhZRbK+xOo=");
    assert_eq!(base64(b"ab"), "YWI=");
    assert_eq!((to_duty(0), to_duty(100), to_duty(-3)), (0, MAXD, -MIN_DUTY));
    assert_eq!((ramp_to(0, 500), ramp_to(100, -100), ramp_to(990, MAXD)), (RAMP_STEP, 0, MAXD));
    assert_eq!(mix(0, 100), (MAXD, MAXD));
    assert_eq!(parse_cmd("35,-180,0"), Some((35, -100)));
    assert_eq!(query_arg("/save?cam=http%3A%2F%2Fa&ssid=My+Net&pass=", "ssid"), "My Net");
    assert_eq!(url_decode("caf%C3%A9%2"), "café%2");
    assert!(page().starts_with("<!doctype html>") && page().trim_end().ends_with("</html>"));
}

// ======================= main =============================================
fn main() -> Result<()> {
    sys::link_patches();
    esp_idf_svc::log::EspLogger::initialize_default();
    let p = Peripherals::take()?;

    // Motors braked first thing.
    let timer = LedcTimerDriver::new(
        p.ledc.timer0,
        &TimerConfig::new().frequency(Hertz(MOTOR_HZ)).resolution(Resolution::Bits10),
    )?;
    let mut left = Motor {
        pwm: LedcDriver::new(p.ledc.channel0, &timer, p.pins.gpio10)?,
        in1: PinDriver::output(p.pins.gpio11)?,
        in2: PinDriver::output(p.pins.gpio12)?,
    };
    let mut right = Motor {
        pwm: LedcDriver::new(p.ledc.channel1, &timer, p.pins.gpio13)?,
        in1: PinDriver::output(p.pins.gpio14)?,
        in2: PinDriver::output(p.pins.gpio21)?,
    };
    apply(&mut left, &mut right, 0, 0)?;
    self_test();

    // ID from the chip's MAC, 1..254
    let mut mac = [0u8; 6];
    unsafe { sys::esp_read_mac(mac.as_mut_ptr(), sys::esp_mac_type_t_ESP_MAC_WIFI_STA) };
    let id = 1 + ((mac[3] ^ mac[4] ^ mac[5]) as u32 % 254) as u8;
    let name = format!("BoxTank-{id:02X}");

    let sysloop = EspSystemEventLoop::take()?;
    let nvs_part = EspDefaultNvsPartition::take()?;
    let nvs = EspNvs::new(nvs_part.clone(), "boxtank", true)?;
    let settings = Arc::new(Mutex::new(Settings {
        cam: nvs_get(&nvs, "cam"),
        ssid: nvs_get(&nvs, "ssid"),
        pass: nvs_get(&nvs, "pass"),
        sta_ip: String::new(),
    }));
    let nvs = Arc::new(Mutex::new(nvs));

    // Wi-Fi: the tank's own network on 192.168.4.1, plus home Wi-Fi if one is saved.
    let ap_netif = EspNetif::new_with_conf(&NetifConfiguration {
        ip_configuration: Some(ipv4::Configuration::Router(ipv4::RouterConfiguration {
            subnet: ipv4::Subnet { gateway: Ipv4Addr::new(192, 168, 4, 1), mask: ipv4::Mask(24) },
            ..Default::default()
        })),
        ..NetifConfiguration::wifi_default_router()
    })?;
    let mut wifi = EspWifi::wrap_all(
        WifiDriver::new(p.modem, sysloop.clone(), Some(nvs_part))?,
        EspNetif::new(NetifStack::Sta)?,
        ap_netif,
    )?;
    let ch = 1 + (id % 3) * 5; // spread tanks over channels 1, 6 and 11
    let ap = AccessPointConfiguration {
        ssid: name.as_str().try_into().unwrap(),
        password: AP_PASSWORD.try_into().unwrap(),
        channel: ch,
        auth_method: AuthMethod::WPA2Personal,
        max_connections: 3, // phone + camera + spare
        ..Default::default()
    };
    let (home_ssid, home_pass) = {
        let s = settings.lock().unwrap();
        (s.ssid.clone(), s.pass.clone())
    };
    if home_ssid.is_empty() {
        wifi.set_configuration(&Configuration::AccessPoint(ap))?;
    } else {
        let sta = ClientConfiguration {
            ssid: home_ssid.as_str().try_into().unwrap_or_default(),
            password: home_pass.as_str().try_into().unwrap_or_default(),
            auth_method: if home_pass.is_empty() { AuthMethod::None } else { AuthMethod::WPA2Personal },
            ..Default::default()
        };
        wifi.set_configuration(&Configuration::Mixed(sta, ap))?;
    }
    wifi.start()?;
    unsafe { sys::esp_wifi_set_ps(sys::wifi_ps_type_t_WIFI_PS_NONE) }; // steadier latency for driving
    if !home_ssid.is_empty() {
        // Join home Wi-Fi first (up to 10 s, motors braked). The tank's own network stays
        // up but moves to the home network's channel (a radio limit of AP + station).
        wifi.connect().ok();
        let t = Instant::now();
        while t.elapsed() < Duration::from_secs(10) && !wifi.is_up().unwrap_or(false) {
            std::thread::sleep(Duration::from_millis(250));
        }
    }
    let sta_ip = |w: &EspWifi| match w.is_up() {
        Ok(true) => w.sta_netif().get_ip_info().map(|i| i.ip.to_string()).unwrap_or_default(),
        _ => String::new(),
    };
    settings.lock().unwrap().sta_ip = sta_ip(&wifi);

    // HTTP: the page, settings and the last RFID card.
    let card = Arc::new(Mutex::new((false, String::new(), Instant::now()))); // reader ok, last card, when
    let mut http = EspHttpServer::new(&HttpConfig { uri_match_wildcard: true, ..Default::default() })?;
    let page = page();
    http.fn_handler("/", Method::Get, move |req| {
        req.into_response(200, None, &[("Content-Type", "text/html")])?.write_all(page.as_bytes())?;
        Ok::<(), anyhow::Error>(())
    })?;
    let s = settings.clone();
    http.fn_handler("/cfg", Method::Get, move |req| {
        // never sends the Wi-Fi password back
        let js = {
            let s = s.lock().unwrap();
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
    let (s, n) = (settings.clone(), nvs.clone());
    http.fn_handler("/save", Method::Get, move |req| {
        let uri = req.uri().to_string();
        let mut cam = query_arg(&uri, "cam").trim().to_string();
        let (ssid, pass) = (query_arg(&uri, "ssid").trim().to_string(), query_arg(&uri, "pass"));
        if !cam.is_empty() && !cam.starts_with("http://") && !cam.starts_with("https://") {
            cam = format!("http://{cam}");
        }
        let changed = {
            let mut s = s.lock().unwrap();
            let nvs = n.lock().unwrap();
            let changed = ssid != s.ssid || (!pass.is_empty() && pass != s.pass);
            nvs.set_str("cam", &cam)?;
            s.cam = cam.clone();
            if changed {
                nvs.set_str("ssid", &ssid)?;
                if ssid.is_empty() {
                    nvs.set_str("pass", "")?;
                } else if !pass.is_empty() {
                    nvs.set_str("pass", &pass)?;
                }
            }
            changed
        };
        req.into_response(200, None, &[("Content-Type", "text/plain")])?
            .write_all(if changed { b"restart" } else { b"ok" })?;
        info!("saved: camera {cam}{}", if changed { ", Wi-Fi changed, restarting" } else { "" });
        RESTART.store(changed, Ordering::SeqCst);
        Ok::<(), anyhow::Error>(())
    })?;
    let c = card.clone();
    http.fn_handler("/card", Method::Get, move |req| {
        let js = {
            let (ok, id, at) = &*c.lock().unwrap();
            let age = if id.is_empty() { "null".into() } else { at.elapsed().as_secs().to_string() };
            format!("{{\"reader\":{ok},\"card\":\"{id}\",\"seconds_ago\":{age}}}")
        };
        req.into_response(200, None, &[("Content-Type", "application/json")])?.write_all(js.as_bytes())?;
        Ok::<(), anyhow::Error>(())
    })?;
    http.fn_handler("/*", Method::Get, |req| {
        req.into_response(302, None, &[("Location", "/")])?;
        Ok::<(), anyhow::Error>(())
    })?;

    let listener = TcpListener::bind("0.0.0.0:81")?;
    listener.set_nonblocking(true)?;
    let mut ws = Ws { listener, client: None, buf: Vec::new() };

    // RC522 on SPI. No reader wired = version 0x00/0xFF = skipped.
    let spi = SpiDriver::new(p.spi2, p.pins.gpio40, p.pins.gpio41, Some(p.pins.gpio42), &config::DriverConfig::new())?;
    let dev = SpiDeviceDriver::new(spi, Some(p.pins.gpio9), &config::Config::new().baudrate(Hertz(1_000_000)))?;
    let mut rfid = match Mfrc522::new(SpiInterface::new(dev)).init() {
        Ok(mut r) => {
            let v = r.version().unwrap_or(0);
            // 0x91 / 0x92 are genuine chips, 0x88 and 0x12 common clones.
            let ok = v != 0x00 && v != 0xFF;
            info!("RC522: version 0x{v:02X}{}", if ok { "" } else { " (no reader found, check wiring)" });
            ok.then_some(r)
        }
        Err(_) => {
            info!("RC522: no reader found, check wiring");
            None
        }
    };
    card.lock().unwrap().0 = rfid.is_some();

    {
        let s = settings.lock().unwrap();
        let mut ch_now = 0u8;
        let mut second = 0;
        unsafe { sys::esp_wifi_get_channel(&mut ch_now, &mut second) };
        info!("{name} (ID {id:02X}), Wi-Fi channel {ch_now}");
        info!("join {name}, password {AP_PASSWORD}, open http://192.168.4.1");
        if !s.ssid.is_empty() {
            if s.sta_ip.is_empty() {
                info!("could not join {} (keeps trying); the tank's own network works", s.ssid);
            } else {
                info!("also on {}: open http://{}", s.ssid, s.sta_ip);
            }
        }
        info!("camera stream: {}", if s.cam.is_empty() { "(not set)" } else { &s.cam });
    }

    // Main loop: WebSocket, drive every 10 ms, status 5x a second, RFID 10x a second.
    let (mut joy_x, mut joy_y) = (0, 0);
    let mut last_cmd = Instant::now() - FAILSAFE;
    let (mut cur_l, mut cur_r) = (0, 0);
    let mut failsafe = true;
    let mut t_drive = Instant::now();
    let mut t_status = Instant::now();
    let mut t_rfid = Instant::now();
    let mut t_wifi = Instant::now();
    loop {
        let (connected, msgs) = ws.poll();
        if connected {
            (joy_x, joy_y) = (0, 0);
            last_cmd = Instant::now();
        }
        for m in msgs {
            if let Some((x, y)) = parse_cmd(&m) {
                (joy_x, joy_y) = (x, y);
                last_cmd = Instant::now();
            }
        }

        if t_drive.elapsed() >= Duration::from_millis(10) {
            t_drive = Instant::now();
            let fresh = ws.client.is_some() && last_cmd.elapsed() < FAILSAFE;
            if fresh == failsafe {
                failsafe = !fresh;
                info!("{}", if failsafe { "FAILSAFE: no commands, motors braked" } else { "driving" });
            }
            let (tl, tr) = if fresh { mix(joy_x, joy_y) } else { (0, 0) };
            cur_l = ramp_to(cur_l, tl);
            cur_r = ramp_to(cur_r, tr);
            if let Err(e) = apply(&mut left, &mut right, cur_l, cur_r) {
                warn!("motor: {e}");
            }
        }

        if ws.client.is_some() && t_status.elapsed() >= Duration::from_millis(200) {
            t_status = Instant::now();
            let js = format!(
                "{{\"id\":\"{id:02X}\",\"l\":{},\"r\":{},\"fs\":{}}}",
                cur_l * 100 / MAXD,
                cur_r * 100 / MAXD,
                failsafe as u8
            );
            ws.send(0x1, js.as_bytes());
        }

        if let Some(r) = rfid.as_mut().filter(|_| t_rfid.elapsed() >= Duration::from_millis(100)) {
            t_rfid = Instant::now();
            if let Ok(uid) = r.reqa().and_then(|atqa| r.select(&atqa)) {
                let hex: String = uid.as_bytes().iter().map(|b| format!("{b:02X}")).collect();
                r.hlta().ok();
                let mut c = card.lock().unwrap();
                if hex != c.1 || c.2.elapsed() > Duration::from_secs(2) {
                    info!("card: {hex}");
                }
                (c.1, c.2) = (hex, Instant::now());
            }
        }

        if !home_ssid.is_empty() && t_wifi.elapsed() >= Duration::from_secs(5) {
            t_wifi = Instant::now(); // keep trying home Wi-Fi, like the Arduino core does
            if !wifi.is_connected().unwrap_or(false) {
                wifi.connect().ok();
            }
            settings.lock().unwrap().sta_ip = sta_ip(&wifi);
        }

        if RESTART.load(Ordering::SeqCst) {
            apply(&mut left, &mut right, 0, 0).ok();
            std::thread::sleep(Duration::from_millis(300));
            unsafe { sys::esp_restart() };
        }
        std::thread::sleep(Duration::from_millis(1));
    }
}
