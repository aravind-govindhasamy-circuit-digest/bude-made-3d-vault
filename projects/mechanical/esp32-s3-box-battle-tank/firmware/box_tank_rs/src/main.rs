//! BOX Tank 4WD drive firmware: Rust on ESP-IDF, for the ESP32-S3-BOX-3 on its DOCK.
//!
//! A port of ../box_tank_4wd/box_tank_4wd.ino with the same pins, Wi-Fi network
//! ("BoxTank-XX", 192.168.4.1) and phone page. Pins and wiring: ../../CHASSIS-4WD.md.
//!
//! Threads, so that no network trouble can keep the motors running:
//! - main: the drive loop (drive.rs), every 10 ms, watched by the task watchdog
//! - ws: the phone's WebSocket on port 81 (ws.rs)
//! - httpd (ESP-IDF's): the page and settings (web.rs)
//! - aux: the RFID reader and keeping home Wi-Fi joined
//!
//! Not ported: mDNS (boxtank-xx.local), so open the IP address instead.

mod drive;
mod web;
mod ws;

use std::net::Ipv4Addr;
use std::sync::{Arc, Mutex, MutexGuard, PoisonError};
use std::time::{Duration, Instant};

use anyhow::{anyhow, Result};
use esp_idf_svc::eventloop::EspSystemEventLoop;
use esp_idf_svc::hal::gpio::PinDriver;
use esp_idf_svc::hal::ledc::{config::TimerConfig, LedcDriver, LedcTimerDriver, Resolution};
use esp_idf_svc::hal::peripherals::Peripherals;
use esp_idf_svc::hal::spi::{config, SpiDeviceDriver, SpiDriver};
use esp_idf_svc::hal::units::Hertz;
use esp_idf_svc::http::server::{Configuration as HttpConfig, EspHttpServer};
use esp_idf_svc::ipv4;
use esp_idf_svc::netif::{EspNetif, NetifConfiguration, NetifStack};
use esp_idf_svc::nvs::{EspDefaultNvsPartition, EspNvs};
use esp_idf_svc::sys;
use esp_idf_svc::wifi::{
    AccessPointConfiguration, AuthMethod, ClientConfiguration, Configuration, EspWifi, WifiDriver,
};
use log::{error, info, warn};
use mfrc522::comm::blocking::spi::SpiInterface;
use mfrc522::Mfrc522;

// Pins (BOX-3 DOCK Pmod headers), same as the Arduino firmware:
//   left:  speed 10 (ENA), direction 11 (IN1) and 12 (IN2)
//   right: speed 13 (ENB), direction 14 (IN3) and 21 (IN4)
//   RC522: SDA/CS 9, SCK 40, MOSI 41, MISO 42, RST to 3V3
// Never use GPIO 19/20 (USB) or 43/44 (serial).

/// Locks a mutex even if a thread panicked while holding it. The data behind these
/// locks (numbers and strings) is always valid, so a poisoned lock is no reason to stop.
pub fn lock<T>(m: &Mutex<T>) -> MutexGuard<'_, T> {
    m.lock().unwrap_or_else(PoisonError::into_inner)
}

fn main() {
    sys::link_patches();
    esp_idf_svc::log::EspLogger::initialize_default();
    // Every start-up error lands here instead of panicking. The motors were braked
    // first thing (or never started); restart and try again rather than sit half-up.
    if let Err(e) = run() {
        error!("start-up failed: {e:#}. Restarting in 3 s");
        std::thread::sleep(Duration::from_secs(3));
        unsafe { sys::esp_restart() };
    }
}

fn run() -> Result<()> {
    let p = Peripherals::take()?;

    // Motors braked first thing.
    let timer = LedcTimerDriver::new(
        p.ledc.timer0,
        &TimerConfig::new().frequency(Hertz(drive::MOTOR_HZ)).resolution(Resolution::Bits10),
    )?;
    let mut left = drive::Motor {
        pwm: LedcDriver::new(p.ledc.channel0, &timer, p.pins.gpio10)?,
        in1: PinDriver::output(p.pins.gpio11)?,
        in2: PinDriver::output(p.pins.gpio12)?,
    };
    let mut right = drive::Motor {
        pwm: LedcDriver::new(p.ledc.channel1, &timer, p.pins.gpio13)?,
        in1: PinDriver::output(p.pins.gpio14)?,
        in2: PinDriver::output(p.pins.gpio21)?,
    };
    drive::apply(&mut left, &mut right, 0, 0)?;

    // Catches a broken build before anything moves. On failure the motors stay braked
    // and the error repeats in the log; no restart loop, nothing else starts.
    if let Err(e) = drive::self_test().and_then(|_| ws::self_test()).and_then(|_| web::self_test()) {
        loop {
            drive::apply(&mut left, &mut right, 0, 0).ok();
            error!("SELF-TEST FAILED: {e:#}. Motors braked. Fix the firmware and flash again.");
            std::thread::sleep(Duration::from_secs(5));
        }
    }
    info!("self-test passed");

    // ID from the chip's MAC, 1..254
    let mut mac = [0u8; 6];
    sys::esp!(unsafe { sys::esp_read_mac(mac.as_mut_ptr(), sys::esp_mac_type_t_ESP_MAC_WIFI_STA) })?;
    let id = 1 + ((mac[3] ^ mac[4] ^ mac[5]) as u32 % 254) as u8;
    let name = format!("BoxTank-{id:02X}");

    let sysloop = EspSystemEventLoop::take()?;
    let nvs_part = EspDefaultNvsPartition::take()?;
    let nvs = EspNvs::new(nvs_part.clone(), "boxtank", true)?;
    let settings = Arc::new(Mutex::new(web::Settings::load(&nvs)));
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
    let (home_ssid, home_pass, ap_pass) = {
        let s = lock(&settings);
        (s.ssid.clone(), s.pass.clone(), s.ap_pass.clone())
    };
    let ap = AccessPointConfiguration {
        ssid: name.as_str().try_into().map_err(|_| anyhow!("tank name too long"))?,
        password: ap_pass.as_str().try_into().map_err(|_| anyhow!("tank password too long"))?,
        channel: 1 + (id % 3) * 5, // spread tanks over channels 1, 6 and 11
        auth_method: AuthMethod::WPA2Personal,
        max_connections: 3, // phone + camera + spare
        ..Default::default()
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
    // No Wi-Fi power save: steadier latency for driving. Not fatal if refused.
    if let Err(e) = sys::esp!(unsafe { sys::esp_wifi_set_ps(sys::wifi_ps_type_t_WIFI_PS_NONE) }) {
        warn!("Wi-Fi power save still on: {e}");
    }
    if !home_ssid.is_empty() {
        // Join home Wi-Fi first (up to 10 s, motors braked). The tank's own network stays
        // up but moves to the home network's channel (a radio limit of AP + station).
        if let Err(e) = wifi.connect() {
            warn!("home Wi-Fi: {e}");
        }
        let t = Instant::now();
        while t.elapsed() < Duration::from_secs(10) && !wifi.is_up().unwrap_or(false) {
            std::thread::sleep(Duration::from_millis(250));
        }
    }
    lock(&settings).sta_ip = sta_ip(&wifi);

    // HTTP: the page, settings and the last RFID card.
    let card: web::Card = Default::default();
    let mut http = EspHttpServer::new(&HttpConfig {
        uri_match_wildcard: true,
        stack_size: 8 * 1024,
        ..Default::default()
    })?;
    web::register(&mut http, settings.clone(), nvs, card.clone())?;

    // The phone's WebSocket.
    let shared: drive::Shared = Default::default();
    ws::spawn(shared.clone(), id)?;

    // RC522 on SPI. No reader wired = version 0x00/0xFF = skipped.
    let spi = SpiDriver::new(p.spi2, p.pins.gpio40, p.pins.gpio41, Some(p.pins.gpio42), &config::DriverConfig::new())?;
    let dev = SpiDeviceDriver::new(spi, Some(p.pins.gpio9), &config::Config::new().baudrate(Hertz(1_000_000)))?;
    let rfid = match Mfrc522::new(SpiInterface::new(dev)).init() {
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
    lock(&card).reader = rfid.is_some();

    {
        let s = lock(&settings);
        let (mut ch, mut second) = (0u8, 0);
        unsafe { sys::esp_wifi_get_channel(&mut ch, &mut second) };
        info!("{name} (ID {id:02X}), Wi-Fi channel {ch}");
        if s.ap_pass == web::DEFAULT_AP_PASSWORD {
            warn!("join {name} with the DEFAULT password {} (it is public: change it in the page's settings)", web::DEFAULT_AP_PASSWORD);
        } else {
            info!("join {name} with your saved password");
        }
        info!("open http://192.168.4.1");
        if !s.ssid.is_empty() {
            if s.sta_ip.is_empty() {
                info!("could not join {} (keeps trying); the tank's own network works", s.ssid);
            } else {
                info!("also on {}: open http://{}", s.ssid, s.sta_ip);
            }
        }
        info!("camera stream: {}", if s.cam.is_empty() { "(not set)" } else { &s.cam });
    }

    // aux: RFID 10x a second, and rejoin home Wi-Fi if it drops (checked every 5 s).
    let s = settings.clone();
    std::thread::Builder::new().name("aux".into()).stack_size(8 * 1024).spawn(move || {
        let mut rfid = rfid;
        let mut t_wifi = Instant::now();
        loop {
            if let Some(r) = rfid.as_mut() {
                if let Ok(uid) = r.reqa().and_then(|atqa| r.select(&atqa)) {
                    let hex: String = uid.as_bytes().iter().map(|b| format!("{b:02X}")).collect();
                    r.hlta().ok();
                    let mut c = lock(&card);
                    if hex != c.id || c.at.is_none_or(|t| t.elapsed() > Duration::from_secs(2)) {
                        info!("card: {hex}");
                    }
                    (c.id, c.at) = (hex, Some(Instant::now()));
                }
            }
            if !home_ssid.is_empty() && t_wifi.elapsed() >= Duration::from_secs(5) {
                t_wifi = Instant::now();
                if !wifi.is_connected().unwrap_or(false) {
                    wifi.connect().ok();
                }
                lock(&s).sta_ip = sta_ip(&wifi);
            }
            std::thread::sleep(Duration::from_millis(100));
        }
    })?;

    // The drive loop never returns, so `http` and `timer` live for good.
    drive::run(left, right, shared, &web::RESTART)
}

fn sta_ip(w: &EspWifi) -> String {
    match w.is_up() {
        Ok(true) => w.sta_netif().get_ip_info().map(|i| i.ip.to_string()).unwrap_or_default(),
        _ => String::new(),
    }
}
