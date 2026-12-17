# BOX Tank: build guide for a first-time builder

This takes you from a box of parts to a tank that drives from your phone.
Do the steps in order and don't skip the checks. Nothing here has been built
yet, so if a part doesn't fit, stop and fix the number in the model (step 2)
instead of forcing it.

![End-product preview](renders/box_tank_preview.jpg)
![Assembly](renders/box_tank_assembly.png)
![Side view](renders/box_tank_side.png)

- Parts and buy links: [PARTS.md](PARTS.md)
- Wiring picture: [wiring.svg](wiring.svg)
- 3D model source: [cad/box_tank.scad](cad/box_tank.scad), printable files in [stl/](stl/)
- Drive test once it's wired: [BENCH-TEST.md](BENCH-TEST.md)

## 0. Tools

| Tool | Why |
|---|---|
| 3D printer (bed 200 x 200 mm or bigger) | The hull and deck are 193 mm long, the deck 143 mm wide |
| Soldering iron (25 to 60 W) with a fine tip, solder with flux core | Motor wires, header pins, IR parts |
| Multimeter | Checking for shorts and finding 5 V on the cut cable |
| Wire stripper and side cutter | |
| Small Phillips screwdriver (the M3 kit is Phillips) | |
| Needle-nose pliers | Holding nuts |
| Lighter or heat gun | Heat-shrink tube |
| Hot glue gun | Holding the IR LED and TSOP in place |
| Calipers (cheap digital ones are fine) | Measuring your BOX, bank and camera |

## 1. How it fits together

- **Hull:** an open-top box between the two tracks. The power bank lies flat on
  the floor, USB ports to the back, where there's a window in the back wall.
- **Motors:** one N20 per side at the front. The gearbox sits in a pocket in
  the side wall with its face flush outside, and a printed **motor cap** clamps
  it down. The sprocket's long hub presses onto the motor shaft.
- **Wheels:** at the back of each side is an idler, then 5 road wheels along
  the bottom and 2 small rollers on top. Each spins on a printed **sleeve** held
  by an M3x25 bolt and a nut that sits in a hex pocket inside the wall. The
  sleeve's wide spacer holds the wheel about 9 mm out from the wall, so the
  whole track runs clear of the hull.
- **Deck:** the lid. It carries the BOX-3 cradle at the back (screen facing
  backwards, leaning back 15 degrees, so you can see it while you drive
  behind the tank), the TB6612 pad at the front, and the turret.
- **Turret (fixed):** IR LED in the barrel, TSOP receiver in the little mast on
  top, and a flat roof with strap slots for the P4 camera.
- **Tracks:** 40 printed links per side, joined with 1.75 mm filament as pins.

Every screw hole has its screw engraved next to it, like `M3x25` or `M3x10`.

## 2. Measure first (10 minutes, saves a reprint)

Open [cad/box_tank.scad](cad/box_tank.scad) in OpenSCAD (free). The numbers at
the top under "parts (measure yours)" are the only ones you should need to
change. For the BOX and the camera, type the **bare size you measure**; the
file adds the clearance (`box_gap`, `cam_gap`) for you.

| What to measure | Number in the file | Now set to | Where the number came from |
|---|---|---|---|
| BOX-3 **on its DOCK**: widest point across the screen | `box_meas_w` | 66 | Online size of the BOX alone |
| same, height from the table to the top | `box_meas_h` | 61 | Online size of the BOX alone |
| same, depth front to back at the DOCK's base (its deepest point) | `box_meas_d` | 30 | **A guess**; the BOX alone is 16.6 |
| P4 camera, across the tank (left to right) as it will sit, lens forward | `cam_meas_w` | 47.6 | Online size of the ESP32-P4-EYE |
| P4 camera, front to back as it will sit | `cam_meas_d` | 39.6 | Online size of the ESP32-P4-EYE |
| P4 camera, height above the roof | `cam_meas_h` | 20 | **A guess**; sets the TSOP mast so its top is 2 mm above the camera (28 mm tall with 20) |
| Power bank length, width, thickness | `bank_l`, `bank_w`, `bank_h` | 148, 74, 15.3 | Xiaomi 4i 10000 mAh listing (147.8 x 73.9 x 15.3) |
| N20 gearbox width and height | `n20_w`, `n20_h` | 12.4, 10.4 | Seller's 12 x 10, plus 0.4 |
| TB6612 board | `tb_l`, `tb_w` | 30, 20 | Seller's size, already has room |

The turret and the BOX cradle size themselves from these numbers: the turret
grows to fit the camera and keeps the TSOP mast 1 mm behind it, and its front
stays where it was. With the numbers above the turret is 64 x 67 mm (was
56 x 60) and the BOX pocket is 68 x 32 mm. If the pocket ends up roomy, a strip
of foam on the back wall holds the BOX still.

After changing a number, run `cad/export.sh` (Linux or macOS with OpenSCAD) or
use OpenSCAD's **Export as STL** with `part` set to the part you want.

## 3. Print

PLA or PETG, 0.2 mm layers, 3 walls, 20 to 25% infill.

| File in `stl/` | How many | Notes |
|---|---|---|
| `box_tank_hull.stl` | 1 | Floor on the bed. No supports. About 4 to 5 hours |
| `box_tank_deck.stl` | 1 | Flat on the bed, cradle up. No supports |
| `box_tank_turret.stl` | 1 | **Supports on** (the roof is hollow underneath) |
| `box_tank_motor_cap.stl` | 2 | Already upside down for printing |
| `box_tank_wheel_set.stl` | 1 | 2 sprockets (hub down), 2 idlers, 10 road wheels, 4 top rollers |
| `box_tank_sleeve_set.stl` | 1 | 16 sleeves |
| `box_tank_link_set.stl` | 4 | 20 links each = 80 links. Print one plate first and test |

### Ready to print (Dec 17)

| File | Ready? | Why |
|---|---|---|
| `box_tank_motor_cap.stl` | **Yes**, print one first | Tests the N20 fit |
| `box_tank_wheel_set.stl` | **Yes** | Tests the sprocket on the D shaft |
| `box_tank_sleeve_set.stl` | **Yes** | |
| `box_tank_link_set.stl` | **Yes**, one plate first | Tests the filament pins |
| `box_tank_hull.stl` | **Yes** | The Xiaomi 4i bank fits; nothing in the hull changed |
| `box_tank_deck.stl` | **No, not yet** | Measure the docked BOX, set `box_meas_*`, then export it again. The file in `stl/` is from the old 65 x 20 pocket |
| `box_tank_turret.stl` | **No, not yet** | Measure the camera the way it will sit, set `cam_meas_*`, then export it again. The file in `stl/` is the old 56 mm turret, too small for a P4-EYE |

The deck and turret must be exported together: the turret's 4 screw holes
in the deck move when the turret changes size.

**Test print first:** one `box_tank_motor_cap.stl`, one link plate, and the
wheel set. Check that:
- the N20 gearbox slides into the cap's slot snugly,
- the sprocket presses onto the motor shaft (the flat of the D must line up),
- 1.75 mm filament pushes through the link holes with a little force,
- a road wheel spins freely on a sleeve.

If the sprocket is too tight or loose, change `n20_shaft_d` by 0.1 mm. If the
filament won't go through the links, raise `pin_hole` from 1.95 to 2.0.

## 4. Screws

| Screw | How many | Where | From the kit |
|---|---|---|---|
| M3x25 + washer + nut | 16 | Every wheel: 5 road wheels, 2 top rollers, 1 idler per side | 2 kits = 20 x M3x25 |
| M3x10 | 13 | Deck to hull 5, turret to deck 4, motor caps 4 | 2 kits = 20 x M3x10 |

M3x10 screws go straight into the printed holes and cut their own thread.
Turn them until they're snug, then stop. Plastic threads strip if you keep
going.

## 5. Solder (power off, nothing plugged in)

### 5.1 Motors

1. Cut 4 wires about 15 cm long: 2 red, 2 black.
2. Tin the two metal tabs on the back of each motor (touch the iron and a bit
   of solder to each tab).
3. Solder red to the tab next to the red dot or "+" (if there is none, pick
   one; you can swap it in software later), black to the other.
4. Don't hold the iron on a tab more than 3 seconds. The plastic end cap melts.
5. Optional but good: a 100 nF ceramic capacitor across the two tabs cuts
   electrical noise.

### 5.2 TB6612 header pins

Most TB6612 boards come with loose header pins. Push them into a breadboard,
put the board on top, and solder each pin. That keeps them straight.

### 5.3 Motor power cable (from the power bank)

1. Take an old USB-A cable and cut off the far end, leaving about 25 cm.
2. Strip the outer cover. You'll usually see red, black, green and white.
   Cut back green and white; you don't need them.
3. **Check with the meter:** plug the cable into the power bank, set the
   meter to DC volts, and find the pair that reads about 5 V. Red should be
   +5 V and black GND, but cheap cables get this wrong.
4. Unplug it. Solder the slide switch into the **red** wire, and cover the
   joints with heat-shrink tube.
5. This cable feeds TB6612 VM, and later the IR LED and lamps.

### 5.4 IR shot and receiver (milestone 2, can wait)

These do nothing until the battle firmware exists, so you can skip them for
now. The wiring is in [wiring.svg](wiring.svg) and the table below.

- IR LED: the **long leg is +**.
- S8050: hold it flat face toward you, legs down. The legs are E, B, C from
  left to right on most S8050s. Check the seller's picture.
- TSOP38238: facing the dome, legs down, the legs are OUT, GND, VS (Vishay's
  datasheet order).

## 6. Wiring

Wire colours are a suggestion so you can follow it later: **red = 5 V,
black = GND, orange = 3V3**, then one colour per signal.

| From (BOX DOCK) | Header | To | Wire colour |
|---|---|---|---|
| GPIO 10 | PMOD2 | TB6612 PWMA (left speed) | green |
| GPIO 11 | PMOD2 | TB6612 AIN1 | blue |
| GPIO 12 | PMOD2 | TB6612 AIN2 | purple |
| GPIO 13 | PMOD2 | TB6612 PWMB (right speed) | yellow |
| GPIO 14 | PMOD2 | TB6612 BIN1 | grey |
| GPIO 21 | PMOD1 | TB6612 BIN2 | brown |
| 3V3 | either | TB6612 VCC **and** STBY (both) | orange |
| GND | either | TB6612 GND | black |
| Motor cable red (after the switch) | | TB6612 VM | red |
| Motor cable black | | TB6612 GND (the other GND pin) | black |
| 1000 uF capacitor | | across VM and GND, **stripe (−) to GND** | |
| Left motor | | A01 / A02 | |
| Right motor | | B01 / B02 | |
| GPIO 38 (later) | PMOD1 | 1 k, then S8050 base | white |
| GPIO 39 (later) | PMOD1 | TSOP OUT | white |
| GPIO 9 (later) | PMOD2 | 330 R, then first lamp DIN | white |

**Which pin is which on the DOCK header:** look for the GPIO numbers printed
on the DOCK and go by those. If your DOCK has no labels, check Espressif's
BOX-3-DOCK pin picture before wiring. The headers follow the Pmod layout,
where each row of 6 pins ends in GND and 3V3, but confirm the orientation on
your board first. **Never connect anything to GPIO 19, 20, 43 or 44.**

Check whether your DOCK's headers are pins or sockets, and use M-F or F-F
jumpers to match. The jumper set has all three kinds. The wires from the
DOCK to the TB6612 run about 15 cm under the deck, so 20 cm jumpers are fine.

All grounds must join: BOX GND, TB6612 GND, motor cable black, and later
the IR, TSOP and lamps.

## 7. Assembly order

Do it in this order. Each step names its screws.

1. **Nuts into the hull (16 x M3 nut).** From inside the hull, drop a nut into
   each hex pocket next to a wheel hole. If one won't go in, put an M3x25
   through from outside and tighten it to pull the nut in, then take the
   screw out again.
2. **Motors (4 x M3x10).** Push each N20 gearbox into its pocket in the side
   wall from inside, shaft pointing out. The gearbox face should end flush with
   the outside of the wall. Run the motor wires up toward the front. Put a motor
   cap over each motor and screw it down with 2 x M3x10. Snug, not tight. If
   a motor slides, add a dab of hot glue between the motor and the cap.
3. **Sprockets.** Press a sprocket onto each motor shaft, hub first, flat to
   flat. Leave a gap of about 1 mm between the hub and the wall (a bank card
   is a good spacer).
4. **Wheels (16 x M3x25 + washer).** For each wheel: washer on the bolt, then
   push the bolt through the wheel, slide a sleeve onto the bolt inside the
   wheel with the sleeve's wide spacer toward the hull, put the bolt through
   the wall hole, and tighten it into the nut. The sleeve gets clamped and the
   wheel must still spin freely. If it doesn't, the sleeve is too short: sand
   the wheel's face a little.
   - 5 road wheels along the bottom holes,
   - 2 small top rollers in the upper holes,
   - the idler in the back hole marked `M3x25`. There are two holes next to
     each other: use the **front** one first.
5. **Tracks.** Join 40 links into a loop with 1.75 mm filament as pins. Push a
   piece through, cut it flush on both sides, and touch each end with a hot
   soldering iron for a second so it mushrooms and can't slide out. The guide
   lips go on the inside. Wrap each loop over its wheels. If it's loose, move
   the idler to the **back** hole (3 mm tighter). If it's still loose, take one
   link out (then use the front hole).
6. **Power bank.** Drop it in from the top, ports to the back window. Plug the
   USB-A to USB-C cable (for the DOCK) and the motor cable into it, and run both
   up toward the deck.
7. **Turret parts.** Push the IR LED into the barrel from inside the turret,
   until its rim stops. Lay the TSOP in the slot on top of the mast, dome up,
   legs down through the hole. A dab of hot glue holds each one.
8. **Turret on the deck (4 x M3x10).** With the deck upside down on
   the table, screw the turret on from underneath.
9. **TB6612 on the deck.** Put the board on its pad under the turret, thread a
   zip tie through the two slots and over the board, and pull it snug. Wire it
   as in step 6. Motor wires come up through the slots in front of the pad.
   The wires to the DOCK go down through the slot at the back of the turret.
10. **Deck on the hull (5 x M3x10).** Feed the DOCK cable and jumpers up
    through the slot under the BOX cradle. Screw the deck down: 2 at the back
    corners, 2 at the sides in the middle, 1 at the front under the turret.
11. **BOX in the cradle.** Stand the BOX-3 on its DOCK in the cradle, screen
    facing backwards. Plug in the USB-C power and the jumpers.
12. **Camera.** Strap the P4 camera onto the turret roof with a Velcro strap
    through the two slots, lens facing forward. Power it from its own battery
    or a USB-C cable from the bank's spare port.

## 8. First power-on checks

Do these with the tank on a box, tracks off the table.

1. **Switch off.** With the meter on beeps (continuity), check there is no
   short between TB6612 VM and GND, and none between 3V3 and GND.
2. **Look again:** nothing on GPIO 19, 20, 43, 44. The capacitor stripe is on GND.
3. Plug the DOCK into the bank. The BOX should start. Leave the motor switch
   off.
4. Join `BoxTank-XX` Wi-Fi on your phone (password `battle123`) and open
   `http://192.168.4.1`. You should see the joystick.
5. Turn the motor switch on. Nothing should move.
6. Push the stick forward a little. Both tracks should turn forward. If
   something smells hot, or the BOX restarts, switch off and check the wiring.
7. Now go through [BENCH-TEST.md](BENCH-TEST.md) from step 4 (drive test and the
   signal-loss stop). If a side runs backwards, set `INVERT_LEFT` or
   `INVERT_RIGHT` in the firmware; if the sides are swapped, set `SWAP_SIDES`.

## 9. If something's wrong

| Problem | Likely cause |
|---|---|
| Motors hum but don't turn | Track too tight (use the idler's front hole), or raise `MIN_DUTY` |
| BOX restarts when you drive | Motors pull the bank down: lower `RAMP_STEP`, or use a separate bank port for the motor cable (it already should be) |
| One track doesn't move | Check that motor's two wires and the TB6612 pins for that side. STBY must be on 3V3 |
| Power bank turns itself off | Some banks switch off at low current. Use a bank without auto-off, or keep the BOX plugged into the same bank |
| Track jumps off the sprocket | Track too loose: idler to the back hole, or remove a link |
| Sprocket slips on the shaft | Reprint with `n20_shaft_d` 0.1 smaller |

## What's not checked yet

- Nothing has been printed or built. Fits are from the numbers above.
- BOX + DOCK size is from your rover's cradle, not measured on this tank.
  The camera size is a guess.
- The TB6612 board has no mounting holes on most clones, so it's held by a zip
  tie.
- The DOCK header orientation must be checked on your board before wiring.
