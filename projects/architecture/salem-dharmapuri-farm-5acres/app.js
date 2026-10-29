// =============================================================================
// 5-ACRE SALEM–DHARMAPURI FARM — 3D SITE VIEWER (Three.js r160)
// Full colour: red Salem soil, layered food-forest canopy, tag labels like the
// reference renders. A "2D plan" view swaps in the drafted site plan (site-plan-2d.js).
// World units are feet; plan (x, y) → world (x - W/2, height, -(y - L/2)).
// ponytail: renderer/UI shell copied from ../integrated-homestead-70cents/app.js;
// pull both into one shared site viewer when a third site plan lands.
// =============================================================================
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import {
  PLOT_SPECS, ZONES, STRUCTURES, PLANTS, LAYERS, FOREST, FOREST_BOUNDS, FOREST_SPINE, PATH_FT, SWALES, GATE,
  isLinear, structureById, forestCell, swaleY, plantings
} from './plan.js';
import { sitePlanSVG } from './site-plan-2d.js';

const W = PLOT_SPECS.widthFt;   // 330
const L = PLOT_SPECS.lengthFt;  // 660
const CX = W / 2, CY = L / 2;
const wx = x => x - CX, wz = y => -(y - CY);
const SPAN = Math.max(W, L);    // frames cameras, ortho box and shadows
const LABEL = 12;               // label scale: text sized for a 40 ft house, blown up for a 660 ft plot

/* ============================================================= textures == */
let seed = 7;
const rnd = () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646;
const hexRGB = h => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
const SOIL = [164, 92, 58];     // Salem red loam

function canvasTexture(w, h, draw) {
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  return t;
}
// Base colour with brightness speckle, plus optional specks of a second colour (red soil through grass).
const noiseTex = ([r, g, b], spread, dots, speck = null, specks = 0) => (ctx, w, h) => {
  ctx.fillStyle = `rgb(${r},${g},${b})`; ctx.fillRect(0, 0, w, h);
  for (let i = 0; i < dots; i++) {
    const d = Math.round((rnd() - 0.5) * spread);
    ctx.fillStyle = `rgb(${r + d},${g + d},${b + d})`;
    ctx.fillRect(rnd() * w, rnd() * h, 1 + rnd() * 2, 1 + rnd() * 2);
  }
  if (speck) for (let i = 0; i < specks; i++) {
    ctx.fillStyle = `rgb(${speck.join(',')})`;
    ctx.fillRect(rnd() * w, rnd() * h, 1 + rnd() * 3, 1 + rnd() * 3);
  }
};
const TEXTURES = {
  grass:  canvasTexture(256, 256, noiseTex([150, 166, 98], 40, 16000, SOIL, 2500)),
  murrum: canvasTexture(256, 256, noiseTex([206, 168, 128], 30, 10000)),
  soil:   canvasTexture(256, 256, noiseTex(SOIL, 36, 12000)),
};
const repeated = (tex, rx, ry) => { const t = tex.clone(); t.repeat.set(rx, ry); return t; };

/* ============================================================= materials == */
const std = (color, roughness = 0.85, metalness = 0, extra = {}) =>
  new THREE.MeshStandardMaterial({ color, roughness, metalness, ...extra });
const basic = (color, extra = {}) => new THREE.MeshBasicMaterial({ color, ...extra });

const M = {
  terrain:    std(0xb3c48a, 1),
  concrete:   std(0xd8d4cc, 0.8),
  plinth:     std(0x8c8379, 0.9),
  wall:       std(0xf1ebdf, 0.92),
  brick:      std(0xb4633e, 0.85),
  roofMetal:  std(0x7d97ab, 0.45, 0.4),
  roofTile:   std(0xb5552c, 0.75),
  steelFrame: std(0x4a4f55, 0.4, 0.6),
  timber:     std(0x9c7a54, 0.7),
  timberDark: std(0x5b4632, 0.7),
  polyFilm:   std(0xf4f8f8, 0.05, 0, { transparent: true, opacity: 0.5, depthWrite: false, side: THREE.DoubleSide }),
  net:        std(0x2f6b3a, 0.9, 0, { transparent: true, opacity: 0.6, depthWrite: false, side: THREE.DoubleSide }),
  metal:      std(0xc4c8cc, 0.35, 0.6),
  tank:       std(0x2b6cb0, 0.5),
  water:      std(0x3d8db5, 0.1, 0.2),
  liner:      std(0x1d2328, 0.6),
  azolla:     std(0x5f9a35, 0.9),
  mulch:      std(0x7b5a3a, 1),
  berm:       std(0x9b6a45, 1),
  leaf:       std(0x5e8f3e, 0.9, 0, { flatShading: true }),
  palmLeaf:   std(0x7fa04a, 0.9, 0, { flatShading: true, side: THREE.DoubleSide }),
  trunk:      std(0x6e5440, 0.95),
  solarCell:  std(0x1d3557, 0.3, 0.3),
  white:      std(0xf6f3ec, 0.8),
  fence:      std(0x6b6b6b, 0.7, 0.3, { transparent: true, opacity: 0.32, depthWrite: false, side: THREE.DoubleSide }),
  dim:        basic(0x3d3d3d, { side: THREE.DoubleSide }),
};
const HIVES = [0xf2c94c, 0x6fa8dc, 0xf5efe0].map(c => std(c, 0.8));
const CARS = [0xc0392b, 0xf5f5f5, 0x2d3436, 0x2e86de, 0xbdc3c7].map(c => std(c, 0.35, 0.4));
const soilMat = (rx, ry) => std(0xffffff, 0.95, 0, { map: repeated(TEXTURES.soil, rx, ry) });
// One flat-shaded material per plant colour, shared by every instance of that colour.
const colours = new Map();
const colour = (hex, double = false) => {
  const k = `${hex}|${double}`;
  if (!colours.has(k)) colours.set(k, std(new THREE.Color(hex), 0.9, 0, { flatShading: true, side: double ? THREE.DoubleSide : THREE.FrontSide }));
  return colours.get(k);
};

/* ============================================================= geometry == */
const geoCache = new Map();
const cached = (key, make) => { if (!geoCache.has(key)) geoCache.set(key, make()); return geoCache.get(key); };
const boxGeo = (w, h, d) => cached(`b${w}|${h}|${d}`, () => new THREE.BoxGeometry(w, h, d).translate(0, h / 2, 0));
const cylGeo = (rt, rb, h, seg = 24) => cached(`c${rt}|${rb}|${h}|${seg}`, () => new THREE.CylinderGeometry(rt, rb, h, seg).translate(0, h / 2, 0));
const HIP_ROOF = new THREE.ConeGeometry(1, 1, 4).rotateY(Math.PI / 4).translate(0, 0.5, 0);
// Half-cylinder arch: axis along z (length 1), curved side up (radius 1).
const ARCH = new THREE.CylinderGeometry(1, 1, 1, 20, 1, false, -Math.PI / 2, Math.PI).rotateX(-Math.PI / 2);

// Unit shapes for instancing; each instance is scaled to size.
const GEO = {
  box:    new THREE.BoxGeometry(1, 1, 1).translate(0, 0.5, 0),
  cyl:    new THREE.CylinderGeometry(1, 1, 1, 16).translate(0, 0.5, 0),
  trunk:  new THREE.CylinderGeometry(0.7, 1, 1, 7).translate(0, 0.5, 0),
  sleeve: new THREE.CylinderGeometry(1, 1, 1, 7, 1, true).translate(0, 0.5, 0),
  ico1:   new THREE.IcosahedronGeometry(1, 1),
  ico0:   new THREE.IcosahedronGeometry(1, 0),
  cone:   new THREE.ConeGeometry(1, 1, 6).translate(0, 0.5, 0),
  hemi:   new THREE.SphereGeometry(1, 8, 4, 0, Math.PI * 2, 0, Math.PI / 2),
  frond:  new THREE.PlaneGeometry(2.6, 11).translate(0, 5.5, 0),
  leaf:   new THREE.PlaneGeometry(2.4, 7).translate(0, 3.5, 0),
};
// Tree crowns: [geometry, x/z scale, y scale] relative to the plant's crown radius.
const CROWN = {
  dome:   [GEO.ico1, 1, 0.62],
  oval:   [GEO.ico1, 0.7, 1.05],
  spread: [GEO.ico1, 1, 0.36],
  round:  [GEO.ico1, 1, 0.8],
  column: [GEO.ico1, 0.6, 1.6],
  airy:   [GEO.ico0, 1, 0.6],
};

function add(g, geo, mat, x = 0, y = 0, z = 0, ry = 0) {
  const m = new THREE.Mesh(geo, mat);
  m.position.set(x, y, z); m.rotation.y = ry;
  m.castShadow = m.receiveShadow = true;
  g.add(m); return m;
}
const box = (g, w, h, d, x, y, z, mat, ry) => add(g, boxGeo(w, h, d), mat, x, y, z, ry);
const cyl = (g, rt, rb, h, x, y, z, mat, seg) => add(g, cylGeo(rt, rb, h, seg), mat, x, y, z);
const flat = (g, w, l, x, y, z, mat) => { const m = box(g, w, 0.15, l, x, y, z, mat); m.castShadow = false; return m; };
const dummy = new THREE.Object3D();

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
    new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false, depthTest: false, opacity }));
  m.scale.setScalar(LABEL); m.renderOrder = 2;
  return m;
}

/* ============================================================== views == */
const VIEWS = {
  plan3d: { dir: [0, 1, 0.32], fov: 30, dist: 2.25 },
  top:    { dir: [0, 1, 0.0001], fov: 20, dist: 1.6, ortho: true },
  iso:    { dir: [0.72, 0.68, 0.9], fov: 30, dist: 1.75 },
  site:   { dir: [0, 1, 0.5], fov: 30, dist: 2.2 },
};
const LIGHTS = {
  studio:  { bg: 0xdfe7ea, hemi: 1.9, sun: 2.4, sunPos: [-135, 330, -105] },
  morning: { bg: 0xeae2d4, hemi: 1.1, sun: 3.4, sunPos: [54, 114, 360] },
  night:   { bg: 0x141414, hemi: 0.22, sun: 0.35, sunPos: [-120, 270, 90] },
};
const ORTHO = L * 0.58; // half-height of the ortho box

/* ============================================================ viewer == */
const $ = id => document.getElementById(id);

class Viewer {
  constructor() {
    this.el = $('stage');
    this.view = 'plan3d';
    this.selected = null;
    this.clickable = [];
    this.layerGroups = {};
    this.inst = new Map();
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

    this.persp = new THREE.PerspectiveCamera(30, aspect, 2, 8000);
    this.ortho = new THREE.OrthographicCamera(-ORTHO * aspect, ORTHO * aspect, ORTHO, -ORTHO, -4000, 8000);
    this.controls = {};
    for (const [k, cam] of [['persp', this.persp], ['ortho', this.ortho]]) {
      const c = new OrbitControls(cam, r.domElement);
      c.enableDamping = true; c.dampingFactor = 0.08; c.enabled = false;
      c.maxPolarAngle = Math.PI / 2 - 0.03; c.screenSpacePanning = true;
      c.addEventListener('change', () => { this.dirty = true; });
      this.controls[k] = c;
    }
    this.camera = this.persp;

    this.hemi = new THREE.HemisphereLight(0xfffaf0, 0x8a7a60, 2);
    this.sun = new THREE.DirectionalLight(0xfff4e0, 2.3);
    this.sun.castShadow = true;
    const s = SPAN / 2 + 40;
    Object.assign(this.sun.shadow.camera, { left: -s, right: s, top: s, bottom: -s, near: 1, far: 1600 });
    this.sun.shadow.mapSize.set(4096, 4096);
    this.sun.shadow.bias = -0.0004; this.sun.shadow.normalBias = 0.06;
    this.fill = new THREE.DirectionalLight(0xffffff, 0.5);
    this.fill.position.set(180, 240, 210);
    this.scene.add(this.hemi, this.sun, this.sun.target, this.fill);
    window.addEventListener('resize', () => this.onResize());
  }

  group(name) { const g = new THREE.Group(); g.name = name; this.scene.add(g); return g; }

  build() {
    for (const k of ['buildings', 'livestock', 'crops', 'perimeter', 'labels']) this.layerGroups[k] = this.group(k);
    this.buildGround();
    this.buildRoads();
    for (const s of STRUCTURES) if (!isLinear(s)) this[s.kind](s);
    this.buildForest();
    this.buildLabels();
    this.buildDims();
    this.flush();
    this.shadows = true;
  }

  /* ------------------------------------------------------- instancing -- */
  // Thousands of plants, hives, panels and cars: collect transforms, then one InstancedMesh per geometry + material.
  put(geo, mat, layer, x, y, z, sx = 1, sy = sx, sz = sx, rx = 0, ry = 0) {
    const k = `${geo.uuid}|${mat.uuid}|${layer}`;
    if (!this.inst.has(k)) this.inst.set(k, { geo, mat, layer, mats: [] });
    dummy.position.set(x, y, z); dummy.rotation.set(rx, ry, 0, 'YXZ'); dummy.scale.set(sx, sy, sz);
    dummy.updateMatrix();
    this.inst.get(k).mats.push(dummy.matrix.clone());
  }
  flush() {
    for (const { geo, mat, layer, mats } of this.inst.values()) {
      const im = new THREE.InstancedMesh(geo, mat, mats.length);
      mats.forEach((m, i) => im.setMatrixAt(i, m));
      im.castShadow = im.receiveShadow = true;
      this.layerGroups[layer].add(im);
    }
  }

  // One plant: species p at a placement { x, y, j, ry } from plantings(). Returns its trunk for climbers, or null.
  plant(p, at, layer) {
    const X = wx(at.x), Z = wz(at.y), h = p.h * at.j, r = p.r * at.j, ry = at.ry;
    switch (p.shape) {
      case 'palm':
        this.put(GEO.trunk, M.trunk, layer, X, 0, Z, 0.7, h, 0.7);
        for (let f = 0; f < 9; f++) this.put(GEO.frond, M.palmLeaf, layer, X, h, Z, 1, 1, 1, 1.25 + (f % 3) * 0.12, ry + f * Math.PI * 2 / 9);
        return null;
      case 'banana':
        this.put(GEO.trunk, M.trunk, layer, X, 0, Z, 0.45, h * 0.55, 0.45);
        for (let k = 0; k < 7; k++) this.put(GEO.leaf, colour(p.color, true), layer, X, h * 0.5, Z, r / 3.5, h / 12, 1, 0.55 + (k % 3) * 0.12, ry + k * 0.9);
        return null;
      case 'papaya':
        this.put(GEO.trunk, M.trunk, layer, X, 0, Z, 0.3, h * 0.85, 0.3);
        for (let k = 0; k < 8; k++) this.put(GEO.leaf, colour(p.color, true), layer, X, h * 0.82, Z, 0.5, 0.45, 1, 1 + (k % 2) * 0.2, ry + k * 0.8);
        return null;
      case 'shrub': this.put(GEO.ico0, colour(p.color), layer, X, h / 2, Z, r, h / 2, r, 0, ry); return null;
      case 'tuft':  this.put(GEO.cone, colour(p.color), layer, X, 0, Z, r, h, r, 0, ry); return null;
      case 'mound': this.put(GEO.hemi, colour(p.color), layer, X, 0, Z, r, h, r, 0, ry); return null;
      default: {
        const [geo, sx, sy] = CROWN[p.shape], cy = h - sy * r, tr = 0.25 + h * 0.022;
        this.put(GEO.trunk, M.trunk, layer, X, 0, Z, tr, cy, tr);
        this.put(geo, colour(p.color), layer, X, cy, Z, sx * r, sy * r, sx * r, 0, ry);
        return { X, Z, tr, h: cy };
      }
    }
  }

  /* ---------------------------------------------------------- ground -- */
  buildGround() {
    const terrain = add(this.scene, new THREE.PlaneGeometry(6000, 6000).rotateX(-Math.PI / 2), M.terrain, 0, -0.05, 0);
    terrain.castShadow = false;

    const grass = std(0xffffff, 0.95, 0, { map: repeated(TEXTURES.grass, W / 8, L / 8) });
    const plot = add(this.scene, new THREE.PlaneGeometry(W, L).rotateX(-Math.PI / 2), grass, 0, 0, 0);
    plot.castShadow = false;

    const boundary = new THREE.LineSegments(
      new THREE.EdgesGeometry(new THREE.BoxGeometry(W, 0.1, L)),
      new THREE.LineBasicMaterial({ color: 0x111111 }));
    boundary.position.y = 0.05;
    this.scene.add(boundary);
  }

  /* ---------------------------------------------------------- roads -- */
  buildRoads() {
    const g = this.layerGroups.buildings;
    const road = (x0, y0, x1, y1, h = 0.1) => {
      const m = box(g, x1 - x0, h, y1 - y0, wx((x0 + x1) / 2), 0, wz((y0 + y1) / 2),
        std(0xffffff, 0.9, 0, { map: repeated(TEXTURES.murrum, (x1 - x0) / 12, (y1 - y0) / 12) }));
      m.castShadow = false;
      return m;
    };
    this.register(road(158, 10, 172, L + 8), structureById('spine_road')); // spine + gate apron
    road(10, 324, 320, 336, 0.08); // cross road, just under the spine
    // 10 ft service lane round the plot, inside the timber belt
    road(10, 10, 20, L - 10, 0.07); road(W - 20, 10, W - 10, L - 10, 0.07);
    road(20, 10, W - 20, 20, 0.07); road(20, L - 20, W - 20, L - 10, 0.07);
    // village road along the frontage
    box(g, W + 120, 0.1, 18, 0, 0, wz(L + 15), std(0x7c7c78, 0.9)).castShadow = false;
    box(g, W + 120, 0.12, 0.6, 0, 0, wz(L + 15), M.white).castShadow = false;

    // entrance arch with the farm name, like the reference renders
    for (const x of GATE) box(g, 3, 16, 3, wx(x), 0, wz(L), M.brick);
    box(g, GATE[1] - GATE[0] + 5, 3, 2.4, wx((GATE[0] + GATE[1]) / 2), 14, wz(L), M.timberDark);
    const sign = textMesh([{ text: 'BUDE FARMS · SALEM', size: 0.5, weight: 800, color: '#fff' }]);
    sign.material.depthTest = true;
    sign.scale.setScalar(4.2); sign.rotation.x = Math.PI / 2;
    sign.position.set(wx((GATE[0] + GATE[1]) / 2), 15.5, wz(L) + 1.3);
    g.add(sign);
  }

  /* ------------------------------------------------------- structures -- */
  rectOf(s) { const [x1, y1, x2, y2] = s.rect; return { w: x2 - x1, l: y2 - y1, cx: wx((x1 + x2) / 2), cz: wz((y1 + y2) / 2) }; }
  layerFor(s) {
    if (['commerce', 'storage', 'soil', 'residence', 'energy'].includes(s.category)) return 'buildings';
    if (['livestock', 'water', 'fodder'].includes(s.category)) return 'livestock';
    return 'crops';
  }
  // spec may be a function of the hit point (the forest ground resolves to the patch under the cursor)
  register(mesh, spec) { mesh.userData = { spec }; this.clickable.push(mesh); }
  // The planting strip or block at fraction f (0 = west edge) of a structure with parts.
  partAt(s, f) { let acc = 0; for (const p of s.parts) { acc += p.share; if (f <= acc + 1e-9) return p; } return s.parts.at(-1); }

  shed(s) {
    const { w, l, cx, cz } = this.rectOf(s), g = this.layerGroups[this.layerFor(s)], h = s.heightFt;
    box(g, w, 1.2, l, cx, 0, cz, M.plinth);
    this.register(box(g, w - 1.5, h - 1.2, l - 1.5, cx, 1.2, cz, s.category === 'storage' ? M.brick : M.wall), s);
    if (s.solarRoof) {
      box(g, w + 3, 0.6, l + 3, cx, h, cz, M.concrete);
      for (let px = -w / 2 + 5; px <= w / 2 - 5; px += 7)
        for (let pz = -l / 2 + 4; pz <= l / 2 - 4; pz += 5.5)
          this.put(GEO.box, M.solarCell, 'buildings', cx + px, h + 1.4, cz + pz, 6, 0.2, 3.6, -0.2);
    } else {
      add(g, HIP_ROOF, M.roofMetal, cx, h, cz).scale.set(w * 0.78, 6, l * 0.78);
    }
  }

  house(s) {
    const { w, l, cx, cz } = this.rectOf(s), g = this.layerGroups.buildings, h = s.heightFt;
    box(g, w, 1.5, l, cx, 0, cz, M.plinth);
    this.register(box(g, w - 10, h - 1.5, l - 4, cx - 4.5, 1.5, cz, M.wall), s); // rooms; verandah on the east
    for (const dz of [-l / 2 + 2, -l / 6, l / 6, l / 2 - 2]) cyl(g, 0.45, 0.45, h - 2.5, cx + w / 2 - 2, 1.5, cz + dz, M.timber, 8);
    add(g, HIP_ROOF, M.roofTile, cx, h - 1, cz).scale.set(w * 0.8, 7, l * 0.82);
  }

  parking(s) {
    const { w, l, cx, cz } = this.rectOf(s), g = this.layerGroups.buildings;
    this.register(flat(g, w, l, cx, 0.02, cz, std(0xffffff, 0.9, 0, { map: repeated(TEXTURES.murrum, 4, 3) })), s);
    for (let i = 0; i <= 5; i++)
      for (const dz of [-l / 2 + 7.5, l / 2 - 7.5]) this.put(GEO.box, M.white, 'buildings', cx - w / 2 + i * w / 5, 0.1, cz + dz, 0.4, 0.08, 15);
    for (let i = 0; i < s.cars; i++) {
      if (i === 3 || i === 8) continue; // two free bays
      const x = cx - w / 2 + (i % 5 + 0.5) * w / 5, z = cz + (i < 5 ? l / 2 - 7.5 : -l / 2 + 7.5), car = CARS[i % CARS.length];
      this.put(GEO.box, car, 'buildings', x, 0.7, z, 6, 2.4, 13);
      this.put(GEO.box, car, 'buildings', x, 3.1, z + 0.5, 5.4, 1.8, 7);
    }
  }

  pits(s) {
    const { w, l, cx, cz } = this.rectOf(s), g = this.layerGroups.buildings;
    const n = s.pits, bw = w / n;
    for (let i = 0; i < n; i++) {
      const pit = box(g, bw - 2, 2.5, l - 4, cx - w / 2 + bw * (i + 0.5), 0, cz, M.brick);
      flat(g, bw - 3.5, l - 5.5, cx - w / 2 + bw * (i + 0.5), 2.3, cz, M.mulch);
      if (i === 0) this.register(pit, s);
    }
    for (const [dx, dz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]])
      box(g, 0.8, s.heightFt, 0.8, cx + dx * (w / 2 - 1), 0, cz + dz * (l / 2 - 1), M.timberDark);
    box(g, w + 3, 0.4, l + 3, cx, s.heightFt, cz, M.roofTile);
  }

  polyhouse(s) {
    const { w, l, cx, cz } = this.rectOf(s), g = this.layerGroups.crops;
    const wall = 12, spans = Math.round(w / 27), sw = w / spans;
    this.register(box(g, w, wall, l, cx, 0, cz, M.polyFilm), s);
    for (let i = 0; i < spans; i++) {
      const arch = add(g, ARCH, M.polyFilm, cx - w / 2 + sw * (i + 0.5), wall, cz);
      arch.scale.set(sw / 2, s.heightFt - wall, l);
      arch.castShadow = false;
    }
    for (let bx = -w / 2 + 4; bx <= w / 2 - 4; bx += 6) {
      this.put(GEO.box, M.mulch, 'crops', cx + bx, 0, cz, 3.5, 1.2, l - 8);
      for (let bz = -l / 2 + 6; bz <= l / 2 - 6; bz += 3) this.put(GEO.ico0, colour('#4f9a46'), 'crops', cx + bx, 3, cz + bz, 0.9, 2.6, 0.9);
    }
  }

  shadeNet(s) {
    const { w, l, cx, cz } = this.rectOf(s), g = this.layerGroups.crops, h = s.heightFt;
    for (let px = -w / 2; px <= w / 2 + 0.1; px += w / 5)
      for (const pz of [-l / 2, 0, l / 2]) cyl(g, 0.25, 0.25, h, cx + px, 0, cz + pz, M.steelFrame, 6);
    const net = box(g, w, 0.2, l, cx, h, cz, M.net);
    net.castShadow = false;
    this.register(net, s);
    for (let bx = -w / 2 + 4; bx <= w / 2 - 4; bx += 6) {
      this.put(GEO.box, M.mulch, 'crops', cx + bx, 0, cz, 3.5, 1, l - 8);
      for (let bz = -l / 2 + 6; bz <= l / 2 - 6; bz += 4) this.put(GEO.ico0, colour('#8cc152'), 'crops', cx + bx, 1.3, cz + bz, 0.9);
    }
  }

  beds(s) {
    const { w, l, cx, cz } = this.rectOf(s), g = this.layerGroups.crops;
    this.register(flat(g, w, l, cx, 0, cz, soilMat(w / 20, l / 20)), s);
    for (let bx = -w / 2 + 3; bx <= w / 2 - 3; bx += 6) {
      const part = this.partAt(s, (bx + w / 2) / w), crop = colour(part.color);
      this.put(GEO.box, M.mulch, 'crops', cx + bx, 0, cz, 4, 1, l - 6);
      if (part.trellis) {
        this.put(GEO.box, M.steelFrame, 'crops', cx + bx, part.h, cz, 0.15, 0.15, l - 8);
        for (let bz = -l / 2 + 4; bz <= l / 2 - 4; bz += 10) this.put(GEO.box, M.timberDark, 'crops', cx + bx, 0, cz + bz, 0.3, part.h, 0.3);
      }
      for (let bz = -l / 2 + 5; bz <= l / 2 - 5; bz += 3)
        this.put(GEO.ico0, crop, 'crops', cx + bx, 1 + part.h * 0.45, cz + bz, 0.9, part.h * 0.5, 0.9, 0, (bz * 7) % 6);
    }
  }

  pond(s) {
    const { w, l, cx, cz } = this.rectOf(s), g = this.layerGroups.livestock;
    for (const [dx, dz, sw, sl] of [[0, -l / 2 - 2, w + 8, 4], [0, l / 2 + 2, w + 8, 4], [-w / 2 - 2, 0, 4, l], [w / 2 + 2, 0, 4, l]])
      box(g, sw, 1.8, sl, cx + dx, 0, cz + dz, soilMat(2, 2));
    // HDPE batter band, then the water surface inside it, lotus at the margins
    flat(g, w, l, cx, 0.1, cz, M.liner);
    const inset = s.batter * 4; // waterline sits ~4 ft down the slope
    const water = add(g, new THREE.PlaneGeometry(w - 2 * inset, l - 2 * inset).rotateX(-Math.PI / 2), M.water, cx, 0.35, cz);
    water.castShadow = false;
    this.register(water, s);
    cyl(g, 1.2, 1.6, 0.8, cx + w / 4, 0.3, cz, M.metal, 12); // floating pump suction
    for (const [dx, dz] of [[-0.32, 0.3], [-0.2, -0.25], [0.3, -0.32], [0.22, 0.28]]) {
      this.put(GEO.cyl, colour('#4f8a3a'), 'livestock', cx + dx * w, 0.4, cz + dz * l, 3, 0.1, 3);
      this.put(GEO.ico0, colour('#e8a0b4'), 'livestock', cx + dx * w, 0.9, cz + dz * l, 0.8);
    }
  }

  azolla(s) {
    const { w, l, cx, cz } = this.rectOf(s), g = this.layerGroups.livestock;
    const n = 5, tw = w / n;
    for (let i = 0; i < n; i++) {
      const x = cx - w / 2 + tw * (i + 0.5);
      box(g, tw - 3, 1, l - 3, x, 0, cz, M.concrete);
      const pad = flat(g, tw - 4.5, l - 4.5, x, 0.9, cz, M.azolla);
      if (i === 0) this.register(pad, s);
    }
  }

  tank(s) {
    const { w, cx, cz } = this.rectOf(s), g = this.layerGroups.livestock;
    box(g, w, 2, w, cx, 0, cz, M.concrete);
    this.register(cyl(g, w / 2 - 2, w / 2 - 2, s.heightFt - 2, cx, 2, cz, M.tank, 20), s);
  }

  tanks(s) {
    const { w, l, cx, cz } = this.rectOf(s), g = this.layerGroups.livestock;
    this.register(box(g, w, 1.5, l, cx, 0, cz, M.concrete), s);
    for (let i = 0; i < s.count; i++) cyl(g, 4.2, 4.2, s.heightFt - 1.5, cx, 1.5, cz - l / 2 + l / s.count * (i + 0.5), M.tank, 20);
  }

  pit(s) {
    const { w, cx, cz } = this.rectOf(s), g = this.layerGroups.livestock;
    box(g, w, 1.2, w, cx, 0, cz, M.concrete);
    this.register(flat(g, w - 2, w - 2, cx, 1.1, cz, std(0xffffff, 0.9, 0, { map: repeated(TEXTURES.murrum, 1, 1) })), s);
  }

  solar(s) {
    const { w, l, cx, cz } = this.rectOf(s), g = this.layerGroups.buildings;
    this.register(flat(g, w, l, cx, 0.02, cz, M.concrete), s);
    for (let k = 0; k < 6; k++) {
      const z = cz + l / 2 - 6 - k * 12;
      for (const dx of [-w / 4, w / 4]) this.put(GEO.box, M.solarCell, 'buildings', cx + dx, 3.2, z, w / 2 - 0.4, 0.15, 7.3, 0.21);
      for (const dx of [-w / 2 + 1, w / 2 - 1]) this.put(GEO.box, M.steelFrame, 'buildings', cx + dx, 0, z, 0.3, 3.2, 0.3);
    }
  }

  fodder(s) {
    const { w, l, cx, cz } = this.rectOf(s), g = this.layerGroups.livestock;
    this.register(flat(g, w, l, cx, 0, cz, soilMat(w / 20, l / 20)), s);
    let k = 0;
    for (let gx = -w / 2 + 2; gx <= w / 2 - 2; gx += 4) {
      const part = this.partAt(s, (gx + w / 2) / w), crop = colour(part.color);
      for (let gz = -l / 2 + 2; gz <= l / 2 - 2; gz += 4, k++)
        if (part.h > 2) this.put(GEO.cone, crop, 'livestock', cx + gx, 0, cz + gz, 1.2, part.h * (0.85 + (k % 5) * 0.06), 1.2, 0, k);
        else this.put(GEO.ico0, crop, 'livestock', cx + gx, 0.4, cz + gz, 1.6, part.h, 1.6, 0, k);
    }
  }

  elevatedShed(s) {
    const { w, l, cx, cz } = this.rectOf(s), g = this.layerGroups.livestock, st = s.stiltFt;
    for (let px = -w / 2 + 1; px <= w / 2 - 0.9; px += (w - 2) / 7)
      for (const pz of [-l / 2 + 1, l / 2 - 1]) box(g, 1.2, st, 1.2, cx + px, 0, cz + pz, M.concrete);
    this.register(box(g, w, 0.6, l, cx, st, cz, M.timber), s);
    box(g, w, 3, 0.4, cx, st + 0.6, cz - l / 2 + 0.2, M.timberDark);
    box(g, w, 3, 0.4, cx, st + 0.6, cz + l / 2 - 0.2, M.timberDark);
    add(g, boxGeo(w, s.heightFt - st - 3.6, l), M.fence, cx, st + 3.6, cz).castShadow = false;
    add(g, HIP_ROOF, M.roofMetal, cx, s.heightFt, cz).scale.set(w * 0.78, 5, l * 0.78);
    const ramp = box(g, 4, 0.4, 12, cx - w / 2 + 6, st / 2, cz + l / 2 + 5.5, M.timber);
    ramp.rotation.x = 0.42; // high end at the shed floor
    // goats on the slatted floor (Salem Black / Boer cross)
    for (let i = 0; i < 14; i++) {
      const x = cx - w / 2 + 4 + (i * 4.6) % (w - 8), z = cz + (i % 2 ? 4 : -4), coat = colour(i % 3 ? '#2b2622' : '#e8dcc8');
      this.put(GEO.box, coat, 'livestock', x, st + 2, z, 1.4, 1.5, 3, 0, i % 2 ? 0.3 : -0.2);
      this.put(GEO.box, coat, 'livestock', x, st + 3.1, z - 1.8, 0.9, 1, 1);
    }
  }

  coop(s) {
    const { w, l, cx, cz } = this.rectOf(s), g = this.layerGroups.livestock;
    box(g, w, 2.5, l, cx, 0, cz, M.brick);
    this.register(add(g, boxGeo(w, s.heightFt - 2.5, l), M.fence, cx, 2.5, cz), s);
    add(g, HIP_ROOF, M.roofTile, cx, s.heightFt, cz).scale.set(w * 0.78, 4, l * 0.78);
  }

  hives(s) {
    const { w, l, cx, cz } = this.rectOf(s), g = this.layerGroups.crops;
    this.register(flat(g, w, l, cx, 0, cz, std(0xffffff, 0.9, 0, { map: repeated(TEXTURES.murrum, w / 12, 1) })), s);
    const step = w / s.hives;
    for (let i = 0; i < s.hives; i++) {
      const x = cx - w / 2 + step * (i + 0.5);
      this.put(GEO.box, M.steelFrame, 'crops', x, 0, cz, 1.6, 1.6, 1.6);
      this.put(GEO.box, HIVES[i % HIVES.length], 'crops', x, 1.6, cz, 1.4, 1.9, 1.7);
    }
    for (const dx of [-w / 4, w / 4]) cyl(g, 1, 0.7, 0.6, cx + dx, 0, cz + l / 2 + 2, M.brick, 12); // clay water bowls
  }

  /* ------------------------------------------------------- food forest -- */
  buildForest() {
    const g = this.layerGroups.crops, [fx1, fy1, fx2, fy2] = FOREST_BOUNDS;
    const { plants, vines, patches } = plantings();
    this.patchSpecs = new Map(FOREST.map(f => {
      const st = patches.get(f.id);
      return [f.id, { ...f, zone: 'zone5', category: 'food forest guild', rect: st.rect, areaSqFt: st.areaSqFt, cx: st.cx, cy: st.cy, counts: {} }];
    }));

    // 1. Ground map: groundcover per patch over red soil, straw paths, swale trenches and patch outlines
    const PPF = 2, cw = (fx2 - fx1) * PPF, ch = (fy2 - fy1) * PPF;
    const tex = canvasTexture(cw, ch, ctx => {
      const img = ctx.createImageData(cw, ch), d = img.data;
      const covers = new Map(FOREST.map(f => [f.id, (f.layers.ground || []).map(id => hexRGB(PLANTS[id].color))]));
      for (let py = 0; py < ch; py++)
        for (let px = 0; px < cw; px++) {
          const c = forestCell(fx1 + (px + 0.5) / PPF, fy2 - (py + 0.5) / PPF), o = (py * cw + px) * 4;
          if (!c) continue; // transparent: grass, road and clearings show through
          const cover = covers.get(c.patch.id), n = (rnd() - 0.5) * 30;
          const rgb = c.swale ? [96, 72, 52] : c.path ? [224, 202, 152] : c.edge < PATH_FT + 1.2 ? [120, 96, 62]
            : rnd() < 0.22 || !cover.length ? SOIL : cover[Math.floor(rnd() * cover.length)];
          d[o] = rgb[0] + n; d[o + 1] = rgb[1] + n; d[o + 2] = rgb[2] + n; d[o + 3] = 255;
        }
      ctx.putImageData(img, 0, 0);
    });
    tex.wrapS = tex.wrapT = THREE.ClampToEdgeWrapping;
    const ground = add(g, new THREE.PlaneGeometry(fx2 - fx1, fy2 - fy1).rotateX(-Math.PI / 2),
      std(0xffffff, 1, 0, { map: tex, alphaTest: 0.5 }), wx((fx1 + fx2) / 2), 0.12, wz((fy1 + fy2) / 2));
    ground.castShadow = false;
    this.register(ground, pt => {
      const c = forestCell(pt.x + CX, CY - pt.z);
      return c && !c.path && !c.swale ? this.patchSpecs.get(c.patch.id) : null;
    });

    // 2. Swale berms, one each side of the spine
    for (const s of SWALES)
      for (const [a, b] of [[fx1, FOREST_SPINE[0]], [FOREST_SPINE[1], fx2]]) {
        const pts = [];
        for (let x = a + 2; x <= b - 2; x += 4) pts.push(new THREE.Vector3(wx(x), 0, wz(swaleY(s, x) + 3.5)));
        const berm = add(g, new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), pts.length * 3, 2.2, 6), M.berm);
        berm.scale.y = 0.4; berm.castShadow = false;
      }

    // 3. Every plant from the shared layout (the 2D plan draws the same list), then climbers on their trees
    const trunks = plants.map(p => {
      const sp = PLANTS[p.id], layer = p.where === 'forest' ? 'crops' : 'perimeter';
      if (p.patch) { const c = this.patchSpecs.get(p.patch).counts; c[sp.name] = (c[sp.name] || 0) + 1; }
      return this.plant(sp, p, layer);
    });
    for (const v of vines) {
      const t = trunks[v.on], sp = PLANTS[v.id], c = this.patchSpecs.get(plants[v.on].patch).counts;
      this.put(GEO.sleeve, colour(sp.color), 'crops', t.X, 0, t.Z, t.tr * 1.7, t.h * 0.85, t.tr * 1.7);
      c[sp.name] = (c[sp.name] || 0) + 1;
    }

    // 4. Country chickens out in the Mulberry Run
    const run = FOREST.find(f => f.id === 'ff_mulberry_run'), hen = [colour('#f3eee4'), colour('#8a4b2a'), colour('#2b2622')];
    for (let i = 0, n = 0; n < 40 && i < 2000; i++) {
      const x = 182 + rnd() * 60, y = 200 + rnd() * 85, c = forestCell(x, y);
      if (!c || c.patch !== run) continue;
      this.put(GEO.ico0, hen[n++ % 3], 'livestock', wx(x), 0.7, wz(y), 0.6, 0.55, 0.85, 0, rnd() * 6);
    }
  }

  /* ------------------------------------------------------- labels -- */
  buildLabels() {
    const g = this.layerGroups.labels;
    const label = (text, sub, x, z, size = 0.5) => {
      const m = textMesh([
        { text, size, weight: 700 },
        { text: sub, size: size * 0.7, mono: true, color: '#6e6e6e', weight: 500 }
      ], { bg: 'rgba(255,255,255,0.94)' });
      m.position.set(x, 46, z);
      g.add(m);
    };
    for (const s of STRUCTURES) if (s.label) { const { cx, cz } = this.rectOf(s); label(s.label, s.sub, cx, cz); }
    for (const f of this.patchSpecs.values()) label(f.label, f.sub, wx(f.cx), wz(f.cy), 0.4);
  }

  /* ---------------------------------------------------------- dims -- */
  buildDims() {
    const g = this.layerGroups.labels;
    const dimLabel = (text, x, z, ry = 0) => {
      const m = textMesh([{ text, size: 0.45, mono: true, weight: 600, color: '#3d3d3d' }]);
      m.position.set(x, 0.2, z); m.rotation.y = ry;
      g.add(m);
    };
    dimLabel(`${W}'-0"`, 0, wz(-14));
    dimLabel(`${L}'-0"`, wx(W + 16), 0, Math.PI / 2);

    const arrow = new THREE.Group();
    arrow.position.set(wx(W + 40), 0.15, wz(L - 40));
    arrow.scale.setScalar(3);
    box(arrow, 0.3, 0.05, 10, 0, 0, 0, M.dim).castShadow = false;
    add(arrow, new THREE.ConeGeometry(1.2, 3, 3).rotateX(-Math.PI / 2).translate(0, 0.025, -5), M.dim).castShadow = false;
    const n = textMesh([{ text: 'N', size: 0.6, weight: 800 }]);
    n.scale.setScalar(LABEL / 3); n.position.set(0, 0.3, -9);
    arrow.add(n);
    g.add(arrow);
  }

  /* ---------------------------------------------------------- zone schedule -- */
  fillSchedule() {
    const el = $('schedule');
    el.innerHTML = '';
    const list = document.createElement('div');
    list.className = 'zone-list';
    for (const z of ZONES) {
      const row = document.createElement('button');
      row.className = 'zone-row';
      row.innerHTML = `<span><span class="zone-dot" style="background:${z.color}"></span>${z.name.split(' · ')[1]}</span><span class="num">${z.areaSqFt.toLocaleString()}</span>`;
      row.addEventListener('click', () => this.selectZone(z));
      list.appendChild(row);
    }
    el.appendChild(list);
    const total = document.createElement('div');
    total.className = 'zone-total';
    total.innerHTML = `<span>Total</span><span class="num">${PLOT_SPECS.sqft.toLocaleString()}</span>`;
    el.appendChild(total);
  }

  openPanel() {
    const rp = $('panel-right');
    rp.classList.add('open');
    rp.classList.remove('collapsed');
  }

  selectZone(z) {
    $('inspector').hidden = false;
    $('i-group').textContent = z.id.toUpperCase();
    $('i-name').textContent = z.name;
    $('i-local').textContent = '';
    $('i-chips').innerHTML = `<span class="chip">${z.areaSqFt.toLocaleString()} sq.ft</span><span class="chip">${(z.areaSqFt / 43560).toFixed(2)} acres</span>`;
    $('i-facts').innerHTML = `<div><dt>FUNCTION</dt><dd>${z.description}</dd></div>`;
    const names = [...STRUCTURES.filter(s => s.zone === z.id).map(s => s.name), ...(z.id === 'zone5' ? FOREST.map(f => f.name) : [])];
    $('i-equip').innerHTML = names.map(n => `<li>${n}</li>`).join('');
    this.selected = null;
    this.openPanel();
  }

  /* -------------------------------------------------------- inspector -- */
  fillInspector(spec) {
    $('inspector').hidden = false;
    $('i-group').textContent = `${spec.zone.toUpperCase()} · ${spec.category.toUpperCase()}`;
    $('i-name').textContent = spec.name;
    $('i-local').textContent = '';
    if (spec.layers) return this.fillGuild(spec);
    const [x1, y1, x2, y2] = spec.rect;
    const w = x2 - x1, l = y2 - y1;
    $('i-chips').innerHTML = isLinear(spec) ? '' : `<span class="chip">${w}' × ${l}' · ${(w * l).toLocaleString()} sq.ft</span>`;
    const facts = [['MATERIALS', spec.materials], ['FEATURES', spec.features]];
    if (spec.parts) facts.splice(1, 0, ['PLANTING', spec.parts.map(p => `${p.name} (${Math.round(p.share * 100)}%)`).join(' · ')]);
    $('i-facts').innerHTML = facts.map(([k, v]) => `<div><dt>${k}</dt><dd>${v}</dd></div>`).join('');
    $('i-equip').innerHTML = (spec.equipment || []).map(e => `<li>${e}</li>`).join('');
    this.openPanel();
  }

  // A food-forest patch: role, then every layer with what was planted.
  fillGuild(f) {
    const filled = LAYERS.filter(([l]) => f.layers[l]?.length);
    $('i-chips').innerHTML = `<span class="chip">${f.areaSqFt.toLocaleString()} sq.ft</span><span class="chip">${filled.length} of 8 layers</span>`;
    $('i-facts').innerHTML = `<div><dt>ROLE</dt><dd>${f.role}</dd></div>` + filled.map(([l, name]) =>
      `<div><dt>${name.toUpperCase()}</dt><dd>${f.layers[l].map(id => {
        const p = PLANTS[id], n = f.counts[p.name];
        return n ? `${p.name} ×${n}` : p.name;
      }).join(', ')}</dd></div>`).join('');
    $('i-equip').innerHTML = '';
    this.openPanel();
  }

  /* ------------------------------------------------------------ 2D plan -- */
  // The drafted site plan in an overlay: drag to pan, wheel to zoom, click a building or guild to inspect.
  show2D(on) {
    const el = $('plan2d');
    el.hidden = !on;
    $('btn-shot').textContent = on ? 'Save SVG' : 'Save PNG';
    $('hint').textContent = on ? 'Drag to pan · Scroll to zoom · Click a building or guild to inspect'
      : 'Click a building, forest patch or zone to inspect · Scroll to zoom · Drag to orbit';
    if (on && !this.plan2d) this.init2D(el);
  }

  init2D(el) {
    el.innerHTML = sitePlanSVG();
    const svg = this.plan2d = el.firstElementChild, vb = svg.viewBox.baseVal, t = { s: 1, x: 0, y: 0 };
    const apply = () => { svg.style.transform = `translate(${t.x}px, ${t.y}px) scale(${t.s})`; };
    const fit = () => {
      t.s = Math.min(innerWidth / vb.width, innerHeight / vb.height) * 0.94;
      t.x = (innerWidth - vb.width * t.s) / 2; t.y = (innerHeight - vb.height * t.s) / 2;
      apply();
    };
    fit();
    window.addEventListener('resize', fit);
    for (const [k, g] of Object.entries(this.layerGroups)) if (!g.visible) this.layer2D(k, false);

    el.addEventListener('wheel', e => {
      e.preventDefault();
      const s = Math.min(14, Math.max(0.2, t.s * Math.exp(-e.deltaY * 0.0015)));
      t.x = e.clientX - (e.clientX - t.x) * s / t.s; t.y = e.clientY - (e.clientY - t.y) * s / t.s; t.s = s;
      apply();
    }, { passive: false });
    let drag = null;
    el.addEventListener('pointerdown', e => { drag = { x: e.clientX, y: e.clientY, tx: t.x, ty: t.y, moved: false }; el.setPointerCapture(e.pointerId); });
    el.addEventListener('pointermove', e => {
      if (!drag) return;
      const dx = e.clientX - drag.x, dy = e.clientY - drag.y;
      if (Math.abs(dx) + Math.abs(dy) > 3) drag.moved = true;
      t.x = drag.tx + dx; t.y = drag.ty + dy;
      apply();
    });
    el.addEventListener('pointerup', e => {
      const d = drag; drag = null;
      if (!d || d.moved) return;
      // trees and tags sit on top of the guild shapes, so look through everything under the cursor
      const hit = document.elementsFromPoint(e.clientX, e.clientY).map(n => n.closest('[data-spec],[data-patch]')).find(Boolean);
      const spec = hit && (hit.dataset.spec ? structureById(hit.dataset.spec) : this.patchSpecs.get(hit.dataset.patch));
      if (spec) { this.selected = spec; this.fillInspector(spec); }
    });
  }

  layer2D(k, on) { this.plan2d?.querySelectorAll(`[data-layer="${k}"]`).forEach(g => { g.style.display = on ? '' : 'none'; }); }

  /* ------------------------------------------------------------ UI -- */
  initUI() {
    this.fillSchedule();

    document.querySelectorAll('[data-layer]').forEach(chk => chk.addEventListener('change', () => {
      this.layerGroups[chk.dataset.layer].visible = chk.checked;
      this.layer2D(chk.dataset.layer, chk.checked);
      this.dirty = true; this.shadows = true;
    }));
    document.querySelectorAll('[data-light]').forEach(b => b.addEventListener('click', () => {
      document.querySelectorAll('[data-light]').forEach(x => x.classList.remove('on'));
      b.classList.add('on');
      this.setLight(b.dataset.light);
    }));
    document.querySelectorAll('#views button').forEach(b => b.addEventListener('click', () => this.setView(b.dataset.view)));

    $('i-close').addEventListener('click', () => { $('inspector').hidden = true; this.selected = null; });
    $('i-focus').addEventListener('click', () => { if (this.selected) { this.setView(this.view); this.focusSpec(this.selected); } });
    $('btn-shot').addEventListener('click', () => this.snapshot());
    $('btn-zones').addEventListener('click', () => $('panel-right').classList.toggle('open'));
    document.querySelectorAll('[data-collapse]').forEach(b => b.addEventListener('click', () => {
      b.closest('.side').classList.toggle('collapsed');
      this.dirty = true;
    }));
  }

  /* ---------------------------------------------------------- interaction -- */
  initInteraction() {
    this.raycaster = new THREE.Raycaster();
    this.pointer = new THREE.Vector2();
    const pick = e => {
      const rect = this.renderer.domElement.getBoundingClientRect();
      this.pointer.set(((e.clientX - rect.left) / rect.width) * 2 - 1, -((e.clientY - rect.top) / rect.height) * 2 + 1);
      this.raycaster.setFromCamera(this.pointer, this.camera);
      const hit = this.raycaster.intersectObjects(this.clickable, false)
        .find(h => h.object.parent.visible); // parent = layer group
      const spec = hit?.object.userData.spec;
      return typeof spec === 'function' ? spec(hit.point) : spec;
    };

    this.el.addEventListener('pointerdown', e => {
      const spec = pick(e);
      if (spec) { this.selected = spec; this.fillInspector(spec); }
    });

    this.el.addEventListener('pointermove', e => {
      const spec = pick(e), tt = $('tooltip');
      tt.hidden = !spec;
      this.el.style.cursor = spec ? 'pointer' : 'default';
      if (!spec) return;
      tt.innerHTML = `${spec.name}<span>${spec.category}</span>`;
      tt.style.left = `${e.clientX + 14}px`;
      tt.style.top = `${e.clientY + 14}px`;
    });
  }

  focusSpec(spec) {
    const { w, l, cx, cz } = this.rectOf(spec);
    const target = new THREE.Vector3(cx, 5, cz);
    const d = Math.max(w, l) * 1.6 + 60;
    this.smoothMove(target.clone().add(new THREE.Vector3(0.45, 0.65, 0.6).normalize().multiplyScalar(d)), target, 800);
  }

  /* ---------------------------------------------------------- camera -- */
  setView(name, instant = false) {
    document.querySelectorAll('#views button').forEach(b => b.classList.toggle('on', b.dataset.view === name));
    this.show2D(name === 'plan2d');
    if (name === 'plan2d') return;
    this.view = name;

    const v = VIEWS[name];
    const cam = v.ortho ? this.ortho : this.persp;
    const ctl = this.controls[v.ortho ? 'ortho' : 'persp'];
    Object.values(this.controls).forEach(c => c.enabled = false);
    ctl.enabled = true;
    this.camera = cam;
    if (cam.isPerspectiveCamera) cam.fov = v.fov;
    cam.zoom = 1;
    cam.updateProjectionMatrix();

    const target = new THREE.Vector3(0, 0, 0);
    const pos = new THREE.Vector3(...v.dir).normalize().multiplyScalar(SPAN * v.dist);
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
      s0: { pos: cam.position.clone(), target: ctl.target.clone() },
      s1: { pos: toPos, target: toTarget },
      t0: performance.now(), dur: duration
    };
  }

  setLight(name) {
    const li = LIGHTS[name];
    this.scene.background.set(li.bg);
    this.hemi.intensity = li.hemi;
    this.sun.intensity = li.sun;
    this.sun.position.set(...li.sunPos);
    this.fill.intensity = name === 'night' ? 0 : 0.5;
    document.body.classList.toggle('night', name === 'night');
    this.dirty = true; this.shadows = true;
  }

  snapshot() {
    const a = document.createElement('a');
    if (!$('plan2d').hidden) {
      a.download = 'salem-farm-5acres-site-plan.svg';
      a.href = URL.createObjectURL(new Blob([this.plan2d.outerHTML], { type: 'image/svg+xml' }));
      a.click();
      return;
    }
    const r = this.renderer, pr = r.getPixelRatio();
    r.setPixelRatio(Math.min(3, pr * 2));
    r.shadowMap.needsUpdate = true;
    r.render(this.scene, this.camera);
    a.download = `salem-farm-5acres-${this.view}.png`;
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
    const w = this.el.clientWidth, h = this.el.clientHeight, aspect = w / h;
    this.renderer.setSize(w, h);
    this.persp.aspect = aspect; this.persp.updateProjectionMatrix();
    Object.assign(this.ortho, { left: -ORTHO * aspect, right: ORTHO * aspect }); this.ortho.updateProjectionMatrix();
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
Promise.race([Promise.all(fonts), new Promise(r => setTimeout(r, 2500))]).finally(() => { window.farm = new Viewer(); });
