# 🧪 3D Experiments & Sandboxes

Welcome to the lab! This folder contains iterative prototypes, procedural tests, shader code, and real-time WebGL experiments.

## Organization Guideline

Each experiment can have its own numbered directory:

```text
experiments/
├── 01-cyber-crystal/         # Procedural geometry & refraction study
├── 02-particle-nebula/       # Real-time GPU particle simulation
├── 03-holographic-shader/    # GLSL holographic rim-lighting experiment
└── <number>-<experiment-name>/
    ├── README.md             # Goal, tech stack, and findings
    ├── assets/               # Local textures or geometry used
    └── index.html / main.js  # Interactive code or project files
```

## Quick Checklist for New Experiments

1. **Create folder**: `experiments/XX-name`
2. **Log your notes**: What technique are you exploring? (e.g., subsurface scattering, raymarching, geometry nodes)
3. **Capture a render**: Save screenshots or video clips into the root `renders/` folder or inside the experiment directory.
