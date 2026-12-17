# ESP32 Mini Monster Tank: plan

Status: **plan only** (Dec 16, 2026). No CAD, no firmware, nothing bought or
built. Prices marked *est* are guesses. Checked buy links come in a PARTS.md
before you order.

A 190 mm RC tank you drive from your phone. It's bigger, stronger and faster
than the [mini tank](../esp32-mini-tank/), and its turret turns round and round
without stopping. There's no screen, sound, smoke, camera or IR battle: it's
just a good RC tank. It's 3D printed (your choice, Dec 16), the same exception
as the [BOX tank](../esp32-s3-box-battle-tank/).

## What it is

- Two tracks, each driven by an N20 metal gear motor, running on two 18650
  cells (2S, 7.4 V).
- A round turret that spins endlessly, turned by a third N20 through a ring
  gear.
- A phone page from the tank's own Wi-Fi: the left stick drives, the right
  stick turns the turret.
- It brakes by itself if the phone goes quiet for 300 ms, like the other tanks.

**Why it can spin endlessly with no slip ring:** nothing electrical sits in
the turret. The turret motor is in the hull, and only gears touch the turret.

## Choices and why

| Choice | Pick | Why |
|---|---|---|
| Brain | ESP32-C3 SuperMini | Same as the mini tank, so its drive page, failsafe and battery code carry over. Needs 8 of its 13 pins. An S3 adds nothing here |
| Drive motors | 2x N20 6 V metal gear, 200 RPM, 3 mm D shaft | The BOX tank's hull and sprockets are already drawn for them. About 0.3 m/s (estimate, from the 16.2 mm sprocket pitch radius) |
| Turret motor | 1x N20 6 V, 30 to 60 RPM | Slow and strong. Through about 5:1 gearing, the turret turns once in about 6 s at 50 RPM |
| Drivers | 2x DRV8833 modules | Same as the mini tank. VM 2.7 to 10.8 V, so a full 2S pack (8.4 V) is fine. One drives the tracks, one channel of the second drives the turret |
| Power | 2x 18650 in a holder, a 2S BMS, an outside charger | Cells come out and charge one by one in a normal charger, which keeps them balanced. The BMS cuts off on a short and on over-discharge. No hobby LiPo charger needed |
| 5 V | Small buck module, set to 5.0 V | For the C3's 5 V pin (4.3 to 6 V) |
| Switch | Rocker or toggle, 3 A or more | The mini tank's SS12D00 slide switch is too small for three motors |
| Chassis | Fork of the BOX tank's CAD | Hull, tracks (10 mm pitch, 40 links a side), sprockets, wheels and motor caps are already drawn at 192 mm |
| Control | Phone page | Same as the other tanks, no remote to buy. A BLE gamepad can come later (the C3 has BLE only) |

**6 V motors on a 7.4 V pack.** The firmware keeps the average motor voltage
at 6.0 V. It reads the pack voltage and scales the PWM by `MAX_VOLTS / pack
voltage`. So the speed stays the same as the pack runs down. Raise `MAX_VOLTS`
later for more speed, at the cost of motor life.

## Size and layout (in words)

- About 192 x 140 mm over the tracks: the BOX tank's tracks and its
  193 x 90 mm hull.
- **Front:** the two drive N20s in the side walls, as on the BOX tank.
- **Floor, middle:** the 18650 holder lying flat, so the heaviest part sits
  low in the middle.
- **Rear:** the two DRV8833s, the buck, the BMS and the C3 on a shelf. The C3's
  USB-C is reachable through the back wall for flashing, and the switch is in
  the back wall.
- **Deck:** a round turret (about 70 mm) in the middle of the hull, barrel
  forward.
- **Weight:** about 500 g (estimate: print about 280 g, two cells about 95 g,
  motors, boards and screws).

## Turret

- **Bearing:** a printed collar under the turret drops through a hole in the
  deck, and a clip ring underneath holds it. Add a dab of grease. Toy RC tanks
  do it this way. Swap to a thin ball bearing only if it wobbles.
- **Drive:** a module 1 ring gear on the collar under the deck, with a small
  pinion on the turret N20 (about 5:1). The motor stands upright under the
  deck, **in front of or behind the ring**, because the 82 mm hull is too
  narrow beside it.
- **Control:** the stick sets the turning speed. There's no angle sensor and
  no homing.
- **Room for later:** the collar is hollow (about 22 mm), so a slip ring can
  drop in if you ever put lights or an IR gun in the turret. The barrel has a
  5 mm bore, so the mini tank's IR LED fits.

## Parts (one tank)

| Part | Qty | ₹ | Notes |
|---|---|---|---|
| ESP32-C3 SuperMini | 1 | 250 to 260 | Robocraze price from the mini tank plan |
| N20 6 V 200 RPM metal gear motor, 3 mm D shaft, 12 x 10 mm gearbox | 2 | 192 each, excl. GST | ElectronicsComp, seen Dec 16 (only 2 left then) |
| N20 6 V metal gear motor, 30 to 60 RPM, same size | 1 | not priced | Turret |
| DRV8833 motor driver module | 2 | 80 to 150 each *est* | Red 16-pin modules |
| 18650 Li-ion cell, flat top, 2500 to 3000 mAh | 2 | not priced | Same brand and age, genuine. Check the length with the holder |
| 2x 18650 holder, wired in series | 1 | not priced | |
| 2S BMS (8.4 V), 3 A or more | 1 | not priced | B-, BM and B+ pads |
| 18650 charger, 2-bay | 1 | not priced | Skip if you have one |
| Buck module, 5 V out (MP1584 or mini-360 type) | 1 | not priced | **Set it to 5.0 V before it touches the C3** |
| Rocker or toggle switch, 3 A or more | 1 | not priced | |
| 1000 uF 16 V capacitor + 3x 100 nF ceramic | 1 + 3 | 19 for a 2-pack | 1000 uF across the drivers, 100 nF on each motor |
| 100 k + 33 k resistors | 1 + 1 | | Battery reading |
| M3 kit + 6 loose M3x25 | 1 | 252 + a few | Quartz kit (10 each of 6 to 25 mm) |
| PLA or PETG | about 300 g | *est* 300 to 400 | |

Rough total: about ₹2,500 to 3,500 with the cells, a charger and filament
(*est*, not a quote).

## Wiring

```
 18650 + 18650 (series) -> 2S BMS (B-, BM, B+) -> P+ / P-

 P+ -> switch -> BAT+  (6.0 to 8.4 V)          P- -> GND (common)
 BAT+ -> DRV8833 #1 VCC, DRV8833 #2 VCC, buck IN+
 1000 uF across DRV8833 #1 VCC and GND (stripe to GND)
 buck OUT 5.0 V -> C3 5V pin   (never with USB plugged in: flash with the switch OFF)

 BAT+ -> 100k -+- 33k -> GND
               +-> GPIO 1  (8.4 V reads as 2.08 V, inside the C3's 0 to 2.5 V range at 11 dB)
```

| C3 GPIO | Goes to | Notes |
|---|---|---|
| 4 / 5 | DRV8833 #1 AIN1 / AIN2 | Left track, same pins as the mini tank |
| 6 / 7 | DRV8833 #1 BIN1 / BIN2 | Right track, same as the mini tank |
| 0 / 3 | DRV8833 #2 AIN1 / AIN2 | Turret motor |
| 1 | Battery divider | ADC1, works while Wi-Fi is on |
| 8 | On-board LED | Status, as on the mini tank |
| 10, 20, 21 | Free | Later IR gun on 10 and IR receiver on 20, as on the mini tank. Nothing that moves on 21 |

- If a DRV8833 module has an EEP, SLP or nSLEEP pin, tie it to 3V3.
- Avoid GPIO 2, 8 and 9 for inputs. They're the C3's boot strapping pins
  (8 only drives the LED).
- **Why the turret isn't on 20/21:** GPIO 21 is the serial TX that prints boot
  text at power-on, so a motor there would twitch.

## Firmware approach

Start from the mini tank's [tank.ino](../esp32-mini-tank/firmware/tank/tank.ino):

- **Keep:** its Wi-Fi network and WebSocket page, the tank mixing, the ramp,
  `MIN_DUTY`, the 300 ms failsafe, the battery reading and the ID from the MAC
  address.
- **Remove:** the IR shot, lives and life LEDs.
- **Add:**
  - A second stick on the page for the turret: stick sideways sets the turret
    speed, with a dead zone and its own max duty.
  - The `MAX_VOLTS` cap.
  - 2S battery levels: warn at 6.9 V and cut at 6.6 V. These are the mini
    tank's 3.45 V and 3.30 V per cell, doubled.
  - The divider ratio changes to 133/33.
- **PWM channels:** the C3 has 6 LEDC channels. The drive uses 4 and the turret
  2, so all 6 are taken. If an IR gun comes later, its 38 kHz carrier goes on
  the RMT block instead.
- **Failsafe:** stops the turret too, not just the tracks.

## Things that need care

- **Stall current:** check it on your motor listing. At 8.4 V it's higher than
  at 6 V, and it has to stay under the DRV8833 module's rating (about 1.2 A
  continuous, per the mini tank plan).
- **Cells:** buy genuine cells, never short the pack, and use a BMS rated 3 A
  or more.
- **Turret grabbed by a hand:** its motor stalls. The turret's max duty is
  capped lower than the tracks', and the gears are printed, so expect to
  reprint a pinion one day rather than burn a motor.
- **Pivot turns on carpet:** at about 500 g, a turn needs about 0.25 kg·cm at
  each sprocket including friction (my estimate, not measured). Test it early.
  If it struggles, drop to 150 RPM motors.
- **Not built:** nothing here has been printed or run.

## Milestones

1. **Firmware:** fork the mini tank code, compile it, and bench test with the
   motors loose (drive, turret, the failsafe, a battery cut at 6.6 V on a bench
   supply).
2. **CAD:** fork the BOX tank model: cell bay, rear shelf, round turret, ring
   gear and turret motor mount. Test print the ring gear and pinion, a motor
   cap and one link plate first.
3. **Build and drive:** pivot on carpet, climb a book, check the run time.

## Decided (Dec 16)

- Printed, about 190 mm, the turret spins endlessly, no extras.

Still open:
- Drive motor speed: 200 RPM (my pick) or 300 RPM (faster, less push, hard
  floors only).
- A BLE gamepad later, or phone only.
