//! Status on the BOX-3's 2.4" screen, in its own thread so it can never hold up the
//! motors. A failed draw is logged (and shows in /status) and retried a second later
//! with the backlight left on; the tank keeps driving either way.
//!
//! Panel settings from Espressif's esp-box-3 BSP 3.2.1 (include/bsp/esp-box-3.h and
//! esp-box-3.c): ILI9342C on SPI at 40 MHz (SCLK 7, MOSI 6, CS 5, DC 4), reset on 48
//! active HIGH, backlight on 47, BGR, mirrored on both axes (= turned 180 degrees).
//! If the picture looks wrong on your board, the knobs are ROTATION and INVERT below.

use std::time::Duration;

use anyhow::{anyhow, ensure, Result};
use embedded_graphics::mono_font::{ascii::FONT_10X20, MonoTextStyleBuilder};
use embedded_graphics::pixelcolor::Rgb565;
use embedded_graphics::prelude::*;
use embedded_graphics::text::{Baseline, Text};
use esp_idf_svc::hal::delay::FreeRtos;
use esp_idf_svc::hal::gpio::{AnyIOPin, Gpio4, Gpio47, Gpio48, Gpio5, Gpio6, Gpio7, PinDriver};
use esp_idf_svc::hal::spi::{config, Dma, SpiDeviceDriver, SpiDriver, SPI3};
use esp_idf_svc::hal::units::Hertz;
use log::{info, warn};
use mipidsi::interface::{Interface, SpiInterface};
use mipidsi::models::ILI9342CRgb565;
use mipidsi::options::{ColorInversion, ColorOrder, Orientation, Rotation};
use mipidsi::Builder;

use crate::drive::{Shared, State, MAXD};
use crate::{lock, secrets, Info, SharedInfo};

const ROTATION: Rotation = Rotation::Deg180; // the BSP mirrors X and Y
const INVERT: ColorInversion = ColorInversion::Normal; // the BSP never sends INVON
const COLS: usize = 31; // 10x20 font on 320 px, with a 4 px margin
const WIFI_GIVE_UP: u32 = 15; // seconds without an IP before "can't join"

/// The BSP's ILI9342C power and gamma settings (esp-box-3.c, vendor_specific_init).
/// mipidsi's generic init already did the address mode, pixel format, sleep out and
/// display on, so only these registers, which mipidsi doesn't track, are sent after it.
const VENDOR_INIT: &[(u8, &[u8])] = &[
    (0xC8, &[0xFF, 0x93, 0x42]), // unlock the extended commands
    (0xC0, &[0x0E, 0x0E]),
    (0xC5, &[0xD0]),
    (0xC1, &[0x02]),
    (0xB4, &[0x02]),
    (0xE0, &[0x00, 0x03, 0x08, 0x06, 0x13, 0x09, 0x39, 0x39, 0x48, 0x02, 0x0A, 0x08, 0x17, 0x17, 0x0F]),
    (0xE1, &[0x00, 0x28, 0x29, 0x01, 0x0D, 0x03, 0x3F, 0x33, 0x52, 0x04, 0x0F, 0x0E, 0x37, 0x38, 0x0F]),
    (0xB1, &[0x00, 0x1B]),
    (0xB7, &[0x06]),
];

pub struct Pins {
    pub spi: SPI3<'static>,
    pub sclk: Gpio7<'static>,
    pub mosi: Gpio6<'static>,
    pub cs: Gpio5<'static>,
    pub dc: Gpio4<'static>,
    pub rst: Gpio48<'static>,
    pub backlight: Gpio47<'static>,
}

pub fn spawn(pins: Pins, shared: Shared, info: SharedInfo, name: String, rst: &'static str) -> Result<()> {
    std::thread::Builder::new().name("screen".into()).stack_size(10 * 1024).spawn(move || {
        if let Err(e) = run(pins, &shared, &info, &name, rst) {
            warn!("screen stopped: {e:#}. The tank still drives.");
        }
    })?;
    Ok(())
}

fn run(p: Pins, shared: &Shared, info: &SharedInfo, name: &str, rst: &str) -> Result<()> {
    let mut backlight = PinDriver::output(p.backlight)?;
    backlight.set_low()?; // dark until the first clean picture
    // Reset is active HIGH on the BOX-3 (it also resets the touch chip, unused here).
    let mut reset = PinDriver::output(p.rst)?;
    reset.set_high()?;
    FreeRtos::delay_ms(10);
    reset.set_low()?;
    FreeRtos::delay_ms(120);

    // No DMA: with DMA, every odd-sized write needs a fresh DMA buffer from the heap, which
    // can fail once Wi-Fi and the game's requests are using it (the screen went dark about 5 s
    // after boot, Dec 26). Without it esp-idf-hal sends 64-byte chunks: slower, never allocates.
    let spi = SpiDriver::new(p.spi, p.sclk, p.mosi, None::<AnyIOPin>, &config::DriverConfig::new().dma(Dma::Disabled))?;
    let dev = SpiDeviceDriver::new(spi, Some(p.cs), &config::Config::new().baudrate(Hertz(40_000_000)))?;
    let mut buf = [0u8; 1024];
    let di = SpiInterface::new(dev, PinDriver::output(p.dc)?, &mut buf);
    let mut d = Builder::new(ILI9342CRgb565, di)
        .display_size(320, 240)
        .color_order(ColorOrder::Bgr)
        .orientation(Orientation::new().rotate(ROTATION))
        .invert_colors(INVERT)
        .init(&mut FreeRtos)
        .map_err(|e| anyhow!("LCD init: {e:?}"))?;
    for (cmd, args) in VENDOR_INIT {
        // Safe for mipidsi's state: none of these registers is one it keeps a copy of.
        unsafe { d.dcs() }.send_command(*cmd, args).map_err(|e| anyhow!("LCD setup 0x{cmd:02X}: {e:?}"))?;
    }
    d.clear(Rgb565::BLACK).map_err(|e| anyhow!("LCD clear: {e:?}"))?;
    backlight.set_high()?;
    info!("screen on");

    let mut shown: Vec<(String, Rgb565)> = Vec::new();
    let mut last_err: Option<String> = None;
    loop {
        let st = lock(shared).clone();
        let inf = lock(info).clone();
        let now = lines(&st, &inf, name, rst);
        let mut failed = None;
        for (i, line) in now.iter().enumerate() {
            if shown.get(i) != Some(line) {
                let style = MonoTextStyleBuilder::new()
                    .font(&FONT_10X20)
                    .text_color(line.1)
                    .background_color(Rgb565::BLACK)
                    .build();
                // Padded to the full width, so the old text is overwritten in one pass (no flicker).
                let text = format!("{:<COLS$}", line.0);
                if let Err(e) = Text::with_baseline(&text, Point::new(4, 8 + 33 * i as i32), style, Baseline::Top).draw(&mut d) {
                    failed = Some(format!("{e:?}"));
                    break;
                }
            }
        }
        match failed {
            None => {
                if last_err.take().is_some() {
                    info!("screen: drawing again");
                }
                shown = now;
                std::thread::sleep(Duration::from_millis(250));
            }
            Some(e) => {
                if last_err.as_deref() != Some(e.as_str()) {
                    warn!("screen: draw failed ({e}), retrying every second; the tank still drives");
                }
                last_err = Some(e);
                shown.clear(); // redraw every line once it works again
                std::thread::sleep(Duration::from_secs(1));
            }
        }
    }
}

/// The seven lines on the screen and their colours.
fn lines(st: &State, inf: &Info, name: &str, rst: &str) -> Vec<(String, Rgb565)> {
    const GREY: Rgb565 = Rgb565::new(20, 40, 20);
    let ssid = secrets::WIFI_SSID;
    let wifi = if !inf.ip.is_empty() {
        format!("Wi-Fi  {ssid}")
    } else if inf.wifi_fails >= WIFI_GIVE_UP {
        format!("Wi-Fi  can't join {ssid}")
    } else {
        format!("Wi-Fi  joining {ssid}...")
    };
    let ip = if inf.ip.is_empty() { "IP     --".to_string() } else { format!("IP     {}", inf.ip) };
    let (game, game_c) = match (st.fresh(), st.v != 0.0 || st.w != 0.0) {
        (true, true) => ("Game   driving", Rgb565::GREEN),
        (true, false) => ("Game   connected, stopped", Rgb565::WHITE),
        (false, _) => ("Game   no commands", GREY),
    };
    let card = match (inf.reader, inf.card.as_str()) {
        (false, _) => "Card   no reader".to_string(),
        (true, "") => "Card   none yet".to_string(),
        (true, c) => format!("Card   {c}"),
    };
    let rst_c = if matches!(rst, "POWERON" | "SW") { GREY } else { Rgb565::RED };
    let fit = |s: String| s.chars().take(COLS).collect::<String>();
    vec![
        (fit(name.to_string()), Rgb565::CYAN),
        (fit(wifi), if inf.ip.is_empty() { Rgb565::RED } else { Rgb565::WHITE }),
        (fit(ip), Rgb565::YELLOW),
        (game.to_string(), game_c),
        (format!("Motors L {:4}%  R {:4}%", st.l * 100 / MAXD, st.r * 100 / MAXD), Rgb565::WHITE),
        (fit(card), Rgb565::WHITE),
        (fit(format!("Last restart {rst}")), rst_c),
    ]
}

pub fn self_test() -> Result<()> {
    let st = State { l: MAXD, r: -MAXD, ..Default::default() };
    let joining = Info { wifi_fails: 3, ..Default::default() };
    let l = lines(&st, &joining, "BoxTank-EA", "BROWNOUT");
    ensure!(l.len() == 7 && l.iter().all(|(s, _)| s.chars().count() <= COLS), "screen lines too long: {l:?}");
    ensure!(l[1].0.contains("joining") && l[3].0.contains("no commands"), "screen state: {l:?}");
    ensure!(l[4].0 == "Motors L  100%  R -100%" && l[6].1 == Rgb565::RED, "screen motors/restart: {l:?}");
    let up = Info { ip: "192.168.0.42".into(), reader: true, ..Default::default() };
    let l = lines(&st, &Info { wifi_fails: WIFI_GIVE_UP, ..Default::default() }, "x", "SW");
    ensure!(l[1].0.contains("can't join"), "screen gave up state: {l:?}");
    let l = lines(&st, &up, "x", "SW");
    ensure!(l[2].0 == "IP     192.168.0.42" && l[5].0 == "Card   none yet", "screen IP/card: {l:?}");
    Ok(())
}
