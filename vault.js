import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { OBJLoader } from 'three/addons/loaders/OBJLoader.js';
import { STLLoader } from 'three/addons/loaders/STLLoader.js';
import { ThreeMFLoader } from 'three/addons/loaders/3MFLoader.js';

// --- State & Config ---
const state = {
  currentScene: 'enclosure',
  isWireframe: false,
  isAutoRotate: true,
  showBed: true,
  lightingMoodIndex: 0,
  polyCount: 0,
  fps: 60,
  filter: 'all',
  searchQuery: '',
  modelDimensions: { x: 0, y: 0, z: 0 }
};

const moods = [
  { name: 'Studio Neutral', bg: 0x0a0d14, lightA: 0xe2e8f0, lightB: 0x38bdf8, ambient: 0x1e293b },
  { name: 'Cyber Neon', bg: 0x07090e, lightA: 0x00f2fe, lightB: 0x8a2be2, ambient: 0x111827 },
  { name: 'Warm Print Lab', bg: 0x110f0e, lightA: 0xffaa40, lightB: 0xff4b4b, ambient: 0x221a17 },
  { name: 'High Contrast', bg: 0x050505, lightA: 0xffffff, lightB: 0x999999, ambient: 0x252525 }
];

// Curated items for CAD, 3D printing & experiments
const catalogItems = [
  {
    id: 'arch-first-home',
    title: 'First Home',
    category: 'architecture',
    format: '3D BIM / HOME PLAN',
    polys: 'Plan Data',
    date: 'Project 07',
    tags: ['Architecture', 'G+1', 'First Home', 'Farmhouse', 'Vastu'],
    printSpecs: 'G+1 • 3 Bed • Village Farm',
    desc: 'A small first home on a working village farm: two bedrooms downstairs and a master suite upstairs, a portico, a kitchen yard and a laundry court, a cow, goats, hens and a dog, fodder, biogas, a worker\'s home and a farm shop.',
    sceneKey: 'villa',
    viewerUrl: 'projects/architecture/viewer/?plan=first-home'
  },
  {
    id: 'arch-compact-duplex-lite',
    title: 'Compact Duplex Lite',
    category: 'architecture',
    format: '3D BIM / HOME PLAN',
    polys: '70k Plan Data',
    date: 'Project 04',
    tags: ['Architecture', 'Duplex', 'Chettinad', 'Courtyard', 'Kerala Roof', 'H-Plan'],
    printSpecs: '4,066 sq.ft Carpet • 3 Bed • Courtyard',
    desc: 'Open-to-sky courtyard at the centre with an oonjal hall, Vastu south-east kitchen that sees the family TV, Kerala tiled portico with elephants, car shed and a roof service room.',
    sceneKey: 'villa',
    viewerUrl: 'projects/architecture/viewer/?plan=compact-duplex-lite'
  },
  {
    id: 'arch-compact-duplex-villa',
    title: 'Compact Duplex Villa',
    category: 'architecture',
    format: '3D BIM / HOME PLAN',
    polys: '63k Plan Data',
    date: 'Project 03',
    tags: ['Architecture', 'Courtyard', 'OTS Pond', 'NBC Code'],
    printSpecs: '2,958 sq.ft Carpet • −36% Cost Optimized',
    desc: 'Central open-to-sky courtyard with lotus pond, natural cross-ventilation, and strict NBC clearance adherence.',
    sceneKey: 'villa',
    viewerUrl: 'projects/architecture/viewer/?plan=compact-duplex-villa'
  },
  {
    id: 'arch-duplex-villa',
    title: 'Duplex Villa (Grand H-Plan)',
    category: 'architecture',
    format: '3D BIM / HOME PLAN',
    polys: '63k Plan Data',
    date: 'Project 02',
    tags: ['Architecture', 'Luxury Duplex', 'Home Theatre', 'Vastu'],
    printSpecs: '4,651 sq.ft Carpet • 5 Balconies • Solar Deck',
    desc: 'Grand H-shaped concrete duplex with private master suites, home theatre, games lounge, and rooftop terrace.',
    sceneKey: 'villa',
    viewerUrl: 'projects/architecture/viewer/?plan=duplex-villa'
  },
  {
    id: 'arch-tropical-courtyard-villa',
    title: 'Tropical Courtyard Villa',
    category: 'architecture',
    format: '3D CAD / STL / OPENSCAD',
    polys: '10,800 Polys',
    date: 'Project 01',
    tags: ['Architecture', 'Kerala Vernacular', 'OpenSCAD', 'Printable STL'],
    printSpecs: '4,053 sq.ft Carpet • 1:100 Scale STL Ready',
    desc: 'Traditional Kerala tropical courtyard home with sloped roof, thinnai verandah, OpenSCAD CAD and 3D printable STL.',
    sceneKey: 'villa',
    viewerUrl: 'projects/architecture/viewer/?plan=tropical-courtyard-villa'
  },
  {
    id: 'arch-integrated-homestead',
    title: '70-Cent Agro-Homestead',
    category: 'architecture',
    format: 'MASTER SITE PLAN',
    polys: '30k Master Plan',
    date: 'Project 05',
    tags: ['Permaculture', 'Agro-Homestead', 'Aquaculture', 'Solar 10kWp'],
    printSpecs: '30,492 sq.ft Land • 6 Zones • 186% Calorie Surplus',
    desc: 'Mechanized food & energy autonomous homestead with cattle dairy, 231kL fish pond, polyhouse, and living green wall.',
    sceneKey: 'villa',
    viewerUrl: 'projects/architecture/integrated-homestead-70cents/'
  },
  {
    id: 'arch-salem-dharmapuri-farm',
    title: '5-Acre Salem–Dharmapuri Farm',
    category: 'architecture',
    format: '3D + 2D SITE PLAN',
    polys: '5-Acre Master Plan',
    date: 'Project 06',
    tags: ['Food Forest', 'Integrated Farm', 'Apiary', 'Rainwater Pond'],
    printSpecs: '5 Acres • 14 Forest Guilds • 47 Species',
    desc: 'Semi-arid red-soil farm with roadside shop, lined rain pond, elevated goat shed, polyhouse, a 14-guild food forest and 32 Indian bee colonies.',
    sceneKey: 'villa',
    viewerUrl: 'projects/architecture/salem-dharmapuri-farm-5acres/'
  },
  {
    id: 'mech-esp32-mini-tank',
    title: 'ESP32 Mini Battle Tank',
    category: 'printing',
    format: 'OPENSCAD / STL / ESP32',
    polys: 'Printable Kit',
    date: '2026-12',
    tags: ['Robotics', 'ESP32-C3', 'OpenSCAD', 'IR Battle', 'Phone Control'],
    printSpecs: '97 × 86 × 55 mm • PLA / PETG • ~100 g',
    desc: 'Palm-sized tracked tank with an ESP32-C3 brain: phone joystick over Wi-Fi, two N20 motors, printed track links and an IR gun that counts hits for desk battles. Design only, not yet built.',
    sceneKey: 'tank'
  },
  {
    id: 'cad-enclosure',
    title: 'Parametric Snap-Fit Box',
    category: 'cad',
    format: 'OPENSCAD (.SCAD)',
    polys: '3,840',
    date: '2026-09',
    tags: ['Parametric', 'OpenSCAD', 'Snap-Fit', 'PCB'],
    printSpecs: 'PLA / PETG • 15% Infill • 1h 45m',
    desc: 'Fully configurable electronics enclosure generated by cad/openscad/parametric_enclosure.scad with snap lid.',
    sceneKey: 'enclosure'
  },
  {
    id: 'cad-bracket',
    title: 'Robotic Servo Joint Bracket',
    category: 'printing',
    format: 'FUSION 360 (.F3D / .STEP)',
    polys: '6,120',
    date: '2026-09',
    tags: ['Mechanical', 'Fusion 360', 'M3 Tap', 'FDM'],
    printSpecs: 'PETG / ASA • 4 Wall Loops • 40% Infill',
    desc: 'High-strength structural servo mount with reinforced gussets and M3 screw counterbores.',
    sceneKey: 'bracket'
  },
  {
    id: 'exp-crystal',
    title: 'Cyber Crystal Core',
    category: 'experiments',
    format: 'THREE.JS / SHADER',
    polys: '2,560',
    date: '2026-09',
    tags: ['Procedural', 'Refraction', 'WebGL'],
    printSpecs: 'Clear Resin (SLA) • 0.05mm',
    desc: 'Procedural icosahedron core with physical glass transmission, chromatic sheen, and orbital rings.',
    sceneKey: 'crystal'
  },
  {
    id: 'exp-nebula',
    title: 'Particle Nebula Vortex',
    category: 'experiments',
    format: 'GPU SIMULATION',
    polys: '25,000 pts',
    date: '2026-09',
    tags: ['Particles', 'Trigonometric', 'Animation'],
    printSpecs: 'Digital Visualizer',
    desc: 'Swirling celestial vortex containing 25,000 real-time reactive particles animated via sine wave math.',
    sceneKey: 'nebula'
  },
  {
    id: 'tool-drop',
    title: 'Custom STL / 3MF Dropzone',
    category: 'printing',
    format: '.STL / .3MF / .GLB / .OBJ',
    polys: 'Live Load',
    date: 'Ready',
    tags: ['Importer', 'Print Bed', 'mm Bounding Box'],
    printSpecs: 'Measures X/Y/Z Dimensions',
    desc: 'Drop any .stl, .3mf, .glb or .obj into the stage to measure print bed fit and dimensions.',
    sceneKey: 'drop'
  }
];

// --- Setup Three.js Core ---
const container = document.getElementById('canvas-container');
const scene = new THREE.Scene();
scene.background = new THREE.Color(moods[0].bg);

const camera = new THREE.PerspectiveCamera(45, container.clientWidth / container.clientHeight, 0.1, 1000);
camera.position.set(0, 3.5, 7.5);

const renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true, powerPreference: "high-performance" });
renderer.setSize(container.clientWidth, container.clientHeight);
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.25;
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
container.appendChild(renderer.domElement);

const controls = new OrbitControls(camera, renderer.domElement);
controls.enableDamping = true;
controls.dampingFactor = 0.05;
controls.maxDistance = 30;
controls.minDistance = 1.0;
controls.autoRotate = state.isAutoRotate;
controls.autoRotateSpeed = 1.0;

// The studio sits in a scrolling page: wheel-zoom only after the canvas is clicked,
// so scrolling past it moves the page instead of zooming the model.
controls.enableZoom = false;
renderer.domElement.addEventListener('pointerdown', () => { controls.enableZoom = true; });
renderer.domElement.addEventListener('pointerleave', () => { controls.enableZoom = false; });

// Skip rendering while the studio is scrolled out of view.
let studioVisible = true;
new IntersectionObserver(([entry]) => { studioVisible = entry.isIntersecting; }).observe(container);

// --- Lighting ---
const ambientLight = new THREE.AmbientLight(moods[0].ambient, 1.8);
scene.add(ambientLight);

const dirLightA = new THREE.DirectionalLight(moods[0].lightA, 3.2);
dirLightA.position.set(6, 10, 6);
dirLightA.castShadow = true;
dirLightA.shadow.mapSize.width = 2048;
dirLightA.shadow.mapSize.height = 2048;
scene.add(dirLightA);

const dirLightB = new THREE.DirectionalLight(moods[0].lightB, 2.0);
dirLightB.position.set(-6, -4, -6);
scene.add(dirLightB);

const pointLight = new THREE.PointLight(0x00f2fe, 3, 15);
pointLight.position.set(0, 4, 3);
scene.add(pointLight);

// --- 3D Print Build Plate (Bambu 256x256mm Style) ---
let buildPlateGroup = null;

function createPrintBed() {
  const group = new THREE.Group();
  const bedWidth = 5.12; // Scaled representation (256mm -> 5.12 units)
  const bedHeight = 5.12;

  // Textured base plate
  const plateGeo = new THREE.BoxGeometry(bedWidth, 0.08, bedHeight);
  const plateMat = new THREE.MeshStandardMaterial({
    color: 0x161c28,
    roughness: 0.8,
    metalness: 0.2
  });
  const plate = new THREE.Mesh(plateGeo, plateMat);
  plate.position.y = -0.04;
  plate.receiveShadow = true;
  group.add(plate);

  // Border frame
  const borderGeo = new THREE.EdgesGeometry(plateGeo);
  const borderMat = new THREE.LineBasicMaterial({ color: 0x00f2fe, linewidth: 2 });
  const border = new THREE.LineSegments(borderGeo, borderMat);
  border.position.y = -0.04;
  group.add(border);

  // Surface grid lines
  const grid = new THREE.GridHelper(bedWidth, 16, 0x00f2fe, 0x243247);
  grid.position.y = 0.001;
  group.add(grid);

  // Origin indicator dot (Front Left)
  const originGeo = new THREE.SphereGeometry(0.06, 16, 16);
  const originMat = new THREE.MeshBasicMaterial({ color: 0x10b981 });
  const origin = new THREE.Mesh(originGeo, originMat);
  origin.position.set(-bedWidth / 2 + 0.2, 0.04, bedHeight / 2 - 0.2);
  group.add(origin);

  return group;
}

buildPlateGroup = createPrintBed();
scene.add(buildPlateGroup);

// --- Object Containers ---
const stageGroup = new THREE.Group();
scene.add(stageGroup);

let currentObject = null;
let animationCallback = null;

// --- Built-in Models ---

// 1. Parametric Enclosure (OpenSCAD Demo)
function createEnclosureScene() {
  const group = new THREE.Group();

  // Base Box
  const baseGeo = new THREE.BoxGeometry(3.0, 1.2, 2.0);
  const baseMat = new THREE.MeshStandardMaterial({
    color: 0x0284c7,
    roughness: 0.35,
    metalness: 0.1,
    wireframe: state.isWireframe
  });
  const baseMesh = new THREE.Mesh(baseGeo, baseMat);
  baseMesh.position.y = 0.6;
  baseMesh.castShadow = true;
  baseMesh.receiveShadow = true;
  group.add(baseMesh);

  // Lid (Suspended above in exploded view)
  const lidGeo = new THREE.BoxGeometry(3.0, 0.15, 2.0);
  const lidMat = new THREE.MeshStandardMaterial({
    color: 0x06b6d4,
    roughness: 0.25,
    metalness: 0.15,
    wireframe: state.isWireframe
  });
  const lidMesh = new THREE.Mesh(lidGeo, lidMat);
  lidMesh.position.y = 2.0;
  lidMesh.castShadow = true;
  group.add(lidMesh);

  // Internal Standoffs (4 Corner Posts)
  const postGeo = new THREE.CylinderGeometry(0.12, 0.12, 0.9, 16);
  const postMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.4 });
  const offsets = [
    [-1.2, 0.5, -0.75],
    [1.2, 0.5, -0.75],
    [-1.2, 0.5, 0.75],
    [1.2, 0.5, 0.75]
  ];
  offsets.forEach(([x, y, z]) => {
    const post = new THREE.Mesh(postGeo, postMat);
    post.position.set(x, y, z);
    group.add(post);
  });

  animationCallback = (clock) => {
    const t = clock.getElapsedTime();
    // Subtle breathing exploded animation
    lidMesh.position.y = 1.8 + Math.sin(t * 1.5) * 0.25;
  };

  updateModelStats(group, { x: 75, y: 30, z: 50 });
  return group;
}

// 2. Robotic Servo Bracket (Fusion 360 Mechanical Demo)
function createBracketScene() {
  const group = new THREE.Group();

  // Main L-bracket horizontal base
  const baseGeo = new THREE.BoxGeometry(2.4, 0.25, 2.2);
  const bracketMat = new THREE.MeshStandardMaterial({
    color: 0x475569,
    roughness: 0.28,
    metalness: 0.75,
    wireframe: state.isWireframe
  });
  const baseMesh = new THREE.Mesh(baseGeo, bracketMat);
  baseMesh.position.set(0, 0.125, 0);
  baseMesh.castShadow = true;
  group.add(baseMesh);

  // Vertical flange
  const uprightGeo = new THREE.BoxGeometry(0.25, 2.2, 2.2);
  const uprightMesh = new THREE.Mesh(uprightGeo, bracketMat);
  uprightMesh.position.set(-1.075, 1.225, 0);
  uprightMesh.castShadow = true;
  group.add(uprightMesh);

  // Gusset triangular ribs
  const ribShape = new THREE.Shape();
  ribShape.moveTo(0, 0);
  ribShape.lineTo(0.9, 0);
  ribShape.lineTo(0, 1.2);
  ribShape.closePath();
  const extrudeSettings = { depth: 0.18, bevelEnabled: false };
  const ribGeo = new THREE.ExtrudeGeometry(ribShape, extrudeSettings);
  const rib1 = new THREE.Mesh(ribGeo, bracketMat);
  rib1.position.set(-0.95, 0.25, 0.7);
  group.add(rib1);

  const rib2 = new THREE.Mesh(ribGeo, bracketMat);
  rib2.position.set(-0.95, 0.25, -0.88);
  group.add(rib2);

  // Center servo spline shaft
  const shaftGeo = new THREE.CylinderGeometry(0.45, 0.45, 0.6, 32);
  const shaftMat = new THREE.MeshStandardMaterial({ color: 0x00f2fe, metalness: 0.9, roughness: 0.1 });
  const shaft = new THREE.Mesh(shaftGeo, shaftMat);
  shaft.rotation.z = Math.PI / 2;
  shaft.position.set(-0.95, 1.5, 0);
  group.add(shaft);

  animationCallback = (clock) => {
    const t = clock.getElapsedTime();
    shaft.rotation.x = t * 2.0;
  };

  updateModelStats(group, { x: 60, y: 55, z: 55 });
  return group;
}

// 3. Cyber Crystal Core (Experiment)
function createCrystalScene() {
  const group = new THREE.Group();
  const geometry = new THREE.IcosahedronGeometry(1.3, 2);
  const material = new THREE.MeshPhysicalMaterial({
    color: 0x111c33,
    emissive: 0x001122,
    roughness: 0.1,
    metalness: 0.1,
    transmission: 0.85,
    ior: 1.52,
    thickness: 1.2,
    specularIntensity: 1.0,
    wireframe: state.isWireframe
  });
  const core = new THREE.Mesh(geometry, material);
  core.position.y = 1.6;
  group.add(core);

  const ringGeo = new THREE.TorusGeometry(1.9, 0.03, 16, 100);
  const ringMat = new THREE.MeshBasicMaterial({ color: 0x8a2be2, transparent: true, opacity: 0.8 });
  const ring1 = new THREE.Mesh(ringGeo, ringMat);
  ring1.position.y = 1.6;
  ring1.rotation.x = Math.PI / 3;
  group.add(ring1);

  animationCallback = (clock) => {
    const t = clock.getElapsedTime();
    core.rotation.y = t * 0.3;
    ring1.rotation.z = t * 0.5;
  };

  updateModelStats(group, { x: 45, y: 45, z: 45 });
  return group;
}

// 4. Particle Nebula
function createNebulaScene() {
  const group = new THREE.Group();
  const particleCount = 20000;
  const geometry = new THREE.BufferGeometry();
  const positions = new Float32Array(particleCount * 3);
  const colors = new Float32Array(particleCount * 3);

  const colorInside = new THREE.Color(0x00f2fe);
  const colorOutside = new THREE.Color(0x8a2be2);

  for (let i = 0; i < particleCount; i++) {
    const i3 = i * 3;
    const radius = Math.random() * 3.2 + 0.2;
    const spinAngle = radius * 3.2;
    const branchAngle = ((i % 3) * ((2 * Math.PI) / 3));

    positions[i3] = Math.cos(branchAngle + spinAngle) * radius + (Math.random() - 0.5) * 0.3;
    positions[i3 + 1] = 1.5 + (Math.random() - 0.5) * 0.8;
    positions[i3 + 2] = Math.sin(branchAngle + spinAngle) * radius + (Math.random() - 0.5) * 0.3;

    const mixedColor = colorInside.clone().lerp(colorOutside, radius / 3.2);
    colors[i3] = mixedColor.r;
    colors[i3 + 1] = mixedColor.g;
    colors[i3 + 2] = mixedColor.b;
  }

  geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));

  const material = new THREE.PointsMaterial({
    size: 0.025,
    sizeAttenuation: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    vertexColors: true
  });

  const particles = new THREE.Points(geometry, material);
  group.add(particles);

  animationCallback = (clock) => {
    const t = clock.getElapsedTime();
    particles.rotation.y = t * 0.15;
  };

  updateModelStats(group, { x: 120, y: 35, z: 120 });
  return group;
}

// 5. Tropical Courtyard Villa (Architecture STL & Massing)
function createVillaScene() {
  const group = new THREE.Group();
  const loader = new STLLoader();

  // Temporary sleek massing while STL loads
  const baseGeo = new THREE.BoxGeometry(4.2, 0.5, 3.8);
  const baseMat = new THREE.MeshStandardMaterial({
    color: 0x1e293b,
    roughness: 0.6,
    metalness: 0.2,
    wireframe: state.isWireframe
  });
  const placeholder = new THREE.Mesh(baseGeo, baseMat);
  placeholder.position.y = 0.25;
  placeholder.castShadow = true;
  placeholder.receiveShadow = true;
  group.add(placeholder);

  loader.load(
    'projects/architecture/tropical-courtyard-villa/tropical_villa_printable_solid.stl',
    (geometry) => {
      group.remove(placeholder);
      const material = new THREE.MeshStandardMaterial({
        color: 0xe2e8f0,
        roughness: 0.45,
        metalness: 0.1,
        wireframe: state.isWireframe
      });
      const mesh = new THREE.Mesh(geometry, material);
      mesh.rotation.x = -Math.PI / 2;
      mesh.scale.set(0.019, 0.019, 0.019);

      const box = new THREE.Box3().setFromObject(mesh);
      const center = box.getCenter(new THREE.Vector3());
      mesh.position.x = -center.x;
      mesh.position.z = -center.z;
      mesh.position.y = -box.min.y;

      mesh.castShadow = true;
      mesh.receiveShadow = true;
      group.add(mesh);

      updateModelStats(group, { x: 215, y: 55, z: 195 });
    },
    undefined,
    (err) => {
      console.warn('Fallback to procedural villa massing:', err);
      updateModelStats(group, { x: 215, y: 55, z: 195 });
    }
  );

  updateModelStats(group, { x: 215, y: 55, z: 195 });
  return group;
}

// 6. ESP32 Mini Battle Tank (printable assembly preview)
function createTankScene() {
  const group = new THREE.Group();
  const loader = new STLLoader();

  // Simple stand-in while the STL loads
  const placeholder = new THREE.Mesh(
    new THREE.BoxGeometry(3.9, 1.4, 3.4),
    new THREE.MeshStandardMaterial({ color: 0x4d5d2c, roughness: 0.7, metalness: 0.1, wireframe: state.isWireframe })
  );
  placeholder.position.y = 0.7;
  group.add(placeholder);

  loader.load(
    'projects/mechanical/esp32-mini-tank/stl/tank_assembly_preview.stl',
    (geometry) => {
      group.remove(placeholder);
      geometry.computeVertexNormals();
      const material = new THREE.MeshStandardMaterial({
        color: 0x6b7f3a,
        roughness: 0.55,
        metalness: 0.15,
        wireframe: state.isWireframe
      });
      const mesh = new THREE.Mesh(geometry, material);
      mesh.rotation.x = -Math.PI / 2;          // STL is Z-up, the stage is Y-up
      mesh.scale.set(0.04, 0.04, 0.04);        // ~97 mm long -> ~3.9 units

      const box = new THREE.Box3().setFromObject(mesh);
      const center = box.getCenter(new THREE.Vector3());
      mesh.position.x = -center.x;
      mesh.position.z = -center.z;
      mesh.position.y = -box.min.y;

      mesh.castShadow = true;
      mesh.receiveShadow = true;
      group.add(mesh);
      updateModelStats(group, { x: 97, y: 55, z: 86 });
    },
    undefined,
    (err) => {
      console.warn('Tank STL not loaded, showing the stand-in:', err);
      updateModelStats(group, { x: 97, y: 55, z: 86 });
    }
  );

  updateModelStats(group, { x: 97, y: 55, z: 86 });
  return group;
}

function updateModelStats(group, manualMm = null) {
  let tris = 0;
  group.traverse((child) => {
    if (child.isMesh && child.geometry) {
      if (child.geometry.index) tris += child.geometry.index.count / 3;
      else if (child.geometry.attributes.position) tris += child.geometry.attributes.position.count / 3;
    } else if (child.isPoints && child.geometry.attributes.position) {
      tris += child.geometry.attributes.position.count;
    }
  });

  state.polyCount = Math.round(tris);
  const polyEl = document.getElementById('poly-counter');
  if (polyEl) polyEl.textContent = state.polyCount.toLocaleString();

  // Bounding box in mm
  if (manualMm) {
    state.modelDimensions = manualMm;
  } else {
    const box = new THREE.Box3().setFromObject(group);
    const size = box.getSize(new THREE.Vector3());
    // Convert 1 Three.js unit = 25mm approximately for standard preview
    state.modelDimensions = {
      x: Math.round(size.x * 25),
      y: Math.round(size.y * 25),
      z: Math.round(size.z * 25)
    };
  }

  const dimEl = document.getElementById('dim-counter');
  if (dimEl) {
    dimEl.textContent = `${state.modelDimensions.x} × ${state.modelDimensions.z} × ${state.modelDimensions.y} mm`;
  }
}

// Switch Scene
function loadScene(sceneKey) {
  while (stageGroup.children.length > 0) {
    const obj = stageGroup.children[0];
    stageGroup.remove(obj);
    if (obj.geometry) obj.geometry.dispose();
    if (obj.material) {
      if (Array.isArray(obj.material)) obj.material.forEach(m => m.dispose());
      else obj.material.dispose();
    }
  }

  animationCallback = null;
  state.currentScene = sceneKey;

  if (sceneKey === 'enclosure') {
    currentObject = createEnclosureScene();
  } else if (sceneKey === 'bracket') {
    currentObject = createBracketScene();
  } else if (sceneKey === 'villa') {
    currentObject = createVillaScene();
  } else if (sceneKey === 'tank') {
    currentObject = createTankScene();
  } else if (sceneKey === 'crystal') {
    currentObject = createCrystalScene();
  } else if (sceneKey === 'nebula') {
    currentObject = createNebulaScene();
  } else if (sceneKey === 'drop') {
    showToast('Drag & drop any .stl, .3mf, .glb, or .obj into the viewport!');
    currentObject = createEnclosureScene();
  }

  if (currentObject) {
    stageGroup.add(currentObject);
  }

  document.querySelectorAll('.scene-btn').forEach(btn => {
    btn.classList.toggle('active', btn.dataset.scene === sceneKey);
  });

  document.querySelectorAll('.catalog-item-card').forEach(card => {
    card.classList.toggle('active-item', card.dataset.scene === sceneKey);
  });
}

// --- Drag & Drop 3D File Handler (.STL, .3MF, .GLB, .OBJ) ---
function setupDragAndDrop() {
  const dropOverlay = document.getElementById('drop-overlay');

  ['dragenter', 'dragover'].forEach(evtName => {
    window.addEventListener(evtName, (e) => {
      e.preventDefault();
      e.stopPropagation();
      if (!dropOverlay.classList.contains('active')) container.scrollIntoView({ behavior: 'smooth', block: 'center' });
      dropOverlay.classList.add('active');
    });
  });

  ['dragleave', 'drop'].forEach(evtName => {
    window.addEventListener(evtName, (e) => {
      e.preventDefault();
      e.stopPropagation();
      dropOverlay.classList.remove('active');
    });
  });

  window.addEventListener('drop', (e) => {
    const files = e.dataTransfer.files;
    if (files.length > 0) {
      handleIncomingFile(files[0]);
    }
  });
}

function handleIncomingFile(file) {
  const ext = file.name.split('.').pop().toLowerCase();
  const reader = new FileReader();

  showToast(`Parsing ${file.name.toUpperCase()} for print bed...`);

  if (ext === 'stl') {
    reader.readAsArrayBuffer(file);
    reader.onload = (e) => {
      try {
        const loader = new STLLoader();
        const geometry = loader.parse(e.target.result);
        const material = new THREE.MeshStandardMaterial({
          color: 0x00f2fe,
          roughness: 0.35,
          metalness: 0.15,
          wireframe: state.isWireframe
        });
        const mesh = new THREE.Mesh(geometry, material);
        setCustomMesh(mesh, file.name, true);
      } catch (err) {
        showToast('Error parsing STL file', true);
        console.error(err);
      }
    };
  } else if (ext === '3mf') {
    // 3MF is a zipped XML package from Bambu Studio, OrcaSlicer, PrusaSlicer,
    // Cura and Fusion 360. Like STL it is Z-up and usually in millimetres.
    reader.readAsArrayBuffer(file);
    reader.onload = (e) => {
      try {
        const loader = new ThreeMFLoader();
        const group = loader.parse(e.target.result);
        let meshCount = 0;
        group.traverse((child) => {
          if (child.isMesh) {
            meshCount++;
            const mats = Array.isArray(child.material) ? child.material : [child.material];
            mats.forEach((m) => { if (m) m.wireframe = state.isWireframe; });
          }
        });
        if (meshCount === 0) {
          showToast('No printable meshes found in this 3MF', true);
          return;
        }
        setCustomMesh(group, file.name, true);
      } catch (err) {
        showToast('Error parsing 3MF file', true);
        console.error(err);
      }
    };
  } else if (ext === 'glb' || ext === 'gltf') {
    reader.readAsArrayBuffer(file);
    reader.onload = (e) => {
      const loader = new GLTFLoader();
      loader.parse(e.target.result, '', (gltf) => {
        setCustomMesh(gltf.scene, file.name, false);
      }, (err) => {
        showToast('Error parsing GLTF/GLB file', true);
        console.error(err);
      });
    };
  } else if (ext === 'obj') {
    reader.readAsText(file);
    reader.onload = (e) => {
      const loader = new OBJLoader();
      try {
        const obj = loader.parse(e.target.result);
        setCustomMesh(obj, file.name, false);
      } catch (err) {
        showToast('Error parsing OBJ file', true);
        console.error(err);
      }
    };
  } else {
    showToast(`Format .${ext} not supported. Use .STL, .3MF, .GLB, or .OBJ`, true);
  }
}

function setCustomMesh(object, filename, isZUp = false) {
  while (stageGroup.children.length > 0) {
    stageGroup.remove(stageGroup.children[0]);
  }
  animationCallback = null;

  // STL and 3MF are Z-up CAD formats; the stage is Y-up
  if (isZUp) {
    object.rotation.x = -Math.PI / 2;
  }

  const wrapper = new THREE.Group();
  wrapper.add(object);

  // Compute exact bounding dimensions
  const rawBox = new THREE.Box3().setFromObject(wrapper);
  const rawSize = rawBox.getSize(new THREE.Vector3());

  // Determine scale for display on 5.12-unit bed
  const maxDim = Math.max(rawSize.x, rawSize.y, rawSize.z);
  let scale = 1.0;
  let dimsMm = { x: Math.round(rawSize.x), y: Math.round(rawSize.y), z: Math.round(rawSize.z) };

  if (maxDim > 500) {
    // If scaled in micrometers or huge units
    scale = 3.0 / maxDim;
  } else if (maxDim > 0 && maxDim < 0.5) {
    // Meter-scale model
    scale = 3.0 / maxDim;
    dimsMm = { x: Math.round(rawSize.x * 1000), y: Math.round(rawSize.y * 1000), z: Math.round(rawSize.z * 1000) };
  } else {
    // Standard mm CAD export (typical STL)
    scale = 3.2 / (maxDim || 1);
  }

  wrapper.scale.set(scale, scale, scale);

  // Re-center on print bed
  const scaledBox = new THREE.Box3().setFromObject(wrapper);
  const center = scaledBox.getCenter(new THREE.Vector3());
  wrapper.position.x = -center.x;
  wrapper.position.z = -center.z;
  wrapper.position.y = -scaledBox.min.y; // Sit directly on plate

  stageGroup.add(wrapper);
  currentObject = wrapper;

  updateModelStats(wrapper, dimsMm);
  showToast(`Loaded ${filename} (${state.polyCount.toLocaleString()} triangles)`);

  document.querySelectorAll('.scene-btn').forEach(btn => btn.classList.remove('active'));
}

// --- Catalog Rendering & Filtering ---
function renderCatalog() {
  const listEl = document.getElementById('catalog-list');
  const countEl = document.getElementById('catalog-count');

  const filtered = catalogItems.filter(item => {
    const matchCategory = state.filter === 'all' || item.category === state.filter;
    const matchSearch = item.title.toLowerCase().includes(state.searchQuery) ||
                        item.desc.toLowerCase().includes(state.searchQuery) ||
                        item.tags.some(t => t.toLowerCase().includes(state.searchQuery));
    return matchCategory && matchSearch;
  });

  countEl.textContent = `${filtered.length} Items`;
  listEl.innerHTML = '';

  filtered.forEach(item => {
    const card = document.createElement('div');
    card.className = `catalog-item-card ${state.currentScene === item.sceneKey ? 'active-item' : ''}`;
    card.dataset.scene = item.sceneKey;

    card.innerHTML = `
      <div class="card-top">
        <div>
          <span class="card-category">${item.category}</span>
          <h3 class="card-title">${item.title}</h3>
        </div>
        <span class="badge-format">${item.format}</span>
      </div>
      <p class="card-desc">${item.desc}</p>
      <div class="card-print-specs">
        <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="2" y="7" width="20" height="14" rx="2"/><path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16"/></svg>
        <span>${item.printSpecs}</span>
      </div>
      <div class="card-meta">
        <div class="card-meta-left">
          <span>▲ ${item.polys}</span>
          <span>•</span>
          <span>${item.date}</span>
        </div>
        ${item.viewerUrl ? `<a href="${item.viewerUrl}" class="card-action-btn" style="text-decoration:none; display:inline-flex; align-items:center; justify-content:center;">Launch 3D Plan ↗</a>` : `<button class="card-action-btn">Inspect in 3D</button>`}
      </div>
    `;

    card.addEventListener('click', (e) => {
      if (e.target.closest('a')) return;
      loadScene(item.sceneKey);
    });

    listEl.appendChild(card);
  });
}

// --- UI Events ---
function setupUIEvents() {
  document.querySelectorAll('.scene-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      loadScene(btn.dataset.scene);
    });
  });

  // Print Bed Toggle
  const bedBtn = document.getElementById('tool-bed');
  bedBtn.addEventListener('click', () => {
    state.showBed = !state.showBed;
    buildPlateGroup.visible = state.showBed;
    bedBtn.classList.toggle('active', state.showBed);
    showToast(`Print Bed: ${state.showBed ? 'Visible' : 'Hidden'}`);
  });

  // Wireframe Tool
  const wireframeBtn = document.getElementById('tool-wireframe');
  wireframeBtn.addEventListener('click', () => {
    state.isWireframe = !state.isWireframe;
    wireframeBtn.classList.toggle('active', state.isWireframe);
    stageGroup.traverse((child) => {
      if (child.isMesh && child.material) {
        if (Array.isArray(child.material)) {
          child.material.forEach(m => m.wireframe = state.isWireframe);
        } else {
          child.material.wireframe = state.isWireframe;
        }
      }
    });
    showToast(`Wireframe: ${state.isWireframe ? 'Enabled' : 'Disabled'}`);
  });

  // Auto-rotate Tool
  const rotateBtn = document.getElementById('tool-autorotate');
  rotateBtn.addEventListener('click', () => {
    state.isAutoRotate = !state.isAutoRotate;
    controls.autoRotate = state.isAutoRotate;
    rotateBtn.classList.toggle('active', state.isAutoRotate);
    showToast(`Turntable: ${state.isAutoRotate ? 'Active' : 'Paused'}`);
  });

  // Lighting Mood Tool
  const themeBtn = document.getElementById('tool-theme');
  themeBtn.addEventListener('click', () => {
    state.lightingMoodIndex = (state.lightingMoodIndex + 1) % moods.length;
    const mood = moods[state.lightingMoodIndex];
    scene.background = new THREE.Color(mood.bg);
    dirLightA.color.setHex(mood.lightA);
    dirLightB.color.setHex(mood.lightB);
    ambientLight.color.setHex(mood.ambient);
    showToast(`Lighting Mood: ${mood.name}`);
  });

  // Snapshot Tool
  document.getElementById('btn-snapshot').addEventListener('click', () => {
    renderer.render(scene, camera);
    const dataURL = renderer.domElement.toDataURL('image/png');
    const a = document.createElement('a');
    a.href = dataURL;
    a.download = `bude-vault-print-${Date.now()}.png`;
    a.click();
    showToast('📸 High-resolution snapshot saved to downloads!');
  });

  // Search & Filter
  const searchInput = document.getElementById('catalog-search');
  searchInput.addEventListener('input', (e) => {
    state.searchQuery = e.target.value.toLowerCase().trim();
    renderCatalog();
  });

  document.querySelectorAll('.filter-pill').forEach(pill => {
    pill.addEventListener('click', () => {
      document.querySelectorAll('.filter-pill').forEach(p => p.classList.remove('active'));
      pill.classList.add('active');
      state.filter = pill.dataset.filter;
      renderCatalog();
    });
  });

  // Guide Modal
  const modal = document.getElementById('modal-guide');
  document.getElementById('btn-guide-modal').addEventListener('click', () => {
    modal.classList.remove('hidden');
  });
  document.getElementById('modal-close').addEventListener('click', () => {
    modal.classList.add('hidden');
  });
  document.getElementById('modal-ok-btn').addEventListener('click', () => {
    modal.classList.add('hidden');
  });
  modal.addEventListener('click', (e) => {
    if (e.target === modal) modal.classList.add('hidden');
  });

  window.addEventListener('resize', onWindowResize);
}

function onWindowResize() {
  const width = container.clientWidth;
  const height = container.clientHeight;
  camera.aspect = width / height;
  camera.updateProjectionMatrix();
  renderer.setSize(width, height);
}

let toastTimeout;
function showToast(message, isError = false) {
  const toast = document.getElementById('toast');
  toast.textContent = message;
  toast.style.borderColor = isError ? '#f72585' : '#00f2fe';
  toast.classList.remove('hidden');
  clearTimeout(toastTimeout);
  toastTimeout = setTimeout(() => {
    toast.classList.add('hidden');
  }, 3200);
}

// Render loop & FPS
let lastTime = performance.now();
let frames = 0;
const fpsEl = document.getElementById('fps-counter');
const clock = new THREE.Clock();

function animate() {
  requestAnimationFrame(animate);
  if (!studioVisible) return;

  frames++;
  const time = performance.now();
  if (time - lastTime >= 1000) {
    state.fps = Math.round((frames * 1000) / (time - lastTime));
    if (fpsEl) fpsEl.textContent = state.fps;
    frames = 0;
    lastTime = time;
  }

  controls.update();

  if (animationCallback) {
    animationCallback(clock);
  }

  renderer.render(scene, camera);
}

// Initialize
loadScene('enclosure');
renderCatalog();
setupDragAndDrop();
setupUIEvents();
animate();
