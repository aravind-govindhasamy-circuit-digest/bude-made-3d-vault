// =============================================================================
// 70-CENT INTEGRATED HOMESTEAD — 3D PLAN VIEWER (Three.js r160)
// Monochrome architectural drafting style matching the duplex-lite viewer.
// World units are feet; plan (x, y) → world (x - W/2, height, -(y - L/2)).
// =============================================================================
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import * as P from './plan.js';

const { PLOT_SPECS, ZONES, STRUCTURES, LIVESTOCK_INVENTORY, NUTRITION_BALANCE } = P;
const W = PLOT_SPECS.widthFt;   // 132
const L = PLOT_SPECS.lengthFt;  // 231
const CX = W / 2, CY = L / 2;
const wx = x => x - CX, wz = y => -(y - CY);
const DEG = Math.PI / 180;

/* ============================================================= textures == */
let seed = 11;
const rnd = () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646;

function canvasTexture(w, h, draw, repeat = true) {
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  if (repeat) t.wrapS = t.wrapT = THREE.RepeatWrapping;
  return t;
}
const grey = v => `rgb(${v},${v},${v})`;
const gridTex = (fill, line, cells, lw = 2) => (g, w, h) => {
  g.fillStyle = fill; g.fillRect(0, 0, w, h);
  g.fillStyle = line;
  for (let i = 0; i <= cells; i++) {
    const p = Math.round(i * w / cells);
    g.fillRect(p - lw / 2, 0, lw, h); g.fillRect(0, p - lw / 2, w, lw);
  }
};
const noiseTex = (base, spread, dots = 9000) => (g, w, h) => {
  g.fillStyle = grey(base); g.fillRect(0, 0, w, h);
  for (let i = 0; i < dots; i++) {
    g.fillStyle = grey(base + Math.round((rnd() - 0.5) * spread));
    g.fillRect(rnd() * w, rnd() * h, 1 + rnd() * 2, 1 + rnd() * 2);
  }
};
const bondTex = (fill, line) => (g, w, h) => {
  g.fillStyle = fill; g.fillRect(0, 0, w, h);
  g.fillStyle = line;
  const rows = 8, rh = h / rows;
  for (let r = 0; r < rows; r++) {
    g.fillRect(0, r * rh, w, 2);
    for (let x = (r % 2) * w / 8; x < w; x += w / 4) g.fillRect(x, r * rh, 2, rh);
  }
};

const TEXTURES = {
  grass:    canvasTexture(256, 256, noiseTex(160, 46, 16000)),
  gravel:   canvasTexture(256, 256, noiseTex(196, 28, 10000)),
  soil:     canvasTexture(256, 256, noiseTex(140, 40, 12000)),
  concrete: canvasTexture(256, 256, gridTex('#e2e2e2', '#c6c6c6', 4)),
  tile:     canvasTexture(256, 256, gridTex('#f3f3f3', '#d9d9d9', 2)),
  paver:    canvasTexture(256, 256, bondTex('#d2d2d2', '#b3b3b3')),
  water:    canvasTexture(256, 256, noiseTex(108, 34, 6000)),
};

/* ============================================================= materials == */
const std = (color, roughness = 0.85, metalness = 0, extra = {}) =>
  new THREE.MeshStandardMaterial({ color, roughness, metalness, ...extra });
const basic = (color, extra = {}) => new THREE.MeshBasicMaterial({ color, ...extra });

const M = {
  ground:     std(0xe6e6e6, 1),
  grass:      std(0xffffff, 0.95, 0, { map: TEXTURES.grass }),
  soil:       std(0xffffff, 0.95, 0, { map: TEXTURES.soil }),
  gravel:     std(0xffffff, 0.9, 0, { map: TEXTURES.gravel }),
  concrete:   std(0xc9c9c9, 0.8),
  plinth:     std(0x505050, 0.9),
  wall:       std(0xd4d4d4, 0.92),
  wallCut:    basic(0x161616),
  roofTile:   std(0x888888, 0.7),
  roofMetal:  std(0x7f7f7f, 0.4, 0.5),
  steelFrame: std(0x3a3a3a, 0.35, 0.6),
  timber:     std(0x7a7a7a, 0.7),
  timberDark: std(0x333333, 0.65),
  brick:      std(0x9a9a9a, 0.8),
  polyFilm:   std(0xcfcfcf, 0.05, 0, { transparent: true, opacity: 0.38, depthWrite: false }),
  glass:      std(0xcfcfcf, 0.05, 0, { transparent: true, opacity: 0.28, depthWrite: false }),
  metal:      std(0xc4c4c4, 0.35, 0.6),
  tank:       std(0x262626, 0.55),
  water:      std(0x383838, 0.08, 0.3),
  reed:       std(0x6a6a6a, 0.9, 0, { flatShading: true }),
  leaf:       std(0x7c7c7c, 0.9, 0, { flatShading: true }),
  palmLeaf:   std(0xa9a9a9, 0.9, 0, { flatShading: true, side: THREE.DoubleSide }),
  trunk:      std(0x7a7a7a, 0.95),
  solarCell:  std(0x1b1b1b, 0.35, 0.2),
  porcelain:  std(0xffffff, 0.22),
  linen:      std(0xf7f7f7, 0.9),
  fabricDark: std(0x4a4a4a, 0.95),
  rubber:     std(0x151515, 0.9),
  redPaint:   std(0xb5b5b5, 0.3, 0.2),
  fence:      std(0x5a5a5a, 0.7, 0.3, { transparent: true, opacity: 0.32, depthWrite: false, side: THREE.DoubleSide }),
  dim:        basic(0x3d3d3d, { side: THREE.DoubleSide }),
  outline:    basic(0x000000, { depthWrite: false, side: THREE.DoubleSide }),
};
M.walls = [M.wall, M.wall, M.wallCut, M.wall, M.wall, M.wall];

/* ============================================================= geometry == */
const geoCache = new Map();
const cached = (key, make) => { if (!geoCache.has(key)) geoCache.set(key, make()); return geoCache.get(key); };
const boxGeo = (w, h, d) => cached(`b${w}|${h}|${d}`, () => new THREE.BoxGeometry(w, h, d).translate(0, h / 2, 0));
const cylGeo = (rt, rb, h, seg = 24) => cached(`c${rt}|${rb}|${h}|${seg}`, () => new THREE.CylinderGeometry(rt, rb, h, seg).translate(0, h / 2, 0));
const UNIT_BOX = new THREE.BoxGeometry(1, 1, 1).translate(0, 0.5, 0);
const UNIT_CYL = new THREE.CylinderGeometry(1, 1, 1, 20).translate(0, 0.5, 0);

function add(g, geo, mat, x = 0, y = 0, z = 0, ry = 0) {
  const m = new THREE.Mesh(geo, mat);
  m.position.set(x, y, z); m.rotation.y = ry;
  m.castShadow = m.receiveShadow = true;
  g.add(m); return m;
}
const box = (g, w, h, d, x, y, z, mat, ry) => add(g, boxGeo(w, h, d), mat, x, y, z, ry);
const cyl = (g, rt, rb, h, x, y, z, mat, seg) => add(g, cylGeo(rt, rb, h, seg), mat, x, y, z);

/* ============================================================= labels == */
const PX = 96;
function textMesh(lines, { opacity = 1, bg = null } = {}) {
  const c = document.createElement('canvas'), g = c.getContext('2d');
  const fonts = lines.map(l => `${l.weight || 700} ${l.size * PX}px ${l.mono ? '"JetBrains Mono", monospace' : '"Plus Jakarta Sans", sans-serif'}`);
  const spacing = lines.map(l => (l.track ?? (l.mono ? 0 : 0.07)) * l.size * PX);
  const widths = lines.map((l, i) => { g.font = fonts[i]; return g.measureText(l.text).width + spacing[i] * l.text.length; });
  const pad = 0.18 * PX, gap = 0.16 * PX;
  const H = lines.reduce((s, l) => s + l.size * PX * 1.12, 0) + gap * (lines.length - 1) + pad * 2;
  c.width = Math.ceil(Math.max(...widths) + pad * 2); c.height = Math.ceil(H);
  if (bg) { g.fillStyle = bg; g.beginPath(); g.roundRect(0, 0, c.width, c.height, pad); g.fill(); }
  g.textAlign = 'center'; g.textBaseline = 'top';
  let y = pad;
  lines.forEach((l, i) => {
    g.font = fonts[i]; g.letterSpacing = `${spacing[i]}px`; g.fillStyle = l.color || '#111';
    g.fillText(l.text, c.width / 2, y);
    y += l.size * PX * 1.12 + gap;
  });
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8;
  const m = new THREE.Mesh(new THREE.PlaneGeometry(c.width / PX, c.height / PX).rotateX(-Math.PI / 2),
    new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false, opacity }));
  m.userData.keep = true; m.renderOrder = 2;
  return m;
}

/* ============================================================== views == */
const VIEWS = {
  plan3d: { dir: [0, 1, 0.32], fov: 30 },
  top:    { dir: [0, 1, 0.0001], fov: 20, ortho: true },
  iso:    { dir: [0.72, 0.68, 0.9], fov: 30 },
  site:   { dir: [0, 1, 0.5], fov: 30 },
};
const LIGHTS = {
  studio:  { bg: 0xe6e6e6, hemi: 2.1, sun: 2.3, sunPos: [-45, 110, -35] },
  morning: { bg: 0xe2e2e2, hemi: 1.1, sun: 3.6, sunPos: [18, 38, 120] },
  night:   { bg: 0x141414, hemi: 0.22, sun: 0.35, sunPos: [-40, 90, 30] },
};

/* ============================================================ viewer == */
const $ = id => document.getElementById(id);

class Viewer {
  constructor() {
    this.el = $('stage');
    this.view = 'plan3d';
    this.selected = null;
    this.hovered = null;
    this.activeZone = 'all';
    this.clickable = [];
    this.layers = { buildings: true, livestock: true, crops: true, perimeter: true, labels: true };
    this.layerGroups = {};
    this.dirty = true;

    this.initRenderer();
    this.build();
    this.initUI();
    this.initInteraction();
    this.setLight('studio');
    this.setView('plan3d', true);
    this.loop();
  }

  /* ---------------------------------------------------------- setup -- */
  initRenderer() {
    const r = this.renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true });
    r.setPixelRatio(Math.min(devicePixelRatio, 2));
    r.setSize(this.el.clientWidth, this.el.clientHeight);
    r.shadowMap.enabled = true;
    r.shadowMap.type = THREE.PCFSoftShadowMap;
    r.shadowMap.autoUpdate = false;
    this.el.appendChild(r.domElement);

    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(LIGHTS.studio.bg);
    const aspect = this.el.clientWidth / this.el.clientHeight;

    this.persp = new THREE.PerspectiveCamera(30, aspect, 1, 4000);
    this.ortho = new THREE.OrthographicCamera(-120 * aspect, 120 * aspect, 120, -120, -2000, 4000);
    this.controls = {};
    for (const [k, cam] of [['persp', this.persp], ['ortho', this.ortho]]) {
      const c = new OrbitControls(cam, r.domElement);
      c.enableDamping = true; c.dampingFactor = 0.08; c.enabled = false;
      c.maxPolarAngle = Math.PI / 2 - 0.03; c.screenSpacePanning = true;
      c.addEventListener('change', () => { this.dirty = true; });
      this.controls[k] = c;
    }
    this.camera = this.persp;

    this.hemi = new THREE.HemisphereLight(0xffffff, 0x8a8a8a, 2);
    this.sun = new THREE.DirectionalLight(0xffffff, 2.3);
    this.sun.castShadow = true;
    Object.assign(this.sun.shadow.camera, { left: -160, right: 160, top: 160, bottom: -160, near: 1, far: 600 });
    this.sun.shadow.mapSize.set(4096, 4096);
    this.sun.shadow.bias = -0.0004; this.sun.shadow.normalBias = 0.03;
    this.fill = new THREE.DirectionalLight(0xffffff, 0.5);
    this.fill.position.set(60, 80, 70);
    this.scene.add(this.hemi, this.sun, this.sun.target, this.fill);
    window.addEventListener('resize', () => this.onResize());
  }

  group(name, parent = this.scene) { const g = new THREE.Group(); g.name = name; parent.add(g); return g; }

  build() {
    for (const k of Object.keys(this.layers)) this.layerGroups[k] = this.group(k);

    this.buildGround();
    this.buildRoads();
    this.buildStructures();
    this.buildLabels();
    this.buildDims();
    this.shadows = true;
  }

  /* ---------------------------------------------------------- ground -- */
  buildGround() {
    // Surrounding terrain
    const terrain = add(this.scene, new THREE.PlaneGeometry(3000, 3000).rotateX(-Math.PI / 2), M.ground, 0, -0.02, 0);
    terrain.castShadow = false;

    // Plot grass field (132 x 231 ft)
    const grassMat = M.grass.clone();
    grassMat.map = grassMat.map.clone();
    grassMat.map.repeat.set(W / 6, L / 6);
    const plotGeo = new THREE.PlaneGeometry(W, L).rotateX(-Math.PI / 2);
    const plot = add(this.scene, plotGeo, grassMat, 0, 0, 0);
    plot.receiveShadow = true; plot.castShadow = false;

    // Plot boundary outline
    const boundary = new THREE.LineSegments(
      new THREE.EdgesGeometry(new THREE.BoxGeometry(W, 0.1, L)),
      new THREE.LineBasicMaterial({ color: 0x111111, linewidth: 1 })
    );
    boundary.position.y = 0.05;
    this.scene.add(boundary);

    // Setback dashed lines (10 ft inside each edge)
    const s = PLOT_SPECS.setbacks.north;
    const setback = new THREE.LineSegments(
      new THREE.EdgesGeometry(new THREE.BoxGeometry(W - 2 * s, 0.05, L - 2 * s)),
      new THREE.LineDashedMaterial({ color: 0x888888, dashSize: 2, gapSize: 1.5, linewidth: 1 })
    );
    setback.position.y = 0.04;
    setback.computeLineDistances();
    this.scene.add(setback);
  }

  /* ---------------------------------------------------------- roads -- */
  buildRoads() {
    const g = this.layerGroups.buildings;
    const roadMat = M.gravel.clone();
    roadMat.map = roadMat.map.clone();
    roadMat.map.repeat.set(3, 3);

    const road = (x0, y0, x1, y1, h = 0.08) => {
      const w = x1 - x0, l = y1 - y0;
      const m = box(g, w, h, l, wx((x0 + x1) / 2), 0, wz((y0 + y1) / 2), roadMat);
      m.castShadow = false;
    };

    // Perimeter loop road (12 ft wide)
    road(1, 1, 13, L - 1);        // West arm
    road(W - 13, 1, W - 1, L - 1); // East arm
    road(1, 1, W - 1, 13);         // South arm
    road(1, L - 14, W - 1, L - 1); // North arm (with entrance gap)

    // Central cross connector
    road(13, 160, W - 13, 170);

    // Entry gate / apron
    road(56, L - 1, 76, L + 6, 0.12);

    // Gate posts
    for (const x of [56, 76]) {
      box(g, 2, 6, 2, wx(x), 0, wz(L - 1), M.plinth);
    }

    // Internal pathways (defined gravel walks)
    road(13, 125, 75, 131, 0.06); // between kitchen beds and biogas
    road(70, 66, 76, 125, 0.06);  // east corridor from livestock to polyhouse
    road(38, 38, 44, 68, 0.06);   // between root field and pond
    road(62, 38, 76, 44, 0.06);   // between banana circles and food forest

    // Stepping stones in the food forest
    for (let y = 22; y < 64; y += 4) {
      cyl(g, 0.7, 0.7, 0.08, wx(90), 0.02, wz(y), M.concrete, 12);
    }
  }

  /* ------------------------------------------------------- structures -- */
  buildStructures() {
    for (const s of STRUCTURES) {
      if (s.category === 'infrastructure' || s.category === 'greenwall' || s.category === 'cashcrops') continue;
      const method = this.structureMethods[s.id];
      if (method) method.call(this, s);
      else this.buildGenericStructure(s);
    }
    this.buildPerimeter();
  }

  get structureMethods() {
    return {
      machinery_barn:       this.buildMachineryBarn,
      workshop_toolroom:    this.buildWorkshop,
      post_harvest_hub:     this.buildPostHarvest,
      drying_yard:          this.buildDryingYard,
      family_pavilion:      this.buildPavilion,
      solar_power_utility:  this.buildSolarPergola,
      nursery_polyhouse:    this.buildPolyhouse,
      kitchen_garden_beds:  this.buildKitchenBeds,
      biogas_digester:      this.buildBiogas,
      vermicompost_units:   this.buildVermicompost,
      dairy_cattle_barn:    this.buildDairyBarn,
      goat_stilt_pen:       this.buildGoatPen,
      poultry_coop_and_run: this.buildPoultryCoop,
      aquaculture_farm_pond:this.buildPond,
      duck_pavilion:        this.buildDuckHouse,
      wetland_filtration_swale: this.buildWetland,
      root_staples_patch:   this.buildRootField,
      banana_circles_greywater: this.buildBananaCircles,
      permaculture_food_forest: this.buildFoodForest,
      apiary_bee_station:   this.buildApiary,
      medicinal_herb_garden:this.buildHerbGarden,
    };
  }

  rectOf(s) { const [x1, y1, x2, y2] = s.rect; return { w: x2 - x1, l: y2 - y1, cx: wx((x1 + x2) / 2), cz: wz((y1 + y2) / 2), x1, y1, x2, y2 }; }
  layerFor(s) {
    const cat = s.category;
    if (['machinery','operations','processing','shelter','energy'].includes(cat)) return this.layerGroups.buildings;
    if (['livestock','aquaculture','water'].includes(cat)) return this.layerGroups.livestock;
    if (['crops','soil','pollination'].includes(cat)) return this.layerGroups.crops;
    return this.layerGroups.buildings;
  }
  register(mesh, spec) { mesh.userData = { spec }; this.clickable.push(mesh); }

  buildGenericStructure(s) {
    const { w, l, cx, cz } = this.rectOf(s);
    const g = this.layerFor(s);
    const h = Math.abs(s.heightFt) || 6;
    const m = box(g, w, h, l, cx, 0, cz, M.wall);
    this.register(m, s);
  }

  /* ---- ZONE 0 ---- */
  buildMachineryBarn(s) {
    const { w, l, cx, cz } = this.rectOf(s);
    const g = this.layerGroups.buildings;

    // Plinth
    box(g, w, 1.5, l, cx, 0, cz, M.plinth);

    // Steel portal columns
    const cols = [[-w/2+1,-l/2+1],[w/2-1,-l/2+1],[-w/2+1,l/2-1],[w/2-1,l/2-1],[-w/2+1,0],[w/2-1,0]];
    cols.forEach(([dx,dz]) => box(g, 1.2, 14, 1.2, cx+dx, 1.5, cz+dz, M.steelFrame));

    // Corrugated gable roof
    const roof = add(g, cached('barnRoof', () => new THREE.ConeGeometry(w*0.75, 5, 4).rotateY(Math.PI/4).translate(0,2.5,0)), M.roofMetal, cx, 14+1.5, cz);
    roof.scale.set(1, 1, l / w);
    this.register(roof, s);

    // Tractor inside
    this.buildTractor(g, cx, 1.5, cz + 4);
  }

  buildTractor(g, x, y, z) {
    const tg = new THREE.Group(); tg.position.set(x, y, z); g.add(tg);
    // Hood
    box(tg, 3.5, 2.5, 6, 0, 0, 0, M.redPaint);
    // ROPS rollbar
    box(tg, 3.6, 4.5, 0.4, 0, 2.5, 3.2, M.steelFrame);
    box(tg, 1.8, 1.2, 1.6, 0, 2.0, 2.2, M.fabricDark);
    // Rear wheels
    for (const sx of [-2.5, 2.5]) { const w = cyl(tg, 2.2, 2.2, 1.4, 0, 0, 0, M.rubber, 16); w.rotation.z = Math.PI/2; w.position.set(sx, 2.2, 3); }
    // Front wheels
    for (const sx of [-2.2, 2.2]) { const w = cyl(tg, 1.3, 1.3, 1.0, 0, 0, 0, M.rubber, 16); w.rotation.z = Math.PI/2; w.position.set(sx, 1.3, -2.5); }
    // Front loader bucket
    box(tg, 4.8, 1.8, 2.2, 0, 0, -5.2, M.metal);
  }

  buildWorkshop(s) {
    const { w, l, cx, cz } = this.rectOf(s);
    const g = this.layerGroups.buildings;
    const m = box(g, w, 11, l, cx, 0, cz, M.brick);
    // Flat concrete roof
    box(g, w + 1, 0.5, l + 1, cx, 11, cz, M.concrete);
    this.register(m, s);
  }

  buildPostHarvest(s) {
    const { w, l, cx, cz } = this.rectOf(s);
    const g = this.layerGroups.buildings;
    // Insulated PUF panel walls (lighter grey)
    const m = box(g, w, 12, l, cx, 0, cz, std(0xdadada, 0.6));
    box(g, w + 0.5, 0.5, l + 0.5, cx, 12, cz, M.concrete);
    this.register(m, s);
  }

  buildDryingYard(s) {
    const { w, l, cx, cz } = this.rectOf(s);
    const g = this.layerGroups.buildings;
    // Terracotta paver platform raised 6 inches
    const paverMat = M.gravel.clone();
    paverMat.map = TEXTURES.paver.clone();
    paverMat.map.wrapS = paverMat.map.wrapT = THREE.RepeatWrapping;
    paverMat.map.repeat.set(w / 4, l / 4);
    const m = box(g, w, 0.6, l, cx, 0, cz, paverMat);
    m.castShadow = false;
    this.register(m, s);

    // Drying trays in rows
    for (let dx = -w/2+3; dx < w/2-2; dx += 5)
      for (let dz = -l/2+3; dz < l/2-2; dz += 4)
        box(g, 3.5, 0.1, 2.5, cx+dx, 0.65, cz+dz, M.steelFrame);
  }

  buildPavilion(s) {
    const { w, l, cx, cz } = this.rectOf(s);
    const g = this.layerGroups.buildings;

    // Plinth (laterite stone)
    box(g, w, 1.8, l, cx, 0, cz, M.plinth);

    // Enclosed core (off-white walls)
    const core = box(g, w * 0.65, 10, l * 0.7, cx - w * 0.15, 1.8, cz - l * 0.1, M.wall);
    this.register(core, s);

    // Timber veranda columns
    for (let px = -w/2+2; px <= w/2-2; px += 8)
      cyl(g, 0.5, 0.6, 10, cx+px, 1.8, cz+l/2-2, M.timber, 8);

    // Traditional sloped hip roof (clay tile grey)
    const roofGeo = cached('pavRoof', () => new THREE.ConeGeometry(1, 1, 4).rotateY(Math.PI/4).translate(0, 0.5, 0));
    const roof = add(g, roofGeo, M.roofTile, cx, 12, cz);
    roof.scale.set(w * 0.75, 7, l * 0.75);

    // Chimney
    box(g, 2, 6, 2, cx + w/2 - 4, 12, cz + l/2 - 6, M.brick);
  }

  buildSolarPergola(s) {
    const { w, l, cx, cz } = this.rectOf(s);
    const g = this.layerGroups.buildings;

    // Support stilts
    [[-w/2+1,-l/2+1],[w/2-1,-l/2+1],[-w/2+1,l/2-1],[w/2-1,l/2-1]].forEach(([dx,dz]) =>
      cyl(g, 0.3, 0.3, 10, cx+dx, 0, cz+dz, M.steelFrame));

    // Solar panel frame (tilted slightly)
    const frame = box(g, w, 0.3, l, cx, 10, cz, M.steelFrame);
    frame.rotation.x = 0.18;

    // PV cell grid
    for (let px = -w/2+2; px < w/2-1; px += 4.5)
      for (let pz = -l/2+1.5; pz < l/2-1; pz += 3.5) {
        const panel = box(g, 4, 0.1, 3, cx+px, 10.25, cz+pz, M.solarCell);
        panel.rotation.x = 0.18;
        this.register(panel, s);
      }
  }

  /* ---- ZONE 1 ---- */
  buildPolyhouse(s) {
    const { w, l, cx, cz } = this.rectOf(s);
    const g = this.layerGroups.crops;

    // Arched tunnel frame
    const polyGeo = cached('poly', () => new THREE.CylinderGeometry(1, 1, 1, 24, 1, false, 0, Math.PI));
    const m = add(g, polyGeo, M.polyFilm, cx, 0, cz);
    m.rotation.set(0, Math.PI/2, -Math.PI/2, 'YZX');
    m.scale.set(w/2, l, w/2);
    this.register(m, s);

    // Internal nursery beds (green-toned)
    for (let bx = -w/2+4; bx <= w/2-4; bx += 8)
      box(g, 4, 2, l-6, cx+bx, 0, cz, std(0xa0a0a0, 0.8));
  }

  buildKitchenBeds(s) {
    const { w, l, cx, cz } = this.rectOf(s);
    const g = this.layerGroups.crops;
    const soilMat = M.soil.clone();
    soilMat.map = soilMat.map.clone();
    soilMat.map.repeat.set(1, 2);

    const n = 8, bedW = w/n - 1.5;
    for (let i = 0; i < n; i++) {
      const bedX = -w/2 + (i+0.5) * (w/n);
      const bed = box(g, bedW, 1.2, l-4, cx+bedX, 0, cz, soilMat);
      this.register(bed, s);

      // Plant blobs on top
      const ico = cached('ico', () => new THREE.IcosahedronGeometry(1, 0));
      for (let vz = -l/2+3; vz <= l/2-3; vz += 2.5)
        add(g, ico, M.leaf, cx+bedX, 1.5, cz+vz).scale.setScalar(0.9);
    }
  }

  buildBiogas(s) {
    const { cx, cz } = this.rectOf(s);
    const g = this.layerGroups.buildings;

    // Subterranean dome
    const dome = add(g, cached('dome', () => new THREE.SphereGeometry(7, 16, 16, 0, Math.PI*2, 0, Math.PI/2)), M.concrete, cx, 0, cz);
    this.register(dome, s);

    // Gas pipe
    cyl(g, 0.3, 0.3, 4, cx, 7, cz, M.metal);
    // Safety fence
    const fenceGeo = new THREE.BoxGeometry(18, 3, 20);
    add(g, new THREE.EdgesGeometry(fenceGeo), M.outline, cx, 1.5, cz).userData.keep = true;
  }

  buildVermicompost(s) {
    const { w, l, cx, cz } = this.rectOf(s);
    const g = this.layerGroups.crops;

    for (let i = 0; i < 3; i++) {
      const bay = box(g, w/3-2, 2.5, l-2, cx - w/3 + i * (w/3), 0, cz, M.brick);
      if (i === 1) this.register(bay, s);
    }
    // Thatched shade roof
    box(g, w+2, 0.3, l+2, cx, 6, cz, M.timber);
  }

  /* ---- ZONE 2 ---- */
  buildDairyBarn(s) {
    const { w, l, cx, cz } = this.rectOf(s);
    const g = this.layerGroups.livestock;

    // Concrete floor with drain slope
    box(g, w, 1.2, l, cx, 0, cz, M.concrete);

    // Open-air truss columns
    const colPositions = [[-w/2+2,-l/2+2],[w/2-2,-l/2+2],[0,-l/2+2],[-w/2+2,l/2-2],[w/2-2,l/2-2],[0,l/2-2]];
    colPositions.forEach(([dx,dz]) => box(g, 1, 14, 1, cx+dx, 1.2, cz+dz, M.steelFrame));

    // Gable roof
    const roof = add(g, cached('barnRoof2', () => new THREE.ConeGeometry(1, 1, 4).rotateY(Math.PI/4).translate(0,0.5,0)), M.roofMetal, cx, 14+1.2, cz);
    roof.scale.set(w*0.75, 5, l*0.75);
    this.register(roof, s);

    // Feeding manger
    box(g, w-6, 2.2, 3, cx, 1.2, cz - l/4, M.metal);

    // Procedural cows
    for (let c = -1; c <= 1; c++) this.buildCow(g, cx + c * 10, 1.2, cz);
  }

  buildCow(g, x, y, z) {
    const cg = new THREE.Group(); cg.position.set(x, y, z); g.add(cg);
    const cowMat = std(0xababab, 0.8);
    box(cg, 3.5, 3.2, 6.5, 0, 0.5, 0, cowMat);
    add(cg, cached('hump', () => new THREE.SphereGeometry(1.2, 8, 8)), cowMat, 0, 4.2, -1.5);
    box(cg, 2, 2.2, 2.5, 0, 3.5, -4.2, M.linen);
    [[-1.3,-2],[1.3,-2],[-1.3,2],[1.3,2]].forEach(([lx,lz]) => cyl(cg, 0.35, 0.35, 3.5, lx, 0, lz, cowMat));
  }

  buildGoatPen(s) {
    const { w, l, cx, cz } = this.rectOf(s);
    const g = this.layerGroups.livestock;

    // Stilts (3 ft)
    [[-w/2+1,-l/2+1],[w/2-1,-l/2+1],[-w/2+1,l/2-1],[w/2-1,l/2-1]].forEach(([dx,dz]) =>
      cyl(g, 0.3, 0.3, 3.5, cx+dx, 0, cz+dz, M.timberDark));

    // Slatted floor
    const floor = box(g, w, 0.6, l, cx, 3.5, cz, M.timber);
    this.register(floor, s);

    // Insulated roof
    box(g, w+2, 0.5, l+2, cx, 9.5, cz, M.roofTile);
  }

  buildPoultryCoop(s) {
    const { w, l, cx, cz } = this.rectOf(s);
    const g = this.layerGroups.livestock;

    // Coop structure
    const m = box(g, w, 8, l, cx, 0, cz, M.timber);
    this.register(m, s);

    // Wire mesh fence (run area)
    const fenceBox = new THREE.BoxGeometry(w+6, 5, l+6);
    add(g, fenceBox, M.fence, cx, 0, cz);

    // Pitched roof
    box(g, w+1, 0.4, l+1, cx, 8, cz, M.roofTile);
  }

  /* ---- ZONE 3 ---- */
  buildPond(s) {
    const { w, l, cx, cz } = this.rectOf(s);
    const g = this.layerGroups.livestock;

    // Earthen berm rim
    for (const [dx, dz, sw, sl] of [[0, -l/2, w+4, 3], [0, l/2, w+4, 3], [-w/2, 0, 3, l], [w/2, 0, 3, l]])
      box(g, sw, 1.2, sl, cx+dx, 0, cz+dz, M.soil.clone());

    // Water surface
    const waterMat = M.water.clone();
    const wPlane = add(g, new THREE.PlaneGeometry(w, l).rotateX(-Math.PI / 2), waterMat, cx, 0.6, cz);
    wPlane.castShadow = false;
    this.waterMesh = wPlane;
    this.register(wPlane, s);

    // Solar aerator
    cyl(g, 0.8, 1.2, 0.6, cx, 0.8, cz, M.metal);
  }

  buildDuckHouse(s) {
    const { w, l, cx, cz } = this.rectOf(s);
    const g = this.layerGroups.livestock;

    // Stilted house over pond edge
    [[-w/2+1,-l/2+1],[w/2-1,-l/2+1],[-w/2+1,l/2-1],[w/2-1,l/2-1]].forEach(([dx,dz]) =>
      cyl(g, 0.3, 0.3, 4, cx+dx, 0, cz+dz, M.timber));
    const m = box(g, w, 4, l, cx, 4, cz, M.timber);
    box(g, w+1, 0.4, l+1, cx, 8, cz, M.roofTile);
    this.register(m, s);

    // Ramp
    const ramp = box(g, 4, 0.4, 8, cx, 2, cz+l/2+2, M.timber);
    ramp.rotation.x = 0.4;
  }

  buildWetland(s) {
    const { w, l, cx, cz } = this.rectOf(s);
    const g = this.layerGroups.livestock;

    // Reed bed
    const bed = box(g, w, 0.8, l, cx, 0, cz, M.soil.clone());
    this.register(bed, s);

    // Reeds
    for (let rx = -w/2+2; rx < w/2-1; rx += 3.5)
      for (let rz = -l/2+2; rz < l/2-1; rz += 3.5)
        cyl(g, 0.12, 0.12, 4, cx+rx, 0.8, cz+rz, M.reed);
  }

  /* ---- ZONE 4 ---- */
  buildRootField(s) {
    const { w, l, cx, cz } = this.rectOf(s);
    const g = this.layerGroups.crops;
    const soilMat = M.soil.clone();
    soilMat.map = soilMat.map.clone();
    soilMat.map.repeat.set(2, 4);

    // Ridge-and-furrow contour rows
    for (let z = -l/2+2; z <= l/2-2; z += 4) {
      const ridge = add(g, cylGeo(1.2, 1.2, w, 8), soilMat, cx, 0, cz+z);
      ridge.rotation.y = Math.PI / 2;
      if (z === -l/2+2) this.register(ridge, s);
    }
  }

  buildBananaCircles(s) {
    const { w, l, cx, cz } = this.rectOf(s);
    const g = this.layerGroups.crops;

    // Two circles
    [-w/4, w/4].forEach((dx, idx) => {
      const pit = cyl(g, 4, 3, 1.5, cx+dx, 0, cz, M.timberDark, 16);
      if (idx === 0) this.register(pit, s);

      // Banana plants around rim
      for (let a = 0; a < Math.PI*2; a += Math.PI/3) {
        const bx = cx + dx + Math.cos(a)*5, bz = cz + Math.sin(a)*5;
        this.buildBananaPlant(g, bx, 0, bz);
      }
    });
  }

  buildBananaPlant(g, x, y, z) {
    const bg = new THREE.Group(); bg.position.set(x, y, z); g.add(bg);
    cyl(bg, 0.3, 0.5, 8, 0, 0, 0, M.trunk, 10);
    for (let i = 0; i < 6; i++) {
      const angle = (i * Math.PI * 2) / 6;
      const leaf = add(bg, new THREE.PlaneGeometry(2.5, 6), M.palmLeaf, Math.cos(angle)*2, 7.5, Math.sin(angle)*2);
      leaf.rotation.set(0.6, angle, 0, 'YZX');
      leaf.castShadow = false;
    }
  }

  buildFoodForest(s) {
    const { w, l, cx, cz } = this.rectOf(s);
    const g = this.layerGroups.crops;

    const trees = [
      { h: 18, r: 8 }, { h: 20, r: 7.5 }, { h: 12, r: 5 },
      { h: 14, r: 6 }, { h: 12, r: 3 }, { h: 15, r: 6 }
    ];
    let idx = 0;
    for (let tx = -w/2+4; tx <= w/2-4; tx += 8) {
      for (let tz = -l/2+5; tz <= l/2-5; tz += 10) {
        const spec = trees[idx % trees.length];
        this.buildTree(g, cx+tx, 0, cz+tz, spec.h, spec.r);
        if (idx === 0) {
          const marker = cyl(g, 0.01, 0.01, 0.01, cx+tx, 0, cz+tz, M.ground);
          this.register(marker, s);
        }
        idx++;
      }
    }
  }

  buildTree(g, x, y, z, h, r) {
    cyl(g, 0.5, 0.7, h * 0.4, x, y, z, M.trunk, 10);
    const canopy = add(g, cached('shrub', () => new THREE.IcosahedronGeometry(1, 1)), M.leaf, x, y + h * 0.65, z);
    canopy.scale.set(r, r * 0.7, r);
  }

  buildApiary(s) {
    const { cx, cz } = this.rectOf(s);
    const g = this.layerGroups.crops;

    [[-3,-4],[3,-4],[-3,4],[3,4]].forEach(([dx,dz], i) => {
      cyl(g, 0.3, 0.3, 2, cx+dx, 0, cz+dz, M.steelFrame);
      const hive = box(g, 2.2, 3, 2.2, cx+dx, 2, cz+dz, M.linen);
      if (i === 0) this.register(hive, s);
    });
  }

  buildHerbGarden(s) {
    const { w, l, cx, cz } = this.rectOf(s);
    const g = this.layerGroups.crops;

    const bed = box(g, w, 1.2, l, cx, 0, cz, M.soil.clone());
    this.register(bed, s);

    // Herb plants
    const ico = cached('ico', () => new THREE.IcosahedronGeometry(1, 0));
    for (let hx = -w/2+2; hx < w/2-1; hx += 3)
      for (let hz = -l/2+3; hz < l/2-2; hz += 5)
        add(g, ico, M.leaf, cx+hx, 1.5, cz+hz).scale.setScalar(0.7);
  }

  /* ---- ZONE 5: perimeter ---- */
  buildPerimeter() {
    const g = this.layerGroups.perimeter;

    // 45 coconut palms
    const palmSpacing = 22;
    // West boundary
    for (let y = 15; y <= L-15; y += palmSpacing) this.buildPalm(g, wx(4), wz(y));
    // East boundary
    for (let y = 15; y <= L-15; y += palmSpacing) this.buildPalm(g, wx(W-4), wz(y));
    // South boundary
    for (let x = 20; x <= W-20; x += palmSpacing) this.buildPalm(g, wx(x), wz(4));
    // North (skip gate)
    for (let x = 15; x <= 45; x += palmSpacing) this.buildPalm(g, wx(x), wz(L-4));
    for (let x = W-45; x <= W-15; x += palmSpacing) this.buildPalm(g, wx(x), wz(L-4));

    // Hedge blocks along perimeter
    for (let y = 10; y <= L-10; y += 12) {
      box(g, 4, 10, 8, wx(2), 0, wz(y), M.leaf);
      box(g, 4, 10, 8, wx(W-2), 0, wz(y), M.leaf);
    }

    // SW bamboo grove
    for (let bx = 4; bx <= 14; bx += 3)
      for (let bz = 4; bz <= 14; bz += 3)
        cyl(g, 0.3, 0.4, 28, wx(bx), 0, wz(bz), M.trunk, 6);
  }

  buildPalm(g, x, z) {
    const pg = new THREE.Group(); pg.position.set(x, 0, z); g.add(pg);

    // Slender trunk (30 ft)
    cyl(pg, 0.7, 1.1, 30, 0, 0, 0, M.trunk, 8);

    // Pepper vine on lower trunk
    cyl(pg, 0.85, 1.25, 16, 0, 0, 0, std(0x666666, 0.8), 8);

    // Fronds
    for (let f = 0; f < 10; f++) {
      const angle = (f * Math.PI * 2) / 10;
      const frond = add(pg, new THREE.PlaneGeometry(3, 12), M.palmLeaf, Math.cos(angle)*3, 30, Math.sin(angle)*3);
      frond.rotation.set(0.8, angle, 0, 'YZX');
      frond.castShadow = false;
    }

    // Coconut cluster
    for (let n = 0; n < 4; n++)
      add(pg, cached('nut', () => new THREE.SphereGeometry(0.7, 6, 6)), M.trunk,
        (rnd()-0.5)*1.5, 29, (rnd()-0.5)*1.5);
  }

  /* ------------------------------------------------------- labels -- */
  buildLabels() {
    const g = this.layerGroups.labels;

    const labels = [
      { text: 'Machinery & Tractor Barn', sub: '1,056 sq.ft', pos: [30, 201] },
      { text: 'Workshop & Tool Store', sub: '640 sq.ft', pos: [30, 172] },
      { text: 'Post-Harvest & Cold Room', sub: '792 sq.ft', pos: [60, 201] },
      { text: 'Solar Sun-Drying Yard', sub: '480 sq.ft', pos: [60, 172] },
      { text: 'Family Day Pavilion', sub: '1,470 sq.ft', pos: [97, 202] },
      { text: '10 kWp Solar Pergola', sub: '588 sq.ft', pos: [97, 175] },
      { text: 'Polyhouse', sub: '1,344 sq.ft', pos: [97, 146] },
      { text: 'Kitchen Garden Beds', sub: '1,456 sq.ft', pos: [42, 145] },
      { text: 'Biogas Digester', sub: '3 m³/day', pos: [22, 117] },
      { text: 'Vermicompost', sub: '12 T/year', pos: [52, 117] },
      { text: 'Dairy Cattle Barn', sub: '3 cows + 2 calves', pos: [97, 110] },
      { text: 'Goat Stilt Pen', sub: '10–12 goats', pos: [87, 82] },
      { text: 'Poultry Coop', sub: '40–50 hens', pos: [109, 82] },
      { text: 'Farm Pond', sub: '231,000 L', pos: [57, 62] },
      { text: 'Duck Pavilion', sub: '15–20 ducks', pos: [52, 89] },
      { text: 'Root Staples', sub: '1,104 sq.ft', pos: [26, 41] },
      { text: 'Banana Circles', sub: '18 plants', pos: [58, 28] },
      { text: 'Fruit Orchard', sub: '1,400 sq.ft', pos: [90, 43] },
      { text: 'Apiary', sub: '4 hives', pos: [112, 59] },
      { text: 'Herb Garden', sub: '360 sq.ft', pos: [112, 33] },
    ];

    labels.forEach(l => {
      const m = textMesh([
        { text: l.text, size: 0.5, weight: 700 },
        { text: l.sub, size: 0.35, mono: true, color: '#6e6e6e', weight: 500 }
      ], { bg: 'rgba(255,255,255,0.92)' });
      m.position.set(wx(l.pos[0]), 16, wz(l.pos[1]));
      g.add(m);
    });
  }

  /* ---------------------------------------------------------- dims -- */
  buildDims() {
    const g = this.layerGroups.labels;

    // Plot dimensions along edges
    const dimLabel = (text, x, z, ry = 0) => {
      const m = textMesh([{ text, size: 0.45, mono: true, weight: 600, color: '#3d3d3d' }]);
      m.position.set(x, 0.2, z);
      m.rotation.y = ry;
      g.add(m);
    };

    // North edge: "132'-0\""
    dimLabel("132'-0\"", 0, wz(L + 3));
    // East edge: "231'-0\""
    dimLabel("231'-0\"", wx(W + 4), 0, Math.PI / 2);
    // South: "132'-0\""
    dimLabel("132'-0\"", 0, wz(-3));

    // North arrow
    const arrow = new THREE.Group();
    arrow.position.set(wx(W + 10), 0.15, wz(L - 15));
    const shaft = box(arrow, 0.3, 0.05, 10, 0, 0, 0, M.dim); shaft.castShadow = false;
    const head = add(arrow, cached('arrowHead', () => new THREE.ConeGeometry(1.2, 3, 3).rotateX(Math.PI/2).translate(0,0.025,-5)), M.dim);
    head.castShadow = false;
    const nLabel = textMesh([{ text: 'N', size: 0.6, weight: 800 }]);
    nLabel.position.set(0, 0.3, -8);
    arrow.add(nLabel);
    g.add(arrow);
  }

  /* ---------------------------------------------------------- zone schedule -- */
  fillSchedule() {
    const el = $('schedule');
    el.innerHTML = '';

    const list = document.createElement('div');
    list.className = 'zone-list';

    ZONES.forEach(z => {
      const row = document.createElement('button');
      row.className = 'zone-row';
      row.innerHTML = `<span><span class="zone-dot" style="background:${z.color}"></span>${z.name.split(' · ')[1]}</span><span class="num">${z.areaSqFt.toLocaleString()}</span>`;
      row.addEventListener('click', () => this.selectZone(z));
      list.appendChild(row);
    });

    el.appendChild(list);

    const total = document.createElement('div');
    total.className = 'zone-total';
    total.innerHTML = `<span>Total</span><span class="num">${PLOT_SPECS.sqft.toLocaleString()}</span>`;
    el.appendChild(total);
  }

  selectZone(z) {
    const panel = $('inspector');
    if (!z) { panel.hidden = true; return; }
    panel.hidden = false;

    $('i-group').textContent = z.id.toUpperCase();
    $('i-name').textContent = z.name;
    $('i-local').textContent = '';
    $('i-chips').innerHTML = `<span class="chip">${z.areaSqFt.toLocaleString()} sq.ft</span><span class="chip">${(z.areaSqFt / 435.6).toFixed(2)} cents</span>`;
    $('i-facts').innerHTML = `<div><dt>FUNCTION</dt><dd>${z.description}</dd></div>`;
    $('i-equip').innerHTML = '';

    const structures = STRUCTURES.filter(s => s.zone === z.id);
    if (structures.length > 0) {
      $('i-equip').innerHTML = structures.map(s => `<li>${s.name}</li>`).join('');
    }

    const rp = $('panel-right');
    rp.classList.add('open');
    if (rp.classList.contains('collapsed')) rp.classList.remove('collapsed');
  }

  /* -------------------------------------------------------- inspector -- */
  fillInspector(spec) {
    if (!spec) { $('inspector').hidden = true; return; }
    $('inspector').hidden = false;

    const [x1, y1, x2, y2] = spec.rect;
    const w = x2 - x1, l = y2 - y1, area = w * l;

    $('i-group').textContent = `${spec.zone.toUpperCase()} · ${spec.category.toUpperCase()}`;
    $('i-name').textContent = spec.name;
    $('i-local').textContent = '';
    $('i-chips').innerHTML = `<span class="chip">${w}' × ${l}' · ${area.toLocaleString()} sq.ft</span>`;

    const facts = [
      ['MATERIALS', spec.materials],
      ['FEATURES', spec.features],
    ];
    $('i-facts').innerHTML = facts.map(([k,v]) => `<div><dt>${k}</dt><dd>${v}</dd></div>`).join('');

    if (spec.equipment && spec.equipment.length) {
      $('i-equip').innerHTML = spec.equipment.map(e => `<li>${e}</li>`).join('');
    } else {
      $('i-equip').innerHTML = '';
    }

    const rp = $('panel-right');
    rp.classList.add('open');
    if (rp.classList.contains('collapsed')) rp.classList.remove('collapsed');
  }

  /* ------------------------------------------------------------ UI -- */
  initUI() {
    this.fillSchedule();

    // Zone switcher
    document.querySelectorAll('#zone-switch button').forEach(b => b.addEventListener('click', () => {
      document.querySelectorAll('#zone-switch button').forEach(x => x.classList.remove('on'));
      b.classList.add('on');
      this.activeZone = b.dataset.zone;
      this.applyZoneFilter();
    }));

    // Layer toggles
    document.querySelectorAll('[data-layer]').forEach(chk => chk.addEventListener('change', () => {
      const key = chk.dataset.layer;
      this.layers[key] = chk.checked;
      if (this.layerGroups[key]) this.layerGroups[key].visible = chk.checked;
      this.dirty = true; this.shadows = true;
    }));

    // Light switcher
    document.querySelectorAll('[data-light]').forEach(b => b.addEventListener('click', () => {
      document.querySelectorAll('[data-light]').forEach(x => x.classList.remove('on'));
      b.classList.add('on');
      this.setLight(b.dataset.light);
    }));

    // View switcher
    document.querySelectorAll('#views button').forEach(b => b.addEventListener('click', () => this.setView(b.dataset.view)));

    // Inspector close
    $('i-close').addEventListener('click', () => { $('inspector').hidden = true; this.selected = null; });
    $('i-focus').addEventListener('click', () => { if (this.selected) this.focusSpec(this.selected); });

    // Snapshot
    $('btn-shot').addEventListener('click', () => this.snapshot());

    // Zones button (mobile)
    $('btn-zones').addEventListener('click', () => $('panel-right').classList.toggle('open'));

    // Collapse button
    document.querySelectorAll('[data-collapse]').forEach(b => b.addEventListener('click', () => {
      const p = b.closest('.side'); p.classList.toggle('collapsed');
      this.dirty = true;
    }));
  }

  applyZoneFilter() {
    // Just highlight—keep all visible
    this.dirty = true; this.shadows = true;
  }

  /* ---------------------------------------------------------- interaction -- */
  initInteraction() {
    this.raycaster = new THREE.Raycaster();
    this.pointer = null;

    this.el.addEventListener('pointermove', e => {
      const rect = this.renderer.domElement.getBoundingClientRect();
      this.pointer = new THREE.Vector2(
        ((e.clientX - rect.left) / rect.width) * 2 - 1,
        -((e.clientY - rect.top) / rect.height) * 2 + 1
      );
      this.dirty = true;
    });

    this.el.addEventListener('pointerdown', e => {
      if (!this.pointer) return;
      this.raycaster.setFromCamera(this.pointer, this.camera);
      const hits = this.raycaster.intersectObjects(this.clickable, true);
      if (hits.length) {
        let obj = hits[0].object;
        while (obj && !obj.userData?.spec && obj.parent) obj = obj.parent;
        if (obj?.userData?.spec) {
          this.selected = obj.userData.spec;
          this.fillInspector(obj.userData.spec);
          return;
        }
      }
    });

    // Hover tooltip
    this.el.addEventListener('pointermove', e => {
      if (!this.pointer) return;
      this.raycaster.setFromCamera(this.pointer, this.camera);
      const hits = this.raycaster.intersectObjects(this.clickable, true);
      const tt = $('tooltip');
      if (hits.length) {
        let obj = hits[0].object;
        while (obj && !obj.userData?.spec && obj.parent) obj = obj.parent;
        if (obj?.userData?.spec) {
          tt.hidden = false;
          tt.innerHTML = `${obj.userData.spec.name}<span>${obj.userData.spec.category}</span>`;
          tt.style.left = `${e.clientX + 14}px`;
          tt.style.top = `${e.clientY + 14}px`;
          this.el.style.cursor = 'pointer';
          return;
        }
      }
      tt.hidden = true;
      this.el.style.cursor = 'default';
    });
  }

  focusSpec(spec) {
    const { cx, cz } = this.rectOf(spec);
    const target = new THREE.Vector3(cx, 5, cz);
    const pos = target.clone().add(new THREE.Vector3(30, 40, 40));
    this.smoothMove(pos, target, 800);
  }

  /* ---------------------------------------------------------- camera -- */
  setView(name, instant = false) {
    this.view = name;
    document.querySelectorAll('#views button').forEach(b => b.classList.toggle('on', b.dataset.view === name));

    const v = VIEWS[name];
    const cam = v.ortho ? this.ortho : this.persp;
    const ctl = this.controls[v.ortho ? 'ortho' : 'persp'];

    // Disable all controls, enable current
    Object.values(this.controls).forEach(c => c.enabled = false);
    ctl.enabled = true;
    this.camera = cam;

    if (cam.isPerspectiveCamera) cam.fov = v.fov || 30;
    cam.updateProjectionMatrix();

    const dist = name === 'site' ? 420 : name === 'top' ? 350 : 340;
    const dir = new THREE.Vector3(...v.dir).normalize();
    const target = new THREE.Vector3(0, 0, 0);
    const pos = target.clone().add(dir.multiplyScalar(dist));

    if (instant) {
      cam.position.copy(pos);
      ctl.target.copy(target);
      ctl.update();
      this.dirty = true; this.shadows = true;
    } else {
      this.smoothMove(pos, target, 800);
    }
  }

  smoothMove(toPos, toTarget, duration) {
    const cam = this.camera;
    const ctl = this.controls[cam === this.ortho ? 'ortho' : 'persp'];
    this.tween = {
      cam, ctl,
      s0: { pos: cam.position.clone(), target: ctl.target.clone(), zoom: cam.zoom },
      s1: { pos: toPos, target: toTarget, zoom: cam.zoom },
      t0: performance.now(), dur: duration
    };
  }

  setLight(name) {
    const L = LIGHTS[name];
    this.scene.background.set(L.bg);
    this.hemi.intensity = L.hemi;
    this.sun.intensity = L.sun;
    this.sun.position.set(...L.sunPos);
    this.fill.intensity = name === 'night' ? 0 : 0.5;
    document.body.classList.toggle('night', name === 'night');
    this.dirty = true; this.shadows = true;
  }

  snapshot() {
    const r = this.renderer, pr = r.getPixelRatio();
    r.setPixelRatio(Math.min(3, pr * 2));
    r.shadowMap.needsUpdate = true;
    r.render(this.scene, this.camera);
    const a = document.createElement('a');
    a.download = `homestead-70cents-${this.view}.png`;
    a.href = r.domElement.toDataURL('image/png');
    a.click();
    r.setPixelRatio(pr);
    this.dirty = true;
  }

  updateHud() {
    const cam = this.camera, ctl = this.controls[cam === this.ortho ? 'ortho' : 'persp'];
    const a = ctl.target.clone().project(cam), b = ctl.target.clone().add(new THREE.Vector3(1, 0, 0)).project(cam);
    const ang = Math.atan2(-(b.y - a.y) * this.el.clientHeight, (b.x - a.x) * this.el.clientWidth) + Math.PI / 2;
    $('rose').style.setProperty('--a', `${ang}rad`);
  }

  onResize() {
    const w = this.el.clientWidth, h = this.el.clientHeight;
    this.renderer.setSize(w, h);
    const aspect = w / h;
    this.persp.aspect = aspect; this.persp.updateProjectionMatrix();
    Object.assign(this.ortho, { left: -120 * aspect, right: 120 * aspect }); this.ortho.updateProjectionMatrix();
    this.dirty = true;
  }

  /* ---------------------------------------------------------- loop -- */
  loop() {
    requestAnimationFrame(() => this.loop());
    if (this.tween) {
      const { cam, ctl, s0, s1, t0, dur } = this.tween;
      const k = Math.min(1, (performance.now() - t0) / dur), e = 1 - Math.pow(1 - k, 3);
      cam.position.lerpVectors(s0.pos, s1.pos, e);
      ctl.target.lerpVectors(s0.target, s1.target, e);
      cam.zoom = s0.zoom + (s1.zoom - s0.zoom) * e;
      cam.updateProjectionMatrix();
      if (k >= 1) this.tween = null;
      this.dirty = true;
    }
    this.controls[this.camera === this.ortho ? 'ortho' : 'persp'].update();
    if (this.dirty) {
      this.dirty = false;
      if (this.shadows) { this.renderer.shadowMap.needsUpdate = true; this.shadows = false; }
      this.renderer.render(this.scene, this.camera);
      this.updateHud();
    }
  }
}

// Wait for fonts, then launch
const fonts = ['700 40px "Plus Jakarta Sans"', '500 40px "JetBrains Mono"', '600 40px "JetBrains Mono"'].map(f => document.fonts.load(f));
Promise.race([Promise.all(fonts), new Promise(r => setTimeout(r, 2500))]).finally(() => { window.homestead = new Viewer(); });
