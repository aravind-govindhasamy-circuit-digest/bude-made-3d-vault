# 🏛️ Architecture & Building Projects

This folder contains all residential, homestead, and architectural building projects in the vault.

## 📋 Catalog of Buildings

| Project | Type | Footprint / Carpet | Key Highlights | Viewer Link |
| :--- | :--- | :--- | :--- | :--- |
| **Compact Duplex Lite** | 4-Bedroom Villa | 3,722 sq.ft carpet | South-east kitchen, inside stair, guest suite, skylight | [Open 3D Plan](./viewer/?plan=compact-duplex-lite) |
| **Compact Duplex Villa** | Courtyard Duplex | 2,958 sq.ft carpet | Central OTS courtyard, lotus pond, NBC optimized | [Open 3D Plan](./viewer/?plan=compact-duplex-villa) |
| **Duplex Villa** | Luxury Duplex | 4,651 sq.ft carpet | H-plan, home theatre, games lounge, private suites | [Open 3D Plan](./viewer/?plan=duplex-villa) |
| **Tropical Courtyard Villa** | Vernacular Villa | 4,053 sq.ft carpet | Traditional Kerala hip roof, thinnai verandah, Vastu | [Open 3D Plan](./viewer/?plan=tropical-courtyard-villa) |
| **70-Cent Agro-Homestead** | Integrated Homestead | 30,492 sq.ft plot | Permaculture zones, 231kL fish pond, 10kWp solar | [Open Master Plan](./integrated-homestead-70cents/) |
| **5-Acre Salem–Dharmapuri Farm** | Integrated Farm | 217,800 sq.ft plot | 14-guild food forest (47 species), 2,070 m³ lined pond, 50 goats, 32 bee colonies | [Open 3D + 2D Plan](./salem-dharmapuri-farm-5acres/) · [2D SVG](./salem-dharmapuri-farm-5acres/site-plan-2d.svg) |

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
