import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { OBJLoader } from 'three/addons/loaders/OBJLoader.js';

// --- State & Config ---
const state = {
  currentScene: 'crystal',
  isWireframe: false,
  isAutoRotate: true,
  showGrid: true,
  lightingMoodIndex: 0,
  polyCount: 0,
  fps: 60,
  filter: 'all',
  searchQuery: ''
};

const moods = [
  { name: 'Cyber Neon', bg: 0x07090e, lightA: 0x00f2fe, lightB: 0x8a2be2, ambient: 0x1a2436 },
  { name: 'Deep Space', bg: 0x030611, lightA: 0x38bdf8, lightB: 0x4f46e5, ambient: 0x0f172a },
  { name: 'Warm Studio', bg: 0x0e0e11, lightA: 0xffaa40, lightB: 0xff007f, ambient: 0x221a24 },
  { name: 'Monochrome', bg: 0x0a0a0a, lightA: 0xffffff, lightB: 0x888888, ambient: 0x222222 }
];

// Curated vault items for the catalog
const catalogItems = [
  {
    id: 'exp-crystal',
    title: 'Cyber Crystal Core',
    category: 'experiments',
    format: 'PROCEDURAL',
    polys: '2,560',
    date: '2026-09',
    tags: ['Procedural', 'Transmission', 'Refraction'],
    desc: 'Procedural icosahedron core with physical glass transmission, chromatic sheen, and orbital rings.',
    sceneKey: 'crystal'
  },
  {
    id: 'exp-nebula',
    title: 'Particle Nebula Vortex',
    category: 'experiments',
    format: 'SIMULATION',
    polys: '25,000 pts',
    date: '2026-09',
    tags: ['Particles', 'Compute', 'Real-Time'],
    desc: 'Swirling celestial vortex containing 25,000 real-time reactive particles animated via trigonometric waves.',
    sceneKey: 'nebula'
  },
  {
    id: 'exp-torus',
    title: 'Chrome Torus Knot',
    category: 'experiments',
    format: 'PBR LAB',
    polys: '12,800',
    date: '2026-09',
    tags: ['Metallic', 'Iridescence', 'Studio'],
    desc: 'High-specularity chrome torus knot exploring physical microfacet roughness and real-time reflection probes.',
    sceneKey: 'torus'
  },
  {
    id: 'exp-rings',
    title: 'Quantum Gyroscope Rings',
    category: 'experiments',
    format: 'MECHANISM',
    polys: '8,400',
    date: '2026-09',
    tags: ['Kinematics', 'Animation', 'Neon'],
    desc: 'Tri-axial nested gimbal mechanism with counter-rotating neon segments and energy nodes.',
    sceneKey: 'rings'
  },
  {
    id: 'col-drop',
    title: 'Your 3D Asset Dropzone',
    category: 'collections',
    format: '.GLB / .OBJ',
    polys: 'Custom',
    date: 'Ready',
    tags: ['Importer', 'Inspection', 'Drag & Drop'],
    desc: 'Drop any .glb, .gltf, or .obj from collections/models into the viewer to inspect topology and lighting.',
    sceneKey: 'drop'
  }
];

// --- Setup Three.js Core ---
const container = document.getElementById('canvas-container');
const scene = new THREE.Scene();
scene.background = new THREE.Color(moods[0].bg);

const camera = new THREE.PerspectiveCamera(45, container.clientWidth / container.clientHeight, 0.1, 1000);
camera.position.set(0, 2.5, 6.5);

const renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true, powerPreference: "high-performance" });
renderer.setSize(container.clientWidth, container.clientHeight);
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.2;
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
container.appendChild(renderer.domElement);

const controls = new OrbitControls(camera, renderer.domElement);
controls.enableDamping = true;
controls.dampingFactor = 0.05;
controls.maxDistance = 25;
controls.minDistance = 1.5;
controls.autoRotate = state.isAutoRotate;
controls.autoRotateSpeed = 1.2;

// --- Lighting & Helpers ---
const ambientLight = new THREE.AmbientLight(moods[0].ambient, 1.5);
scene.add(ambientLight);

const dirLightA = new THREE.DirectionalLight(moods[0].lightA, 3.5);
dirLightA.position.set(5, 8, 5);
scene.add(dirLightA);

const dirLightB = new THREE.DirectionalLight(moods[0].lightB, 2.5);
dirLightB.position.set(-5, -3, -5);
scene.add(dirLightB);

const pointLight = new THREE.PointLight(0x00f2fe, 4, 15);
pointLight.position.set(0, 3, 2);
scene.add(pointLight);

// Grid Helper
const gridHelper = new THREE.GridHelper(16, 24, 0x00f2fe, 0x1e293b);
gridHelper.position.y = -1.5;
scene.add(gridHelper);

// --- Object Containers ---
const stageGroup = new THREE.Group();
scene.add(stageGroup);

let currentObject = null;
let animationCallback = null;

// --- Built-in Scene Generators ---

// 1. Cyber Crystal Core
function createCrystalScene() {
  const group = new THREE.Group();
  
  // Crystal core
  const geometry = new THREE.IcosahedronGeometry(1.4, 2);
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
  group.add(core);

  // Wireframe outer cage
  const wireGeo = new THREE.IcosahedronGeometry(1.65, 1);
  const wireMat = new THREE.MeshBasicMaterial({
    color: 0x00f2fe,
    wireframe: true,
    transparent: true,
    opacity: 0.35
  });
  const wireMesh = new THREE.Mesh(wireGeo, wireMat);
  group.add(wireMesh);

  // Orbiting rings
  const ringGeo = new THREE.TorusGeometry(2.1, 0.02, 16, 100);
  const ringMat = new THREE.MeshBasicMaterial({ color: 0x8a2be2, transparent: true, opacity: 0.8 });
  const ring1 = new THREE.Mesh(ringGeo, ringMat);
  ring1.rotation.x = Math.PI / 3;
  group.add(ring1);

  const ring2 = new THREE.Mesh(ringGeo, new THREE.MeshBasicMaterial({ color: 0x00f2fe, transparent: true, opacity: 0.8 }));
  ring2.rotation.y = Math.PI / 4;
  group.add(ring2);

  // Animation hook
  animationCallback = (clock) => {
    const t = clock.getElapsedTime();
    core.rotation.y = t * 0.3;
    core.rotation.x = Math.sin(t * 0.4) * 0.2;
    wireMesh.rotation.y = -t * 0.2;
    wireMesh.rotation.z = Math.cos(t * 0.3) * 0.2;
    ring1.rotation.z = t * 0.5;
    ring2.rotation.x = t * 0.4;
  };

  updatePolyCount(geometry.attributes.position.count / 3 + wireGeo.attributes.position.count / 3);
  return group;
}

// 2. Particle Nebula
function createNebulaScene() {
  const group = new THREE.Group();
  const particleCount = 25000;
  const geometry = new THREE.BufferGeometry();
  const positions = new Float32Array(particleCount * 3);
  const colors = new Float32Array(particleCount * 3);

  const colorInside = new THREE.Color(0x00f2fe);
  const colorOutside = new THREE.Color(0x8a2be2);

  for (let i = 0; i < particleCount; i++) {
    const i3 = i * 3;
    const radius = Math.random() * 3.5 + 0.2;
    const spinAngle = radius * 3.2;
    const branchAngle = ((i % 3) * ((2 * Math.PI) / 3));

    const randomX = Math.pow(Math.random(), 3) * (Math.random() < 0.5 ? 1 : -1) * 0.4;
    const randomY = Math.pow(Math.random(), 3) * (Math.random() < 0.5 ? 1 : -1) * 0.4;
    const randomZ = Math.pow(Math.random(), 3) * (Math.random() < 0.5 ? 1 : -1) * 0.4;

    positions[i3] = Math.cos(branchAngle + spinAngle) * radius + randomX;
    positions[i3 + 1] = randomY;
    positions[i3 + 2] = Math.sin(branchAngle + spinAngle) * radius + randomZ;

    // Mixed gradient
    const mixedColor = colorInside.clone();
    mixedColor.lerp(colorOutside, radius / 3.5);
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
    particles.rotation.z = Math.sin(t * 0.2) * 0.1;
  };

  updatePolyCount(particleCount);
  return group;
}

// 3. Chrome Torus Knot
function createTorusScene() {
  const group = new THREE.Group();
  const geometry = new THREE.TorusKnotGeometry(1.2, 0.38, 160, 32);
  const material = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    metalness: 0.95,
    roughness: 0.12,
    wireframe: state.isWireframe
  });

  const mesh = new THREE.Mesh(geometry, material);
  group.add(mesh);

  animationCallback = (clock) => {
    const t = clock.getElapsedTime();
    mesh.rotation.x = t * 0.3;
    mesh.rotation.y = t * 0.4;
    pointLight.position.x = Math.sin(t * 1.5) * 4;
    pointLight.position.z = Math.cos(t * 1.5) * 4;
  };

  updatePolyCount(geometry.index ? geometry.index.count / 3 : geometry.attributes.position.count / 3);
  return group;
}

// 4. Quantum Rings Scene
function createRingsScene() {
  const group = new THREE.Group();
  const rings = [];
  const radii = [1.8, 1.4, 1.0, 0.6];
  const colors = [0x00f2fe, 0x4facfe, 0x8a2be2, 0xf72585];

  radii.forEach((r, idx) => {
    const geo = new THREE.TorusGeometry(r, 0.04, 16, 90);
    const mat = new THREE.MeshStandardMaterial({
      color: colors[idx],
      emissive: colors[idx],
      emissiveIntensity: 0.4,
      metalness: 0.8,
      roughness: 0.2,
      wireframe: state.isWireframe
    });
    const ring = new THREE.Mesh(geo, mat);
    rings.push({ mesh: ring, speed: (idx + 1) * 0.4 });
    group.add(ring);
  });

  // Central glowing core sphere
  const coreGeo = new THREE.SphereGeometry(0.3, 32, 32);
  const coreMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    emissive: 0x00f2fe,
    emissiveIntensity: 2.0
  });
  group.add(new THREE.Mesh(coreGeo, coreMat));

  animationCallback = (clock) => {
    const t = clock.getElapsedTime();
    rings.forEach((r, idx) => {
      r.mesh.rotation.x = t * r.speed;
      r.mesh.rotation.y = t * (r.speed * 0.7);
    });
  };

  updatePolyCount(6400);
  return group;
}

// Switch active scene
function loadScene(sceneKey) {
  // Clear previous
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

  if (sceneKey === 'crystal') {
    currentObject = createCrystalScene();
  } else if (sceneKey === 'nebula') {
    currentObject = createNebulaScene();
  } else if (sceneKey === 'torus') {
    currentObject = createTorusScene();
  } else if (sceneKey === 'rings') {
    currentObject = createRingsScene();
  } else if (sceneKey === 'drop') {
    showToast('Drag & drop your .glb or .obj into the viewport!');
    currentObject = createCrystalScene();
  }

  if (currentObject) {
    stageGroup.add(currentObject);
  }

  // Update UI scene buttons
  document.querySelectorAll('.scene-btn').forEach(btn => {
    btn.classList.toggle('active', btn.dataset.scene === sceneKey);
  });

  // Highlight active catalog item
  document.querySelectorAll('.catalog-item-card').forEach(card => {
    card.classList.toggle('active-item', card.dataset.scene === sceneKey);
  });
}

function updatePolyCount(count) {
  state.polyCount = Math.round(count);
  const el = document.getElementById('poly-counter');
  if (el) el.textContent = Number(state.polyCount).toLocaleString();
}

// --- Drag & Drop 3D File Handler ---
function setupDragAndDrop() {
  const dropOverlay = document.getElementById('drop-overlay');

  ['dragenter', 'dragover'].forEach(evtName => {
    window.addEventListener(evtName, (e) => {
      e.preventDefault();
      e.stopPropagation();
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

  showToast(`Loading 3D asset: ${file.name}...`);

  if (ext === 'glb' || ext === 'gltf') {
    reader.readAsArrayBuffer(file);
    reader.onload = (e) => {
      const loader = new GLTFLoader();
      loader.parse(e.target.result, '', (gltf) => {
        setCustomModel(gltf.scene, file.name);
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
        setCustomModel(obj, file.name);
      } catch (err) {
        showToast('Error parsing OBJ file', true);
        console.error(err);
      }
    };
  } else {
    showToast(`Unsupported format: .${ext}. Please use .glb, .gltf, or .obj`, true);
  }
}

function setCustomModel(modelGroup, filename) {
  while (stageGroup.children.length > 0) {
    stageGroup.remove(stageGroup.children[0]);
  }
  animationCallback = null;

  // Compute bounding box and normalize scale & center
  const box = new THREE.Box3().setFromObject(modelGroup);
  const center = box.getCenter(new THREE.Vector3());
  const size = box.getSize(new THREE.Vector3());
  const maxDim = Math.max(size.x, size.y, size.z);
  const scale = 3.0 / (maxDim || 1);

  modelGroup.position.sub(center.multiplyScalar(scale));
  modelGroup.scale.multiplyScalar(scale);

  // Traverse and calculate triangles
  let totalTris = 0;
  modelGroup.traverse((child) => {
    if (child.isMesh && child.geometry) {
      if (child.geometry.index) totalTris += child.geometry.index.count / 3;
      else if (child.geometry.attributes.position) totalTris += child.geometry.attributes.position.count / 3;
      
      child.castShadow = true;
      child.receiveShadow = true;
    }
  });

  currentObject = modelGroup;
  stageGroup.add(modelGroup);

  updatePolyCount(totalTris);
  showToast(`Successfully loaded "${filename}" (${Math.round(totalTris).toLocaleString()} polys)`);

  // Reset scene active state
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
      <div class="card-meta">
        <div class="card-meta-left">
          <span>▲ ${item.polys}</span>
          <span>•</span>
          <span>${item.date}</span>
        </div>
        <button class="card-action-btn">Load in 3D</button>
      </div>
    `;

    card.addEventListener('click', () => {
      loadScene(item.sceneKey);
    });

    listEl.appendChild(card);
  });
}

// --- Viewport Tools & Actions ---
function setupUIEvents() {
  // Scene Selector buttons
  document.querySelectorAll('.scene-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      loadScene(btn.dataset.scene);
    });
  });

  // Wireframe tool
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

  // Auto-rotate tool
  const rotateBtn = document.getElementById('tool-autorotate');
  rotateBtn.addEventListener('click', () => {
    state.isAutoRotate = !state.isAutoRotate;
    controls.autoRotate = state.isAutoRotate;
    rotateBtn.classList.toggle('active', state.isAutoRotate);
    showToast(`Turntable Rotation: ${state.isAutoRotate ? 'Active' : 'Paused'}`);
  });

  // Grid tool
  const gridBtn = document.getElementById('tool-grid');
  gridBtn.addEventListener('click', () => {
    state.showGrid = !state.showGrid;
    gridHelper.visible = state.showGrid;
    gridBtn.classList.toggle('active', state.showGrid);
    showToast(`Grid: ${state.showGrid ? 'Visible' : 'Hidden'}`);
  });

  // Lighting & Mood tool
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
    a.download = `bude-vault-render-${Date.now()}.png`;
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

  // Modal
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

  // Resize handler
  window.addEventListener('resize', onWindowResize);
}

function onWindowResize() {
  const width = container.clientWidth;
  const height = container.clientHeight;
  camera.aspect = width / height;
  camera.updateProjectionMatrix();
  renderer.setSize(width, height);
}

// --- Toast Notification Helper ---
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

// --- FPS Counter & Render Loop ---
let lastTime = performance.now();
let frames = 0;
const fpsEl = document.getElementById('fps-counter');
const clock = new THREE.Clock();

function animate() {
  requestAnimationFrame(animate);

  // FPS calculation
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

// --- Initialize ---
loadScene('crystal');
renderCatalog();
setupDragAndDrop();
setupUIEvents();
animate();
