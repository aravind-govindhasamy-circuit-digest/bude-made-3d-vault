# ESP32 Mini Battle Tank: plan

> **Status: design only. Nothing here has been built or tested on hardware.**
> The firmware compiles (esp32 Arduino core 4.0.0, ESP32-C3 target) and the
> printed parts render cleanly in OpenSCAD, but no tank has driven yet.
> Prices are estimates from Indian shop listings in December 2026.

## What it is

A palm-sized tracked tank, about **97 x 86 x 55 mm**, for desk and floor
battles with friends. An **ESP32-C3 is the base and the brain**: it drives
both tracks, hosts the controller page on your phone, fires an infrared
"shell" out of the barrel and counts hits from other tanks.

- **Control:** your phone. Each tank makes its own Wi-Fi network
  (`MiniTank-XX`). Join it, open `http://192.168.4.1`, and you get a joystick
  on the left and a FIRE button on the right. No remote to build.
- **Battle:** FIRE sends a short 38 kHz IR code carrying the tank's ID. The IR
  receiver on top of each turret sees shots from any side. 3 lives, shown on
  three LEDs on the turret's back and on your phone. Your phone buzzes when
  you are hit. When all 3 are gone the tank stops until you tap Respawn.
- **Build:** printed hull, deck, turret, sprockets and track links, two N20
  gear motors, a DRV8833 driver, one LiPo cell. No custom PCB needed.

This is an original design inspired by the idea of small chain-tracked
battle tanks. It doesn't copy any seller's product, PCB or branding.

## Choices and why

| Area | Choice | Why |
|---|---|---|
| Brain | **ESP32-C3 SuperMini** | Cheapest small ESP32 with Wi-Fi and USB-C, 22.52 x 18 mm, 13 usable GPIO (0 to 10, 20, 21). An S3 adds nothing this tank needs. |
| Control | **Phone browser over Wi-Fi** (tank is the access point) | Zero extra hardware, works on any phone, low lag over a WebSocket. Several tanks each run their own network, so they never fight over one router. Optional: join your home Wi-Fi instead (setting in the sketch). |
| Motors | **N20 6 V 300 RPM metal gear**, x2 | Tiny (d12 mm body, 26 mm long), metal gears, 3 mm D shaft. Run from one LiPo cell they turn slower than 300 RPM, which suits a 10-tooth sprocket. |
| Driver | **DRV8833 dual H-bridge module** | 2.7 to 10.8 V, about 1.2 A continuous and 2 A peak per channel. An N20 at 6 V stalls at 0.67 A per the seller, less at LiPo voltage, so there is headroom. Works from 1S directly, unlike an L298N. |
| Power | **1S LiPo 500 mAh + TP4056 USB-C charger (with DW01 protection) + MT3608 boost set to 5.0 V** | Motors run straight off the battery. The ESP32 gets a clean 5 V from the boost because the SuperMini's 5 V pin is specified for about 4.3 to 6 V, which a LiPo can't supply alone. Charge through USB-C on the front. |
| Tracks | **Printed links, 8 mm pitch, 26 per side, 1.75 mm filament as pins** | No parts to buy, any FDM printer, easy to fix. Each link's knuckle works like a chain roller on a 10-tooth sprocket; small lips keep the track on the teeth. TPU or a metal chain would also work but need their own sprocket. |
| Battle | **940 nm IR LED in a 20 mm barrel + TSOP38238 38 kHz receiver** | The barrel narrows the beam so you have to aim. The TSOP38238 runs from 2.5 to 5.5 V, has an active-low output and is made for Sony-style codes, which is the timing used here. |

**Bluetooth gamepad (later, optional).** The ESP32-C3 has Bluetooth LE only,
no Classic Bluetooth, so only BLE gamepads could pair with it. That's left as
a later add-on; the phone page covers everything for now.

## Parts per tank

Prices are estimates in INR (₹), December 2026. The ones marked * were seen
on a shop page; the rest are typical ranges.

| Part | Qty | ₹ (est) | Notes |
|---|---|---|---|
| ESP32-C3 SuperMini | 1 | 250 to 260* | Robocraze listed ₹249 to ₹259 |
| N20 6 V 300 RPM gear motor, 3 mm D shaft | 2 | 300 to 512* | Robu ₹256 each; other sellers lower |
| DRV8833 2-channel motor driver module | 1 | 80 to 150 | Red 16-pin modules are the common ones |
| TP4056 USB-C charger with protection (DW01) | 1 | 25 to 45 | Use the 6-pad version with OUT+ / OUT- |
| MT3608 boost module | 1 | 43* | Robocraze ₹43. **Set it to 5.0 V before connecting** |
| 1S LiPo 3.7 V about 500 mAh (503035 size or smaller) | 1 | 180 to 300 | Bay fits 37 x 32 x 7 mm |
| TSOP38238 IR receiver (or VS1838B clone) | 1 | 100 to 140* / 15 to 25 | Tanotis ₹139 for the Vishay part |
| 5 mm 940 nm IR LED | 1 | 5 to 10 | |
| S8050 (or 2N2222) NPN transistor | 1 | 2 | Switches the IR LED |
| 3 mm red LEDs | 3 | 10 | Life LEDs |
| Resistors: 1k, 100R (IR LED), 3x 330R, 2x 100k, 100R + 0.1 to 4.7 uF for the TSOP | 1 set | 10 | |
| SS12D00 slide switch | 1 | 5 to 10 | |
| M3 x 16 screws + M3 nylock nuts | 6 + 6 | 30 to 40 | Idlers and road wheels |
| M2 x 6 self-tapping screws | 6 | 15 to 20 | Deck and turret |
| PLA or PETG filament | ~80 to 110 g | 100 to 150 | From the STL volumes |
| Hook-up wire, foam tape, heat-shrink | | 30 | |
| **Total per tank** | | **about ₹1,200 to 1,800** | Estimate. Two tanks for a battle: about ₹2,400 to 3,600 |

## Printed parts

| File | Qty | Print | Notes |
|---|---|---|---|
| `stl/tank_hull.stl` | 1 | Open side up, no supports | Motor cradle, battery bay, axle holes, charge port, switch slot |
| `stl/tank_deck.stl` | 1 | Already flipped: smooth top on the bed | Fenders over the tracks, rib that holds the motors down |
| `stl/tank_turret.stl` | 1 | Open bottom down; support only under the barrel if your printer droops | ESP32-C3 lives inside, USB-C out the back |
| `stl/tank_sprocket.stl` | 2 | Hub down | D bore press-fits on the N20 shaft |
| `stl/tank_idler.stl` | 2 | Hub down | Spins on an M3 screw in a tension slot |
| `stl/tank_road_wheel.stl` | 4 | Hub down | |
| `stl/tank_link_set.stl` | 4 sets (52 links) + a few spares | As laid out (links on their sides, pin holes vertical) | Print 3 links first and test the fit |
| `stl/tank_link.stl` | | | Single link, for your own plate layout |

All parts come from `cad/mini_tank.scad`. Change the numbers at the top
(motor size, battery bay, link pitch, links per side) and run
`cad/export.sh` to regenerate the STLs.

Key numbers from the model: sprocket pitch radius 12.94 mm (10 teeth, 8 mm
pitch), sprocket to idler 63.3 mm, axle height 17.0 mm, track centres
37.7 mm from the middle, ground clearance 6 mm under the hull.

## Wiring

```
                 +-----------------------------+
 LiPo + --------| B+   TP4056 (USB-C)   OUT+ |---- switch ----+---- BAT (3.0 to 4.2 V)
 LiPo - --------| B-                    OUT- |----------------+---- GND (common)
                 +-----------------------------+

 BAT ---- DRV8833 VCC/VM            GND ---- DRV8833 GND
 BAT ---- MT3608 VIN+               GND ---- MT3608 VIN-
          MT3608 VOUT+ (5.0 V) ---- ESP32 5V pin  (never with USB plugged in at the same time,
                                                   so flash with the switch OFF)
 BAT ---- 100k ---+---- 100k ---- GND
                  +---- GPIO1 (battery sense)

 ESP32 GPIO4 ---- DRV8833 AIN1      AOUT1/AOUT2 ---- left motor
 ESP32 GPIO5 ---- DRV8833 AIN2
 ESP32 GPIO6 ---- DRV8833 BIN1      BOUT1/BOUT2 ---- right motor
 ESP32 GPIO7 ---- DRV8833 BIN2
 (If your module has an EEP/SLP/nSLEEP pin, tie it to 3V3. Pololu's board pulls it high itself.)

 IR "gun":  5V --- 100R --- IR LED anode, IR LED cathode --- S8050 collector
            S8050 emitter --- GND,  ESP32 GPIO10 --- 1k --- S8050 base

 IR "armour": TSOP38238 pin 1 OUT -> GPIO3, pin 2 GND, pin 3 VS -> 100R -> 3V3
              (0.1 to 4.7 uF from VS to GND, as the datasheet suggests)

 Life LEDs: GPIO0, GPIO20, GPIO21 --- 330R --- LED --- GND
 On-board blue LED (GPIO8): slow blink = waiting for a phone, solid = connected
```

Pins avoided on purpose: GPIO2, GPIO8 and GPIO9 are boot strapping pins on
the ESP32-C3. GPIO1 is used for the battery because only GPIO0 to 4 have
ADC1, which keeps working while Wi-Fi is on.

**IR LED current.** With 100 Ω from 5 V the LED gets about 35 mA while it
flashes. That's plenty for a room. 68 Ω gives more range. Don't go lower.

**Where things sit.** Battery flat on the hull floor in its bay. TP4056
stands against the front wall with its USB-C in the front cut-out. DRV8833
and MT3608 on top of the battery with foam tape. Motors drop into the cradle
at the back, gearbox against the wall, shaft through it. ESP32-C3, TSOP,
IR LED and life LEDs all live in the turret; seven wires go down through
the deck (5 V, GND, battery sense and the four motor signals).

## Firmware (firmware/tank)

- `tank.ino` + `page.h`, no extra libraries (esp32 Arduino core 3.1 or newer;
  compiled with 4.0.0). `platformio.ini` is included too.
- **Wi-Fi:** own network `MiniTank-XX`, password `battle123` (change it in the
  sketch). Tanks spread over channels 1, 6 and 11 by ID. Or set `HOME_SSID` to
  join your router and open `http://minitank-xx.local`.
- **Control:** the page sends `x,y,fire` 20 times a second over a WebSocket on
  port 81. Tank-style mixing (stick up = forward, sideways = turn on the spot),
  dead zone, minimum duty so the N20s don't just hum, and a gentle ramp to
  spare the gearboxes. Stopping is instant.
- **Failsafe:** no command for 300 ms (phone locked, out of range, page
  closed) and the motors brake.
- **Battle:** FIRE has a 1 s reload. A hit costs a life, stops the tank for
  0.7 s and makes it immune for 2 s (life LEDs flash). Own shots bouncing off
  walls are ignored. At 0 lives the tank stops and the phone shows Respawn.
- **Battery:** warns below 3.45 V (speed cut to 70 %), stops the motors below
  3.30 V.
- **Tank ID:** made from the chip's MAC address (1 to 254). Two tanks could
  land on the same ID by chance; the serial monitor prints it at start-up.

## Battle rules (suggested)

1. Each player joins their own tank's network and opens 192.168.4.1.
2. Start at opposite ends of a table or room, with some books as cover.
3. A tank that's destroyed waits 10 seconds, then may respawn. First player
   with 5 kills wins.

## Things to confirm

- **Track build:** printed links (my choice, no cost) or a ready-made chain
  or rubber track (looks closer to the reference, costs more, needs a new
  sprocket).
- **Motor speed:** 300 RPM is my pick. 500 RPM is livelier but harder to aim.
- **Battery:** 500 mAh is my pick. Runtime is roughly an hour of play
  (estimate, not measured).

## First things to test when building

1. Print 3 links and one sprocket; check the 1.75 mm filament pins slide in
   and the links bend freely. Adjust `pin_hole` and `seat_d` if not.
2. Set the MT3608 to 5.0 V with a multimeter before wiring it to the ESP32.
3. Flash the ESP32 over USB with the tank switch OFF, open the serial
   monitor, connect the phone and check the joystick before fitting tracks.
4. Point a TV remote at the TSOP: you should see nothing (wrong code, ignored).
   Then fire one tank at another and watch the serial monitor print the hit.
