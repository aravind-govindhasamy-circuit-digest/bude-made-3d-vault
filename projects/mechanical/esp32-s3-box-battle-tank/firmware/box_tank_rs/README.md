# BOX tank 4WD firmware in Rust (ESP-IDF)

Drive firmware for the ESP32-S3-BOX-3 on its DOCK, in Rust on ESP-IDF. The tank
**only takes commands**: the Rover Arcade game in Jetson_Projects
(`04_autonomous_rover/game/rover_arcade.py`) drives it over the office Wi-Fi.
There's no phone page, no settings page and no network of its own. It is set for
the L298N (`const L298N: bool = true;` in `src/drive.rs`).

The tank speaks the same HTTP protocol as the Grid rover, so the game needs no
special code for it, only `--rover http://<box-ip>`. The BOX screen shows the
IP address.

> Status, Dec 26 2026: **flashed and running on the BOX-3.**
> - The self-test passes, the screen comes on, and the BOX joins the office Wi-Fi
>   with DHCP (192.168.0.12 that day).
> - From the laptop, `/status` and `/cmd` answer.
> - At the game's traffic rate (10 requests a second each way, 15 s), no request
>   failed. Median reply about 90 ms, worst 125 ms; the game allows 400 ms.
> - Rover Arcade ran on the laptop against it with `--camera none` and connected
>   with no safety stop reasons.
> - **Not yet driven with motors.**

## Run the game (laptop or Jetson)

```
cd Jetson_Projects/04_autonomous_rover
python game/rover_arcade.py --rover http://192.168.0.12 --camera none
```

Then open `http://localhost:8095/` (or `http://<jetson-ip>:8095/` when it runs on the Jetson).
- **`--camera none`:** drive only. There's no picture, so there's no YOLO person
  stop and no ArUco targets. Keep the wheels off the floor, or drive slowly
  with a hand on the page's E-STOP.
- **With the P4-EYE on the turret:** pass `--camera http://<p4-eye-ip>/frame?w=640`
  instead. On the Jetson, leave out `--no-yolo` so it stops for people.
- **Speed:** the default cap of 0.15 m/s gives about two-thirds power on this
  tank. `--max-speed 0.35` gives full power.
- **Manual mode only:** auto mode needs a taught route and real odometry, and
  this tank has neither.

## Protocol

| Request | Body / reply |
|---|---|
| `POST /cmd` | `{"cmd":"vel","v":0.2,"w":-30,"hold":1}`: v m/s (forward +), w deg/s (counter-clockwise = left +). Clamped to 0.35 m/s and 60 deg/s. |
| `POST /cmd` | `stop` or `{"cmd":"stop"}`: brake now. |
| `GET /status` | `{"x","y","yaw","v","w","l","r","fs","card","rst","up","errors","name"}` |

- **Hold:** every command holds for 0.5 s, the Grid rover's hold time. Without a
  new one the motors brake. The game sends one every 100 ms.
- **Bad requests:** 400 (bad command), 413 (over 256 bytes), 403 (from a browser
  page; see Security).
- **`/status` fields:**
  - `x`, `y`, `yaw`: a pose estimate in metres and degrees, worked out from the
    commanded speed (no encoders). It is not measured.
  - `l`, `r`: motor power in %.
  - `fs`: true while braked for lack of commands.
  - `rst`: why the chip last restarted.
  - `up`: seconds since that restart.
  - `errors`: the last 10 warnings and errors from the firmware's own log, each
    as `"<up>s <level> <message>"`, oldest first. An empty list means none since
    the restart. Open `http://<box-ip>/status` in a browser to read them without
    the USB cable.
  - No `bv` and no `imu`: there's no battery reading and the IMU isn't read
    yet. Rover Arcade skips both checks when they're missing. The 3D tank
    battle's Real Rover button (`rover_sim_3d.py`) skips the battery check and
    reports "no battery reading".

## The screen

| Line | Shows |
|---|---|
| 1 | Tank name, `BoxTank-EA` |
| 2 | Wi-Fi name, or `joining ...` / `can't join ...` (red) |
| 3 | **IP address** (yellow): the one to give `--rover` |
| 4 | `Game driving` / `connected, stopped` / `no commands` |
| 5 | Motor power L and R in % |
| 6 | RFID card, `none yet` or `no reader` |
| 7 | `Last restart` (red when not a normal power-on or reset) |

The last line is for the restarts seen on the power bank:
- **BROWNOUT:** the supply dipped.
- **POWERON while driving:** the bank cut out completely.
- **PANIC / TASK_WDT:** a firmware fault.

The panel settings come from Espressif's esp-box-3 BSP 3.2.1. If the picture
looks mirrored or the colours inverted on your board, change `ROTATION` or
`INVERT` at the top of `src/screen.rs`.

## How it's built

| File | Does |
|---|---|
| `src/main.rs` | Start-up: motors braked, self-test, screen, Wi-Fi, HTTP, threads |
| `src/drive.rs` | Motors, drive maths and the 10 ms drive loop. The settings to tune are at the top. |
| `src/cmd.rs` | The game's `/cmd` and `/status` |
| `src/screen.rs` | The status screen |
| `src/secrets.rs` | Wi-Fi name and password. Gitignored: copy `secrets.rs.example`. |

Each part runs on its own, so network trouble can't keep the motors running:
- **The drive loop runs alone on the main task.** It only reads the latest
  command, so the 0.5 s hold always brakes in time. If the loop ever stalls for
  2 s, the **task watchdog** resets the chip, and the motors are braked again at
  boot.
- **ESP-IDF's HTTP server** takes the game's requests in its own task.
- **The screen has its own thread.** If it fails, it logs why and the tank keeps
  driving.
- **An `aux` thread** reads the RC522 and rejoins Wi-Fi if it drops.

## Errors

There's no try/catch in Rust: errors are values (`Result`), passed up with `?` and
handled where something sensible can be done. Nothing can panic at run time (no
`unwrap`, `expect` or `panic!`):
- **Start-up** (`run()` in main.rs): any error is logged, then the chip restarts
  after 3 s. The motors are braked before anything else starts.
- **Self-test fails:** the motors stay braked, the error repeats in the log every
  5 s, and nothing else starts. No restart loop.
- **While running:** each thread handles its own errors and carries on. A motor
  error is logged once, and a bad command gets a 400 with the reason.
- **A missing Wi-Fi name** stops the build, not the tank. That check is
  compile-time.
- `cargo clippy` is clean.

## Security

- **Wi-Fi credentials** are compiled in from `src/secrets.rs`, which git ignores.
  The password is never logged or shown.
- **Browser pages can't drive it.** A `POST /cmd` that carries an Origin header
  is refused. Browsers always send one from a web page, and the game's Python
  never does.
- **Not covered:** any program on the office network can send `/cmd`, as with
  the Grid rover.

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
| Tank ID | EA, from the Wi-Fi MAC: `BoxTank-EA`, `boxtank-ea` in the router's client list |

## Pins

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
| 4, 5, 6, 7, 47, 48 | BOX-3's own screen (inside the BOX) | DC, CS, MOSI, SCLK, backlight, reset |

The first eight rows are the DOCK's Pmod headers. Wiring picture:
[../../wiring-4wd-1x-l298n-5v.png](../../wiring-4wd-1x-l298n-5v.png).

## Build and flash

Needs: ESP-IDF v5.5.6 (`C:\Espressif\frameworks\esp-idf-v5.5.6`), Espressif's
Rust toolchain `esp` (installed with espup; `~/export-esp.ps1`), `ldproxy` and
`cargo-espflash`.

```powershell
copy src\secrets.rs.example src\secrets.rs   # then fill in the office Wi-Fi
.\flash.ps1 -Port COM9
```

`flash.ps1`:
- loads both environments
- builds in release
- flashes with `partitions.csv` (a 3 MB app; this firmware is 1.2 MB)
- opens the serial monitor

The first build compiles ESP-IDF and takes about 10 minutes.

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

Versions used:
- esp-idf-svc 0.54.2, esp-idf-hal 0.48.0, esp-idf-sys 0.39.0
- mipidsi 0.10.0, embedded-graphics 0.8.2, serde_json 1, mfrc522 0.8.0
- rustc 1.97 (esp), cargo-espflash 4.7.0
