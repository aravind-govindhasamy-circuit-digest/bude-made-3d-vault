# 📐 CAD & Parametric Modeling Vault

This directory stores engineering files, parametric models, and mechanical assemblies designed with **Autodesk Fusion 360** and **OpenSCAD**.

---

## 📁 Directory Structure

```text
cad/
├── fusion360/            # Autodesk Fusion 360 project archives & CAD exports
│   ├── projects/         # .f3d (single part) and .f3z (assemblies)
│   └── step/             # Universal .step / .stp solids for cross-CAD sharing
│
└── openscad/             # Parametric code-based 3D models
    ├── libraries/        # Reusable modules (threads, fasteners, gears)
    ├── templates/        # Starter templates for cases, brackets, joints
    └── *.scad            # OpenSCAD source files
```

---

## 🛠️ Autodesk Fusion 360 Best Practices

1. **Saving Parametric Sources**:
   - In Fusion 360, export models using **File > Export > Autodesk Fusion Archive (*.f3d)**.
   - For assemblies with external components, use **.f3z**.
2. **Exporting for 3D Printing**:
   - Prefer **3MF** or **STEP** over STL whenever possible.
   - Modern slicers (Bambu Studio, OrcaSlicer, PrusaSlicer) slice directly from high-precision **STEP** files with true mathematical arcs instead of faceting!
3. **Naming Convention**:
   - `cad_f360_<mechanism>_<part_name>_v<version>.f3d`
   - *Example*: `cad_f360_robotic_arm_base_mount_v02.f3d`

---

## 💻 OpenSCAD Best Practices

1. **Parameter Sections**:
   Place all configurable variables at the top of your `.scad` file so they appear automatically in the **OpenSCAD Customizer GUI**:
   ```openscad
   /* [Dimensions] */
   box_length = 80;    // [40:1:200]
   box_width  = 50;    // [30:1:150]
   box_height = 30;    // [15:1:100]
   wall_thick = 2.4;   // [1.2:0.4:4.0]
   ```
2. **Smooth Circular Curves**:
   Always parameterize `$fn` for clean exported meshes:
   ```openscad
   $fn = $preview ? 32 : 128; // Fast preview, ultra-high resolution export
   ```
3. **Automated STL Export via CLI**:
   You can compile OpenSCAD models directly to STL from your terminal:
   ```bash
   openscad -o output.stl input.scad
   ```
