# 🖨️ 3D Printing Production Vault

This folder contains verified, sliced, and printable 3D assets (`.3mf`, `.stl`, `.step`).

---

## 📂 Subfolders

```text
collections/3d-printing/
├── functional/          # Brackets, tool holders, cable management, household fixes
├── mechanical/          # Gears, bearings, hinges, compliant mechanisms
├── enclosures/          # Electronics boxes, sensor housings, custom Raspberry Pi / ESP32 cases
└── art/                 # Sculptures, lamps, decorative prints
```

---

## 💡 Print Guidelines & FDM Tolerances

| Joint Type | Recommended Clearance | Application |
| :--- | :--- | :--- |
| **Press / Interference Fit** | `0.05 mm - 0.10 mm` | Dowel pins, magnets, press inserts |
| **Snug Sliding / Snap Fit** | `0.15 mm - 0.20 mm` | Box lids, sliding rails, clips |
| **Free Moving / Hinges** | `0.30 mm - 0.40 mm` | Print-in-place bearings, joints |

---

## 🧵 Material Selection Quick Matrix

| Filament | Temp (Nozzle/Bed) | Tensile Strength | UV / Outdoor | Best Use Cases |
| :--- | :--- | :--- | :--- | :--- |
| **PLA / PLA+** | 205-220°C / 55-65°C | High (Rigid) | Poor | Prototyping, visual models, internal brackets |
| **PETG** | 235-250°C / 70-85°C | High (Tough) | Moderate | Functional parts, chemical & water resistant |
| **TPU (95A)** | 220-235°C / 40-50°C | Flexible | Excellent | Gaskets, bumpers, dampeners, phone cases |
| **ABS / ASA** | 250-270°C / 95-110°C | Very High (Impact) | ASA: Superb | Automotive parts, heat exposure (>85°C) |
