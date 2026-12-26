# ESP32-S3-BOX Battle Tank: plan

Status: **milestone 1 firmware written** ([firmware/box_tank](firmware/box_tank/), drive only,
compiles, not run on hardware). Bench steps: [BENCH-TEST.md](BENCH-TEST.md). 3D models in
[cad/](cad/) with STLs in [stl/](stl/), parts with buy links in [PARTS.md](PARTS.md), and a
step-by-step build and wiring guide in [BUILD.md](BUILD.md) (Dec 16). Nothing printed yet. The older
[ESP32 Mini Battle Tank](../esp32-mini-tank/) (ESP32-C3 SuperMini) stays as it
is; this is a separate, bigger tank built around the ESP32-S3-BOX-3, the same
board as the [S3-BOX 6WD rover](../esp32-s3-box-6wd-car/).

**Second option, added Dec 18:** an old 4WD acrylic chassis from the office
(4 TT motors, 65 mm wheels) with 2 x TB6612 and an RFID-RC522. Plan, pin table,
wiring and firmware: [CHASSIS-4WD.md](CHASSIS-4WD.md) and
[firmware/box_tank_4wd](firmware/box_tank_4wd/). Everything below is still the
printed two-track tank and stays as it is.

The no-3D-print rule (Dec 16) is lifted for this tank only, at your ask for 3D
models, motor mounts and screw places.

## What it is

A two-track battle tank with the ESP32-S3-BOX-3 on its DOCK as the brain and
the "face" of the tank. You drive it from your phone over Wi-Fi, it fires an
IR shot, and it takes hits from other tanks. The BOX-3's own screen, speaker
and mics make it more than the mini tank:

- **Screen:** lives as hearts, a hit flash, the Wi-Fi name and a QR code to
  join, and a "game over" face.
- **Speaker:** fire, hit and destroyed sounds.
- **Mics (phase 2):** short voice commands like "fire", "lights on" and
  "start battle". Not for steering (too slow, and motor noise gets in).
- **IMU:** stops the motors if the tank flips over.
- **Touch:** tap the screen to respawn or start a match.

It uses the same IR shot code as the mini tank, so the two tanks can fight
each other.

## Board facts (checked against Espressif's docs)

Sources:
- [ESP32-S3-BOX-3 hardware overview](https://github.com/espressif/esp-box/blob/master/docs/hardware_overview/esp32_s3_box_3/hardware_overview_for_box_3.md)
- [esp-box-3 BSP pin list](https://components.espressif.com/components/espressif/esp-box-3/api)

The board:
- **Module:** ESP32-S3-WROOM-1, 16 MB flash, 16 MB octal PSRAM.
- **Display:** 2.4" 320x240 SPI touch screen.
- **Audio:** 2 digital mics and 1 speaker.
- **Other:** 3-axis gyro and accelerometer, 3 buttons, one USB-C port.

The **BOX-3-DOCK** has two Pmod-compatible headers with 16 GPIOs and 3.3 V. It
also has a USB-A host port, and a USB-C port that is **5 V input only**. Neither
the BOX-3 nor the DOCK has a battery. Only the SENSOR dock holds an 18650.

GPIOs the BOX-3 uses inside (don't wire to these):

| Use | GPIO |
|---|---|
| LCD CS / DC / DATA / CLK / RST | 5 / 4 / 6 / 7 / 48 |
| LCD backlight | 47 |
| Touch interrupt | 3 |
| I2C (audio chips, touch, IMU) SCL / SDA | 18 / 8 |
| I2S MCLK / BCLK / WS / DOUT / DIN | 2 / 17 / 45 / 15 / 16 |
| Speaker amp enable | 46 |
| Mute button / mute status | 1 |
| Config (BOOT) button | 0 |
| USB D+ / D- | 20 / 19 |

DOCK Pmod pins (BSP names):

| Header | IO1 | IO2 | IO3 | IO4 | IO5 | IO6 | IO7 | IO8 |
|---|---|---|---|---|---|---|---|---|
| PMOD1 | 42 | 20 (USB D+) | 39 | 40 (DOCK I2C SCL) | 21 | 19 (USB D-) | 38 | 41 (DOCK I2C SDA) |
| PMOD2 | 13 | 9 | 12 | 44 (UART RX) | 10 | 14 | 11 | 43 (UART TX) |

What that means for us:
- **Never use 19 and 20.** They are the USB lines you flash and debug through.
- **Leave 43 and 44 alone.** They are the serial port, which prints boot text.
- **9 and 11 to 14 are free on the DOCK.** They are SD-card pins only on the
  SENSOR dock.
- **That leaves 12 pins for us:** 9, 10, 11, 12, 13, 14, 21, 38, 39, 42, and
  40/41 if we don't need the DOCK's I2C.

## Choices and why

| Choice | Pick | Why |
|---|---|---|
| Brain | ESP32-S3-BOX-3 on the plain DOCK | It has the pin headers. The SENSOR dock has no free header, and its radar takes GPIO 21 |
| Motors | 2x N20 metal gear, 6 V, about 150 to 200 RPM | The tank is heavier than the mini, so it needs more torque and less speed. One motor per track |
| Driver | TB6612FNG | Same as the rover, so it's the same wiring habit. 1.2 A continuous per channel (rover README), with one N20 per channel |
| Power | Your power bank, 5 V, like the rover (decided) | One battery feeds the BOX, motors, IR and lamps. You already have the parts and know it works. Option B is below |
| IR | 940 nm LED through an S8050 transistor, plus a TSOP38238 receiver | Same shot code as the mini tank |
| Lamps | 2 to 3 WS2812B on one data pin | Life and hit lights. Same part and pin as the rover's headlights |
| Control | Phone web page from the BOX's own Wi-Fi | Same idea as both earlier projects. No remote hardware |

**Power option B (not chosen; kept for later):** two 18650 cells (2S, 7.4 V) with a 2S BMS, a 5 V 3 A buck
to the DOCK USB-C, and motors on 7.4 V through the TB6612 (VM up to 13.5 V).
That's faster and lets the firmware read the battery. It's more parts, and it
needs 12 V-class N20s or care with the 6 V ones.

## Size and layout (in words)

The BOX-3 on its DOCK is the biggest part. Your rover allows about 65 mm of
width for it. Measure yours and set it in the CAD before printing (BUILD.md step 2).

As drawn in [cad/box_tank.scad](cad/box_tank.scad) (Dec 16):

- **Size:** about 192 mm long over the tracks (barrel sticks out about 20 mm
  more) and 140 mm wide. Hull 193 x 90 mm, inside 82 mm wide.
- **Hull:** open-top box. The power bank lies flat on the floor, ports to a
  window in the back wall. The deck is the lid (5 x M3x10).
- **Motors:** at the **front**, one N20 per side, gearbox pocketed in the side
  wall and clamped by a printed cap (2 x M3x10 each), driving the front
  sprockets straight off the shaft.
- **Wheels:** rear idler (two holes, 3 mm apart, for track tension), 5 road
  wheels and 2 top rollers per side, each on a printed sleeve with an M3x25
  and a trapped nut. The sleeves hold the wheels about 9 mm out from the wall
  so the 24 mm track runs clear of the hull.
- **BOX-3:** cradle on the deck at the back, screen facing the rear, leaning
  back 15 degrees. DOCK cables drop through a slot under it.
- **TB6612:** on a zip-tie pad on the deck, under the turret (most clone
  boards have no mounting holes).
- **Turret (fixed):** IR LED in a 26 mm barrel, TSOP in a mast at the back of
  the roof with its dome up, camera strapped on the roof in front of it.
- **Tracks:** 10 mm pitch links, 40 per side, 1.75 mm filament pins.
- **Weight:** the BOX sits high at the back. Check it doesn't tip on a ramp.

## Parts (one tank)

Prices are rough estimates in INR from earlier lookups and typical ranges, not
quotes. You already have a BOX-3 + DOCK for the rover; a second one is only
needed for a second BOX tank.

| Part | Qty | ₹ (est) | Notes |
|---|---|---|---|
| ESP32-S3-BOX-3 with DOCK | 1 | have | Yours |
| N20 6 V metal gear motor, 150 to 200 RPM, 3 mm D shaft | 2 | 300 to 500 | |
| TB6612FNG module | 1 | 100 to 200 | |
| Mi Power Bank 10000 mAh (or the one you have) | 1 | have | Option A |
| Short USB-A to USB-C cable | 1 | 100 | Bank to DOCK |
| Old USB-A cable, cut | 1 | have | Bank to motor bus, IR, lamps |
| 1000 uF 10 V + 100 uF 10 V capacitors | 1 + 1 | 20 | Across TB6612 VM, and at the IR LED |
| TSOP38238 IR receiver | 1 | 100 to 140 | VS1838B clones about ₹20 |
| 5 mm 940 nm IR LED + S8050 + 68 R + 1 k | 1 set | 15 | |
| WS2812B modules + 330 R | 3 + 1 | 60 to 90 | |
| Small slide switch on the 5 V pigtail | 1 | 10 | So you don't have to unplug cables |
| Dupont jumpers for the Pmod headers, M3 screws, foam tape | | 80 | |
| Filament for hull, tracks, turret | about 400 g (1 kg spool) | 700 to 1,000 | Shop links and checked prices: [PARTS.md](PARTS.md) |
| **Total, not counting the BOX-3 and bank** | | **about ₹1,100 to 1,700** | Estimate |

## Wiring (DOCK Pmod to parts)

| DOCK GPIO | Header | Goes to | Notes |
|---|---|---|---|
| 10 | PMOD2 IO5 | TB6612 PWMA | Left track speed |
| 11 / 12 | PMOD2 IO7 / IO3 | AIN1 / AIN2 | Left direction |
| 13 | PMOD2 IO1 | PWMB | Right track speed |
| 14 / 21 | PMOD2 IO6 / PMOD1 IO5 | BIN1 / BIN2 | Right direction |
| 3V3 | Pmod | STBY and VCC | Tie STBY high, as on the rover |
| 38 | PMOD1 IO7 | 1 k to S8050 base | IR LED: 5 V, then 68 R, then the LED, then the S8050 to GND. About 50 mA pulses |
| 39 | PMOD1 IO3 | TSOP38238 OUT | TSOP on 3V3, with 100 R + 4.7 uF filter |
| 9 | PMOD2 IO2 | 330 R to first WS2812B DIN | Chain the others |
| 42 | PMOD1 IO1 | free | Later: turret servo, if you want one |
| GND | Pmod | common ground | BOX, TB6612, bank pigtail, TSOP, lamps |

- These are the motor pins your rover already uses, so the same harness habit works.
- TB6612 VM and the lamps' 5 V come from the cut USB pigtail, with the
  1000 uF across VM.

## Firmware approach

- **Toolchain:** Arduino-ESP32 core 3.x/4.x (the same as both earlier
  projects). Board settings: ESP32S3 Dev Module, 16 MB flash, OPI PSRAM.
  PlatformIO with the pioarduino platform, like the other folders.
- **Drive:** take the mini tank's code as the base. That's its WebSocket
  joystick page, the 300 ms "no command means stop" check, the IR shot code,
  lives, stun and shield. Swap its pins and its DRV8833 drive for TB6612 pins
  and PWM. Add the rover's soft start (ramp) to protect the power bank.
- **Screen:** draw with a display library set to the BSP's pins above. Show
  hearts, hit flash, Wi-Fi name and a QR code. Keep it light so it doesn't
  slow the drive loop.
- **Sound:** short WAV clips from flash through I2S. The amp enable is on GPIO 46.
- **Voice (phase 2):** Arduino's built-in ESP_SR library (present in the core
  4.0.0 I have) does a wake word plus English commands. It needs the
  `esp_sr_16` partition on 16 MB flash.
- **Audio chips:** the BOX-3's mic and speaker go through audio chips set up
  over I2C (GPIO 8/18). The Arduino examples don't do that for the BOX-3, so
  sound and voice are the riskiest part. If Arduino gets painful, move to
  ESP-IDF with Espressif's esp-box-3 BSP, which sets all of it up.
- **IMU:** if the tank is upside down for a second, the motors stop.

## Battle rules

The same as the mini tank:
- 3 lives.
- 1 s between shots.
- After a hit: 0.7 s stun, then 2 s shield.
- Tap the screen or the phone's R button to respawn.

The same IR code means a BOX tank and a mini tank can fight.

## Things that won't work, or need care

- **SENSOR dock:** no free header, and its radar takes GPIO 21. Use the plain
  DOCK.
- **GPIO 19/20:** these are USB. Wiring them breaks flashing.
- **GPIO 43/44:** serial boot text would twitch a motor at power-on.
- **Lamp data:** the 3.3 V signal into 5 V WS2812B is below spec. If the first
  lamp flickers, add a 74AHCT125 (as noted in the rover).
- **Power bank auto-off:** some banks shut off at low current. Use the bank's
  low-current mode, like on the rover.
- **TB6612 stall:** a stalled N20 is well under the TB6612's 1.2 A per
  channel, so one motor per channel is safe.
- **Wi-Fi when two BOX tanks fight:** give each tank its own SSID and Wi-Fi
  channel by ID, like the mini tank.
- **Not tested:** nothing here has run on hardware. The plan is checked only
  against Espressif's published pin list.

## Camera: your ESP32-P4 camera board

You have an ESP32-P4 camera board, so it replaces the rover's XIAO.

What Espressif's [ESP32-P4-EYE user guide](https://docs.espressif.com/projects/esp-dev-kits/en/latest/esp32p4/esp32-p4-eye/user_guide.html) says:
- The ESP32-P4 has no radio of its own. Wi-Fi comes from an ESP32-C6-MINI-1U
  module on the board.
- 2 MP MIPI-CSI camera with manual focus.
- 1.54" 240x240 screen.
- USB-C 5 V power, and an optional Li-ion battery connector (charges over USB).
- A 2x10 pin header.
- That page lists the P4-EYE as end of life. Boards with v3.x chips use the
  ESP32-P4X-EYE guide instead.

**It has its own stream (your word, Dec 16), so no camera firmware is needed.**
The drive page shows it:

- **Camera panel:** the page draws the camera's stream behind the joystick.
  You type the stream address once in the gear menu, and the BOX saves it.
  If the stream drops, the page retries every 3 s. A broken camera never
  affects driving, because drive commands go over their own WebSocket.
- **One network:** the phone has to reach both the BOX and the camera. Pick
  one of these:
  1. **Camera joins the tank's network** (best range, no router): if the
     camera's settings let you pick its Wi-Fi, join `BoxTank-XX` /
     `battle123`. Then set the stream address to the camera's IP on that
     network, for example `http://192.168.4.x/...`.
  2. **Everything on your home Wi-Fi:** in the gear menu, enter your home
     Wi-Fi name and password. The BOX restarts and joins it, and keeps its
     own network too. Put the phone on home Wi-Fi and open
     `http://boxtank-XX.local` or the IP the gear menu shows. Range is then
     your router's range.
- **Stream format:** the page works with a plain MJPEG stream (shown in an
  `<img>`). If the camera's stream is a web page or RTSP instead, it won't
  show, and we'll need its exact address format.
- **Power:** the camera is never wired into the tank's circuit (your rule,
  Dec 26). It runs on its own Li-ion battery and only talks to the phone over
  Wi-Fi; the bank's two USB-A ports feed the DOCK and the motors.

## Milestones

1. **Drive (done in code, needs your bench test):** phone joystick, STOP,
   speed slider, brake on 300 ms signal loss, soft start.
   - Code: [firmware/box_tank](firmware/box_tank/).
   - Test steps: [BENCH-TEST.md](BENCH-TEST.md).
2. **Battle:** IR shot and hits (same code as the mini tank), plus lives on
   the BOX screen and sounds on the speaker.
3. **Camera:** done in code: the P4's own stream shows on the drive page (address set in the gear menu).
4. **Extras:** flip stop from the IMU, then voice commands.

The turret is **fixed for now**. A servo on GPIO 42 can come later if you want
one.

## Decided (Dec 16)

- **Power:** your power bank.
- **Brain:** the BOX-3 you have.
- **Camera:** your ESP32-P4 camera board.
- **Priority:** "the rover must move", so driving comes first.

Still open:
- Your camera's exact stream address and format (MJPEG or not).
- Whether the turret should turn.

## Added Dec 18: 4WD chassis variant

- You found an old 4WD acrylic chassis (4 TT motors) and an RFID-RC522 at the office.
- **Driver:** 2 x TB6612 (your pick over an L298N, which loses about 2 V on a 5 V bank).
- **Pins:** the same 6 motor GPIOs (each now drives two TB6612 inputs), RC522 on
  9/40/41/42, IR on 38/39. The WS2812B lamps and the GPIO 42 servo idea are dropped
  for this variant, as all 12 free pins are used.
- **Option B (Dec 18, your ask):** your 2 L298N boards fed about 8 V from an XL6009 boost module (₹79, Tomson
  Electronics) instead of buying TB6612s. Same 6 pins; set `MOTOR_DRIVER_L298N` to 1 in the firmware.
- **Option C (Dec 18, your ask):** the same 2 L298N boards on 9 V straight from your Portronics Luxcell
  Bind 20k's built-in USB-C cable through a USB-C PD trigger board, no booster. The BOX stays on the bank's
  USB-A port. Same 6 pins and firmware setting as option B. Picture: [wiring-4wd-l298n-pd9v.svg](wiring-4wd-l298n-pd9v.svg).
- Details: [CHASSIS-4WD.md](CHASSIS-4WD.md). Still open: what an RFID card does in the game.
