# 📦 3D Collections

This folder stores curated, reusable 3D assets organized by category.

## Directory Structure

```text
collections/
├── models/       # .glb, .gltf, .fbx, .obj, .blend production-ready models
├── materials/    # Material setups, procedural shader graphs, and shaders
├── textures/     # PBR texture sets (Albedo, Normal, Roughness, Metalness, AO)
└── hdri/         # HDRI / EXR lighting environments for realistic render stages
```

## Recommended Naming Conventions

- **Models**: `asset_<category>_<name>_v<version>.<ext>`
  - *Example*: `asset_prop_cyberpunk_drone_v01.glb`
- **PBR Textures**: `<material_name>_<channel>_<resolution>.<ext>`
  - *Example*: `damaged_chrome_roughness_2k.png`
- **HDRIs**: `env_<time_or_mood>_<name>_<resolution>.hdr`
  - *Example*: `env_sunset_neon_city_4k.hdr`
