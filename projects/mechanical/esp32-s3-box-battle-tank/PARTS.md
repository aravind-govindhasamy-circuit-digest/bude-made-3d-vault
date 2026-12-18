# BOX Tank: parts checklist (one tank)

Tick each box as you buy, find or print it. Every shop link below was
re-opened on **Dec 17, 2026**; the price and stock are what the page showed.
"excl. GST" means the shop adds 18% at checkout. Lines marked **old copy**
came back as an older saved copy of the page, and lines marked **couldn't
open** didn't load at all, so check those on the live page before you order.

Matches the model as of commit 9c7f9d0 (deck and turret sized for online
BOX, DOCK and P4-EYE sizes with 2 mm clearance; nothing else changed).

## 4WD chassis variant (Dec 18): what you need

Only for the office 4WD acrylic chassis build in [CHASSIS-4WD.md](CHASSIS-4WD.md).
The printed two-track lists further down are kept unchanged; for this variant
the N20 motors, the M3 screw kits, the filament and everything under **Print**
aren't needed. Prices are the Dec 17 figures from the lists below, not re-checked.

On hand:
- [x] 4WD smart car chassis: 2 acrylic plates, standoffs, 4 TT gear motors, 4 x 65 mm wheels (office)
- [x] RFID-RC522 reader (office). Check it came with a card or key tag to test with
- [x] ESP32-S3-BOX-3 + DOCK, Xiaomi 4i power bank, ESP32-P4 camera (yours)

Buy:
- [ ] **TB6612FNG motor driver module x 2** (one per side):
      [Quartz](https://quartzcomponents.com/products/tb6612fng-dual-dc-motor-driver-module),
      ₹131 each on Dec 17 (GST not stated). Backup ElectronicsComp, see Must buy below.
- [ ] **1000 uF 16 V capacitor, 2-pack x 1** (one on each driver's VM), see Must buy below
- [ ] **Jumper wire set, M-M + M-F + F-F x 1**, see Must buy below. The RC522 alone needs 8
- [ ] Mini slide switch SS12D00, short USB-A to USB-C cable, an old USB-A cable to cut,
      zip ties and foam tape, see Small bits below

Battle parts (later): the same TSOP, IR LED and S8050 as below. **Skip the
WS2812B lamps**: this variant has no pin left for them.

Rough total for the variant: about **₹450** plus shipping (2 drivers ₹262,
jumpers ₹164, capacitors about ₹22). My sum from the Dec 17 prices, not a quote.

### Option B: your 2 L298N boards instead of TB6612s (added Dec 18)

Details in [CHASSIS-4WD.md](CHASSIS-4WD.md), "Option B". With this you skip the 2 TB6612s.

- [x] **L298N motor driver x 2** (yours)
- [ ] **XL6009 step-up (boost) module x 1**:
      [Tomson Electronics](https://www.tomsonelectronics.com/products/xl-6009-dc-dc-step-up-converter),
      ₹79 incl. tax, 155 in stock on their website on Dec 18. That's the website's
      stock, so call the shop before you go.
- [ ] **A way to set it to 8 V**: a basic digital multimeter, or ask the shop to set it for you
- [ ] Capacitors, jumpers, switch and cables as in the list above

Rough total for option B: about **₹265** (XL6009 ₹79, jumpers ₹164, capacitors
about ₹22), plus a multimeter if you buy one. My sum, not a quote.

### Option C: your 2 L298N boards on 9 V from the bank, no booster (added Dec 18)

Details in [CHASSIS-4WD.md](CHASSIS-4WD.md), "Option C". For your Portronics
Luxcell Bind 20k, which gives 9 V on its built-in USB-C cable. With this you skip
the 2 TB6612s, the XL6009 and the cable to cut.

- [x] **L298N motor driver x 2** (yours)
- [x] **Portronics Luxcell Bind 20k power bank** (yours)
- [ ] **USB-C PD trigger board x 1**, one that can be set to 9 V (jumper, switch or
      pads) or a fixed 9 V version, with screw terminals. I didn't find one on
      Tomson's site; price not checked, so ask the shop
- [ ] **USB-A to USB-C cable** for the BOX, if you don't have a spare
- [ ] Capacitors (2 x 1000 uF), jumpers and the SS12D00 switch as in the list above
- [ ] Only if 9 V drops out with both plugs in: your XL4016 step-down set to 5 V
      for the BOX, plus a meter (or the shop) to set it once

No total yet, because the trigger board price isn't checked.

---

The rest of this file is the printed two-track tank (unchanged).

## Must buy

- [ ] **N20 6 V 200 RPM metal gear motor x 2** (12 mm body, 3 mm D shaft 9 to 10 mm long):
      [ElectronicsComp](https://www.electronicscomp.com/n20-6v-200-rpm-micro-metal-gear-motor),
      ₹192 each excl. GST, **only 2 left**. Order these first.
  - Every backup I re-opened is sold out:
    [Robocraze 150 RPM](https://robocraze.com/products/n20-150-rpm-dc-motor-for-robotics-high-torque) ₹261,
    [Quartz 200 RPM](https://quartzcomponents.com/collections/dc-motors/products/n20-metal-gear-micro-mini-motor-dc-3v-6v) ₹114,
    [Zbotic 200 RPM](https://zbotic.in/product/n20-6v-200-rpm-micro-metal-gear-box-dc-motor/) ₹189 excl. GST,
    [Zbotic 300 RPM](https://zbotic.in/product/n20-6v-300-rpm-micro-metal-gear-motor/) ₹251 excl. GST,
    [TNT 200 RPM](https://www.tntecomp.com/products/n20-6v-200-rpm-micro-metal-gear-motor) ₹261 (old copy).
    The old Robu link no longer opens the motor page.
  - Any N20 with a 12 x 10 mm gearbox and a 3 mm D shaft fits. 150 to 300 RPM all work.
    No spare is in stock anywhere I looked, so skip the spare for now.
- [ ] **TB6612FNG motor driver module x 1**:
      [Quartz](https://quartzcomponents.com/products/tb6612fng-dual-dc-motor-driver-module),
      ₹131 (was ₹182 yesterday; the page doesn't say whether GST is included), 228 in stock.
      Backup: [ElectronicsComp](https://www.electronicscomp.com/tb6612fng-dual-motor-driver-module-1a-for-arduino)
      ₹199 excl. GST, 47 in stock (old copy).
- [ ] **M3 screw kit x 2** (10 each of 6/8/10/12/15/25 mm Phillips, 60 nuts, 60 washers):
      [Quartz](https://quartzcomponents.com/products/bolts-and-nuts-kit-m3), ₹252 each, 38 in stock.
      Two kits give the 16 x M3x25 and 13 x M3x10 the tank uses (see BUILD.md step 4).
- [ ] **1000 uF 16 V electrolytic capacitor, 2-pack x 1**:
      [ElectronicsComp](https://www.electronicscomp.com/1000uf-16v-electrolytic-capacitor),
      ₹19 excl. GST, 1,769 in stock.
- [ ] **Jumper wire set, M-M + M-F + F-F, 40 each x 1**:
      [Robocraze](https://robocraze.com/products/jumper-wire-set-m2m-m2f-f2f-40-pcs-each),
      ₹164, 125 left.

## Battle parts (milestone 2; they do nothing until the battle firmware exists)

- [ ] **TSOP38238 IR receiver, 38 kHz x 2** (1 + spare):
      [Quartz](https://quartzcomponents.com/products/tsop38238-ir-receiver-diode-38khz),
      ₹13, 898 in stock (old copy).
- [ ] **5 mm IR LED, 940 nm (IR333C) x 2** (1 + spare):
      [Evelta](https://evelta.com/5-mm-round-ir-led-940nm-100ma-1-2v/),
      ₹10.14 excl. GST, stock unclear (the page says both in stock and sold out).
      Backup [Robocraze pair](https://robocraze.com/products/5mm-ir-transmitter-receiver-pair) ₹14, sold out.
- [ ] **S8050 NPN transistor (TO-92) x 3**:
      [Quartz](https://quartzcomponents.com/products/s8050-npn-transistor), ₹3 each, 1,018 in stock.
      Backup [ElectronicsComp 5-pack](https://www.electronicscomp.com/s8050-npn-general-purpose-transistor-20v-700ma-to-92-package)
      ₹24 excl. GST, 2,119 in stock. ([Robocraze 5-pack](https://robocraze.com/products/s8050-npn-bipolar-junction-transistor-to-92) is sold out.)
- [ ] **WS2812B RGB LED module x 3**:
      [Evelta 7Semi](https://evelta.com/7semi-ws2812b-digital-rgb-led-module/),
      ₹55 each excl. GST, 83 in stock.

## Small bits (any local electronics shop)

- [ ] Resistors: 68 R, 1 k, 330 R, 100 R, one each (a small resistor kit is easiest)
- [ ] Capacitors: 100 uF 10 V or more, 4.7 uF
- [ ] Mini slide switch SS12D00 for the motor power wire:
      [Robu](https://robu.in/product/1-month-warranty-255/), ₹1.61, stock not shown
- [ ] Heat-shrink tube kit (the old Robu link **couldn't open**; any kit is fine)
- [ ] Short USB-A to USB-C cable (bank to DOCK)
- [ ] An old USB-A cable to cut (bank to motor power)
- [ ] Velcro strap or zip ties (TB6612 board and the P4 camera on the turret)
- [ ] **Foam tape, 2 to 3 mm thick, about 1 m**: pads the BOX pocket and the camera,
      since the pockets are sized from online numbers with 2 mm room each side
- [ ] Double-sided tape (power bank floor, if it slides)
- [ ] **PLA or PETG filament, a 1 kg spool**: the parts need about 300 g at 3 walls
      and 20 to 25% infill, plus about 100 g for the two quick fit tests and a reprint
      (my estimate from the models' volume)

## Already have

- [x] ESP32-S3-BOX-3 + DOCK
- [x] Xiaomi 4i 10000 mAh power bank
- [x] ESP32-P4 camera (P4-EYE)

## Print (files in [stl/](stl/), details in BUILD.md step 3)

- [ ] `box_tank_motor_cap.stl` x 2 (print one first to test the N20 fit)
- [ ] `box_tank_wheel_set.stl` x 1 (tests the sprocket on the D shaft)
- [ ] `box_tank_link_set.stl` x 4 plates (print one first to test the filament pins)
- [ ] `box_tank_sleeve_set.stl` x 1
- [ ] `box_tank_hull.stl` x 1
- [ ] Fit test: `box_tank_deck.stl` at 10% infill, 2 walls (drop the docked BOX in)
- [ ] Fit test: `box_tank_turret.stl` at 10% infill, supports on (strap the camera on)
- [ ] `box_tank_deck.stl` x 1, real print
- [ ] `box_tank_turret.stl` x 1, real print, supports on

## Rough total

- Must buy, GST added: about **₹1,300**, plus shipping from 3 to 4 shops
  (was about ₹1,650 with a third motor and the higher driver price).
- Battle parts: about **₹270**; small bits about **₹200 to 300**.
- Filament: one 1 kg spool, typically ₹700 to 1,000 (my estimate, not checked).

These are my sums from the prices above, not quotes.
