# ESP32 Mini Battle Tank

> **Not tested on hardware.** This is a design that hasn't been built yet.
> The firmware compiles and the parts render, but expect to adjust fits,
> pins or timings on the first build. Prices are estimates.

A palm-sized (97 x 86 x 55 mm) tracked tank with an **ESP32-C3 as its base
and brain**. Drive it from your phone's browser over Wi-Fi, shoot other tanks
with an IR "gun" in the barrel, and count hits with the IR receiver on the
turret. Built from printed parts, two N20 gear motors, a DRV8833 driver and
one LiPo cell, for about ₹1,200 to 1,800 per tank (estimate).

![Assembly preview](renders/tank_assembly.png)

Full reasoning, parts list, wiring and battle rules: **[PLAN.md](PLAN.md)**.

## Folder

```text
esp32-mini-tank/
├── PLAN.md                  # choices, parts + prices, wiring, firmware notes
├── cad/
│   ├── mini_tank.scad       # every printed part, parametric (set `part`)
│   ├── export.sh            # renders all STLs into ../stl
│   └── stl_to_binary.py     # shrinks OpenSCAD's ASCII STL output
├── stl/                     # ready-to-print parts + assembly preview (Git LFS)
├── renders/                 # preview images
└── firmware/tank/
    ├── tank.ino             # drive, Wi-Fi controller, IR battle, failsafe
    ├── page.h               # the phone controller page
    └── platformio.ini
```

## Build steps

1. **Buy the parts** in [PLAN.md](PLAN.md#parts-per-tank). Measure your N20
   motor, battery and boards; if they differ, change the numbers at the top
   of `cad/mini_tank.scad` and run `cad/export.sh`.
2. **Test-print the track:** 3 links from `stl/tank_link.stl` (on their side,
   pin holes vertical) and one `tank_sprocket.stl`. Push 1.75 mm filament
   through as pins; links should swing freely and sit in the sprocket teeth.
   Adjust `pin_hole` or `seat_d` if needed.
3. **Print the rest:** hull, deck, turret, 2 sprockets, 2 idlers, 4 road
   wheels and 4 link sets (52 links) plus spares. PLA or PETG, 0.2 mm layers,
   3 walls, 20 % infill.
4. **Set the MT3608 to 5.0 V** with a multimeter, before it touches the ESP32.
5. **Wire it** as in [PLAN.md](PLAN.md#wiring): battery and TP4056 at the
   front (USB-C through the front wall), switch in the rear wall, DRV8833 and
   MT3608 on top of the battery, ESP32-C3 + TSOP38238 + IR LED + life LEDs in
   the turret.
6. **Flash** `firmware/tank/tank.ino` with the tank switch **off** (never feed
   the 5 V pin and USB at the same time). Arduino IDE: install "esp32 by
   Espressif" (3.1 or newer), board "ESP32C3 Dev Module", USB CDC On Boot:
   Enabled. Or `pio run -t upload` in `firmware/tank`.
7. **Bench test before the tracks go on:** switch on, join Wi-Fi
   `MiniTank-XX` (password `battle123`), open `http://192.168.4.1`. Push the
   stick up: both motors should spin forward. If one runs backwards, swap its
   two wires or set `INVERT_LEFT` / `INVERT_RIGHT`.
8. **Mechanical assembly:** drop the motors into the cradle (gearbox against
   the wall, shaft through), press the sprockets on the shafts, fit idlers
   and road wheels on M3 x 16 screws with nylock nuts, join each track into a
   loop of 26 links around sprocket and idler, slide the idler forward in its
   slot to take up slack, then screw the deck and turret on with M2 screws.
9. **Battle:** build a second tank, each player joins their own tank's
   network, and fire away. Phone buzzes on a hit; 3 hits and you're out until
   you tap Respawn.

## Controls

- **Left side of the screen:** joystick. Up drives forward, sideways turns.
- **FIRE:** shoots one IR shell (1 s reload).
- **Top bar:** lives, battery voltage, link state.
- Locking the phone or closing the page stops the tank within 0.3 s.

## Later ideas

- Bluetooth LE gamepad support (the C3 has BLE only, no Classic Bluetooth).
- A small piezo for firing and hit sounds.
- A scoreboard page that collects kills from several tanks on one network.
