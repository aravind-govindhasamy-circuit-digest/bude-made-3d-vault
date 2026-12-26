//! BOX Tank 4WD drive firmware: Rust on ESP-IDF, for the ESP32-S3-BOX-3 on its DOCK.
//!
//! Driven by the Jetson's battle game (Jetson_Projects/04_autonomous_rover,
//! game/rover_arcade.py) over the office router: the tank speaks the Grid rover's
//! /cmd + /status protocol (cmd.rs) and only takes commands. No page, no settings,
//! no network of its own. Pins and wiring: ../../CHASSIS-4WD.md.
//!
//! Threads, so that no network trouble can keep the motors running:
//! - main: the drive loop (drive.rs), every 10 ms, watched by the task watchdog
//! - httpd (ESP-IDF's): the game's commands and status (cmd.rs)
//! - screen: the status screen (screen.rs)
//! - aux: the RFID reader and keeping Wi-Fi joined

mod cmd;
mod drive;
mod screen;
mod secrets;

use std::collections::VecDeque;
use std::sync::{Arc, Mutex, MutexGuard, PoisonError};
use std::time::{Duration, Instant};

use anyhow::{anyhow, Result};
use esp_idf_svc::eventloop::EspSystemEventLoop;
use esp_idf_svc::log::{EspIdfLogFilter, EspLogger};
use esp_idf_svc::hal::gpio::PinDriver;
use esp_idf_svc::hal::ledc::{config::TimerConfig, LedcDriver, LedcTimerDriver, Resolution};
use esp_idf_svc::hal::peripherals::Peripherals;
use esp_idf_svc::hal::spi::{config, SpiDeviceDriver, SpiDriver};
use esp_idf_svc::hal::units::Hertz;
use esp_idf_svc::http::server::{Configuration as HttpConfig, EspHttpServer};
use esp_idf_svc::ipv4;
use esp_idf_svc::netif::{EspNetif, NetifConfiguration, NetifStack};
use esp_idf_svc::nvs::EspDefaultNvsPartition;
use esp_idf_svc::sys;
use esp_idf_svc::wifi::{AuthMethod, ClientConfiguration, Configuration, EspWifi, WifiDriver};
use log::{error, info, warn, Level, Log, Metadata, Record};
use mfrc522::comm::blocking::spi::SpiInterface;
use mfrc522::Mfrc522;

// Pins (BOX-3 DOCK Pmod headers), same as the Arduino firmware:
//   left:  speed 10 (ENA), direction 11 (IN1) and 12 (IN2)
//   right: speed 13 (ENB), direction 14 (IN3) and 21 (IN4)
//   RC522: SDA/CS 9, SCK 40, MOSI 41, MISO 42, RST to 3V3
// The BOX-3's own screen (inside the BOX): 4, 5, 6, 7, 47, 48 (screen.rs).
// Never use GPIO 19/20 (USB) or 43/44 (serial).

// Checked when building, so a missing Wi-Fi name never reaches the tank.
const _: () = assert!(!secrets::WIFI_SSID.is_empty(), "set WIFI_SSID in src/secrets.rs");

/// What the aux thread finds out, for the screen and /status.
#[derive(Default, Clone)]
pub struct Info {
    pub ip: String,      // "" until the router gives one
    pub wifi_fails: u32, // seconds in a row without an IP
    pub reader: bool,    // RC522 found at boot
    pub card: String,    // last card UID as hex, "" if none yet
}
pub type SharedInfo = Arc<Mutex<Info>>;

/// Locks a mutex even if a thread panicked while holding it. The data behind these
/// locks (numbers and strings) is always valid, so a poisoned lock is no reason to stop.
pub fn lock<T>(m: &Mutex<T>) -> MutexGuard<'_, T> {
    m.lock().unwrap_or_else(PoisonError::into_inner)
}

/// Seconds since boot.
pub fn uptime_s() -> u64 {
    (unsafe { sys::esp_timer_get_time() } / 1_000_000) as u64
}

/// The serial log as before, plus the last warnings and errors kept for /status, so
/// they can be read over Wi-Fi without a USB cable.
struct BoxLogger;
static ESP_LOG: EspLogger = EspLogger::new(EspIdfLogFilter::new());
static BOX_LOGGER: BoxLogger = BoxLogger;
static RECENT: Mutex<VecDeque<String>> = Mutex::new(VecDeque::new());
const RECENT_MAX: usize = 10;

impl Log for BoxLogger {
    fn enabled(&self, m: &Metadata) -> bool {
        ESP_LOG.enabled(m)
    }
    fn log(&self, r: &Record) {
        ESP_LOG.log(r);
        if r.level() <= Level::Warn {
            let line = format!("{}s {} {}", uptime_s(), r.level(), r.args());
            let mut q = lock(&RECENT);
            if q.len() >= RECENT_MAX {
                q.pop_front();
            }
            q.push_back(line);
        }
    }
    fn flush(&self) {}
}

/// The last warnings and errors, oldest first, each stamped with seconds since boot.
pub fn recent_errors() -> Vec<String> {
    lock(&RECENT).iter().cloned().collect()
}

fn main() {
    sys::link_patches();
    if log::set_logger(&BOX_LOGGER).is_ok() {
        ESP_LOG.filter().initialize(); // the log level from sdkconfig, as before
    }
    // Every start-up error lands here instead of panicking. The motors were braked
    // first thing (or never started); restart and try again rather than sit half-up.
    if let Err(e) = run() {
        error!("start-up failed: {e:#}. Restarting in 3 s");
        std::thread::sleep(Duration::from_secs(3));
        unsafe { sys::esp_restart() };
    }
}

/// Why the chip last restarted, for the screen, /status and the log.
fn reset_reason() -> &'static str {
    match unsafe { sys::esp_reset_reason() } {
        sys::esp_reset_reason_t_ESP_RST_POWERON => "POWERON",
        sys::esp_reset_reason_t_ESP_RST_EXT => "EXT (reset pin)",
        sys::esp_reset_reason_t_ESP_RST_SW => "SW",
        sys::esp_reset_reason_t_ESP_RST_PANIC => "PANIC (crash)",
        sys::esp_reset_reason_t_ESP_RST_INT_WDT | sys::esp_reset_reason_t_ESP_RST_WDT => "WATCHDOG",
        sys::esp_reset_reason_t_ESP_RST_TASK_WDT => "TASK_WDT (stall)",
        sys::esp_reset_reason_t_ESP_RST_BROWNOUT => "BROWNOUT (power dip)",
        sys::esp_reset_reason_t_ESP_RST_PWR_GLITCH => "PWR_GLITCH",
        sys::esp_reset_reason_t_ESP_RST_USB => "USB",
        sys::esp_reset_reason_t_ESP_RST_JTAG => "JTAG",
        sys::esp_reset_reason_t_ESP_RST_DEEPSLEEP => "DEEPSLEEP",
        _ => "UNKNOWN",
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

    let rst = reset_reason();
    info!("last restart: {rst}");

    // Catches a broken build before anything moves. On failure the motors stay braked
    // and the error repeats in the log; no restart loop, nothing else starts.
    if let Err(e) = drive::self_test().and_then(|_| cmd::self_test()).and_then(|_| screen::self_test()) {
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

    let shared: drive::Shared = Default::default();
    let info: SharedInfo = Default::default();

    // The screen first, so it shows "joining" while Wi-Fi comes up.
    let pins = screen::Pins {
        spi: p.spi3,
        sclk: p.pins.gpio7,
        mosi: p.pins.gpio6,
        cs: p.pins.gpio5,
        dc: p.pins.gpio4,
        rst: p.pins.gpio48,
        backlight: p.pins.gpio47,
    };
    if let Err(e) = screen::spawn(pins, shared.clone(), info.clone(), name.clone(), rst) {
        warn!("no screen: {e:#}. The tank still drives.");
    }

    // Wi-Fi: the office router, DHCP, named boxtank-xx in the router's client list.
    let sysloop = EspSystemEventLoop::take()?;
    let nvs_part = EspDefaultNvsPartition::take()?; // Wi-Fi keeps its radio calibration here
    let host = name.to_ascii_lowercase();
    let sta_netif = EspNetif::new_with_conf(&NetifConfiguration {
        ip_configuration: Some(ipv4::Configuration::Client(ipv4::ClientConfiguration::DHCP(
            ipv4::DHCPClientSettings { hostname: Some(host.as_str().try_into().map_err(|_| anyhow!("hostname too long"))?) },
        ))),
        ..NetifConfiguration::wifi_default_client()
    })?;
    let mut wifi = EspWifi::wrap_all(
        WifiDriver::new(p.modem, sysloop.clone(), Some(nvs_part))?,
        sta_netif,
        EspNetif::new(NetifStack::Ap)?,
    )?;
    wifi.set_configuration(&Configuration::Client(ClientConfiguration {
        ssid: secrets::WIFI_SSID.try_into().map_err(|_| anyhow!("WIFI_SSID is over 32 characters"))?,
        password: secrets::WIFI_PASS.try_into().map_err(|_| anyhow!("WIFI_PASS is over 64 characters"))?,
        auth_method: if secrets::WIFI_PASS.is_empty() { AuthMethod::None } else { AuthMethod::WPA2Personal },
        ..Default::default()
    }))?;
    wifi.start()?;
    // No Wi-Fi power save: steadier latency for driving. Not fatal if refused.
    if let Err(e) = sys::esp!(unsafe { sys::esp_wifi_set_ps(sys::wifi_ps_type_t_WIFI_PS_NONE) }) {
        warn!("Wi-Fi power save still on: {e}");
    }
    if let Err(e) = wifi.connect() {
        warn!("Wi-Fi: {e} (keeps trying)");
    }
    info!("{name}: joining {} (the IP shows on the screen when the router gives one)", secrets::WIFI_SSID);

    // HTTP: the game's commands and status. New connection per request, so purge old ones.
    let mut http = EspHttpServer::new(&HttpConfig {
        stack_size: 8 * 1024,
        lru_purge_enable: true,
        ..Default::default()
    })?;
    cmd::register(&mut http, shared.clone(), info.clone(), name.clone(), rst)?;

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
    lock(&info).reader = rfid.is_some();

    // aux: RFID 10x a second; Wi-Fi checked every second and rejoined every 5 s while down.
    let inf = info.clone();
    std::thread::Builder::new().name("aux".into()).stack_size(8 * 1024).spawn(move || {
        let mut rfid = rfid;
        let mut t_wifi = Instant::now();
        loop {
            if let Some(r) = rfid.as_mut() {
                if let Ok(uid) = r.reqa().and_then(|atqa| r.select(&atqa)) {
                    let hex: String = uid.as_bytes().iter().map(|b| format!("{b:02X}")).collect();
                    r.hlta().ok();
                    let mut i = lock(&inf);
                    if hex != i.card {
                        info!("card: {hex}");
                    }
                    i.card = hex;
                }
            }
            if t_wifi.elapsed() >= Duration::from_secs(1) {
                t_wifi = Instant::now();
                let ip = sta_ip(&wifi);
                let retry = {
                    let mut i = lock(&inf);
                    if ip != i.ip {
                        if ip.is_empty() {
                            warn!("Wi-Fi: lost {}, rejoining", secrets::WIFI_SSID);
                        } else {
                            info!("Wi-Fi: on {} as {ip}. Start the game with --rover http://{ip}", secrets::WIFI_SSID);
                        }
                    }
                    i.wifi_fails = if ip.is_empty() { i.wifi_fails + 1 } else { 0 };
                    i.ip = ip;
                    i.wifi_fails > 0 && i.wifi_fails.is_multiple_of(5)
                };
                if retry && !wifi.is_connected().unwrap_or(false) {
                    wifi.connect().ok();
                }
            }
            std::thread::sleep(Duration::from_millis(100));
        }
    })?;

    // The drive loop never returns, so `http` and `timer` live for good.
    drive::run(left, right, shared)
}

fn sta_ip(w: &EspWifi) -> String {
    match w.is_up() {
        Ok(true) => w.sta_netif().get_ip_info().map(|i| i.ip.to_string()).unwrap_or_default(),
        _ => String::new(),
    }
}
