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
| L298N x 2 (red boards) | Yours, on hand | Option B below: use these instead of buying TB6612s, with an XL6009 boost module in front of them |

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

## Option B: your 2 L298N boards + an XL6009 boost (added Dec 18)

Uses the two L298N boards you already have instead of buying TB6612s. The
L298N loses about 2 V inside, so on the bank's plain 5 V the motors would only
get about 3 V. A small XL6009 boost module raises the bank's 5 V to about 8 V
first, so the motors get about 6 V, the top of what TT motors are usually
rated for. Everything above (the TB6612 way) still stands; pick one.

**Wiring picture for option B:** [wiring-4wd-l298n.svg](wiring-4wd-l298n.svg)
(power bank, switch, XL6009, both L298Ns, the 4 motors, RC522 and the optional
IR parts). The older [wiring.svg](wiring.svg) is the printed tank with one TB6612.

![4WD wiring with L298N and XL6009](wiring-4wd-l298n.svg)

| | TB6612 (option A) | L298N + XL6009 (option B) |
|---|---|---|
| To buy | 2 x TB6612, about ₹262 | 1 x XL6009, ₹79 |
| Setting up | None | Set the XL6009 to 8 V **before** wiring the motors (needs a multimeter) |
| Heat and weight | Small, cool | Bigger boards with heatsinks, they get warm |
| Speed on the bank | Motors get about 4.5 V | Motors get about 6 V, so a bit faster |

### Power for option B

1. Bank USB-A port 1 to the DOCK USB-C, as before (the BOX stays on plain 5 V).
2. Bank USB-A port 2 to the cut USB cable: red through the SS12D00 switch to
   XL6009 **IN+**, black to **IN-**.
3. **Set the XL6009 output to 8 V before anything else is connected to it.**
   A new module can come set to anything up to its 35 V maximum. Turn the
   little brass screw on its blue trimmer while a multimeter reads OUT+ and
   OUT-. You don't have a meter, so either buy a basic digital multimeter or
   ask the shop to set it to 8 V for you. If the tank is too slow, 9 V is the
   most I'd go; that pushes the TT motors past their usual 6 V.
4. XL6009 **OUT+** to the **12V** (VMS) terminal on both L298N boards, **OUT-**
   to **GND** on both.
5. One 1000 uF capacitor across 12V and GND on each L298N, stripe to GND
   (the boards' own 220 uF capacitors stay).
6. A jumper from a DOCK GND pin to an L298N GND, so everything shares ground.

On each L298N:
- **Keep the 5V-EN jumper on** (the small jumper next to the 3-pin power
  terminal). With 8 to 9 V coming in, the board's own regulator then makes
  the 5 V the L298N chip needs.
- **Leave the "+5V" terminal empty.** Never connect it to the DOCK or the bank.
- **Pull off the ENA and ENB jumpers** (if fitted), so the BOX controls speed.

### Logic for option B (same 6 GPIOs)

| DOCK GPIO | Left L298N | Right L298N |
|---|---|---|
| 10 | ENA and ENB (joined) | |
| 11 | IN1 and IN3 (joined) | |
| 12 | IN2 and IN4 (joined) | |
| 13 | | ENA and ENB (joined) |
| 14 | | IN1 and IN3 (joined) |
| 21 | | IN2 and IN4 (joined) |

Motors: front motor of each side on **OUT1/OUT2**, rear motor on **OUT3/OUT4**.
The RC522 and IR pins don't change.

The BOX's 3.3 V signals are enough for the L298N's inputs: the L298 datasheet
counts anything from 2.3 V up as high.

### Firmware for option B

In `firmware/box_tank_4wd/box_tank_4wd.ino`, change
`#define MOTOR_DRIVER_L298N 0` to `1`. That:
- drops the motor PWM to 1 kHz, because the L298N is too slow for 20 kHz
  (you'll hear a faint whine while driving),
- raises the starting duty to 450 (a guess, tune it on the bench),
- brakes properly on stop. The L298N only brakes with EN held high; with EN
  low the wheels just coast.

### Current, roughly (my estimates, not measured)

Boosting 5 V to 8 V costs extra current from the bank: every 1 A the motors
take is close to 2 A out of the bank's USB port. Four TT motors cruising take
very roughly 1 A together, so about 2 A from the bank. When they start or push
against something, each can briefly want more than 1 A, which is more than
the XL6009 (4 A peak, 2.5 to 3 A steady on Tomson's page) or the bank port can
give. The firmware's soft start helps. If the BOX restarts or the bank cuts
out when you drive, lower the XL6009 to 7 V or keep the speed slider lower.

## Option C: your 2 L298N boards on 9 V straight from the bank, no booster (added Dec 18)

Your new bank, the Portronics Luxcell Bind 20k (POR 2255), can give 9 V by
itself. Its label (from your photo) lists for the **built-in USB-C cable**:
5 V 3 A, 9 V 2.22 A, 12 V 1.67 A; for the **USB-A port**: 5 V 3 A, 9 V 2 A,
10 V 2.25 A, 12 V 1.5 A; and **22.5 W total** across all outputs. A bank only
gives 9 V when the plugged-in device asks for it, so a small **USB-C PD trigger
board** does the asking and hands out 9 V on screw terminals. That replaces the
XL6009 and the cut USB cable. Options A and B above still stand; pick one.

**Wiring picture for option C:** [wiring-4wd-l298n-pd9v.svg](wiring-4wd-l298n-pd9v.svg).
The option B picture ([wiring-4wd-l298n.svg](wiring-4wd-l298n.svg)) and the
older [wiring.svg](wiring.svg) are kept as they were.

![4WD wiring with L298N on 9 V from the bank](wiring-4wd-l298n-pd9v.svg)

| | Option B (XL6009) | Option C (PD trigger, 9 V) |
|---|---|---|
| To buy | XL6009 ₹79 + a USB cable to cut | 1 x USB-C PD trigger board set to 9 V (price not checked) |
| Setting up | Set the XL6009 to 8 V with a meter | Pick 9 V on the trigger board (jumper, switch or pads; or buy a fixed 9 V one) |
| Motors get | About 6 V | About 7 V at full slider, about 6 V at 70% (estimate) |
| Bank current | About 2 A at 5 V (boost costs extra) | About 1 A at 9 V cruising (estimate) |

### Power for option C

1. **BOX:** bank **USB-A** port to the DOCK USB-C with a normal A-to-C cable
   (plain 5 V, as before).
2. **Motors:** bank's **built-in USB-C cable** into the trigger board's USB-C
   socket.
3. Set the trigger board to **9 V** before wiring the L298Ns. Most have a small
   jumper, slide switch or solder pads marked 5/9/12/15/20 V; some come fixed
   at one voltage. Check the marks on your board, and never pick 12 V or more.
4. Trigger **OUT+** through the SS12D00 switch (red wire only) to the **12V**
   (VMS) terminal on both L298N boards. Trigger **OUT-** to **GND** on both.
5. One 1000 uF capacitor across 12V and GND on each L298N, stripe to GND.
6. A jumper from a DOCK GND pin to an L298N GND, so everything shares ground.

On each L298N, the same as option B: **5V-EN jumper on**, **"+5V" terminal
empty**, **ENA and ENB jumpers off**. Logic pins (10/11/12 left, 13/14/21
right), motors (front on OUT1/OUT2, rear on OUT3/OUT4) and IR pins are all the
same as option B. The option C picture leaves the RC522 out (Dec 18); the
firmware runs fine without it and just prints "no reader found" at boot.

**If 9 V drops out.** Many banks switch every port back to 5 V when two things
are plugged in at once. If the trigger board's LED or the tank's speed shows
it falling back to 5 V when the BOX is also plugged in, use only the built-in
USB-C cable: feed the BOX from the 9 V side through your XL4016 step-down set
to 5 V (into a USB-C lead to the DOCK). The XL4016 has to be set to 5 V with a
meter once, before the BOX goes on it. Try the two-plug way first; it may just
work.

### Firmware for option C

Same as option B: `#define MOTOR_DRIVER_L298N 1` in
`firmware/box_tank_4wd/box_tank_4wd.ino`. Nothing else has to change.
- At 9 V the motors get about 7 V with the slider at 100%, a bit over the
  usual 6 V TT rating. The phone page starts at 70%, which works out to about
  6 V (my estimate). Keep it at 70% or below for long runs; short bursts at
  100% should be fine.
- `MIN_DUTY` 450 stays as a starting guess. With more volts the motors may
  start lower, so try 400 on the bench if the first notch of the joystick
  jumps.

### Current, roughly (my estimates, not measured)

Four TT motors cruising take very roughly 1 A together, about 9 W at 9 V. The
BOX takes a few watts more from USB-A. That fits inside the label's 2.22 A on
the cable and 22.5 W total. Starting or pushing against a wall can briefly ask
for more than 2.22 A; the firmware's soft start helps. If the bank cuts out
when you drive off, keep the slider lower.

## Option D: one L298N, straight from the bank's 5 V (added Dec 26)

Your choice on Dec 26: **one** L298N runs all four motors, powered straight
from the power bank with no booster and no PD trigger. The BOX-3 on its DOCK
drives it from its own USB-C power. The ESP32-P4-EYE camera is **never wired
into this circuit**: it runs on its own battery and streams to the phone over
Wi-Fi. Options A, B and C above still stand.

![Work in progress: one L298N on the 4WD chassis with the BOX DOCK](photos/4wd-one-l298n-dec26.jpg)

![Second photo: signal wires on the DOCK and 5 V from a USB-to-TTL board](photos/4wd-wiring-usb-ttl-5v-dec26.jpg)

*Second photo, before first power-on: a USB-to-TTL board stands in for the USB-A
breakout. Wiring not confirmed yet, so follow the tables, not the photo.*

**Close-ups of the wiring, before first power-on (Dec 26).** The six signal
wires and the grounds match the tables below. The 5V-EN jumper is still on in
these photos; it has to come off first.

- [Whole chassis from above](photos/4wd-wiring-closeup-1-top-view-dec26.jpg)
- [DOCK pins from the side](photos/4wd-wiring-closeup-2-dock-pins-1-dec26.jpg)
- [DOCK pins from behind](photos/4wd-wiring-closeup-3-dock-pins-2-dec26.jpg)
- [L298N power terminals](photos/4wd-wiring-closeup-4-l298n-terminals-dec26.jpg)
- [L298N and DOCK together](photos/4wd-wiring-closeup-5-l298n-and-dock-dec26.jpg)

**Wiring picture for option D:** [wiring-4wd-1x-l298n-5v.svg](wiring-4wd-1x-l298n-5v.svg)
(also as [PNG](wiring-4wd-1x-l298n-5v.png))

![4WD wiring with one L298N on the bank's 5 V](wiring-4wd-1x-l298n-5v.svg)

**Expect it to be slow.** ST's L298 datasheet gives a total drop of 1.8 V
typical and 3.2 V maximum at 1 A per channel, and here each channel carries
two motors. From 5 V that leaves the motors roughly 2 to 3 V, at or under the
3 to 6 V TT motors are usually sold for. It should crawl on a smooth floor;
turning on the spot needs the most torque and may stall, more so on carpet. If
it's too weak, put option C's 9 V PD trigger (or option B's XL6009 at 7 to 9 V)
in front of this same board, with the 5V-EN jumper back on and the +5V
terminal left empty, or use option A's TB6612s, which lose far less.

### Power for option D

1. Bank **port 1** to the DOCK USB-C with the A-to-C cable (the BOX keeps its
   own port, as before).
2. Bank **port 2** to a USB-A plug breakout board (a USB-A plug on a small
   board with VBUS, D-, D+ and GND pins), or to any old USB cable with its far
   end cut off. Jumper wires from VBUS (5 V) to the L298N's **12V** terminal,
   and on from there to its **+5V** terminal. GND to **GND**. Leave D- and D+
   empty. Dupont jumpers are thin, so keep these two short. If they get warm,
   double them up.

   There's no switch: to stop the motors, unplug port 2. The BOX stays on
   port 1.
3. One 1000 uF capacitor across 12V and GND, stripe to GND (recommended; see
   below).
4. A jumper from a DOCK GND pin to the L298N GND. The shared ground is needed
   for the signals.

On the L298N:
- **5V-EN jumper OFF.** Options B and C keep it on because 8 to 9 V lets the
  board's 78M05 regulator make 5 V. From 5 V it can't (a 78M05 needs about 2 V
  more in than out), and the L298's logic supply needs 4.5 to 7 V. So the
  jumper comes off and the bank's 5 V goes into the **+5V** terminal instead.
- **ENA and ENB jumpers off**, so GPIO 10 and 13 set the speed. Each EN has two
  pins: wire the one marked ENA or ENB, not the 5 V pin beside it.
- Terminal order on this common board is 12V, GND, +5V, with 12V beside
  OUT1/OUT2 and +5V beside the ENA/IN pins. Read the print on your board first.
- The DOCK headers have only 3V3 and GND, no 5 V input. **Never put 5 V or the
  motor supply on a 3V3 pin.**

**Is the 1000 uF needed?** Not strictly: the board already has its own 220 uF
capacitors, and it may run without. It's still worth the few rupees here,
because the L298's logic now sits on the motor supply with only 0.5 V to spare
above its 4.5 V minimum, and the 1 kHz motor PWM pulls current in pulses
through thin jumper wires. The capacitor smooths those pulses. If you build
without it and the motors stutter or cut out as they start, add it first.

### Logic for option D (same 6 GPIOs)

| DOCK GPIO | L298N pin | Does |
|---|---|---|
| 10 | ENA | Left speed |
| 11 | IN1 | Left direction |
| 12 | IN2 | Left direction |
| 13 | ENB | Right speed |
| 14 | IN3 | Right direction |
| 21 (the other header) | IN4 | Right direction |

Motors: both left motors on **OUT1/OUT2** (in parallel), both right motors on
**OUT3/OUT4**. The RC522 and IR pins don't change; the picture leaves them out,
like option C's.

### Firmware for option D

Same as B and C: `#define MOTOR_DRIVER_L298N 1`. The pins are already right:
the firmware drives one left motor (10/11/12) and one right motor (13/14/21),
and on one board those are channels A and B. On 5 V expect to drive with the
speed slider near 100%, and `MIN_DUTY` (450) will probably have to go up before
the first notch of the joystick moves the wheels. Tune both on the bench.

### Current, roughly (my estimates, not measured)

The L298 is rated 2 A per channel, and each channel now carries two motors. At
2 to 3 V the TT motors draw less than at 6 V, so cruising should fit the bank
port, but two stalled motors on one side can approach that 2 A, and the drop
grows with current (the datasheet's maximum is 4.9 V at 2 A). Don't hold the
tank stalled against a wall, and check the heatsink after a few minutes. The
firmware's soft start helps.

Not run yet: the wiring is unfinished in the photo and the firmware is still
not compiled.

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

**Rust version (Dec 26):** [firmware/box_tank_rs](firmware/box_tank_rs/), in Rust
on ESP-IDF v5.5.6, set for the L298N, is driven by the Rover Arcade game in
Jetson_Projects (`04_autonomous_rover/game/rover_arcade.py`) over the office
Wi-Fi. It has no phone page and no network of its own, and it shows its IP and
status on the BOX screen. The Arduino version below still has the phone page.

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
- Option C (added Dec 18): whether your bank keeps 9 V on the USB-C cable
  while the USB-A port also powers the BOX; the trigger board's price; the
  motor and current figures (my estimates). The wiring picture was checked
  only with my own preview renderer, not in a browser.
- Option D (added Dec 26): how fast it drives and whether it turns on the
  spot on 5 V, and the right `MIN_DUTY`. The picture was checked in Edge only.
