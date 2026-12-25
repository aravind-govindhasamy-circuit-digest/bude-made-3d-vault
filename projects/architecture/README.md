# 🏛️ Architecture & Building Projects

This folder contains all residential, homestead, and architectural building projects in the vault.

## 📋 Catalog of Buildings

| Project | Type | Footprint / Carpet | Key Highlights | Viewer Link |
| :--- | :--- | :--- | :--- | :--- |
| **First Home** | 3-Bedroom G+1 | 1,147 + 1,147 sq.ft built-up + a 372 sq.ft stair room and service room | Master suite with walk-in and window seat, compact U stair in a closed stair hall beside the portico, fitted kitchen, the stair room and service room as one block with solar on its roof, portico, kitchen yard, laundry court, on a village farm with a cow, goats, hens, a dog, biogas, a worker's home and a farm shop | [Open 3D Plan](./viewer/?plan=first-home) |
| **Second Home** | The First Home on a 2-acre farm | 264' × 330' plot (2 acres) | The First Home unchanged in the south-west; a dairy, goat shed, country chickens, ducks on a farm pond, an apiary, a food forest, fodder, biogas, internal roads, a main gate and a farm gate | [Open 3D Plan](./viewer/?plan=second-home) · [Plan](./second-home/PLAN.md) · [Site SVG](./second-home/site-plan.svg) |
| **Compact Duplex Lite** | 3-Bedroom Villa | 4,066 sq.ft carpet | Central courtyard, oonjal hall, Kerala tiled portico, car shed, roof service room | [Open 3D Plan](./viewer/?plan=compact-duplex-lite) |
| **Compact Duplex Villa** | Courtyard Duplex | 2,958 sq.ft carpet | Central OTS courtyard, lotus pond, NBC optimized | [Open 3D Plan](./viewer/?plan=compact-duplex-villa) |
| **Duplex Villa** | Luxury Duplex | 4,651 sq.ft carpet | H-plan, home theatre, games lounge, private suites | [Open 3D Plan](./viewer/?plan=duplex-villa) |
| **70-Cent Agro-Homestead** | Integrated Homestead | 30,492 sq.ft plot | Permaculture zones, 231kL fish pond, 10kWp solar | [Open Master Plan](./integrated-homestead-70cents/) |
| **5-Acre Salem–Dharmapuri Farm** | Integrated Farm | 217,800 sq.ft plot | 14-guild food forest (47 species), 2,070 m³ lined pond, 50 goats, 32 bee colonies | [Open 3D + 2D Plan](./salem-dharmapuri-farm-5acres/) · [2D SVG](./salem-dharmapuri-farm-5acres/site-plan-2d.svg) |

---

## 🚶 Walk, export, 3D print

Every plan in the viewer has three buttons at the top right:

- **Walk:** walk through as a plain 5'6" figure, with the camera over its right shoulder like an open-world game, or in
  first person at 5'1" eye height. A USB or Bluetooth gamepad: left stick walks, right stick looks, hold A, RT or L3 to
  run, Y (or View/Back) switches first and third person, Start stops (and Start also begins a walk). Keyboard: W A S D
  or the arrows walk, the mouse looks (click the view to grab it), Shift runs, V switches the view, Esc stops. On a phone the
  left thumb walks and the right thumb looks round. Walls,
  railings, glass and furniture stop you, doors stand open, the stairs and landings carry you up and down, and the
  camera pulls in so it never looks through a wall or slab (indoors it sits closer, and the figure turns see-through). Press a pad button once after the page loads so the browser
  sees the pad.
- **3D model:** the house as a `.glb` in metres with its colours and textures, for Blender, Windows 3D Viewer or a
  phone's AR viewer.
- **3D print:** one STL per floor at 1:100, in millimetres, so the floors stack and lift off. Glass, doors, the garden
  and the compound wall are left out.

---

## 🏗️ Adding a New Building Project

1. Create a folder: `projects/architecture/<project-id>/`
2. Add your architectural definition in `plan.js` exporting:
   - `ROOMS`: Coordinates `[x0, y0, x1, y1]`, levels, categories, openings (doors/windows).
   - `SITE`: Plinths, steps, setback boundaries, road alignment, trees.
   - `LEVELS`: Slab elevations, ceiling heights, railings.
3. Write a validation script: `check-plan.mjs` ensuring non-overlapping rects, proper room sizes, and code compliance.
4. Register the plan in `projects/architecture/viewer/plans.js`.
5. Run verification:
   ```bash
   npm run check:plans
   ```
