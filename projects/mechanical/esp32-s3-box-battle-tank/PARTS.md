# BOX Tank: parts to buy (one tank)

Every link below was opened on **Dec 16, 2026**. The price and stock are what
the page showed that day. "excl. GST" means the shop adds 18% GST at checkout.
Links marked **not checked** came from a search result and the page itself
wasn't opened, so check it before you order.

You already have the **ESP32-S3-BOX-3 + DOCK**, the **power bank** and the
**ESP32-P4 camera**, so they aren't in the list.

## Must buy

| # | Part | Qty | Pick this | Price seen | Stock seen | Backup |
|---|---|---|---|---|---|---|
| 1 | N20 6 V 200 RPM metal gear motor (3 mm D shaft, 12 mm body) | 2 (+1 spare) | [ElectronicsComp](https://www.electronicscomp.com/n20-6v-200-rpm-micro-metal-gear-motor) | ₹192 each, excl. GST | **only 2 left** | [Robocraze 150 RPM](https://robocraze.com/products/n20-150-rpm-dc-motor-for-robotics-high-torque) ₹261 (sold out), [Quartz 200 RPM](https://quartzcomponents.com/collections/dc-motors/products/n20-metal-gear-micro-mini-motor-dc-3v-6v) ₹114 (out of stock), [Robu 200 RPM](https://robu.in/?p=75011) (price not shown) |
| 2 | TB6612FNG motor driver module | 1 | [Quartz](https://quartzcomponents.com/products/tb6612fng-dual-dc-motor-driver-module) | ₹182, excl. GST | 26 | [ElectronicsComp](https://www.electronicscomp.com/tb6612fng-dual-motor-driver-module-1a-for-arduino) ₹199 excl. GST (47 in stock) |
| 3 | M3 screw kit (Phillips 6/8/10/12/15/25 mm, 10 each, 60 nuts, 60 washers) | **2** | [Quartz](https://quartzcomponents.com/products/bolts-and-nuts-kit-m3) | ₹252 each | 40 | Two kits give the 16 x M3x25 the wheels need |
| 4 | 1000 uF 16 V electrolytic capacitor (2-pack) | 1 pack | [ElectronicsComp](https://www.electronicscomp.com/1000uf-16v-electrolytic-capacitor) | ₹19, excl. GST | 1,769 | |
| 5 | Jumper wires, M-M + M-F + F-F, 40 each | 1 set | [Robocraze](https://robocraze.com/products/jumper-wire-set-m2m-m2f-f2f-40-pcs-each) | ₹164 | 356 | |

The motors matter most. ElectronicsComp had only 2, so order them first or
pick a backup. **The model is drawn for a 12 x 10 mm gearbox and a 3 mm D shaft
9 to 10 mm long.** Any N20 with those numbers fits. 150 to 300 RPM all work
(lower is slower with more push).

## For the battle parts (milestone 2, firmware not written yet)

You can wire these now; they do nothing until the battle firmware exists.

| # | Part | Qty | Pick this | Price seen | Stock seen | Backup |
|---|---|---|---|---|---|---|
| 6 | TSOP38238 IR receiver, 38 kHz | 1 (+1 spare) | [Quartz](https://quartzcomponents.com/products/tsop38238-ir-receiver-diode-38khz) | ₹13 | 848 | |
| 7 | 5 mm IR LED, 940 nm (IR333C) | 1 (+1 spare) | [Evelta](https://evelta.com/5-mm-round-ir-led-940nm-100ma-1-2v/) | ₹10.14, excl. GST | unclear | [Robocraze pair](https://robocraze.com/products/5mm-ir-transmitter-receiver-pair) ₹14 (sold out) |
| 8 | S8050 NPN transistor (TO-92) | 1 (+spares) | [Quartz](https://quartzcomponents.com/products/s8050-npn-transistor) **not checked** | | | [ElectronicsComp](https://www.electronicscomp.com/s8050-npn-general-purpose-transistor-20v-700ma-to-92-package) **not checked**, [Robocraze 5-pack](https://robocraze.com/products/s8050-npn-bipolar-junction-transistor-to-92) ₹10 (sold out) |
| 9 | WS2812B RGB LED module | 3 | [Evelta 7Semi](https://evelta.com/7semi-ws2812b-digital-rgb-led-module/) | ₹55 each, excl. GST | 83 | |

## Small bits (any local electronics shop; no links checked)

- Resistors: 68 R, 1 k, 330 R, 100 R (one each; a resistor kit is easiest).
- Capacitors: 100 uF 10 V or more, 4.7 uF.
- Mini slide switch (SS12D00 or similar) for the motor power wire. Search
  result, **not checked**: [Robu SS12D00](https://robu.in/product/1-month-warranty-255/).
- Heat-shrink tube kit. Search result, **not checked**:
  [Robu 328 pcs](https://robu.in/product/328pcs-heat-shrink-tube-heat-shrink-tube-kit/).
- Short USB-A to USB-C cable (bank to DOCK).
- An old USB-A cable to cut (bank to motor power).
- Velcro strap or zip ties (TB6612 board, camera), double-sided foam tape.
- About 250 g of PLA or PETG filament.

I couldn't find a USB-C power-only pigtail to link. The P4 camera can run on
its own Li-ion battery, or on a normal USB-C cable from the bank's spare port.

## Rough total

Must buy (1 to 5), with 3 motors, GST added: about **₹1,650**.
Battle parts (6 to 9) and small bits: about **₹350**. Both are estimates
from the prices above plus shipping guesses, not quotes.
