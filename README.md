# 💎 bude-made-3d-vault

> **A personal repository, CAD laboratory, and 3D printing asset vault built for Autodesk Fusion 360, OpenSCAD parametric design, real-time WebGL experiments, and printable collections.**

[![GitHub Repo](https://img.shields.io/badge/GitHub-BUDEGlobalEnterprise%2Fbude--made--3d--vault-00f2fe?style=for-the-badge&logo=github&logoColor=black)](https://github.com/BUDEGlobalEnterprise/bude-made-3d-vault)
[![Fusion 360 Ready](https://img.shields.io/badge/Autodesk-Fusion_360-E56B24?style=for-the-badge&logo=autodesk&logoColor=white)](https://www.autodesk.com/products/fusion-360/)
[![OpenSCAD Powered](https://img.shields.io/badge/OpenSCAD-Parametric_CAD-F7B600?style=for-the-badge&logo=openscad&logoColor=black)](https://openscad.org/)
[![3D Printing Focused](https://img.shields.io/badge/3D_Printing-FDM_%26_SLA-10b981?style=for-the-badge&logo=makerbot&logoColor=white)](https://github.com/BUDEGlobalEnterprise/bude-made-3d-vault)
[![Three.js](https://img.shields.io/badge/Three.js-r160-8a2be2?style=for-the-badge&logo=three.js&logoColor=white)](https://threejs.org/)
[![Git LFS](https://img.shields.io/badge/Git_LFS-Enabled-4facfe?style=for-the-badge&logo=git-lfs&logoColor=white)](https://git-lfs.com/)

---

## 🌟 Overview

`bude-made-3d-vault` is an engineered workspace uniting **CAD engineering**, **3D printing workflows**, and **creative 3D experiments** under one roof:

1. **Autodesk Fusion 360 Integration**:
   - Organized archive for `.f3d` native parametric files and `.step` universal boundary-representation solids for high-accuracy slicing.
2. **OpenSCAD Parametric Code**:
   - Code-driven 3D models (`.scad`) with customizer sliders, math-based geometries, and modular libraries. Plain-text `.scad` files feature full Git diff tracking!
3. **3D Printing Hub (STL / 3MF / Slicer Profiles)**:
   - Dedicated folders for functional parts, mechanical mechanisms, and electronics enclosures.
   - Slicer presets for Bambu Studio, OrcaSlicer, PrusaSlicer, and Cura.
4. **Interactive 3D Stage & Print Bed Inspector**:
   - Built-in real-time Three.js viewer with drag-and-drop support for `.stl`, `.glb`, `.gltf`, and `.obj`.
   - Visual 256&times;256 mm build plate with live bounding box measurements (`X × Y × Z mm`) to check whether a part fits your printer before slicing.
5. **Git LFS Configured**:
   - Automated Large File Storage tracking for `.stl`, `.3mf`, `.step`, `.f3d`, `.blend`, `.hdr`, and `.glb`.

---

## 📂 Vault Architecture

```text
bude-made-3d-vault/
├── cad/                          # CAD engineering & parametric sources
│   ├── fusion360/                # Autodesk Fusion 360 projects (.f3d) & .step
│   │   ├── projects/             # Native .f3d / .f3z component archives
│   │   └── step/                 # Universal STEP solids for high-precision slicing
│   └── openscad/                 # Parametric code-based 3D models
│       ├── libraries/            # Reusable OpenSCAD modules (threads, joints)
│       └── parametric_enclosure.scad # Starter snap-fit project enclosure
│
├── collections/                  # 3D printable assets & material libraries
│   ├── 3d-printing/              # Ready-to-print production models (.3mf, .stl)
│   │   ├── functional/           # Brackets, tool holders, wall mounts
│   │   ├── mechanical/           # Gears, bearings, compliant mechanisms
│   │   └── enclosures/           # Custom electronics & Raspberry Pi cases
│   ├── slicer-profiles/          # Bambu Studio, OrcaSlicer & PrusaSlicer presets
│   ├── models/                   # Digital assets (.glb, .blend, .obj)
│   ├── materials/                # Procedural shaders & material setups
│   └── hdri/                     # Lighting environment maps (.hdr)
│
├── experiments/                  # Creative 3D prototypes & WebGL sandboxes
│   ├── 01-cyber-crystal/         # Procedural geometry & refraction study
│   ├── 02-particle-nebula/       # GPU particle simulation & turbulence
│   └── 03-holographic-shader/    # Rim-lighting & holographic GLSL shaders
│
├── projects/                     # Multi-domain 3D design & engineering packages
│   ├── architecture/             # Architectural & building design packages
│   │   ├── viewer/                   # One 3D plan viewer for every house (Three.js r160)
│   │   ├── renders/                  # Stills, turntable clips & wireframe breakdowns
│   │   ├── tropical-courtyard-villa/ # Kerala vernacular villa: plan data, OpenSCAD CAD & 2D blueprint
│   │   ├── duplex-villa/             # H-shaped concrete duplex on a walled rural plot: 5 views
│   │   ├── compact-duplex-villa/     # Courtyard duplex: 2,958 sq.ft carpet (−36%), NBC optimized
│   │   ├── compact-duplex-lite/      # 3rd ground bedroom, step-free parents' bath, reading nook
│   │   ├── integrated-homestead-70cents/ # 70-Cent (30,492 sq.ft) mechanized agro-homestead master plan
│   │   └── salem-dharmapuri-farm-5acres/ # 5-acre semi-arid farm: food forest, pond, goats & apiary
│   ├── mechanical/               # Robotics, kinematics, gearboxes & servo brackets
│   └── product-design/           # Consumer electronics, enclosures & desk accessories
│
├── index.html                    # Interactive 3D Web Vault & Build Plate Viewer
├── style.css                     # Cyber-glass styling with print metrics
├── vault.js                      # Three.js engine with STLLoader & mm measurement
├── package.json                  # Local web server runner & check scripts
├── .gitattributes                # Git LFS tracking for CAD, STL & 3MF formats
└── .gitignore                    # Slicer temp files, CAD caches & DCC rules
```

---

## 🛠️ CAD & 3D Printing Workflows

### 🔹 Autodesk Fusion 360
1. Save master project files using **File > Export > Autodesk Fusion Archive (*.f3d)** into `cad/fusion360/projects/`.
2. Export **STEP** (`.step`) into `cad/fusion360/step/`. Modern slicers (Bambu Studio, OrcaSlicer, PrusaSlicer) slice directly from STEP files, producing curved arcs without polygon faceting.

### 🔹 OpenSCAD
1. Place parametric scripts in `cad/openscad/`.
2. Group user variables at the top to activate the **OpenSCAD Customizer GUI**.
3. Compile directly to STL from your terminal:
   ```bash
   openscad -o collections/3d-printing/functional/bracket.stl cad/openscad/bracket.scad
   ```

### 🔹 Inspecting Models in the 3D Viewer
1. Launch the server (it also prints a network URL for other devices on your LAN):
   ```bash
   npm start
   ```
2. Open `http://localhost:3000` in your browser.
3. Drag and drop any **`.stl`**, **`.3mf`**, or **`.glb`** directly onto the stage.
4. The viewer immediately renders the part directly on a **256&times;256 mm build plate** and calculates real-world dimensions in millimeters (`X × Y × Z mm`).

### 🏛️ Home Plan Viewer
Every house plays in one viewer at `http://localhost:3000/projects/architecture/viewer/`. Pick a plan from the drop-down under the title, or step through them with <kbd>[</kbd> and <kbd>]</kbd>.
- **Plan links** (`floor` and `view` also work, e.g. `projects/architecture/viewer/?plan=duplex-villa&floor=1&view=iso`):
  - `projects/architecture/viewer/?plan=compact-duplex-lite`: Compact Duplex Lite (4 bedrooms, south-east kitchen, inside stair, skylit reading nook)
  - `projects/architecture/viewer/?plan=compact-duplex-villa`: Compact Duplex Villa (central OTS courtyard, lotus pond)
  - `projects/architecture/viewer/?plan=duplex-villa`: Duplex Villa (H-shaped, grand suites, theatre & game room)
  - `projects/architecture/viewer/?plan=tropical-courtyard-villa`: Tropical Courtyard Villa (single storey, Kerala hip roof)
  - The 70¢ Integrated Homestead is a site master plan with its own viewer: `projects/architecture/integrated-homestead-70cents/`
  - So is the 5-Acre Salem–Dharmapuri Farm, in colour 3D with a drafted 2D site plan: `projects/architecture/salem-dharmapuri-farm-5acres/` (printable plan: `site-plan-2d.svg`)
- **Features**: wall-cut slider, floor switch and stacked view, Vastu grid, CAD line drawing, street and site views, room schedule and inspector, studio / morning / night light, and high-res PNG export.
- **Adding a house**: write `projects/architecture/<id>/plan.js` (rooms, doors, windows, furniture, stairs, plus a `SITE` block for plinths, steps, paving, planting, dimensions and framing) and add a line to `projects/architecture/viewer/plans.js`. The viewer has no per-house code.
- **Validating plans**: run `npm run check:plans` to check room non-overlap, Vastu zones, and dimensional accuracy across all houses.

---

## 🧵 Recommended 3D Printing Tolerances (FDM)

| Fit Type | Recommended Clearance | Best Application |
| :--- | :--- | :--- |
| **Press Fit** | `0.05 mm - 0.10 mm` | Magnets, bearings, brass heat-set inserts |
| **Snap / Sliding Fit** | `0.15 mm - 0.20 mm` | Enclosure lids, sliding covers, clips |
| **Print-in-Place** | `0.30 mm - 0.40 mm` | Hinges, swivel joints, geared mechanisms |

---

## 💻 Git Synchronization

Push updates directly to your GitHub repository:

```bash
git add .
git commit -m "feat(cad): add parametric enclosure with OpenSCAD source"
git push origin main
```

---

*Engineered for precision CAD, additive manufacturing, and 3D creativity.*
