# 💎 bude-made-3d-vault

> **A personal repository & real-time laboratory to store, document, and showcase 3D experiments, models, shader sandboxes, and asset collections.**

[![WebGL 2.0](https://img.shields.io/badge/WebGL-2.0-00f2fe?style=for-the-badge&logo=webgl&logoColor=black)](https://threejs.org/)
[![Three.js](https://img.shields.io/badge/Three.js-r160-8a2be2?style=for-the-badge&logo=three.js&logoColor=white)](https://threejs.org/)
[![Blender Ready](https://img.shields.io/badge/Blender-4.x-E87D0D?style=for-the-badge&logo=blender&logoColor=white)](https://www.blender.org/)
[![Git LFS](https://img.shields.io/badge/Git_LFS-Configured-4facfe?style=for-the-badge&logo=git-lfs&logoColor=white)](https://git-lfs.com/)

---

## 🌟 Overview

`bude-made-3d-vault` is an organized hub designed for 3D creators, technical artists, and creative coders. It includes:

1. **Structured Asset Vault**: Clean separation for production models (`.blend`, `.glb`, `.obj`, `.fbx`), PBR materials, HDRI environments, and texture maps.
2. **Interactive 3D Web Viewer & Lab**: A built-in real-time Three.js viewport (`index.html`) featuring:
   - Drag-and-drop 3D model inspector (`.glb`, `.gltf`, `.obj`).
   - Built-in procedural demo scenes (*Cyber Crystal Core*, *Particle Nebula Vortex*, *Chrome Torus Knot*, *Quantum Rings*).
   - Wireframe inspection, ground grid, lighting mood presets, and 4K camera snapshot tool.
3. **Optimized Git Setup**: Ready-to-use `.gitignore` (ignoring DCC auto-saves and heavy simulation caches) and `.gitattributes` (tracking binary 3D assets with Git LFS).

---

## 📂 Vault Architecture

```text
bude-made-3d-vault/
├── collections/                  # Curated production assets & libraries
│   ├── models/                   # Final 3D meshes (.glb, .blend, .fbx, .obj)
│   ├── materials/                # Procedural shaders & material presets
│   ├── textures/                 # PBR textures (Albedo, Normal, Roughness, Metalness)
│   └── hdri/                     # Lighting environment maps (.hdr, .exr)
│
├── experiments/                  # Real-time experiments, prototypes & sandboxes
│   ├── 01-cyber-crystal/         # Procedural geometry & refraction study
│   ├── 02-particle-nebula/       # GPU particle simulation & turbulence
│   └── 03-holographic-shader/    # Rim-lighting & holographic GLSL shaders
│
├── renders/                      # Stills, turntable animations & beauty shots
│   ├── showcase/                 # Final high-res renders (2K/4K)
│   ├── turntables/               # 360-degree rotation video loops
│   └── wireframes/               # Topology breakdown captures
│
├── index.html                    # Interactive 3D Web Vault & Model Viewer
├── style.css                     # Cyber-glass dark mode styling
├── vault.js                      # Three.js viewport engine & asset dropper
├── package.json                  # Local development server scripts
├── .gitattributes                # Git LFS configuration for 3D binary formats
└── .gitignore                    # 3D DCC tools & web build artifacts ignore rules
```

---

## 🚀 Quick Start

### 1. Launch the Interactive 3D Vault Viewer

You can open the vault viewer directly in your browser or run the local development server:

```bash
# Using Node / npm
npm start
```
*Or simply open `index.html` directly in any modern WebGL-supported browser.*

### 2. Inspect Your Own 3D Models
1. Launch the viewer.
2. Drag and drop any `.glb`, `.gltf`, or `.obj` file directly into the 3D canvas.
3. Use the top toolbar to toggle **Wireframe**, **Turntable Auto-Rotation**, change **Lighting Moods**, or take a **Snapshot**.

### 3. Adding New Assets to the Vault

When saving new 3D works from Blender or other DCC software:
- Export web-ready compressed models to: `collections/models/your_model.glb`
- Save the master Blender file to: `collections/models/your_model.blend`
- Commit with clear semantic commit messages:
  ```bash
  git add collections/models/cyber_drone.glb
  git commit -m "feat(models): add cyberpunk drone asset"
  ```

---

## 🏷️ Asset Naming Guidelines

| Asset Type | Convention | Example |
| :--- | :--- | :--- |
| **3D Models** | `asset_<category>_<name>_v<ver>.<ext>` | `asset_prop_mecha_helmet_v01.glb` |
| **PBR Textures** | `<name>_<channel>_<res>.<ext>` | `scifi_panel_roughness_2k.png` |
| **HDRIs** | `env_<mood>_<name>_<res>.hdr` | `env_sunset_tokyo_4k.hdr` |
| **Experiments** | `<index>-<slug-name>` | `04-raymarching-orb` |

---

## 🛠️ Supported Formats
- **Meshes & Scenes**: `.glb`, `.gltf`, `.blend`, `.obj`, `.fbx`, `.usd`, `.usdz`
- **Lighting & HDRI**: `.hdr`, `.exr`
- **Textures**: `.png`, `.jpg`, `.tga`, `.webp`

---

*Crafted with precision for 3D creativity.*
