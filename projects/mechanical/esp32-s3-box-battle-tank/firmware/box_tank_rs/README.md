# BOX tank 4WD firmware in Rust (ESP-IDF)

The 4WD drive firmware ([../box_tank_4wd](../box_tank_4wd/)) ported to Rust on
ESP-IDF, for the ESP32-S3-BOX-3 on its DOCK. It keeps the same pins, Wi-Fi
network, phone page (read straight from `../box_tank_4wd/page.h`), WebSocket on
port 81, 300 ms failsafe, soft start, saved settings and RC522 reader. It is set
for the L298N (`const L298N: bool = true;` in `src/drive.rs`).

Not ported: mDNS (`boxtank-xx.local`). On home Wi-Fi, open the tank by the IP
address the serial log prints.

> Status, Dec 26 2026: **flashed and booting on the BOX-3.** The boot log shows
> the self-test passing, the HTTP server up and BoxTank-EA on 192.168.4.1. A
> Wi-Fi scan from the PC sees it as WPA2-Personal on channel 1. Not yet tried
> from a phone, and not driven with motors.

## How it's built

| File | Does |
|---|---|
| `src/main.rs` | Start-up: motors braked, Wi-Fi, HTTP, threads |
| `src/drive.rs` | Motors, drive maths, and the 10 ms drive loop (the settings to tune are at the top) |
| `src/ws.rs` | The phone's WebSocket on port 81 |
| `src/web.rs` | The page, settings (checked, kept in NVS) and `/card` |

Each part runs on its own, so a slow or hostile network client can't keep the
motors running:
- **The drive loop runs alone on the main task.** It only reads the latest
  command, so the 300 ms failsafe always brakes in time. If the loop ever
  stalls for 2 s, the **task watchdog** resets the chip, and the motors are
  braked again at boot.
- **The WebSocket has its own thread.** A phone that goes silent for 2 s is
  dropped, and the newest phone takes over.
- **ESP-IDF's HTTP server** runs the page and settings in its own task.
- **An `aux` thread** reads the RC522 and rejoins home Wi-Fi if it drops.

## Errors

There's no try/catch in Rust: errors are values (`Result`), passed up with `?`
and handled where something sensible can be done. Nothing in the firmware can
panic while running (no `unwrap`, `expect` or `assert`):
- **Start-up** (`run()` in main.rs): any error is logged, then the chip restarts
  after 3 s. The motors are braked before anything else starts.
- **Self-test fails:** the motors stay braked, the error repeats in the log every
  5 s, and nothing else starts. No restart loop.
- **While running:** each thread handles its own errors and carries on. A motor
  error is logged once, a dropped phone just disconnects, a failed save tells the
  phone "Could not save". Locks use `lock()`, which never panics.
- **If a thread dies anyway,** its commands stop arriving and the failsafe brakes
  within 300 ms. If the drive loop itself stalls, the watchdog resets the chip.
- `cargo clippy` is clean.

## Security

- **Tank Wi-Fi password:** WPA2. The default `battle123` is public (it's in this
  repo), so set your own in the page's settings (8 to 63 characters). The serial
  log warns while the default is in use and never prints a saved password.
- **Settings are POSTed** in the request body, never in the URL, and every field
  is checked (lengths, WPA rules, http/https camera address) before it's saved.
  `/cfg` never sends a password back.
- **Other websites can't drive it or change it.** A WebSocket or settings POST
  from a page on another site (the Origin header) is refused. That stops a web
  page the phone happens to open from reaching `192.168.4.1`.
- **Not covered:** when the tank is also on your home Wi-Fi, anyone on that
  network can open the page and drive it. Leave home Wi-Fi empty if that matters.

Worth adding on the hardware side: a 10 kΩ pull-down from each of ENA and ENB to
GND. It keeps the motors off during the instant after a reset, before the
firmware drives the pins (most L298N boards have no resistor there).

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
| Flash | 16 MB, GigaDevice (read by espflash and the bootloader) |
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
(a 3 MB app; this firmware is 1.1 MB) and opens the serial monitor. The first build compiles ESP-IDF and
takes about 10 minutes.

Three things that look odd but are needed:
- **The build goes to `C:\bt`** (`.cargo/config.toml`). esp-idf-sys refuses a
  target path longer than 10 characters on Windows.
- **`CARGO_WORKSPACE_DIR` in `.cargo/config.toml`.** With the target folder moved,
  embuild can't find this folder and silently ignores `sdkconfig.defaults`. Then
  the main task gets 3.5 KB of stack and the log goes to the wrong port. After
  changing `sdkconfig.defaults`, run `cargo clean --release -p esp-idf-sys` so
  it's applied.
- **`libc` is held at 0.2.191** (and `rustix` at 1.1.4) in `Cargo.lock`. libc
  0.2.192 dropped `flock` for ESP-IDF targets, which breaks esp-idf-sys 0.39's
  build. Don't run a plain `cargo update` until esp-idf-sys has caught up.

Versions used: esp-idf-svc 0.54.2, esp-idf-hal 0.48.0, esp-idf-sys 0.39.0,
mfrc522 0.8.0, rustc 1.97 (esp), cargo-espflash 4.7.0.
