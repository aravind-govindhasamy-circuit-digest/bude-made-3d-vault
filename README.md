# Bude Made 3D Vault: interactive 3D house plans, farm plans and a 3D print bed viewer

> Interactive Three.js house plans for Tamil Nadu homes, farm and homestead master plans, OpenSCAD CAD and a browser print bed viewer that measures **STL, 3MF, GLB and OBJ** files in millimetres. Everything runs as a static site with no build step.

[![Three.js r160](https://img.shields.io/badge/Three.js-r160-8a2be2?style=for-the-badge&logo=three.js&logoColor=white)](https://threejs.org/)
[![OpenSCAD](https://img.shields.io/badge/OpenSCAD-Parametric_CAD-F7B600?style=for-the-badge&logo=openscad&logoColor=black)](https://openscad.org/)
[![3D printing](https://img.shields.io/badge/3D_Print-STL_%7C_3MF-10b981?style=for-the-badge&logo=makerbot&logoColor=white)](#-3d-printing)
[![Plan checks](https://img.shields.io/badge/Plan_checks-npm_test-00e5a3?style=for-the-badge&logo=node.js&logoColor=white)](#-plan-checks)
[![Git LFS](https://img.shields.io/badge/Git_LFS-STL_%26_CAD-4facfe?style=for-the-badge&logo=git-lfs&logoColor=white)](.gitattributes)

![Isometric 3D view of the Compact Duplex Lite plan with every floor stacked](projects/architecture/compact-duplex-lite/assets/images/compact-duplex-lite-all-iso.png)

---

## ✨ What's inside

- **Home plans 3D viewer:** four complete house plans in one viewer with wall cuts, stacked floors, real door and window openings, furniture, stairs, a Vastu grid, room schedule, CAD linework, studio, morning and night light, an eye-level walk mode, GLB export and 1:100 STL export for 3D printing.
- **Farm and homestead master plans:** a 70-cent integrated agro-homestead and a 5-acre Salem–Dharmapuri farm, each with its own 3D viewer, and a drafted 2D SVG site plan for the farm.
- **Print bed viewer:** drag an `.stl`, `.3mf`, `.glb`, `.gltf` or `.obj` onto the homepage to see it on a 256 × 256 mm build plate with a live X × Y × Z size in millimetres, a triangle count and a wireframe view.
- **Plan checks:** every plan has a Node script that checks room overlaps, sizes against NBC 2016 minimums, Vastu zones, setbacks, water and planting numbers. `npm test` runs them all.
- **OpenSCAD CAD:** a parametric snap-fit electronics enclosure with Customizer sliders.

## 🏛️ Projects

| Project | Type | Size | Highlights | Open |
| :--- | :--- | :--- | :--- | :--- |
| [Second Home](projects/architecture/second-home/) | The First Home on a 2-acre farm | 2 acres, roads north and east | The First Home unchanged in the south-west; a dairy for 4 cows, a goat shed, country chickens, ducks on a farm pond, an apiary, a food forest, fodder, a biogas plant, internal roads, a main gate and a farm gate, [plan](projects/architecture/second-home/PLAN.md), [budget](projects/architecture/second-home/BUDGET.md), [site plan](projects/architecture/second-home/site-plan.svg) | `viewer/?plan=second-home` |
| [First Home](projects/architecture/first-home/) | Single storey, terrace service room | 2 bedrooms, 952 sq.ft | Small first home on a village farm: portico, kitchen yard, laundry court, a cow, goats, hens, a dog, fodder, biogas, a gate building with the farm shop, a common bathroom, the dog's shed and the worker's home, [farm plan](projects/architecture/first-home/FARM-PLAN.md), [budget](projects/architecture/first-home/BUDGET.md), [plumbing and wiring](projects/architecture/first-home/SERVICES.md) | `viewer/?plan=first-home` |
| [Compact Duplex Lite](projects/architecture/compact-duplex-lite/) | Courtyard duplex | 4 bedrooms | Central courtyard, oonjal hall, south-east kitchen, inside stair, Chettinad finish, [budget plan](projects/architecture/compact-duplex-lite/BUDGET-PLAN.md), [plumbing and wiring model](projects/architecture/compact-duplex-lite/SERVICES.md) | `viewer/?plan=compact-duplex-lite` |
| [Compact Duplex Villa](projects/architecture/compact-duplex-villa/) | Courtyard duplex | 2,958 sq.ft carpet | Every room sized to its furniture and NBC 2016, OTS courtyard, lotus pond | `viewer/?plan=compact-duplex-villa` |
| [Duplex Villa](projects/architecture/duplex-villa/) | H-shaped duplex | 33-cent plot | Grand suites, home theatre, games lounge, [10-year budget roadmap](projects/architecture/duplex-villa/budget-and-10year-investment-plan.md) | `viewer/?plan=duplex-villa` |
| [70-Cent Integrated Homestead](projects/architecture/integrated-homestead-70cents/) | Agro-homestead | 30,492 sq.ft | Machinery barn, dairy, aquaculture pond, polyhouse, solar, biogas | own viewer |
| [5-Acre Salem–Dharmapuri Farm](projects/architecture/salem-dharmapuri-farm-5acres/) | Integrated farm | 5 acres | 14-guild food forest, lined pond, goats, 32 bee colonies, [2D site plan](projects/architecture/salem-dharmapuri-farm-5acres/site-plan-2d.svg) | own viewer |

<p>
  <img src="projects/architecture/duplex-villa/assets/images/duplex-villa-all-plan3d.png" alt="Duplex Villa 3D floor plans for the ground floor, first floor and roof terrace" width="49%">
  <img src="projects/architecture/salem-dharmapuri-farm-5acres/assets/images/salem-farm-iso.png" alt="Colour isometric 3D view of the 5-acre Salem–Dharmapuri farm plan" width="49%">
</p>
<p>
  <img src="projects/architecture/compact-duplex-lite/assets/images/compact-duplex-lite-walk-living.png" alt="Eye-level walk mode inside the Compact Duplex Lite living room" width="49%">
</p>

## 🚀 Quick start

You need Node.js 18 or newer and an internet connection, because Three.js and the fonts load from a CDN.

```bash
git clone https://github.com/aravind-govindhasamy-circuit-digest/bude-made-3d-vault.git
cd bude-made-3d-vault
git lfs pull     # fetches the STL files (the homepage villa model needs them)
npm start        # serves the folder on http://localhost:3000
```

Open these in the browser (ES modules don't load from `file://`, so always go through the server):

- `http://localhost:3000/`: homepage and print bed viewer
- `http://localhost:3000/projects/architecture/viewer/`: home plans viewer. Add `?plan=duplex-villa&floor=1&view=iso` to jump to a plan, floor and view, or press <kbd>[</kbd> and <kbd>]</kbd> to step through the houses.
- `http://localhost:3000/projects/architecture/integrated-homestead-70cents/`
- `http://localhost:3000/projects/architecture/salem-dharmapuri-farm-5acres/`

## ✅ Plan checks

```bash
npm test          # same as npm run check:plans
```

Each `projects/architecture/<plan>/check-plan.mjs` uses `node:assert`, so a broken rule fails the run. The checks cover room overlaps and sizes, Vastu zones, setbacks, carpet areas, structure, and for the farm and homestead the zone areas, pond volume against runoff, planting counts, bee forage by month and animal housing space.

## 🏗️ Adding a house

1. Create `projects/architecture/<id>/plan.js` with the rooms, doors, windows, furniture, stairs and a `SITE` block for plinths, steps, paving, planting, dimensions and framing. Copy an existing plan to start.
2. Add one line for it to `projects/architecture/viewer/plans.js`. The viewer has no per-house code.
3. Add a `check-plan.mjs` and list it in the `check:plans` script in `package.json`.
4. Optionally add a redirect `index.html` like the other houses, so `projects/architecture/<id>/` opens the viewer.

## 🧵 3D printing

- **Print bed viewer:** drop a file on the homepage to check it fits a 256 × 256 mm bed before slicing. STL and 3MF are read as Z-up millimetres, the same as slicers export them.
- **House models:** the viewer's **3D print** button exports one STL per floor at 1:100 so the floors stack and lift off.
- **OpenSCAD:** `cad/openscad/parametric_enclosure.scad` is a snap-fit project box with M3 PCB bosses. Open it in OpenSCAD for the Customizer, or export from the terminal:

  ```bash
  openscad -o enclosure.stl -D 'part="base"' cad/openscad/parametric_enclosure.scad
  ```

Recommended FDM clearances:

| Fit | Clearance | Use |
| :--- | :--- | :--- |
| Press fit | 0.05 to 0.10 mm | Magnets, bearings, heat-set inserts |
| Snap or sliding fit | 0.15 to 0.20 mm | Enclosure lids, sliding covers, clips |
| Print-in-place | 0.30 to 0.40 mm | Hinges, swivel joints, geared mechanisms |

## 📂 Repository layout

```text
bude-made-3d-vault/
├── index.html, vault.js, style.css   # homepage and print bed viewer (Three.js)
├── projects/
│   └── architecture/
│       ├── viewer/                   # shared 3D viewer for every house (app.js, plans.js)
│       ├── second-home/              # the First Home duplicated on a 2-acre farm: plan.js, budget, site plan
│       ├── first-home/               # G+1 home with a master suite on a village farm: plan.js, farm plan, services, budget
│       ├── compact-duplex-lite/      # plan.js, check-plan.mjs, renders, budget plan
│       ├── compact-duplex-villa/
│       ├── duplex-villa/
│       ├── integrated-homestead-70cents/  # own viewer
│       ├── salem-dharmapuri-farm-5acres/  # own viewer + 2D SVG site plan
│       └── renders/
├── cad/openscad/parametric_enclosure.scad
├── assets/                           # favicon and app icons, social share card
├── scripts/set-site-url.mjs          # sets the real site address for SEO tags
├── robots.txt, sitemap.xml, site.webmanifest
└── package.json                      # npm start, npm test
```

These folders only hold a README describing what will go there, with no files yet: `cad/fusion360` (not created), `collections/` (3D printing models, slicer profiles), `experiments/` and `projects/product-design/`. `projects/mechanical/` holds one project so far, the ESP32 Mini Battle Tank (OpenSCAD parts, STLs and firmware, not yet built). The Cyber Crystal, Particle Nebula, Snap-Fit Box and Servo Bracket cards on the homepage are generated in code, not loaded from files.

## 🌐 Hosting and SEO

Every page has a title, description, canonical link, Open Graph and Twitter card tags, JSON-LD structured data and icons, and the site ships `robots.txt`, `sitemap.xml` and a web manifest. Until the vault is hosted, those tags point at the placeholder `https://SITE-URL.example/`. Once you know the address, run:

```bash
npm run seo:url -- https://your-site.example/bude-made-3d-vault/
```

If you host it on GitHub Pages, note that Pages serves Git LFS files as small pointer files, so the homepage villa STL won't load there unless the STLs are moved out of LFS or hosted elsewhere.

## 🛠️ Tech

Three.js r160 (via import map from unpkg), plain ES modules, HTML and CSS, Node.js for the plan checks, OpenSCAD for parametric CAD and Git LFS for STL and CAD files.

## 🔎 Keywords

3D house plans, interactive floor plan, Three.js house viewer, Indian house plans, Tamil Nadu house design, Kerala house plan, courtyard house, duplex house plan, Vastu floor plan, NBC 2016 room sizes, farm layout plan, integrated farming, food forest, homestead master plan, STL viewer, 3MF viewer, print bed size checker, OpenSCAD enclosure, 3D printing.

---

`package.json` declares the MIT licence, but the repository has no `LICENSE` file yet.
