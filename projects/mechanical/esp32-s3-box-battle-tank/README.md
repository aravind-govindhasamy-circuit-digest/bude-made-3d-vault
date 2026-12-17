# 🛡️ ESP32-S3-BOX Battle Tank

> **A two-track IR battle tank built around the ESP32-S3-BOX-3 on its DOCK.** Phone joystick control over Wi-Fi, live hearts/QR HUD on the 2.4" screen, sound effects through the built-in speaker, an ESP32-P4 camera on the turret, and a Mi Power Bank inside the hull.

![ESP32-S3-BOX Battle Tank end-product preview](renders/box_tank_preview.jpg)

## 📏 Verified Dimensions & Fit Check

- **Overall Tank Size:** **19.3 × 14.3 × ~11.0 cm** (`193.2 × 143.4 mm` deck, `19.2 cm` over tracks, `~21.3 cm` long including barrel)
- **Xiaomi Power Bank 4i 10000mAh 22.5W (`B0D73W5Q39`):** `147.8 × 73.9 × 15.3 mm` — **matches** `bank_l = 148`, `bank_w = 74`, `bank_h = 15.3` inside the `82 mm` hull cavity.
- **ESP32-S3-BOX-3B (BOX-3 + plain DOCK):** Main unit is listed online as `61 × 66 × 16.6 mm` (+ DOCK base). The cradle now takes bare measured sizes (`box_meas_w/h/d`) and adds `box_gap = 1 mm` a side; defaults give a `68 × 32 mm` pocket (the DOCK depth of `30 mm` is a guess). **Measure your docked BOX-3B, set the numbers, then export `box_tank_deck.stl`.**
- **ESP32-P4-EYE Camera:** Listed online as `47.6 × 39.6 mm` (not confirmed on Espressif's own pages). The turret now sizes itself from `cam_meas_w/d/h`: `64 × 67 mm` for the P4-EYE (was `56 × 60`), with the camera 1 mm clear of the TSOP mast and the strap slots on the flat of the roof. **Measure the camera the way it sits, then export `box_tank_turret.stl` and the deck together.**

## 🖨️ Print Readiness (`stl/`)

All 12 STL files in `stl/` are valid binary STLs resting flat at `Z = 0` (except the single-link preview `box_tank_link.stl`, use `box_tank_link_set.stl` instead) and fit a **200 × 200 mm** print bed (PLA or PETG, `0.2 mm` layers, 3 walls, 20–25% infill).

| File | Qty | Size (`X × Y × Z mm`) | Supports | Status |
| :--- | :--- | :--- | :--- | :--- |
| [box_tank_motor_cap.stl](stl/box_tank_motor_cap.stl) | 2 | `32.0 × 18.0 × 12.9` | None | **Print first (test N20 fit)** |
| [box_tank_wheel_set.stl](stl/box_tank_wheel_set.stl) | 1 | `154.9 × 77.7 × 16.4` | None | **Ready (test D-shaft fit)** |
| [box_tank_sleeve_set.stl](stl/box_tank_sleeve_set.stl) | 1 | `41.0 × 41.0 × 17.6` | None | **Ready (16 wheel sleeves)** |
| [box_tank_link_set.stl](stl/box_tank_link_set.stl) | **4 plates** | `74.2 × 34.4 × 24.0` | None | **Test 1 plate first** (`80` links total) |
| [box_tank_hull.stl](stl/box_tank_hull.stl) | 1 | `193.2 × 90.0 × 36.0` | None | **Ready** (fits Xiaomi 10000mAh) |
| [box_tank_deck.stl](stl/box_tank_deck.stl) | 1 | old file | None | **Wait:** stale; measure the docked BOX, set `box_meas_*`, export again |
| [box_tank_turret.stl](stl/box_tank_turret.stl) | 1 | old file (`78.0 × 60.0 × 34.0`) | **Yes (ON)** | **Wait:** stale, too small for the P4-EYE; set `cam_meas_*`, export again with the deck |

*(Individual spare parts also included in `stl/`: `box_tank_sprocket.stl`, `box_tank_idler.stl`, `box_tank_road_wheel.stl`, `box_tank_top_roller.stl`.)*

## 📄 Project Docs

- **[PLAN.md](PLAN.md)** — Architecture, ESP32-S3-BOX-3 pinout, battle rules, and milestones
- **[BUILD.md](BUILD.md)** — Step-by-step print, wiring, and assembly guide
- **[PARTS.md](PARTS.md)** — Bill of materials with buy links and estimates
- **[BENCH-TEST.md](BENCH-TEST.md)** — First power-on and drive verification steps
- **[cad/box_tank.scad](cad/box_tank.scad)** — Parametric OpenSCAD source
- **[firmware/box_tank/](firmware/box_tank/)** — Milestone 1 drive firmware (compiles, pending hardware test)

## 🖥️ CAD Renders

![Assembly](renders/box_tank_assembly.png)
![Side view](renders/box_tank_side.png)
