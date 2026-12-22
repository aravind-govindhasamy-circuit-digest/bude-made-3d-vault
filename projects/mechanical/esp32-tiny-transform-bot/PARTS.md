# ESP32-S3-BOX Tiny Bot: parts checklist

For the **S3-BOX version** with the printed base (Dec 18, 2026). The BOX-3 on its
DOCK is the top; everything under it is printed. Nothing here is printed or
built yet.

Prices are **estimates** in INR (₹), December 2026, unless marked \* (seen on a
shop page earlier for the [mini tank](../esp32-mini-tank/PLAN.md)). Check stock
and price before ordering.

## Electronics

- [ ] **ESP32-S3-BOX-3 + plain DOCK** x1: **have** (yours). If the BOX tank
      keeps its kit, a second one is needed (price not checked).
- [ ] **N20 6 V 300 RPM metal gear motor, 3 mm D shaft** x2: ₹300 to 512\*
- [ ] **DRV8833 2-channel motor driver module** x1: ₹80 to 150. The TB6612s and
      L298Ns you have are meant for the tank; a TB6612 also works here if you
      spare one (needs 6 pins instead of 4).
- [ ] **1S LiPo, 103450 class** (about 10 x 34 x 50 mm, 1,500 to 2,000 mAh) x1:
      ₹350 to 550. The bay takes up to 11 x 37 x 52 mm.
- [ ] **TP4056 USB-C charger with DW01 protection** (6-pad, OUT+ / OUT-) x1:
      ₹25 to 45
- [ ] **Fixed 5 V boost module, 2 A class** (3.7 V in, 5 V out, no trim pot) x1:
      ₹60 to 120. Fixed, so you don't need a multimeter. An MT3608 (₹43\*)
      also works but must be set to 5.0 V with a meter first.
- [ ] **USB-C male plug pigtail (2-wire, 5 V + GND)** x1: ₹50 to 100. Boost
      output into the DOCK's USB-C. If your boost has a USB-A socket, a short
      USB-A to USB-C cable does the same.
- [ ] **SS12D00 slide switch** x1: ₹5 to 10
- [ ] **100 kΩ resistor** x2: ₹5 (battery sense)
- [ ] **470 µF 10 V capacitor** x1: ₹5 to 10, across DRV8833 VM/GND (motor noise)
- [ ] **Male-to-female jumper wires** about 8: ₹30 to 50. Check your DOCK's
      Pmod headers: male pins go into female sockets.
- [ ] Hook-up wire, heat-shrink, double-sided foam tape: ₹50

**Better option (not chosen yet):** an **IP5306 charge + 5 V 2.1 A boost board**
with USB-C in would replace the TP4056 and the boost in one board, and the
DRV8833 could then run from its 5 V. Fewer wires, ₹100 to 200 (estimate,
not checked). Its size isn't known yet, so the bay is drawn for the two
separate boards.

## Wheels and hardware

- [ ] **NBR O-ring 36 mm ID x 3 mm** x4 (two per wheel): ₹40 to 100 for a pack.
      Or print the TPU tyres instead (below).
- [ ] **20 mm Velcro strap**, about 25 cm: ₹30 to 60. Holds the DOCK down.
- [ ] **M3 x 16** x4: cage bars + lid into the corner pads
- [ ] **M3 x 8** x4: motor caps into the pedestals
- [ ] **M3 x 6 countersunk** x2 + **M3 washer** x1: skids (washer under the
      rear skid screw's head)
- [ ] Screws total about ₹40 to 60. All self-tap into 2.6 mm pilot holes.

## Printed parts

| File | Qty | Print | Notes |
|---|---|---|---|
| `stl/box_bot_hull.stl` | 1 | Floor down, no supports | 108 x 92 x 35 mm (with strap ears). 3 walls, 20% infill |
| `stl/box_bot_lid.stl` | 1 | Flat | Covers the rear bay |
| `stl/box_bot_motor_cap.stl` | 2 | As drawn (ears down) | **Print first**: test the N20 gearbox fit |
| `stl/box_bot_wheel.stl` | 2 | Spoke face down | D bore press-fits the N20 shaft; a drop of glue if loose |
| `stl/box_bot_tyre.stl` | 2 | Flat, **TPU only** | Only if you skip the O-rings |
| `stl/box_bot_skid_front.stl` | 1 | Flat face down | Touches the ground |
| `stl/box_bot_skid_rear.stl` | 1 | Flat face down | 1.5 mm off the ground, stops it tipping back |
| `stl/box_bot_cage_bar.stl` | 2 | Flat | Orange roll-cage look, doubles as a handle |

**Filament:** about 80 to 100 g PLA or PETG (from the STL volumes, about
81 cm³ solid), ₹100 to 150. TPU tyres: about 8 g more.

Source: `cad/box_bot.scad`. Change the numbers at the top and run
`cad/export.sh` to make new STLs.

## Total

About **₹1,200 to 1,950** (estimate), BOX + DOCK not counted.
