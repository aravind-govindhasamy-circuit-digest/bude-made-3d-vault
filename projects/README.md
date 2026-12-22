# 🏛️ Multi-Domain 3D Projects Hub

This directory organizes all high-fidelity 3D design and engineering projects across dedicated domains:

```text
projects/
├── architecture/             # Architectural & building design packages
│   ├── viewer/                       # Unified 3D Home Plan Viewer (Three.js r160)
│   ├── renders/                      # Stills, turntable clips & wireframe breakdowns
│   ├── first-home/                   # 3-bedroom G+1 with a master suite and rooftop solar, on a village farm
│   ├── compact-duplex-lite/          # 4-bedroom H-plan duplex, south-east kitchen & inside stair
│   ├── compact-duplex-villa/         # Compact courtyard duplex (2,958 sq.ft carpet, OTS pond)
│   ├── duplex-villa/                 # Grand H-shaped duplex villa with theatre & studios
│   ├── integrated-homestead-70cents/ # 70-Cent (30,492 sq.ft) mechanized agro-homestead
│   └── salem-dharmapuri-farm-5acres/ # 5-Acre semi-arid farm: 14-guild food forest, pond, goats & apiary
│
├── mechanical/               # Mechanical engineering & robotics CAD
│   ├── esp32-mini-tank/              # Palm-sized IR battle tank: ESP32-C3, phone control, printed tracks
│   ├── litewing-dogfight/            # Browser dogfight game, steered by tilting a LiteWing in your hand
│   ├── robotic-arm-joint/            # High-torque servo joint & cycloidal drive assemblies
│   └── README.md                     # Standards for STEP, Fusion 360 & tolerance engineering
│
└── product-design/           # Consumer products, enclosures & industrial design
    ├── modular-desk-dock/            # Modular desktop organizer with heat-set brass inserts
    └── README.md                     # Enclosure guidelines, snap-fits & ergonomic tolerances
```

---

## 📂 Project Domains

### 1. 🏛️ Architecture & Buildings (`projects/architecture/`)
Complete building information models, parametric floor plans, site master plans, and 3D web viewers:
- **Interactive 3D Home Viewer**: View any house in 3D at `projects/architecture/viewer/?plan=<id>`.
- **Key Features**: Wall-cut slider, floor switching, stacked levels, room inspector, Vastu alignment, and CAD line mode.
- **Rule Verification**: Every plan contains strict dimensional and architectural validation tests run via `npm run check:plans`.

### 2. ⚙️ Mechanical & Robotics (`projects/mechanical/`)
Structural components, motion mechanisms, gearboxes, and robotics assemblies:
- Native `.f3d` files and universal `.step` boundary representations.
- Engineered for FDM/SLA print tolerances, heat-set M3/M4 brass inserts, and bearings.

### 3. 📱 Product & Industrial Design (`projects/product-design/`)
Custom electronics enclosures, handheld devices, desk accessories, and consumer products:
- Snap-fit joints, sliding lids, button pass-throughs, and cable channels.
- Parametric OpenSCAD code and injection-moldable/3D-printable solid geometry.

---

## 🚀 Commands

- **Start Web Viewer Server**: `npm run dev`
- **Verify All Architectural Plans**: `npm run check:plans`
