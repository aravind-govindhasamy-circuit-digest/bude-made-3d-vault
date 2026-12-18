# BOX Tank: 4WD chassis variant (Dec 18, 2026)

A second way to build the tank, using the old 4WD acrylic chassis from the
office instead of the printed hull and tracks. **Nothing old is removed:** the
printed two-track version (N20 motors, `cad/`, `stl/`, BUILD.md, PARTS.md
"Must buy") stays exactly as it was. Pick whichever you build first.

> Not built, not wired and not run on hardware. The firmware has **not been
> compiled** yet (no ESP32 toolchain on the build machine on Dec 18). Sizes
> below are estimates from your photo, not measurements.

## What you have

| Part | From | Notes |
|---|---|---|
| 4WD smart car chassis: 2 clear acrylic plates, brass standoffs, 4 yellow TT gear motors, 4 x 65 mm rubber wheels | Office | About 26 cm long and 15 cm wide at the bumpers (my estimate, scaled from the 65 mm wheels in your photo; a shop lists this kit as 26 cm). The motors are already wired with red/black leads |
| RFID-RC522 reader | Office | 3.3 V only. 8-pin header: SDA, SCK, MOSI, MISO, IRQ, GND, RST, 3.3V |
| ESP32-S3-BOX-3 + DOCK, Mi power bank, ESP32-P4 camera | Yours | Same as the printed tank |
| TB6612FNG x 2 | Buy (one more than the printed tank) | Your choice over the L298N: the L298N loses about 2 V, which leaves too little from a 5 V bank |

## How it drives

Skid steer, like a tank: both left wheels turn together and both right wheels
turn together. Each side gets its own TB6612, one motor per channel, so no
channel ever carries two motors.

The trick that saves pins: on each TB6612 the A and B inputs are wired
together. So one set of 3 GPIOs runs the whole left side and another 3 run the
right side. That's 6 GPIOs for 4 motors, the same 6 the printed tank uses, and
the firmware still sees one "left" and one "right" motor.

Your pasted pin map was for an ESP32 DevKit with 12 free motor pins. The BOX-3
only gives us the DOCK's two Pmod headers, so that map can't be used here.

## Free pins on the BOX-3 DOCK

From Espressif's DOCK pin picture and the esp-box-3 BSP (`esp-bsp`, file
`bsp/esp-box-3/include/bsp/esp-box-3.h`):

- **Free:** 9, 10, 11, 12, 13, 14, 21, 38, 39, 40, 41, 42 (12 pins).
- 40 and 41 are marked "intended for I2C" with **no pull-ups fitted**, so on
  the plain DOCK they are free pins.
- **Never use:** 19 and 20 (USB, used for flashing), 43 and 44 (serial, prints
  boot text).

## Pin table (4WD variant)

| DOCK GPIO | Header (Espressif label) | Goes to | Notes |
|---|---|---|---|
| 10 | J5 (PMOD2) | Left TB6612 **PWMA and PWMB** | Left side speed |
| 11 | J5 (PMOD2) | Left TB6612 **AIN1 and BIN1** | Left direction |
| 12 | J5 (PMOD2) | Left TB6612 **AIN2 and BIN2** | Left direction |
| 13 | J5 (PMOD2) | Right TB6612 **PWMA and PWMB** | Right side speed |
| 14 | J5 (PMOD2) | Right TB6612 **AIN1 and BIN1** | Right direction |
| 21 | J2 (PMOD1) | Right TB6612 **AIN2 and BIN2** | Right direction |
| 9 | J5 (PMOD2) | RC522 **SDA** (chip select) | |
| 40 | J2 (PMOD1) | RC522 **SCK** | |
| 41 | J2 (PMOD1) | RC522 **MOSI** | |
| 42 | J2 (PMOD1) | RC522 **MISO** | |
| 38 | J2 (PMOD1) | 1 k to S8050 base (IR LED) | Battle, later. Same circuit as BUILD.md |
| 39 | J2 (PMOD1) | TSOP38238 OUT | Battle, later. Same circuit as BUILD.md |
| 3V3 | either header | Both TB6612 **VCC and STBY**, RC522 **3.3V** and **RST** | STBY tied high keeps both drivers on |
| GND | either header | Both TB6612 GND, RC522 GND, bank pigtail GND | One common ground |

All 12 free pins are used.

### What had to be dropped

- **WS2812B lamps:** their pin (9) now goes to the RC522. Lives still show on
  the BOX screen once the battle milestone is done.
- **Turret servo on 42:** 42 is now RC522 MISO. The turret was fixed anyway.
- **RC522 RST and IRQ:** RST goes to 3V3 (the library does a soft reset
  instead) and IRQ isn't needed.

If you want the lamps back later, there is a way to free 2 pins: tie each
TB6612's PWM inputs to 3V3 and send the speed PWM on the IN pins instead.
That changes the firmware's motor code, so it isn't done here.

## Wiring, step by step

Power off (motor switch off, bank unplugged) while you wire.

**Motors to drivers**
1. Left TB6612: front-left motor to **AO1/AO2**, rear-left motor to **BO1/BO2**.
2. Right TB6612: front-right motor to **AO1/AO2**, rear-right motor to **BO1/BO2**.

**Logic (from the DOCK)**
3. On the left TB6612, join PWMA to PWMB with a short wire, AIN1 to BIN1, and
   AIN2 to BIN2. Do the same on the right TB6612.
4. Run one jumper from each joined pair to its DOCK GPIO, as in the table.
5. 3V3 from the DOCK to VCC and STBY on both drivers.

**Motor power (from the bank)**
6. Bank USB-A port 1 to the DOCK USB-C (powers the BOX), as before.
7. Bank USB-A port 2 to the USB pigtail: red (5 V) through the SS12D00 motor
   switch to **VM** on both drivers; black to **GND** on both drivers.
8. One 1000 uF capacitor across VM and GND on each driver, stripe to GND.
9. A jumper from a DOCK GND pin to a driver GND, so everything shares ground.

**RC522**
10. RC522 3.3V and RST to DOCK 3V3, GND to GND, then SDA/SCK/MOSI/MISO to
    9/40/41/42. Never give the RC522 5 V.

**Before power on:** check nothing touches GPIO 19, 20, 43 or 44, and that VM
goes to the bank's 5 V and never to the DOCK's 3V3.

## Where things sit (no printing needed)

The kit's plates are full of holes, so everything mounts with M3 screws,
standoffs, zip ties or foam tape:

- **Lower plate (between the plates):** the power bank in the middle, both
  TB6612 boards near the motors, the motor switch at the back edge.
- **Top plate:** the BOX on its DOCK at the back, screen facing back toward
  you, held with foam tape and a zip tie; the P4 camera at the front.
- **RC522:** your choice of what a card does decides this. For cards tapped by
  hand, tape it on top. For tags on the floor (for example power-ups on the
  arena), screw it under the front of the lower plate, antenna side down,
  about 1 to 2 cm above the floor; these readers only reach a few cm.
- **IR (later):** LED on the front bumper pointing forward, TSOP on the top
  plate so hits from any side reach it.

## Firmware

[firmware/box_tank_4wd](firmware/box_tank_4wd/) is the drive firmware from
[firmware/box_tank](firmware/box_tank/) (kept unchanged) with:

- The same six motor pins, now each driving two TB6612 inputs.
- `MIN_DUTY` 350 and a gentler ramp (0 to full in about 0.4 s) so four TT
  motors starting together don't pull the bank down and restart the BOX.
  Tune both on the bench.
- RC522 support in `rfid.h` (needs the `MFRC522` library, 1.4.x, by
  GithubCommunity; PlatformIO fetches it). At start the serial port prints the
  reader's version byte. Each new card prints its ID, and
  `http://192.168.4.1/card` shows the last one.

First test (after BENCH-TEST.md's checks, wheels off the table):
1. Serial shows `RC522: version 0x..`. 0x00 or 0xFF means no reader: check
   the 4 SPI wires and 3.3 V.
2. Tap a card: `card: ...` prints.
3. Push the stick forward: all four wheels should turn forward. If one wheel
   on a side turns backwards, swap **that motor's two wires** at its driver
   (both wheels on a side share pins, so the code can't flip just one). If a
   whole side is backwards, set `INVERT_LEFT` or `INVERT_RIGHT`.

## 3D model of the chassis

You asked me to find this chassis's 3D model online and add it here. I
couldn't add one:

- My build machine can't reach GrabCAD, Thingiverse or Printables, so I
  couldn't download from them.
- None of the pages I could read shows a licence that lets us copy the files
  into this repo, which is public.

Closest matches, for you to download yourself as a reference:

| Model | Site | What it is | Licence |
|---|---|---|---|
| [4wd Smart Car Chassis Robot Kit](https://www.cadcrowd.com/3d-models/4wd-smart-car-chassis-robot-kit) by Mohammed AlSayed AlManzalawy | Cad Crowd | A laser-cut 4WD smart car chassis kit (SolidWorks tag). Looks like this kit type; I couldn't see its files | Not stated on the page |
| [Arduino Robot Car Chassis 4WD](https://www.thingiverse.com/thing:2151514) by sb43201 | Thingiverse | A 3D-printable stand-in for the acrylic kits, not the kit itself | Page wouldn't open for me |

If you download one and its licence allows sharing, put it in a new
`reference-model/` folder here with the source link and licence beside it.

## Not checked

- Chassis size: estimated from the photo.
- TT motor current on 5 V and how much the bank gives per port: check the
  bank's label. If the BOX restarts when you start driving, lower the speed
  slider or make `RAMP_STEP` smaller (smaller = gentler start).
- DOCK header pin order on your board: go by Espressif's printed GPIO labels.
- Firmware: not compiled and never run. `rfid.h` was syntax-checked against
  the MFRC522 library's own header only.
- What a card does in the game: not decided.
