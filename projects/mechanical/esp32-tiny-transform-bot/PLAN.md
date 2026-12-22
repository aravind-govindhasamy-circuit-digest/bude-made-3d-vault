# ESP32 Tiny Transform Bot: plan

Status: **plan only** (Dec 18, 2026). No CAD, no STLs, no firmware, nothing
bought or built. Prices are estimates in INR (₹), December 2026, unless marked
\* (seen on a shop page for the [mini tank](../esp32-mini-tank/PLAN.md)).
Sizes of parts are from typical listings; check them on the parts you buy.

## Where the idea comes from

Reference: the YouTube short "Tiny Desk Robot Transforms into an RC Car!"
by The Wrench (`youtube.com/shorts/eQliS-kbA1g`). Only its title and channel
could be read from here; the video itself couldn't be opened. So the way this
bot transforms is **my own design**, not a copy of the video. If the video
does it another way (wheels that fold, legs, a flip), say so and the plan
changes.

This is an original design. It doesn't copy any maker's product, parts or
branding.

**Update Dec 18:** Aravind sent 7 screenshots of the short. What they show is
written up in [ref/README.md](ref/README.md): a palm-sized two-wheel bot, OLED
eyes in a white octagon face, big wheels driven through an internal ring gear,
orange roll-cage bars, USB-C board on top. No transform shows in those frames.
The plan below keeps my C3 + OLED version and adds an
[S3-BOX version](#s3-box-version-dec-18) after it.

## What it is

A desk buddy about the size of a toy car, much smaller than the mini
tank (97 x 86 x 55 mm). It has two modes:

- **Car mode:** the head lies flat on its back like a roof. It's a low,
  quick two-wheel RC car you drive from your phone.
- **Robot mode:** a micro servo swings the head up to stand at 90°. Two OLED
  eyes look forward, blink and change mood. It sits on your desk, turns to
  "look" at you and creeps around slowly.
- **Transform:** one button on the phone page. The car stops, the head rises,
  the eyes open (about 1 s). Press again and it folds back into a car.

**Size target:** about **60 x 60 x 32 mm** in car mode, about 50 mm tall in
robot mode. That's about a quarter of the mini tank's volume. The width is
set by the two N20 motors back to back on one axle (about 24 mm each plus
wheels). Going narrower, about 45 mm, needs smaller N10-class micro gear
motors (see "Things to confirm"). The final size is set once the parts are
in hand.

## Choices and why

| Area | Pick | Why |
|---|---|---|
| Brain | **ESP32-C3 SuperMini** (22.5 x 18 mm) | Same board as the mini tank, so its drive page, 300 ms failsafe and battery code carry over. Small, Wi-Fi, USB-C. Needs 8 of its 13 pins |
| Control | **Phone page over the bot's own Wi-Fi** (`TinyBot-XX`, `192.168.4.1`) | No remote, same as your other tanks. Joystick, a TRANSFORM button and mood buttons |
| Motors | **2x N20 6 V 300 RPM**, 3 mm D shaft, back to back on one axle line | Same motors as the mini tank. Both wheels on one line so it turns on the spot cleanly. On one LiPo cell they turn slower than rated, fine for a desk |
| Wheels | **2x N20 rubber wheels, about 32 to 34 mm** + a small ball caster at the front | Bought, not printed. Two wheels + caster turns on the spot |
| Driver | **DRV8833 module** | Runs straight from one LiPo cell, about 1.2 A per channel. An L298N would be too big and loses too much voltage |
| Transform | **3.7 g micro servo** (about 20 x 8.5 x 18 mm) | Lifts the head. An SG90 (23 x 12 x 29 mm) also works but makes the body about 10 mm taller |
| Eyes | **0.96 in SSD1306 OLED, 128 x 64, I2C** (about 27 x 27 mm module) | Two eyes drawn on one screen. 4 wires. In car mode it lies face down, so it can show a "headlight" pattern or switch off |
| Sound | **Small passive buzzer** | Beeps for transform, low battery, happy chirps |
| Power | **1S LiPo about 300 mAh** (about 30 x 25 x 4 mm) + **TP4056 USB-C charger with protection** | Charges from USB-C. Motors and driver run straight off the cell |
| 5 V | **Small boost module set to 5.0 V** | For the C3's 5 V pin and the servo. MT3608 (about 36 x 17 mm) works but is big for this body; a smaller 5 V boost board is better if you find one |

## Parts per bot

| Part | Qty | ₹ (est) | Notes |
|---|---|---|---|
| ESP32-C3 SuperMini | 1 | 250 to 260* | |
| N20 6 V 300 RPM gear motor | 2 | 300 to 512* | Same as the mini tank |
| N20 wheels, 32 to 34 mm, D bore | 1 pair | 60 to 120 | |
| Mini ball caster | 1 | 30 to 60 | |
| DRV8833 motor driver module | 1 | 80 to 150 | |
| 3.7 g micro servo | 1 | 150 to 300 | SG90 instead: 80 to 150, taller body |
| 0.96 in SSD1306 OLED, I2C, 4-pin | 1 | 150 to 250 | |
| Passive buzzer, 9 to 12 mm | 1 | 10 to 20 | |
| 1S LiPo about 300 mAh | 1 | 150 to 250 | |
| TP4056 USB-C charger with DW01 protection | 1 | 25 to 45 | 6-pad version with OUT+ / OUT- |
| 5 V boost module | 1 | 43* to 100 | Set to 5.0 V before connecting |
| Slide switch | 1 | 5 to 10 | |
| 100k resistors (battery sense) | 2 | 5 | |
| Thin wire, heat-shrink, foam tape, M2 screws | | 50 | |
| Body | 1 | open | See "Body" below |
| **Total** | | **about ₹1,300 to 2,100** | Estimate, body not counted |

Several of these are spares you may already have from the mini tank order
(ESP32-C3, N20s, DRV8833, TP4056).

## Wiring overview

```
 LiPo + --- TP4056 B+      TP4056 OUT+ --- switch ---+--- BAT (3.0 to 4.2 V)
 LiPo - --- TP4056 B-      TP4056 OUT- --------------+--- GND (common)

 BAT --- DRV8833 VCC/VM          BAT --- boost IN, boost OUT (5.0 V) ---+--- ESP32 5V pin
                                                                         +--- servo red
 ESP32 GPIO3 --- DRV8833 AIN1    AOUT1/AOUT2 --- left motor
 ESP32 GPIO4 --- DRV8833 AIN2
 ESP32 GPIO5 --- DRV8833 BIN1    BOUT1/BOUT2 --- right motor
 ESP32 GPIO6 --- DRV8833 BIN2
 (If the module has an EEP/SLP pin, tie it to 3V3.)

 ESP32 GPIO7  --- servo signal (orange), servo brown --- GND
 ESP32 GPIO20 --- OLED SDA,  GPIO21 --- OLED SCL,  OLED VCC --- 3V3, GND --- GND
 ESP32 GPIO10 --- buzzer + , buzzer - --- GND
 BAT --- 100k ---+--- 100k --- GND
                 +--- GPIO1 (battery sense)
 On-board LED GPIO8: blink = waiting for phone, solid = connected
```

- GPIO2, GPIO8 and GPIO9 are boot strapping pins on the C3, so they're left
  alone. GPIO1 reads the battery because ADC1 (GPIO0 to 4) keeps working with
  Wi-Fi on.
- Flash over USB with the bot's switch OFF, because the boost also feeds the
  5 V pin (same rule as the mini tank).
- The servo draws its current from the boost. If the ESP32 resets when the
  head moves, add a 470 µF capacitor across the servo's power pins.

## Where things sit (car mode, side view)

```
   front                                        back
   [caster]  [battery flat on the floor          ]
             [TP4056, USB-C out the back         ]
   [wheel][motor L | motor R][wheel]  (back to back, wheels a bit behind the middle)
   [DRV8833 + boost on the battery]
   [ESP32-C3 on top, servo at the back edge]
   [===== head (OLED) lying flat as the roof =====]  hinge at the back
```

The head hinges at the back. Robot mode lifts it to stand up, eyes facing
forward.

## Firmware plan (not written yet)

- Start from the mini tank's `firmware/tank` (Wi-Fi page, WebSocket, 300 ms
  failsafe, ramp, battery cut-off) and remove the IR battle parts.
- New: servo transform with a slow, smooth move; eye animations on the OLED
  (blink, look left/right, happy, sleepy, angry); buzzer sounds.
- Robot mode caps speed at about 30 %, so it can't race off the desk.
- Battery: warn below 3.45 V, stop below 3.30 V, same as the mini tank.
- Libraries: ESP32Servo or the core's LEDC for the servo, Adafruit SSD1306
  or U8g2 for the OLED.

## Body

Your Dec 16 rule says no more 3D prints or STL exports, so this plan has
**no printed parts**. The body needs one of these:

1. **3D printed shell + head + hinge** (smallest and neatest; needs your yes
   to lift the rule for this project, like the BOX tank).
2. **Hand-made:** a small plastic project box, 3 mm foam board or acrylic
   cut by hand, with the head on a small hinge glued to the servo horn.

## Things to confirm

- How the video's bot transforms, if it differs from the head-lift idea.
- Body: 3D printed (option 1) or hand-made (option 2).
- Smaller still: N10-class micro gear motors would bring the width to about
  45 mm, but they're weaker and harder to find in India (not checked).
- Desk edges: the bot has no edge sensors, so it can drive off a table. Two
  tiny IR edge sensors could be added later if you want.

## First things to test when building

1. Set the boost to 5.0 V with a multimeter before wiring anything to it.
2. Flash the ESP32 with the switch OFF, check the OLED eyes and the servo
   sweep on the bench.
3. Drive on the bench with the wheels off the table, then on the floor.
4. Run time is unknown; time a full charge on the first build.


---

## S3-BOX version (Dec 18)

Aravind's ask: use the **ESP32-S3-BOX-3** he already has instead of a
C3 SuperMini + OLED. The C3 version above stays as it is. This section is
plan only too: no CAD, no STLs, no firmware.

### What changes

- **Face:** the BOX-3's own 2.4 in 320 x 240 touch screen is the face. Big,
  colour eyes, much richer than a 0.96 in OLED. It stands upright at the front,
  where the reference has its white octagon frame.
- **Brain:** the BOX-3 (ESP32-S3, 16 MB flash, 16 MB PSRAM) on its **plain
  DOCK**, because only the DOCK has the Pmod pin headers. Same as the
  [BOX tank](../esp32-s3-box-battle-tank/PLAN.md).
- **Transform:** with a BOX face, a servo head-lift isn't practical (the BOX +
  DOCK is far heavier and bigger than an OLED). The plan uses a **screen
  transform** instead: robot mode shows eyes and idles like a desk pet; car
  mode swaps the screen to a dashboard (speed, battery, headlight graphic) and
  unlocks full speed. No moving parts. If the video turns out to have a real
  mechanism, we can revisit.

### Size: it gets bigger

The BOX-3 is about **61 x 66 x 16.6 mm** (Espressif's spec image, the same
number the BOX tank uses). The DOCK under it is about 71 x 57 x 32 mm, which is
**my estimate** scaled from Espressif's drawing, not measured.

Rough bot size with the BOX on its DOCK at the front, two N20s, 34 mm wheels and
a 1S battery behind:

- **About 95 mm wide** over the wheels (body about 72 mm to clear the DOCK)
- **About 75 mm long**
- **About 80 mm tall** (the BOX stands on the DOCK)

That's about the size of the mini tank (97 x 86 x 55 mm), so **not "much
small"** any more. The C3 + OLED version stays the small one (about 60 x 60 x
32 mm). All sizes are estimates until the parts are measured.

### DOCK pins

Free DOCK pins (from the BOX tank's pin study of the esp-box-3 BSP): 9, 10,
11, 12, 13, 14, 21, 38, 39, 42, and 40/41 if the DOCK's I2C isn't needed.
Never 19/20 (USB) or 43/44 (serial).

| DOCK GPIO | Header | Goes to | Notes |
|---|---|---|---|
| 11 | PMOD2 | DRV8833 **AIN1** | Left motor |
| 12 | PMOD2 | DRV8833 **AIN2** | Left motor |
| 13 | PMOD2 | DRV8833 **BIN1** | Right motor |
| 14 | PMOD2 | DRV8833 **BIN2** | Right motor |
| 9 | PMOD2 | Battery sense, middle of 100k / 100k from BAT to GND | GPIO 9 is on ADC1, which works with Wi-Fi on |
| 21 | PMOD1 | Spare: 1 to 2 WS2812B headlights, later | |
| 3V3 | either | DRV8833 EEP/SLP pin (if the module has one) | |
| GND | either | DRV8833 GND, battery GND | One common ground |

All four motor wires sit on one header (PMOD2), so one short harness does it.
The BOX's own GPIOs (screen, audio, touch, IMU, buttons) are inside and not
touched.

### Power

| Option | Parts | Good | Bad |
|---|---|---|---|
| **A: small LiPo (my pick)** | 1S LiPo about 1000 to 1200 mAh (about 50 x 34 x 10 mm), TP4056 USB-C with protection, 5 V boost (MT3608 class, set to 5.0 V) into the DOCK's USB-C, DRV8833 straight on the cell | Fits in the body, charges by USB-C, firmware can read the battery | More parts; boost must handle the BOX's current plus Wi-Fi peaks |
| B: power bank | Your bank's USB-A to the DOCK USB-C (5 V only), DRV8833 on the same 5 V | No charger, no boost, parts you have | Your banks are about 148 x 74 mm and up: bigger than the whole bot. Only a very small bank would fit |

The BOX + Wi-Fi current hasn't been measured; run time on option A is unknown
until the first build (estimate: under an hour on 1000 mAh, not measured).
The DOCK's USB-C is **5 V input only**, so never feed the battery voltage
into it directly.

### What the BOX's extras add

- **Speaker:** beeps, engine sounds in car mode, little voices in robot mode.
  Short WAV clips from flash through I2S (amp enable on GPIO 46).
- **Two mics:** voice commands with Espressif's ESP_SR (wake word, then
  English commands like "go forward", "turn left", "stop", "car mode", "robot
  mode"). Offline, on the BOX. This is the riskiest part on Arduino because the
  BOX-3's audio chips need setting up; the BOX tank plan notes the same and
  suggests ESP-IDF with the esp-box-3 BSP if Arduino gets painful.
- **Touch screen:** tap the face to "pet" it (happy eyes); tap to switch modes
  without the phone.
- **IMU:** picked up = surprised face and motors stop; tipped over = motors
  stop.
- **Phone page:** same Wi-Fi page as the other projects (joystick, mode
  button, moods), plus a "say" box later.

### Parts (S3-BOX version)

| Part | Qty | ₹ (est) | Notes |
|---|---|---|---|
| ESP32-S3-BOX-3 + DOCK | 1 | have | Yours. If the BOX tank keeps it, a second kit is needed (price not checked) |
| N20 6 V 300 RPM gear motor | 2 | 300 to 512* | |
| N20 wheels, 34 mm or larger | 1 pair | 60 to 120 | Bigger wheels look closer to the reference |
| DRV8833 module | 1 | 80 to 150 | |
| 1S LiPo 1000 to 1200 mAh | 1 | 250 to 400 | Option A |
| TP4056 USB-C with DW01 protection | 1 | 25 to 45 | Option A |
| 5 V boost, set to 5.0 V | 1 | 43* to 100 | Option A |
| USB-C plug pigtail or short cable for the DOCK | 1 | 50 to 100 | Boost to DOCK |
| Slide switch, 100k x2, wire, heat-shrink | | 60 | |
| Skid or mini ball caster | 1 | 0 to 60 | The reference seems to use skids |
| Body | 1 | open | Same question as the C3 version |
| **Total** | | **about ₹870 to 1,550** | Estimate, BOX + DOCK and body not counted |

### Wiring overview (S3-BOX version)

```
 LiPo + --- TP4056 B+     TP4056 OUT+ --- switch ---+--- BAT (3.0 to 4.2 V)
 LiPo - --- TP4056 B-     TP4056 OUT- --------------+--- GND (common)

 BAT --- DRV8833 VCC/VM           BAT --- boost IN, boost OUT 5.0 V --- DOCK USB-C (5 V in)
 DOCK GPIO11 --- DRV8833 AIN1     AOUT1/AOUT2 --- left motor
 DOCK GPIO12 --- DRV8833 AIN2
 DOCK GPIO13 --- DRV8833 BIN1     BOUT1/BOUT2 --- right motor
 DOCK GPIO14 --- DRV8833 BIN2
 BAT --- 100k ---+--- 100k --- GND
                 +--- DOCK GPIO9 (battery sense)
 DOCK GND --- common GND
```

Flash the BOX over its own USB-C with the bot's switch OFF, so the boost and
the computer don't both feed 5 V.

### S3-BOX vs C3 + OLED for this bot (honest)

| | S3-BOX-3 | C3 SuperMini + OLED |
|---|---|---|
| Size | About 95 x 75 x 80 mm, same class as the mini tank | About 60 x 60 x 32 mm, palm-sized like the reference |
| Face | 2.4 in colour touch screen, big expressive eyes | 0.96 in mono OLED, like the reference |
| Sound and voice | Speaker + 2 mics: sounds and offline voice commands | Buzzer beeps only |
| Sensors | Touch, IMU (pick-up / tip-over) built in | None unless added |
| Cost | ₹870 to 1,550 if you reuse your BOX (est) | ₹1,300 to 2,100 all in (est) |
| Power | Needs about 5 V for the BOX, bigger battery, shorter run time (not measured) | Small 300 mAh cell is enough |
| Weight and speed | Heavier, so slower on N20s | Light and quick |
| Firmware effort | More: LCD, audio chips, voice; Arduino audio setup on BOX-3 is hard | Less: mostly reuses the mini tank code |
| Transform | Screen-only (robot face vs car dashboard) | Real head-lift with a micro servo |
| Parts you have | BOX-3 + DOCK already | All new, cheap |

**My take:** the S3-BOX version is the more fun desk pet (colour face, voice,
touch, sounds) and uses a board you already own, but it gives up the "much
small" size. The C3 version is the one that matches the reference's size.

## S3-BOX version: printed base (Dec 18, later)

Aravind's ask: "Need to make that do the parts 3d prints and parts components
needed... bottom of the parts also 3d print top will be box." So the bottom is
printed and the BOX-3 on its DOCK is the top. This replaces "plan only, no CAD"
above for the S3-BOX version (the text above is kept as it was). Parts list:
[PARTS.md](PARTS.md). CAD: [cad/box_bot.scad](cad/box_bot.scad), STLs in
[stl/](stl/), pictures in [renders/](renders/).

![Assembly, front](renders/box_bot_assembly.png)

### What I changed from the reference (the "better idea" part)

- **Direct drive, no ring gear.** The reference drives each wheel through a
  pinion and an internal ring gear. That needs a precise print and adds
  friction. Here the N20 shaft goes straight into a printed spoked wheel
  (D-shaped bore). Simpler, quieter, nothing to wear out.
- **O-ring tyres.** Each wheel has two grooves for 36 x 3 mm NBR O-rings: good
  grip, cheap, no TPU needed. A TPU tyre STL is there if you'd rather print one.
- **Skids, not a caster.** A front skid carries the weight under the DOCK; a
  rear skid sits 1.5 mm off the floor and only stops it tipping back. No caster
  to snag on carpet edges.
- **Strap, not a fitted pocket.** The DOCK's exact shape isn't measured, so it
  sits in an open well (75 x 61 mm, 2 mm clearance each side on my estimate)
  and a 20 mm Velcro strap through two pairs of ears holds it down. Any small
  size error doesn't stop it fitting.
- **Orange cage bars.** Two printed bars over the rear bay, like the
  reference's orange frame. They also hold the lid and work as a handle.

### Layout (side view, screen faces forward)

```
           BOX-3 screen
          +-----------+
          |  BOX-3    |
          +-----------+        cage bars
          |   DOCK    |     ___________
  front   |  (strap)  |    |  battery  |  lid      rear
  ========+===========+====+===========+=====  <- body top
  skid    |  well     | div| N20 + caps |  TP4056 USB-C -> back wall
          |           |    | DRV8833, boost on the floor
  --------+-----------+----+--(wheel)--+------- floor
```

- **Rear bay** (behind the DOCK): the two N20s back to back on one axle line,
  held by printed caps on pedestals. The battery (103450 class, up to
  11 x 37 x 52 mm) rests on ledges above the motors. The DRV8833 and the 5 V
  boost sit flat on the floor under the motors, on foam tape.
- **TP4056** sits on the floor against the rear wall, its USB-C through a window
  in the back so you charge without opening it. The slide switch goes in a slot
  next to it.
- **Wheels** are at the rear bay, the DOCK's weight sits forward on the front
  skid, so the bot sits on 3 points.
- **Cables** to the DOCK go through a notch in the divider: the 4 motor wires +
  battery sense into PMOD2, and the boost's USB-C plug into the DOCK.

### Size (from the CAD)

About **108 mm long x 103 mm wide over the wheels x 78 mm tall** with the BOX on
the DOCK. The height uses my DOCK estimate (about 32 mm docked depth, about
70 mm docked height); the base itself is 41 mm tall at the rear bay. That's a
bit bigger than the 95 x 75 x 80 estimate above, mostly because the battery
sits behind the DOCK instead of under it.

### What changed in parts

- Battery is now **103450 class (about 1,800 to 2,000 mAh)**, not 1,000 to
  1,200 mAh: it fits the bay and gives more run time (still not measured).
- Wheels are **printed**, not bought N20 wheels.
- **Skids** (printed) instead of a ball caster.
- Pins and wiring are **the same** as the table and diagram above: GPIO 11/12
  left motor, 13/14 right motor, 9 battery sense, 21 spare.

### Build order

1. Print **one motor cap** first and check an N20 gearbox fits under it.
2. Print **one wheel** and push it on the shaft. If loose, a drop of glue; if
   too tight, drill the bore with a 3 mm bit.
3. Print the **hull at 10% infill** as a fit test with the DOCK. If the DOCK is
   bigger than my estimate, change `dock_w` / `dock_d` at the top of
   `cad/box_bot.scad` and run `cad/export.sh`.
4. Print the rest at normal settings, wire as above, flash, test.

### Guesses to check

- DOCK footprint (71 x 57 mm) and height: scaled from Espressif's drawing, not
  measured. Also where the DOCK's USB-C and Pmod headers sit: the well is open
  at the top so cables can come up, but the plug may need room I didn't plan.
- N20 shaft length (about 10 mm assumed) and gearbox size (12 x 10 mm).
- Battery size: 103450 cells vary by a mm or two.
- O-ring fit: 36 x 3 assumed on a 40 mm rim with 1.6 mm grooves.
- Nothing has been printed or test-fitted.
