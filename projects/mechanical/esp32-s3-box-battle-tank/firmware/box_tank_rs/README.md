# BOX tank 4WD firmware in Rust (ESP-IDF)

The 4WD drive firmware ([../box_tank_4wd](../box_tank_4wd/)) ported to Rust on
ESP-IDF, for the ESP32-S3-BOX-3 on its DOCK. It keeps the same pins, Wi-Fi
network, phone page (read straight from `../box_tank_4wd/page.h`), WebSocket on
port 81, 300 ms failsafe, soft start, saved settings and RC522 reader. It is set
for the L298N (`const L298N: bool = true;` in `src/main.rs`).

Not ported: mDNS (`boxtank-xx.local`). On home Wi-Fi, open the tank by the IP
address the serial log prints.

> Status, Dec 26 2026: ESP-IDF builds with it, but the Rust code itself has not
> compiled through yet (first build in progress). Not flashed, not driven with motors.
> At every boot it checks the WebSocket handshake against RFC 6455's example,
> the drive maths and the page, and stops with a message if any check fails.

## The board (read from it on Dec 26 2026)

Read with `esptool v5.3.1 chip-id` over the BOX-3's own USB-C port:

| | |
|---|---|
| Board | ESP32-S3-BOX-3 on the BOX-3-DOCK |
| Chip | ESP32-S3 (QFN56), revision v0.2 |
| Cores | Dual core + LP core, 240 MHz |
| Radio | Wi-Fi, Bluetooth 5 (LE) |
| PSRAM | 16 MB embedded, 1.8 V (`AP_1v8`) |
| Crystal | 40 MHz |
| Flash | 16 MB (Espressif's spec for the BOX-3; not read from this board) |
| USB | Native USB-Serial/JTAG: "USB Serial Device" VID 303A, PID 1001 (COM9 on this PC) |
| Tank ID | EA, from the Wi-Fi MAC, so the network is **BoxTank-EA** on channel 1 |

Wi-Fi: **BoxTank-EA**, password `battle123`, page at http://192.168.4.1.

## Pins (DOCK Pmod headers)

| GPIO | Goes to | Does |
|---|---|---|
| 10 | L298N ENA | Left speed (1 kHz PWM) |
| 11 | L298N IN1 | Left direction |
| 12 | L298N IN2 | Left direction |
| 13 | L298N ENB | Right speed (1 kHz PWM) |
| 14 | L298N IN3 | Right direction |
| 21 | L298N IN4 | Right direction |
| 9 | RC522 SDA (CS) | RFID, optional |
| 40 / 41 / 42 | RC522 SCK / MOSI / MISO | RFID, optional |

Wiring picture: [../../wiring-4wd-1x-l298n-5v.png](../../wiring-4wd-1x-l298n-5v.png).

## Build and flash

Needs: ESP-IDF v5.5.6 (`C:\Espressif\frameworks\esp-idf-v5.5.6`), Espressif's
Rust toolchain `esp` (installed with espup; `~/export-esp.ps1`), `ldproxy` and
`cargo-espflash`.

```powershell
.\flash.ps1 -Port COM9
```

It loads both environments, builds in release, flashes with `partitions.csv`
(a 3 MB app) and opens the serial monitor. The first build compiles ESP-IDF and
takes about 10 minutes.

Two things that look odd but are needed:
- **The build goes to `C:\bt`** (`.cargo/config.toml`). esp-idf-sys refuses a
  target path longer than 10 characters on Windows.
- **`libc` is held at 0.2.191** (and `rustix` at 1.1.4) in `Cargo.lock`. libc
  0.2.192 dropped `flock` for ESP-IDF targets, which breaks esp-idf-sys 0.39's
  build. Don't run a plain `cargo update` until esp-idf-sys has caught up.

Versions used: esp-idf-svc 0.54.2, esp-idf-hal 0.48.0, esp-idf-sys 0.39.0,
mfrc522 0.8.0, rustc 1.97 (esp), cargo-espflash 4.7.0.
