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
