# BUDE MADE Homestead: interactive 3D house and farm plans

> Interactive Three.js house plans for Tamil Nadu homes, plus farm and homestead master plans. Everything runs as a static site with no build step.

[![Three.js r160](https://img.shields.io/badge/Three.js-r160-8a2be2?style=for-the-badge&logo=three.js&logoColor=white)](https://threejs.org/)
[![Plan checks](https://img.shields.io/badge/Plan_checks-npm_test-00e5a3?style=for-the-badge&logo=node.js&logoColor=white)](#-plan-checks)
[![Git LFS](https://img.shields.io/badge/Git_LFS-STL_%26_CAD-4facfe?style=for-the-badge&logo=git-lfs&logoColor=white)](.gitattributes)

![Isometric 3D view of the Compact Duplex Lite plan with every floor stacked](projects/architecture/compact-duplex-lite/assets/images/compact-duplex-lite-all-iso.png)

---

## ✨ What's inside

- **Home plans 3D viewer:** four complete house plans in one viewer with wall cuts, stacked floors, real door and window openings, furniture, stairs, a Vastu grid, room schedule, CAD linework, studio, morning and night light, an eye-level walk mode, GLB export and 1:100 STL export for 3D printing.
- **Farm and homestead master plans:** a 70-cent integrated agro-homestead and a 5-acre Salem–Dharmapuri farm, each with its own 3D viewer, and a drafted 2D SVG site plan for the farm.
- **Homestead game:** a 3D farm life game at `/play/`, built from [its own repository](https://github.com/aravind-govindhasamy/homestead).
- **Plan checks:** every plan has a Node script that checks room overlaps, sizes against NBC 2016 minimums, Vastu zones, setbacks, water and planting numbers. `npm test` runs them all.

## 🏛️ Projects

| Project | Type | Size | Highlights | Open |
| :--- | :--- | :--- | :--- | :--- |
| [Second Home](projects/architecture/second-home/) | The First Home on a 2-acre farm | 2 acres, roads north and east | The First Home unchanged in the south-west; a dairy for 4 cows, a goat shed, country chickens, ducks on a farm pond, an apiary, a food forest, fodder, a biogas plant, internal roads, a main gate and a farm gate, [plan](projects/architecture/second-home/PLAN.md), [budget](projects/architecture/second-home/BUDGET.md), [site plan](projects/architecture/second-home/site-plan.svg) | `viewer/?plan=second-home` |
| [First Home](projects/architecture/first-home/) | G+1, terrace service room | 3 bedrooms, 1,189 + 1,222 sq.ft carpet | Small first home on a village farm: portico, kitchen yard, laundry court, a cow, goats, hens, a dog, fodder, biogas, a gate building with the farm shop, a common bathroom, the dog's shed and the worker's home, [farm plan](projects/architecture/first-home/FARM-PLAN.md), [budget](projects/architecture/first-home/BUDGET.md), [plumbing and wiring](projects/architecture/first-home/SERVICES.md) | `viewer/?plan=first-home` |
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
git clone https://github.com/BUDEGlobalEnterprise/bude-made-3d-vault.git
cd bude-made-3d-vault
git lfs pull     # fetches First Home's 3D print kit (STL and 3MF)
npm start        # serves the folder on http://localhost:3000
```

Open these in the browser (ES modules don't load from `file://`, so always go through the server):

- `http://localhost:3000/`: homepage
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
4. Add it to `HOUSES` in `scripts/build-pages.mjs`, add its pictures to `assets/img` and `assets/og`, and run `npm run pages`.

## 🧵 3D printing

The viewer's **3D print** button exports one STL per floor at 1:100, so the floors stack and lift off. First Home also has a ready-made [print kit](projects/architecture/first-home/print-kit/).

The print bed viewer, ESP32 robots and enclosures moved to [bude-made-3d-prints](https://github.com/BUDEGlobalEnterprise/bude-made-3d-prints).

## 📂 Repository layout

```text
bude-made-3d-vault/
├── index.html, style.css             # homepage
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
├── assets/                           # favicon and app icons, social share card
├── play/                             # the built Homestead game; don't edit by hand
├── scripts/build-pages.mjs          # writes the homepage, house pages and sitemap
├── scripts/build-play.mjs           # builds the game into play/
├── wrangler.jsonc, .assetsignore     # Cloudflare hosting
├── robots.txt, sitemap.xml, site.webmanifest
└── package.json                      # npm start, npm test
```

## 🌐 Hosting and SEO

The site is set up for `https://homestead.budeglobal.in/` on Cloudflare Workers static assets. Deploy with `npx wrangler deploy`, from a clone where `git lfs pull` has run, or the print kit uploads as small pointer files.

`npm run pages` writes the homepage, the 404 page, a page for each house (with its room sizes from `plan.js`) and `sitemap.xml`. Edit `scripts/build-pages.mjs`, not the HTML. `npm test` fails if a page no longer matches its plan.

`npm run play` rebuilds the game into `play/` from a clone of the homestead repository next to this one (run `npm install` there first), and adds this site's search tags and the link back to the plans.

## 🎨 Brand

The logo, colours and fonts follow [bude-made-brand](https://github.com/BUDEGlobalEnterprise/bude-made-brand). The marks in `assets/brand/` are the Royal Blue and white versions used by BUDE MADE Guides.

## 🛠️ Tech

Three.js r160 (via import map from unpkg), plain ES modules, HTML and CSS, Node.js for the plan checks and Git LFS for the print kit.

## 🔎 Keywords

3D house plans, interactive floor plan, Three.js house viewer, Indian house plans, Tamil Nadu house design, Kerala house plan, courtyard house, duplex house plan, Vastu floor plan, NBC 2016 room sizes, farm layout plan, integrated farming, food forest, homestead master plan.

---

`package.json` declares the MIT licence, but the repository has no `LICENSE` file yet.
