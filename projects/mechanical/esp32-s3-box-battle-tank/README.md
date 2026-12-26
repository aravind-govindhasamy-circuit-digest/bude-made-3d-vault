# 🛡️ ESP32-S3-BOX Battle Tank

> **A two-track IR battle tank built around the ESP32-S3-BOX-3 on its DOCK.** Phone joystick control over Wi-Fi, live hearts/QR HUD on the 2.4" screen, sound effects through the built-in speaker, an ESP32-P4 camera on the turret, and a Mi Power Bank inside the hull.

![ESP32-S3-BOX Battle Tank end-product preview](renders/box_tank_preview.jpg)

## 📏 Verified Dimensions & Fit Check

- **Overall Tank Size:** **19.3 × 14.3 × ~11.0 cm** (`193.2 × 143.4 mm` deck, `19.2 cm` over tracks, `~21.3 cm` long including barrel)
- **Xiaomi Power Bank 4i 10000mAh 22.5W (`B0D73W5Q39`):** `147.8 × 73.9 × 15.3 mm` — **matches** `bank_l = 148`, `bank_w = 74`, `bank_h = 15.3` inside the `82 mm` hull cavity.
- **ESP32-S3-BOX-3B (BOX-3 + plain DOCK):** The BOX is `61 × 66 × 16.6 mm` on Espressif's own spec sheet. No DOCK size is published, so the cradle uses `71 × 57 mm` scaled from Espressif's DOCK drawing, plus `2 mm` clearance a side (pocket `75 × 61 mm`). Pad the gap with foam tape.
- **ESP32-P4-EYE Camera:** Camera face listed online as `47.6 × 39.6 mm` (Espressif gives no size); thickness `25 mm` is a guess. It stands on the turret roof, lens forward; the turret is `56 × 69 mm`.
- Nothing is measured; see [BUILD.md](BUILD.md) section 2 for every size and its source.

## 🖨️ Print Readiness (`stl/`)

All 12 STL files in `stl/` are valid binary STLs resting flat at `Z = 0` (except the single-link preview `box_tank_link.stl`, use `box_tank_link_set.stl` instead) and fit a **200 × 200 mm** print bed (PLA or PETG, `0.2 mm` layers, 3 walls, 20–25% infill).

| File | Qty | Size (`X × Y × Z mm`) | Supports | Status |
| :--- | :--- | :--- | :--- | :--- |
| [box_tank_motor_cap.stl](stl/box_tank_motor_cap.stl) | 2 | `32.0 × 18.0 × 12.9` | None | **Print first (test N20 fit)** |
| [box_tank_wheel_set.stl](stl/box_tank_wheel_set.stl) | 1 | `154.9 × 77.7 × 16.4` | None | **Ready (test D-shaft fit)** |
| [box_tank_sleeve_set.stl](stl/box_tank_sleeve_set.stl) | 1 | `41.0 × 41.0 × 17.6` | None | **Ready (16 wheel sleeves)** |
| [box_tank_link_set.stl](stl/box_tank_link_set.stl) | **4 plates** | `74.2 × 34.4 × 24.0` | None | **Test 1 plate first** (`80` links total) |
| [box_tank_hull.stl](stl/box_tank_hull.stl) | 1 | `193.2 × 90.0 × 36.0` | None | **Ready** (fits Xiaomi 10000mAh) |
| [box_tank_deck.stl](stl/box_tank_deck.stl) | 1 | `193.2 × 143.4 × 63.1` | None | **Ready:** fit test at 10% infill first (estimated DOCK size) |
| [box_tank_turret.stl](stl/box_tank_turret.stl) | 1 | `78.0 × 69.0 × 50.0` | **Yes (ON)** | **Ready:** fit test at 10% infill first (camera thickness guessed) |

*(Individual spare parts also included in `stl/`: `box_tank_sprocket.stl`, `box_tank_idler.stl`, `box_tank_road_wheel.stl`, `box_tank_top_roller.stl`.)*

## 📄 Project Docs

- **[PLAN.md](PLAN.md)** — Architecture, ESP32-S3-BOX-3 pinout, battle rules, and milestones
- **[BUILD.md](BUILD.md)** — Step-by-step print, wiring, and assembly guide
- **[PARTS.md](PARTS.md)** — Bill of materials with buy links and estimates
- **[BENCH-TEST.md](BENCH-TEST.md)** — First power-on and drive verification steps
- **[cad/box_tank.scad](cad/box_tank.scad)** — Parametric OpenSCAD source
- **[firmware/box_tank/](firmware/box_tank/)** — Milestone 1 drive firmware (compiles, pending hardware test)
- **[CHASSIS-4WD.md](CHASSIS-4WD.md)** — Second option (Dec 18): the office 4WD acrylic chassis with 4 TT motors, 2 x TB6612 and an RFID-RC522, no printing
- **[wiring-4wd-l298n.svg](wiring-4wd-l298n.svg)** — Wiring picture for the 4WD chassis with your 2 L298Ns and the XL6009 boost
- **[wiring-4wd-l298n-pd9v.svg](wiring-4wd-l298n-pd9v.svg)** — Wiring picture for the 4WD chassis with your 2 L298Ns on 9 V straight from the Portronics bank (no booster)
- **[wiring-4wd-1x-l298n-5v.svg](wiring-4wd-1x-l298n-5v.svg)** — Wiring picture for option D: one L298N for all four motors, straight from the bank's 5 V, with the BOX-3 (the P4-EYE camera is not wired in; it runs on its own battery). Also as [PNG](wiring-4wd-1x-l298n-5v.png)
- **[firmware/box_tank_4wd/](firmware/box_tank_4wd/)** — Drive + RC522 firmware for the 4WD chassis (not compiled yet, not run on hardware)

## 🖥️ CAD Renders

![Assembly](renders/box_tank_assembly.png)
![Side view](renders/box_tank_side.png)
