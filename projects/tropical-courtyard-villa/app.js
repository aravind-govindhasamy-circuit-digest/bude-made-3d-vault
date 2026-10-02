// =============================================================================
// TROPICAL COURTYARD VILLA — 3D PLAN VIEWER (Three.js r160)
// Everything is generated from plan.js: walls with real door and window
// openings, floor finishes, printed room labels, furniture, stairs, site and
// roof. World units are feet; plan (x, y) → world (x - 32, height, y - 36).
// =============================================================================
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import * as P from './plan.js';

const { FFL, WALL_H, DOOR_H, roomById } = P;
const CX = 32, CY = 36;
const wx = x => x - CX, wz = y => y - CY;
const DEG = Math.PI / 180;
const DEFAULT_CUT = 4.5;

/* ============================================================== textures == */
let seed = 11;                                   // deterministic "noise"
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
const plankTex = (base, line, rows) => (g, w, h) => {
  const rh = h / rows;
  for (let r = 0; r < rows; r++) {
    g.fillStyle = grey(base + Math.round((rnd() - 0.5) * 12)); g.fillRect(0, r * rh, w, rh);
    g.fillStyle = line; g.fillRect(0, r * rh, w, 1.5);
    for (let x = rnd() * w * 0.5; x < w; x += w * (0.3 + rnd() * 0.45)) g.fillRect(x, r * rh, 1.5, rh);
  }
};
const noiseTex = (base, spread, dots = 9000) => (g, w, h) => {
  g.fillStyle = grey(base); g.fillRect(0, 0, w, h);
  for (let i = 0; i < dots; i++) {
    g.fillStyle = grey(base + Math.round((rnd() - 0.5) * spread));
    g.fillRect(rnd() * w, rnd() * h, 1 + rnd() * 2, 1 + rnd() * 2);
  }
};
const bondTex = (fill, line) => (g, w, h) => {           // running-bond pavers
  g.fillStyle = fill; g.fillRect(0, 0, w, h);
  g.fillStyle = line;
  const rows = 8, rh = h / rows;
  for (let r = 0; r < rows; r++) {
    g.fillRect(0, r * rh, w, 2);
    for (let x = (r % 2) * w / 8; x < w; x += w / 4) g.fillRect(x, r * rh, 2, rh);
  }
};

// Floor finishes: texture + how many feet one texture repeat covers.
const FINISH = {
  tile: { ft: 4, draw: gridTex('#f3f3f3', '#d9d9d9', 2) },          // 2' vitrified
  wet: { ft: 2, draw: gridTex('#dedede', '#c4c4c4', 2) },           // 1' anti-skid
  wood: { ft: 6, draw: plankTex(226, '#c9c9c9', 12), size: 512 },   // 6" planks
  marble: { ft: 4, draw: (g, w, h) => { gridTex('#fbfbfb', '#e4e4e4', 2)(g, w, h); g.strokeStyle = 'rgba(0,0,0,.05)'; g.lineWidth = 2; for (let i = 0; i < 6; i++) { g.beginPath(); g.moveTo(rnd() * w, 0); g.bezierCurveTo(rnd() * w, h * .3, rnd() * w, h * .7, rnd() * w, h); g.stroke(); } } },
  paver: { ft: 4, draw: bondTex('#d2d2d2', '#b3b3b3') },
  oxide: { ft: 8, draw: noiseTex(168, 18) },                        // red-oxide thinnai floor
  stone: { ft: 6, draw: gridTex('#cdcdcd', '#adadad', 2) },
  carpet: { ft: 4, draw: noiseTex(186, 22, 14000) },
  deck: { ft: 6, draw: plankTex(150, '#7d7d7d', 12), size: 512 },
};
const finishTex = {};
function finish(key) {
  if (!finishTex[key]) { const f = FINISH[key]; finishTex[key] = canvasTexture(f.size || 256, f.size || 256, f.draw); }
  return finishTex[key];
}

// Plan symbol shown on top of the wall under a window: light fill + two glass lines.
const windowTop = vertical => canvasTexture(64, 64, (g, w, h) => {
  g.fillStyle = '#f2f2f2'; g.fillRect(0, 0, w, h);
  g.fillStyle = '#1b1b1b';
  for (const f of [0.3, 0.7]) vertical ? g.fillRect(f * w - 2, 0, 4, h) : g.fillRect(0, f * h - 2, w, 4);
}, false);

/* ============================================================= materials == */
const std = (color, roughness = 0.85, metalness = 0, extra = {}) =>
  new THREE.MeshStandardMaterial({ color, roughness, metalness, ...extra });
const basic = (color, extra = {}) => new THREE.MeshBasicMaterial({ color, ...extra });

const M = {
  wallSide: std(0xd4d4d4, 0.92), wallTop: basic(0x161616),     // white plaster, solid black cut
  plinth: std(0x505050, 0.9), stepSide: std(0x6c6c6c, 0.9), stepTop: std(0xc9c9c9, 0.8),
  treadTop: std(0x9a9a9a, 0.7), treadSide: std(0x4a4a4a, 0.8),
  fabricDark: std(0x4a4a4a, 0.95), fabric: std(0x5f5f5f, 0.95),
  linen: std(0xf7f7f7, 0.9), linenGrey: std(0xdcdcdc, 0.9),
  woodDark: std(0x333333, 0.65), woodMid: std(0x7a7a7a, 0.7), woodLight: std(0xb2b2b2, 0.7),
  stone: std(0x1f1f1f, 0.3, 0.1), quartz: std(0xefefef, 0.3), cabinet: std(0xf1f1f1, 0.55),
  porcelain: std(0xffffff, 0.22), water: std(0xe1e1e1, 0.1),
  metal: std(0xc4c4c4, 0.35, 0.6), brass: std(0xa6a6a6, 0.3, 0.75),
  brassIn: std(0xa6a6a6, 0.3, 0.75, { side: THREE.DoubleSide }),
  mirror: std(0xe0e0e0, 0.08, 0.9), screen: std(0x0d0d0d, 0.2),
  glass: std(0xcfcfcf, 0.05, 0, { transparent: true, opacity: 0.38, depthWrite: false }),
  rug: std(0xcfcfcf, 1), rugBorder: std(0xb4b4b4, 1),
  leaf: std(0x7c7c7c, 0.9, 0, { flatShading: true }), pot: std(0x3c3c3c, 0.8),
  palmLeaf: std(0xa9a9a9, 0.9, 0, { flatShading: true, side: THREE.DoubleSide }), trunk: std(0x7a7a7a, 0.95),
  carBody: std(0xf3f3f3, 0.25, 0.3), carGlass: std(0x1c1c1c, 0.1, 0.5), tyre: std(0x151515, 0.9),
  door: std(0x2d2d2d, 0.6), pillar: std(0xd6d6d6, 0.8), granite: std(0x555555, 0.7),
  showerFloor: std(0xa8a8a8, 0.8), carpetDark: std(0x8c8c8c, 1), threshold: std(0xdadada, 0.5),
  ground: std(0xe6e6e6, 1), roofEdge: std(0x242424, 0.8), gable: std(0x2f2f2f, 0.7),
  arc: basic(0x777777, { depthWrite: false, side: THREE.DoubleSide }), outline: basic(0x000000, { depthWrite: false, side: THREE.DoubleSide }), dim: basic(0x3d3d3d, { side: THREE.DoubleSide }),
  cadWhite: basic(0xffffff, { polygonOffset: true, polygonOffsetFactor: 1, polygonOffsetUnits: 1 }),
  cadBlack: basic(0x111111), cadLine: new THREE.LineBasicMaterial({ color: 0x111111 }),
};
M.walls = [M.wallSide, M.wallSide, M.wallTop, M.wallSide, M.wallSide, M.wallSide];
M.sillH = [M.wallSide, M.wallSide, basic(0xffffff, { map: windowTop(false) }), M.wallSide, M.wallSide, M.wallSide];
M.sillV = [M.wallSide, M.wallSide, basic(0xffffff, { map: windowTop(true) }), M.wallSide, M.wallSide, M.wallSide];
M.steps = [M.stepSide, M.stepSide, M.stepTop, M.stepSide, M.stepSide, M.stepSide];
M.treads = [M.treadSide, M.treadSide, M.treadTop, M.treadSide, M.treadSide, M.treadSide];
M.cadWalls = Array(6).fill(M.cadBlack);
M.cadSillH = [M.cadBlack, M.cadBlack, M.sillH[2], M.cadBlack, M.cadBlack, M.cadBlack];
M.cadSillV = [M.cadBlack, M.cadBlack, M.sillV[2], M.cadBlack, M.cadBlack, M.cadBlack];

/* ============================================================== geometry == */
const geoCache = new Map();
const cached = (key, make) => { if (!geoCache.has(key)) geoCache.set(key, make()); return geoCache.get(key); };
const boxGeo = (w, h, d) => cached(`b${w}|${h}|${d}`, () => new THREE.BoxGeometry(w, h, d).translate(0, h / 2, 0));
const rboxGeo = (w, h, d, r) => cached(`r${w}|${h}|${d}|${r}`, () => {
  const g = new RoundedBoxGeometry(w, h, d, 2, Math.min(r, w / 2 - 0.01, h / 2 - 0.01, d / 2 - 0.01)).translate(0, h / 2, 0);
  g.userData.outline = boxGeo(w, h, d);   // CAD mode draws the crisp box outline instead of the rounded facets
  return g;
});
const cylGeo = (rt, rb, h, seg = 24) => cached(`c${rt}|${rb}|${h}|${seg}`, () => new THREE.CylinderGeometry(rt, rb, h, seg).translate(0, h / 2, 0));
const UNIT_BOX = new THREE.BoxGeometry(1, 1, 1).translate(0, 0.5, 0);    // base at y = 0
const UNIT_CYL = new THREE.CylinderGeometry(1, 1, 1, 20).translate(0, 0.5, 0);

function add(g, geo, mat, x = 0, y = 0, z = 0, ry = 0) {
  const m = new THREE.Mesh(geo, mat);
  m.position.set(x, y, z); m.rotation.y = ry;
  m.castShadow = m.receiveShadow = true;
  g.add(m); return m;
}
const addMesh = add;
const box = (g, w, h, d, x, y, z, mat, ry) => add(g, boxGeo(w, h, d), mat, x, y, z, ry);
const rbox = (g, w, h, d, r, x, y, z, mat, ry) => add(g, rboxGeo(w, h, d, r), mat, x, y, z, ry);
const cyl = (g, rt, rb, h, x, y, z, mat, seg) => add(g, cylGeo(rt, rb, h, seg), mat, x, y, z);
const ellipse = (g, rx, rz, h, x, y, z, mat, taper = 1) => { const m = add(g, cylGeo(1, taper, h, 40), mat, x, y, z); m.scale.set(rx, 1, rz); return m; };

// Tall pieces are trimmed to the wall-cut height, like a real plan section.
const CUTS = [];
function tall(g, w, h, d, x, y0, z, mat, geo = UNIT_BOX) {
  const m = add(g, geo, mat, x, y0, z);
  m.scale.set(w, h, d);
  CUTS.push({ m, y0, y1: y0 + h });
  return m;
}

// Flat quad at height h with world-aligned UVs (tile = feet per texture repeat).
function flatQuad(x0, y0, x1, y1, h, tile = 1) {
  const g = new THREE.BufferGeometry();
  const [X0, X1, Z0, Z1] = [wx(x0), wx(x1), wz(y0), wz(y1)];
  g.setAttribute('position', new THREE.Float32BufferAttribute([X0, h, Z0, X0, h, Z1, X1, h, Z1, X1, h, Z0], 3));
  g.setAttribute('normal', new THREE.Float32BufferAttribute([0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1, 0], 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute([x0 / tile, -y0 / tile, x0 / tile, -y1 / tile, x1 / tile, -y1 / tile, x1 / tile, -y0 / tile], 2));
  g.setIndex([0, 1, 2, 0, 2, 3]);
  return g;
}

// Flat strip along a polyline of world [x, z] points (for arcs, dimension lines).
function stripGeo(pts, width, h) {
  const pos = [], idx = [];
  pts.forEach(([x, z], i) => {
    const [ax, az] = pts[Math.max(0, i - 1)], [bx, bz] = pts[Math.min(pts.length - 1, i + 1)];
    const len = Math.hypot(bx - ax, bz - az) || 1, nx = -(bz - az) / len * width / 2, nz = (bx - ax) / len * width / 2;
    pos.push(x + nx, h, z + nz, x - nx, h, z - nz);
    if (i) idx.push(2 * i - 2, 2 * i, 2 * i - 1, 2 * i - 1, 2 * i, 2 * i + 1);   // wound to face up
  });
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setIndex(idx);
  return g;
}
const arcPts = (cx, cz, r, a0, a1, n = 20) => Array.from({ length: n + 1 }, (_, i) => { const a = a0 + (a1 - a0) * i / n; return [cx + Math.cos(a) * r, cz + Math.sin(a) * r]; });

/* ================================================================ labels == */
const PX = 96;   // canvas pixels per foot of label
function textMesh(lines, { opacity = 1, bg = null } = {}) {
  const c = document.createElement('canvas'), g = c.getContext('2d');
  const fonts = lines.map(l => `${l.weight || 700} ${l.size * PX}px ${l.mono ? '"JetBrains Mono", ui-monospace, monospace' : '"Plus Jakarta Sans", system-ui, sans-serif'}`);
  const spacing = lines.map(l => (l.track ?? (l.mono ? 0 : 0.07)) * l.size * PX);
  const widths = lines.map((l, i) => { g.font = fonts[i]; g.letterSpacing = `${spacing[i]}px`; return g.measureText(l.text).width; });
  const pad = 0.18 * PX, gap = 0.16 * PX;
  const H = lines.reduce((s, l) => s + l.size * PX * 1.12, 0) + gap * (lines.length - 1) + pad * 2;
  c.width = Math.ceil(Math.max(...widths) + pad * 2); c.height = Math.ceil(H);
  if (bg) { g.fillStyle = bg; g.beginPath(); g.roundRect(0, 0, c.width, c.height, pad); g.fill(); }
  g.textAlign = 'center'; g.textBaseline = 'top';
  let y = pad;
  lines.forEach((l, i) => {
    g.font = fonts[i]; g.letterSpacing = `${spacing[i]}px`; g.fillStyle = l.color || '#111';
    g.fillText(l.text, c.width / 2 + spacing[i] / 2, y);
    y += l.size * PX * 1.12 + gap;
  });
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8;
  const m = new THREE.Mesh(new THREE.PlaneGeometry(c.width / PX, c.height / PX).rotateX(-Math.PI / 2),
    new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false, opacity }));
  m.userData.keep = true; m.renderOrder = 2;
  return m;
}

/* ============================================================ furniture == */
// Local frame: footprint centred on the origin, floor at y = 0, front faces +z.
function chair(g, x, z, ry) {
  const c = new THREE.Group(); c.position.set(x, 0, z); c.rotation.y = ry; g.add(c);
  rbox(c, 1.5, 0.22, 1.5, 0.08, 0, 1.45, 0.05, M.fabric);
  rbox(c, 1.5, 1.45, 0.22, 0.08, 0, 1.55, -0.62, M.fabric);
  for (const sx of [-0.62, 0.62]) for (const sz of [-0.6, 0.62]) box(c, 0.12, 1.45, 0.12, sx, 0, sz, M.woodDark);
}
function stool(g, x, z) {
  cyl(g, 0.55, 0.55, 0.06, x, 0, z, M.metal);
  cyl(g, 0.07, 0.07, 2.25, x, 0, z, M.metal);
  cyl(g, 0.6, 0.6, 0.18, x, 2.25, z, M.fabricDark);
}
function burners(g, x, y, z) { for (const dx of [-0.5, 0.5]) for (const dz of [-0.36, 0.36]) cyl(g, 0.26, 0.26, 0.015, x + dx, y, z + dz, M.metal, 18); }

const F = {
  bed(g, { w = 6.5, l = 7.25 }) {
    const hb = 0.35, dl = (l - hb) * 0.6;
    rbox(g, w, 0.95, l - hb, 0.12, 0, 0, hb / 2, M.woodDark);
    rbox(g, w - 0.25, 0.7, l - hb - 0.25, 0.22, 0, 0.9, hb / 2, M.linen);
    rbox(g, w - 0.02, 0.22, dl, 0.1, 0, 1.45, l / 2 - dl / 2 - 0.02, M.linenGrey);
    for (const s of [-1, 1]) rbox(g, w * 0.4, 0.34, 1.25, 0.16, s * w * 0.23, 1.5, -l / 2 + hb + 0.95, M.linen);
    rbox(g, w + 0.5, 3.6, hb, 0.08, 0, 0, -l / 2 + hb / 2, M.fabricDark);
    for (const s of [-1, 1]) {
      const x = s * (w / 2 + 0.3 + 0.7), z = -l / 2 + 0.95;
      rbox(g, 1.4, 1.9, 1.4, 0.06, x, 0, z, M.woodDark);
      cyl(g, 0.12, 0.2, 0.5, x, 1.9, z, M.brass);
      cyl(g, 0.3, 0.42, 0.55, x, 2.35, z, M.linen);
    }
  },
  sofa(g, { w = 8, d = 3.2, arms = 'LR' }) {
    const aw = 0.55, L = arms.includes('L'), R = arms.includes('R');
    const seatW = w - (L ? aw : 0) - (R ? aw : 0), x0 = -w / 2 + (L ? aw : 0);
    rbox(g, w, 1.0, d, 0.12, 0, 0.25, 0, M.fabricDark);
    rbox(g, w, 1.55, 0.75, 0.15, 0, 0.25, -d / 2 + 0.375, M.fabricDark);
    if (L) rbox(g, aw, 1.05, d, 0.12, -w / 2 + aw / 2, 0.25, 0, M.fabricDark);
    if (R) rbox(g, aw, 1.05, d, 0.12, w / 2 - aw / 2, 0.25, 0, M.fabricDark);
    const n = Math.max(1, Math.round(seatW / 2.6)), cw = seatW / n;
    for (let i = 0; i < n; i++) {
      const x = x0 + cw * (i + 0.5);
      rbox(g, cw - 0.08, 0.45, d - 0.85, 0.18, x, 1.2, 0.375, M.fabric);
      rbox(g, cw - 0.12, 1.2, 0.5, 0.2, x, 1.35, -d / 2 + 0.95, M.fabric);
    }
    for (const s of [L ? -1 : 0, R ? 1 : 0].filter(Boolean)) {
      const p = rbox(g, 1.1, 1.1, 0.35, 0.15, x0 + (s > 0 ? seatW - 0.8 : 0.8), 1.55, -d / 2 + 1.35, M.linen);
      p.rotation.z = s * 0.25;
    }
  },
  armchair(g) { F.sofa(g, { w: 2.7, d: 2.7 }); },
  recliner(g) {
    F.sofa(g, { w: 2.9, d: 3.3 });
    rbox(g, 2.0, 0.35, 1.2, 0.12, 0, 0.95, 2.1, M.fabricDark);
  },
  roundTable(g, { r = 1.5, h = 1.3 }) {
    cyl(g, r * 0.45, r * 0.5, 0.08, 0, 0, 0, M.woodDark, 32);
    cyl(g, 0.15, 0.2, h - 0.12, 0, 0, 0, M.woodDark);
    cyl(g, r, r, 0.12, 0, h - 0.12, 0, M.quartz, 40);
  },
  coffeeTable(g, { w = 4, d = 2, h = 1.3 }) {
    rbox(g, w, 0.14, d, 0.05, 0, h - 0.14, 0, M.woodDark);
    rbox(g, w - 0.3, 0.1, d - 0.3, 0.04, 0, 0.3, 0, M.woodMid);
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) box(g, 0.15, h - 0.14, 0.15, sx * (w / 2 - 0.2), 0, sz * (d / 2 - 0.2), M.woodDark);
  },
  rug(g, { w, d }) {
    const a = box(g, w, 0.025, d, 0, 0.005, 0, M.rugBorder), b = box(g, w - 0.5, 0.03, d - 0.5, 0, 0.005, 0, M.rug);
    for (const m of [a, b]) { m.castShadow = false; m.userData.rug = true; }
  },
  tvUnit(g, { w = 7 }) {
    rbox(g, w, 1.5, 1.5, 0.05, 0, 0.2, 0, M.woodDark);
    tall(g, w * 0.72, 2.9, 0.12, 0, 3.0, -0.62, M.screen);
  },
  wardrobe(g, { len, d = 2, h = 7.5 }) {
    tall(g, len, h, d, 0, 0, 0, M.woodDark);
    const n = Math.max(2, Math.round(len / 2.2));
    for (let i = 1; i < n; i++) tall(g, 0.05, h - 0.4, 0.05, -len / 2 + i * len / n, 0.2, d / 2 + 0.02, M.linenGrey);
  },
  counter(g, { len, d = 2, sink = [], hob = [], upper = false }) {
    box(g, len, 2.8, d - 0.12, 0, 0, -0.06, M.cabinet);
    box(g, len, 0.14, d, 0, 2.8, 0, M.stone);
    for (const s of sink) { box(g, 1.9, 0.02, 1.3, s, 2.94, 0.08, M.metal); cyl(g, 0.05, 0.05, 1.0, s, 2.94, -d / 2 + 0.25, M.metal); }
    for (const h of hob) {
      box(g, 2.1, 0.02, 1.6, h, 2.94, 0.05, M.screen); burners(g, h, 2.96, 0.05);
      tall(g, 2.6, 1.8, 1.8, h, 5.4, -d / 2 + 0.9, M.metal);
    }
    if (upper) tall(g, len, 2.3, 1.1, 0, 5.2, -d / 2 + 0.55, M.cabinet);
  },
  island(g, { w = 9, d = 3.6, stools = 4 }) {
    box(g, w, 2.8, d - 1.0, 0, 0, -0.5, M.cabinet);
    box(g, w + 0.1, 0.15, d, 0, 2.8, 0, M.stone);
    box(g, 2.4, 0.02, 1.4, -w * 0.22, 2.96, -0.5, M.screen); burners(g, -w * 0.22, 2.98, -0.5);
    box(g, 1.5, 0.02, 1.1, w * 0.28, 2.96, -0.5, M.metal);
    for (let i = 0; i < stools; i++) stool(g, -w / 2 + w / stools * (i + 0.5), d / 2 + 0.95);
  },
  diningTable(g, { len = 8.5, wid = 3.8 }) {
    rbox(g, len, 0.16, wid, 0.06, 0, 2.3, 0, M.woodDark);
    for (const s of [-1, 1]) box(g, 0.35, 2.3, wid - 0.9, s * (len / 2 - 1.2), 0, 0, M.woodDark);
    for (const x of [-len / 3, 0, len / 3]) { chair(g, x, wid / 2 + 0.55, Math.PI); chair(g, x, -wid / 2 - 0.55, 0); }
    chair(g, len / 2 + 0.6, 0, -Math.PI / 2); chair(g, -len / 2 - 0.6, 0, Math.PI / 2);
    for (const x of [-len / 4, len / 4]) tall(g, 0.9, 0.7, 0.9, x, 6.2, 0, M.linen, UNIT_CYL);   // pendants
  },
  sideboard(g, { w = 6, d = 1.5 }) {
    rbox(g, w, 2.9, d, 0.05, 0, 0.2, 0, M.woodDark);
    box(g, w, 0.08, d, 0, 3.1, 0, M.quartz);
    cyl(g, 0.3, 0.22, 1.0, -w / 3, 3.18, 0, M.porcelain);
  },
  bookshelf(g, { w = 6, d = 1.4 }) {
    tall(g, w, 7, d, 0, 0, 0, M.woodMid);
    for (let i = 1; i < 3; i++) tall(g, 0.06, 6.8, 0.06, -w / 2 + i * w / 3, 0.1, d / 2 + 0.02, M.woodDark);
  },
  desk(g, { w = 5, d = 2.2, monitors = 1 }) {
    box(g, w, 0.12, d, 0, 2.4, 0, M.woodLight);
    for (const s of [-1, 1]) box(g, 0.12, 2.4, d - 0.2, s * (w / 2 - 0.12), 0, 0, M.woodDark);
    for (let i = 0; i < monitors; i++) {
      const x = monitors === 1 ? 0 : (i - (monitors - 1) / 2) * 2.0;
      box(g, 1.9, 1.15, 0.08, x, 3.0, -d / 2 + 0.45, M.screen);
      box(g, 0.12, 0.5, 0.12, x, 2.52, -d / 2 + 0.5, M.metal);
    }
    cyl(g, 0.9, 0.9, 0.08, 0, 0, d / 2 + 1.0, M.metal, 5);
    cyl(g, 0.08, 0.08, 1.4, 0, 0, d / 2 + 1.0, M.metal);
    rbox(g, 1.6, 0.3, 1.6, 0.1, 0, 1.4, d / 2 + 1.0, M.fabricDark);
    rbox(g, 1.5, 1.7, 0.25, 0.1, 0, 1.7, d / 2 + 1.75, M.fabricDark);
  },
  screenWall(g, { w = 10 }) {
    rbox(g, w, 1.6, 1.5, 0.05, 0, 0, 0, M.woodDark);
    tall(g, w * 0.9, 5.0, 0.12, 0, 2.2, -0.62, M.screen);
    for (const s of [-1, 1]) rbox(g, 1.1, 4.0, 1.1, 0.08, s * (w / 2 + 0.7), 0, -0.1, M.woodDark);
  },
  riser(g, { w, d, h = 0.6 }) { box(g, w, h, d, 0, 0, 0, M.carpetDark).castShadow = false; },
  foosball(g) {
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) box(g, 0.3, 2.0, 0.3, sx * 1.9, 0, sz * 0.95, M.woodDark);
    box(g, 4.6, 0.9, 2.5, 0, 2.0, 0, M.woodDark);
    box(g, 4.2, 0.02, 2.1, 0, 2.91, 0, M.linenGrey);
    for (let i = 0; i < 8; i++) box(g, 0.06, 0.06, 3.4, -1.75 + i * 0.5, 2.75, 0, M.metal);
  },
  tub(g, { l = 5.6, w = 2.7 }) {
    ellipse(g, l / 2, w / 2, 1.9, 0, 0, 0, M.porcelain, 0.88);
    ellipse(g, l / 2 - 0.25, w / 2 - 0.25, 0.02, 0, 1.9, 0, M.water);
    cyl(g, 0.06, 0.06, 2.9, l / 2 + 0.4, 0, 0, M.metal);
    box(g, 0.5, 0.08, 0.1, l / 2 + 0.2, 2.85, 0, M.metal);
  },
  wc(g) {
    rbox(g, 1.5, 1.3, 0.55, 0.08, 0, 0, -0.9, M.porcelain);
    ellipse(g, 0.62, 0.85, 1.3, 0, 0, 0.1, M.porcelain, 0.8);
    ellipse(g, 0.64, 0.87, 0.06, 0, 1.3, 0.1, M.linenGrey);
  },
  vanity(g, { w = 4.3, d = 1.85, basins = 2 }) {
    rbox(g, w, 2.0, d - 0.1, 0.04, 0, 0.7, -0.05, M.woodDark);
    box(g, w, 0.14, d, 0, 2.7, 0, M.quartz);
    const xs = basins === 2 ? [-w / 4, w / 4] : [0];
    for (const x of xs) {
      ellipse(g, 0.75, 0.55, 0.5, x, 2.84, 0.1, M.porcelain, 0.7);
      cyl(g, 0.04, 0.04, 0.8, x, 2.84, -d / 2 + 0.2, M.metal);
      tall(g, 1.55, 2.6, 0.08, x, 4.0, -d / 2 + 0.04, M.mirror);      // one mirror per basin
    }
  },
  basinCounter(g, { w = 3.2 }) { F.vanity(g, { w, d: 1.7, basins: 1 }); },
  shower(g, { w, d, glass = [] }) {
    box(g, w, 0.04, d, 0, 0, 0, M.showerFloor).castShadow = false;
    box(g, 0.5, 0.012, 0.5, 0, 0.04, d * 0.2, M.metal);
    box(g, 0.4, 0.4, 0.1, 0, 3.6, -d / 2 + 0.05, M.metal);
    tall(g, 0.45, 0.06, 0.45, 0, 7.4, -d / 2 + 1.2, M.metal, UNIT_CYL);
    if (glass.includes('left')) tall(g, 0.06, 6.8, d, -w / 2, 0.04, 0, M.glass);
    if (glass.includes('right')) tall(g, 0.06, 6.8, d, w / 2, 0.04, 0, M.glass);
    if (glass.includes('front')) tall(g, w * 0.55, 6.8, 0.06, -w * 0.225, 0.04, d / 2, M.glass);
  },
  partition(g, { len, h = 7 }) { tall(g, 0.25, h, len, 0, -0.02, 0, M.walls).userData.cad = M.cadWalls; },
  washer(g, { dryer = false }) {
    rbox(g, 2.1, 2.8, 2.1, 0.1, 0, 0, 0, M.porcelain);
    cyl(g, 0.75, 0.75, 0.012, 0, 2.8, 0, dryer ? M.linenGrey : M.metal, 32);
    const door = add(g, cylGeo(0.7, 0.7, 0.08, 32), M.screen, 0, 1.3, 1.05); door.rotation.x = Math.PI / 2;
  },
  dryingRack(g, { w = 4.5 }) {
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) box(g, 0.08, 3.2, 0.08, sx * (w / 2 - 0.1), 0, sz * 0.9, M.metal);
    for (let i = 0; i < 6; i++) box(g, w, 0.05, 0.05, 0, 3.15, -0.9 + i * 0.36, M.metal);
  },
  shelves(g, { len, d = 1.5 }) { tall(g, len, 7, d, 0, 0, 0, M.woodLight); },
  racks(g, { len, d = 1.5 }) {
    tall(g, len, 7, d, 0, 0, 0, M.woodMid);
    for (let i = 1; i < Math.round(len / 3); i++) tall(g, 0.06, 6.8, 0.06, -len / 2 + i * len / Math.round(len / 3), 0.1, d / 2 + 0.02, M.woodDark);
  },
  sacks(g) { for (const x of [-1.6, 0, 1.6]) rbox(g, 1.4, 1.1, 1.0, 0.3, x, 0, 0, M.linenGrey); },
  pantry(g, { len, d = 2 }) { tall(g, len, 7.2, d, 0, 0, 0, M.cabinet); tall(g, 0.05, 6.8, 0.05, 0, 0.2, d / 2 + 0.02, M.linenGrey); },
  fridge(g) { tall(g, 3, 6.4, 2.6, 0, 0, 0, M.metal); tall(g, 0.05, 6.0, 0.05, 0, 0.2, 1.32, M.woodDark); },
  altar(g, { w = 4.2 }) {
    box(g, w, 1.0, 2.2, 0, 0, 0, M.porcelain);
    box(g, w - 0.7, 0.8, 1.5, 0, 1.0, -0.25, M.porcelain);
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) box(g, 0.14, 1.5, 0.14, sx * 0.8, 1.8, -0.25 + sz * 0.5, M.brass);
    add(g, cached('pyr', () => new THREE.ConeGeometry(1.4, 0.9, 4).rotateY(Math.PI / 4).translate(0, 0.45, 0)), M.brass, 0, 3.3, -0.25);
    rbox(g, 0.6, 1.1, 0.4, 0.15, 0, 1.8, -0.45, M.woodDark);
    for (const x of [-1.4, -0.9, 0.9, 1.4]) cyl(g, 0.12, 0.1, 0.18, x, 1.0, 0.6, M.brass, 12);
  },
  nilavilakku(g) {
    cyl(g, 0.55, 0.65, 0.15, 0, 0, 0, M.brass, 28);
    cyl(g, 0.07, 0.1, 3.2, 0, 0.15, 0, M.brass, 12);
    cyl(g, 0.3, 0.3, 0.05, 0, 1.8, 0, M.brass, 24);
    cyl(g, 0.5, 0.32, 0.18, 0, 3.35, 0, M.brass, 28);
    cyl(g, 0, 0.08, 0.5, 0, 3.53, 0, M.brass, 12);
  },
  bench(g, { w = 4.5 }) {
    rbox(g, w, 1.45, 1.4, 0.06, 0, 0, 0, M.woodMid);
    rbox(g, w - 0.2, 0.2, 1.3, 0.08, 0, 1.45, 0, M.fabric);
  },
  console(g, { w = 4, d = 1.2 }) {
    box(g, w, 0.12, d, 0, 2.6, 0, M.woodDark);
    for (const s of [-1, 1]) box(g, 0.12, 2.6, d - 0.1, s * (w / 2 - 0.15), 0, 0, M.woodDark);
    cyl(g, 0.25, 0.18, 1.1, w / 4, 2.72, 0, M.porcelain);
    cyl(g, 0.35, 0.35, 0.08, -w / 4, 2.72, 0, M.brass);
  },
  shoeCabinet(g, { w = 6, d = 1.4 }) { rbox(g, w, 3.2, d, 0.04, 0, 0.3, 0, M.cabinet); },
  plant(g, { s = 1 }) {
    cyl(g, 0.5 * s, 0.38 * s, 1.1 * s, 0, 0, 0, M.pot);
    const ico = cached('ico', () => new THREE.IcosahedronGeometry(1, 0));
    for (const [x, y, z, r] of [[0, 1.7, 0, 0.8], [0.4, 2.2, 0.25, 0.6], [-0.35, 2.5, -0.2, 0.55]]) add(g, ico, M.leaf, x * s, y * s, z * s).scale.setScalar(r * s);
  },
  uruli(g) {
    cyl(g, 0.7, 0.9, 0.5, 0, 0, 0, M.woodDark, 32);
    add(g, cached('bowl', () => new THREE.SphereGeometry(1, 36, 10, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2)), M.brassIn, 0, 1.05, 0).scale.set(1.6, 0.55, 1.6);
    cyl(g, 1.45, 1.45, 0.02, 0, 0.93, 0, M.water, 40);
    for (let i = 0; i < 7; i++) add(g, cached('bud', () => new THREE.SphereGeometry(0.16, 10, 8)), M.linen, Math.cos(i * 0.9) * 0.9 * (i % 2 ? 0.5 : 1), 0.97, Math.sin(i * 0.9) * 0.9 * (i % 2 ? 0.5 : 1));
  },
  mirror(g, { w = 2.5 }) { tall(g, w, 6, 0.1, 0, 0.5, 0, M.mirror); },
  car(g) {
    const L = 15.2, W = 6.1;
    rbox(g, W, 1.6, L, 0.55, 0, 0.9, 0, M.carBody);
    rbox(g, W - 0.9, 1.45, 7.6, 0.45, 0, 2.3, -0.6, M.carGlass);
    rbox(g, W - 1.25, 0.18, 5.4, 0.08, 0, 3.72, -0.8, M.carBody);
    const wheel = cached('wheel', () => new THREE.CylinderGeometry(1.15, 1.15, 0.75, 28).rotateZ(Math.PI / 2));
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) add(g, wheel, M.tyre, sx * (W / 2 - 0.3), 1.15, sz * 4.7);
    for (const sx of [-1, 1]) {
      box(g, 1.3, 0.3, 0.1, sx * 1.9, 1.9, L / 2 - 0.02, M.linen);
      box(g, 1.3, 0.3, 0.1, sx * 1.9, 1.9, -L / 2 - 0.08, M.screen);
      box(g, 0.5, 0.3, 0.3, sx * (W / 2 + 0.15), 2.6, 2.1, M.carBody);
    }
  },
  gate(g, { w = 12 }) {
    for (const y of [0.3, 4.2]) box(g, w, 0.14, 0.14, 0, y, 0, M.door);
    for (let x = -w / 2; x <= w / 2 + 0.01; x += 0.45) box(g, 0.07, 3.9, 0.07, x, 0.3, 0, M.door);
  },
  pillar(g) {
    box(g, 1.5, 0.5, 1.5, 0, 0, 0, M.granite);
    tall(g, 1.25, WALL_H - 0.5, 1.25, 0, 0.5, 0, M.pillar);
  },
  keralaColumn(g) {
    box(g, 1.1, 0.9, 1.1, 0, 0, 0, M.granite);
    cyl(g, 0.48, 0.42, 0.35, 0, 0.9, 0, M.woodDark);
    tall(g, 0.33, 8.3, 0.33, 0, 1.25, 0, M.woodDark, UNIT_CYL);
    tall(g, 1.0, 0.45, 1.0, 0, 9.55, 0, M.woodDark);
  },
  charupadi(g, { len }) {
    box(g, len, 1.3, 1.25, 0, 0, 0.1, M.stepSide);
    box(g, len, 0.2, 1.6, 0, 1.3, 0, M.woodDark);
    box(g, len, 1.9, 0.18, 0, 1.4, -0.72, M.woodDark).rotation.x = -0.32;
  },
};

/* ============================================================ the viewer == */
const VIEWS = {
  plan3d: { cam: 'persp', dir: [0, 1, 0.26], fov: 30 },
  top: { cam: 'ortho', dir: [0, 1, 0.0001] },
  cad: { cam: 'ortho', dir: [0, 1, 0.0001], cad: true },
  iso: { cam: 'persp', dir: [0.72, 0.68, 0.9], fov: 30 },
  street: { cam: 'persp', dir: [-0.14, 0.1, 1], fov: 40, roof: true },
};
const LIGHTS = {
  studio: { bg: 0xe6e6e6, hemi: 2.1, sun: 2.3, sunPos: [-45, 110, -35], fill: 0.5, rooms: 0 },
  sun: { bg: 0xe2e2e2, hemi: 1.1, sun: 3.6, sunPos: [18, 38, 120], fill: 0.2, rooms: 0 },
  night: { bg: 0x141414, hemi: 0.22, sun: 0.35, sunPos: [-40, 90, 30], fill: 0, rooms: 60 },
};

class Villa {
  constructor() {
    this.el = document.getElementById('stage');
    this.cut = DEFAULT_CUT;
    this.view = null;
    this.selected = null;
    this.hovered = null;
    this.floorMeshes = [];
    this.overlays = new Map();
    this.dirty = true;
    this.initRenderer();
    this.build();
    this.initUI();
    this.initInteraction();
    this.setLight('studio');
    const q = new URLSearchParams(location.search);
    this.setView(VIEWS[q.get('view')] ? q.get('view') : 'plan3d', true);
    if (roomById[q.get('room')]) this.select(q.get('room'));
    this.loop();
  }

  /* ------------------------------------------------------------ setup --- */
  initRenderer() {
    const r = this.renderer = new THREE.WebGLRenderer({ antialias: true });
    r.setPixelRatio(Math.min(devicePixelRatio, 2));
    r.setSize(this.el.clientWidth, this.el.clientHeight);
    r.shadowMap.enabled = true;
    r.shadowMap.type = THREE.PCFSoftShadowMap;
    r.shadowMap.autoUpdate = false;   // the house is static: re-bake shadows only when it changes
    this.el.appendChild(r.domElement);

    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(LIGHTS.studio.bg);
    const aspect = this.el.clientWidth / this.el.clientHeight;
    this.persp = new THREE.PerspectiveCamera(30, aspect, 1, 4000);
    this.ortho = new THREE.OrthographicCamera(-60 * aspect, 60 * aspect, 60, -60, -2000, 4000);
    this.controls = {};
    for (const [k, cam] of [['persp', this.persp], ['ortho', this.ortho]]) {
      const c = new OrbitControls(cam, r.domElement);
      c.enableDamping = true; c.dampingFactor = 0.08; c.enabled = false;
      c.maxPolarAngle = Math.PI / 2 - 0.03; c.screenSpacePanning = true;
      c.addEventListener('change', () => { this.dirty = true; });
      this.controls[k] = c;
    }

    this.hemi = new THREE.HemisphereLight(0xffffff, 0x8a8a8a, 2);
    this.sun = new THREE.DirectionalLight(0xffffff, 2.3);
    this.sun.castShadow = true;
    Object.assign(this.sun.shadow.camera, { left: -75, right: 75, top: 75, bottom: -75, near: 1, far: 500 });
    this.sun.shadow.mapSize.set(4096, 4096);
    this.sun.shadow.bias = -0.0004; this.sun.shadow.normalBias = 0.03;
    this.fill = new THREE.DirectionalLight(0xffffff, 0.5);
    this.fill.position.set(60, 80, 70);
    this.scene.add(this.hemi, this.sun, this.sun.target, this.fill);
    window.addEventListener('resize', () => this.onResize());
  }

  group(name) { const g = new THREE.Group(); g.name = name; this.scene.add(g); return g; }

  build() {
    this.g = {
      site: this.group('landscape'), base: this.group('base'), floors: this.group('floors'),
      walls: this.group('walls'), openings: this.group('openings'), stairs: this.group('stairs'),
      furniture: this.group('furniture'), labels: this.group('labels'), dims: this.group('dims'),
      vastu: this.group('vastu'), roof: this.group('roof'), fx: this.group('fx'), lamps: this.group('lamps'),
    };
    this.buildSite(); this.buildFloors(); this.buildWalls(); this.buildOpenings(); this.buildStairs();
    this.buildFurniture(); this.buildLabels(); this.buildDims(); this.buildVastu(); this.buildRoof(); this.buildLamps();
    this.g.vastu.visible = false; this.g.roof.visible = false;
    this.setCut(this.cut);
  }

  /* ------------------------------------------------------------- site --- */
  buildSite() {
    const { site, base } = this.g;
    this.ground = add(site, new THREE.PlaneGeometry(3000, 3000).rotateX(-Math.PI / 2), M.ground, 0, -0.01, 0);
    this.ground.castShadow = false;
    const slab = (x0, y0, x1, y1, h0, h1, mats = M.steps, parent = base) => {
      const m = new THREE.Mesh(UNIT_BOX, mats);
      m.position.set(wx((x0 + x1) / 2), h0, wz((y0 + y1) / 2)); m.scale.set(x1 - x0, h1 - h0, y1 - y0);
      m.castShadow = m.receiveShadow = true; parent.add(m); return m;
    };
    this.slab = slab;
    // plinth under the house + thinnai, sit-out landing, and a dining deck
    slab(-7.4, -0.375, 64.375, 72.375, 0, FFL - 0.02, M.plinth);
    slab(13, 72.375, 25, 76, 0, FFL - 0.02, M.plinth);
    const deck = slab(64.375, 13, 71, 27, 0, FFL - 0.02, M.plinth);
    add(base, flatQuad(64.375, 13, 71, 27, FFL - 0.01, FINISH.deck.ft), std(0xffffff, 0.8, 0, { map: finish('deck') })).castShadow = false;
    deck.userData.deck = true;
    // steps: sit-out (east), thinnai front + side, deck, service door
    const stairsDown = (n, run, place) => { for (let i = 0; i < n; i++) place(i, FFL - (i + 1) * FFL / (n + 1), run); };
    stairsDown(3, 1, (i, top) => slab(13, 76 + i, 25, 77 + i, 0, top));
    stairsDown(3, 1, (i, top) => slab(-7.4, 72.375 + i, -0.375, 73.375 + i, 0, top));
    stairsDown(3, 1, (i, top) => slab(-8.4 - i, 30.5, -7.4 - i, 34.5, 0, top));
    stairsDown(3, 1, (i, top) => slab(71 + i, 16, 72 + i, 24, 0, top));
    stairsDown(3, 1, (i, top) => slab(58.5, -1.375 - i, 61.5, -0.375 - i, 0, top));
    // car ramp from the porch down to the drive
    const ramp = new THREE.Mesh(UNIT_BOX, std(0xc4c4c4, 0.9));
    const run = 7.5, ang = Math.atan2(FFL, run);
    ramp.scale.set(12.4, 0.4, Math.hypot(run, FFL));
    ramp.position.set(wx(6.5), FFL - 0.4 * Math.cos(ang) - 0.02, wz(72.375));
    ramp.geometry = cached('ramp', () => new THREE.BoxGeometry(1, 1, 1).translate(0, 0.5, 0.5));
    ramp.rotation.x = ang; ramp.receiveShadow = true;
    base.add(ramp);
    // drive + walkway
    add(site, flatQuad(0, 79.8, 13, 104, 0.02, FINISH.paver.ft), std(0xffffff, 0.9, 0, { map: finish('paver') })).castShadow = false;
    add(site, flatQuad(14.5, 79, 23.5, 104, 0.02, FINISH.stone.ft), std(0xffffff, 0.9, 0, { map: finish('stone') })).castShadow = false;
    // coconut palms + shrubs
    const frond = cached('frond', () => { const s = new THREE.Shape(); s.moveTo(0, 0); s.quadraticCurveTo(4, 1.1, 9, 0); s.quadraticCurveTo(4, -1.1, 0, 0); return new THREE.ShapeGeometry(s, 6).rotateX(-Math.PI / 2); });
    for (const [x, y, h, lean] of [[-19, -3, 24, 0.10], [-21, 57, 22, -0.08], [84, 6, 25, -0.1], [-15, 95, 23, 0.12], [64, 100, 24, 0.06]]) {
      const p = new THREE.Group(); p.position.set(wx(x), 0, wz(y)); p.rotation.set(lean, x * 7 % 6, lean * 0.6); site.add(p);
      add(p, cylGeo(0.45, 0.7, h, 10), M.trunk);
      for (let i = 0; i < 10; i++) {
        const f = add(p, frond, M.palmLeaf, 0, h, 0);
        f.rotation.set(0, i * 2 * Math.PI / 10 + rnd() * 0.3, -0.35 - rnd() * 0.35, 'YZX');
        f.scale.setScalar(0.8); f.castShadow = false;
      }
      for (let i = 0; i < 4; i++) add(p, cached('nut', () => new THREE.SphereGeometry(0.55, 10, 8)), M.trunk, Math.cos(i * 1.6) * 0.7, h - 0.7, Math.sin(i * 1.6) * 0.7);
    }
    const shrub = cached('shrub', () => new THREE.IcosahedronGeometry(1, 1));
    for (const [x, y, r] of [[-2, 77, 1.6], [27, 77.5, 1.9], [31, 76.6, 1.4], [36, 77.2, 1.8], [41, 76.5, 1.3], [46, 77.4, 1.9], [52, 76.6, 1.5], [58, 77.3, 1.8], [63, 76.4, 1.4], [67.5, 72, 1.7], [68, 60, 1.5], [68.4, 50, 1.9], [67.8, 36, 1.4], [-11, 20, 1.8], [-11.5, 52, 1.6], [-10.6, 64, 1.9], [10, -4, 1.6], [30, -4.5, 1.9], [48, -4, 1.5]]) {
      add(site, shrub, M.leaf, wx(x), r * 0.6, wz(y)).scale.set(r, r * 0.8, r);
    }
  }

  /* ----------------------------------------------------------- floors --- */
  buildFloors() {
    for (const room of P.ROOMS) {
      const mat = std(0xffffff, 0.8, 0, { map: finish(room.floor) });
      room.rects.forEach((r, i) => {
        const [x0, y0, x1, y1] = room.id === 'thinnai' ? [-7.4, 0, 0, 72.375] : r;
        const m = add(this.g.floors, flatQuad(x0, y0, x1, y1, FFL, FINISH[room.floor].ft), mat);
        m.castShadow = false; m.userData.room = room.id; m.userData.floor = true;
        this.floorMeshes.push(m);
        // hover / selection tint over the clear area
        const [a, b, c, d] = P.clearRect(room, i);
        const o = add(this.g.fx, flatQuad(a, b, c, d, FFL + 0.012), basic(0x000000, { transparent: true, opacity: 0, depthWrite: false }));
        o.castShadow = o.receiveShadow = false; o.userData.keep = true; o.visible = false;
        if (!this.overlays.has(room.id)) this.overlays.set(room.id, []);
        this.overlays.get(room.id).push(o);
      });
    }
  }

  /* ------------------------------------------------------------ walls --- */
  buildWalls() {
    this.wallMeshes = [];
    for (const p of P.wallPieces()) {
      const len = p.b - p.a, mid = (p.a + p.b) / 2;
      const [cx, cz, sx, sz] = p.axis === 'h' ? [wx(mid), wz(p.c), len, p.t] : [wx(p.c), wz(mid), p.t, len];
      const sill = p.kind === 'sill';
      const m = new THREE.Mesh(UNIT_BOX, sill ? (p.axis === 'h' ? M.sillH : M.sillV) : M.walls);
      m.position.set(cx, FFL + p.y0, cz); m.scale.set(sx, p.y1 - p.y0, sz);
      m.castShadow = m.receiveShadow = true;
      m.userData.wall = true; m.userData.cad = sill ? (p.axis === 'h' ? M.cadSillH : M.cadSillV) : M.cadWalls;
      this.g.walls.add(m); this.wallMeshes.push(m);
      CUTS.push({ m, y0: p.y0, y1: p.y1 });
    }
  }

  /* --------------------------------------------------------- openings --- */
  buildOpenings() {
    const g = this.g.openings;
    const piece = (x, z, sx, sz, y0, h, mat) => {
      const m = add(g, UNIT_BOX, mat, x, FFL + y0, z); m.scale.set(sx, h, sz);
      CUTS.push({ m, y0, y1: y0 + h }); return m;
    };
    for (const d of P.DOORS) {
      const sp = P.openingSpan(d), t = sp.iv.t, H = sp.axis === 'h';
      const at = (along, across = 0) => H ? [wx(along), wz(sp.c + across)] : [wx(sp.c + across), wz(along)];
      if (d.type === 'arch' || d.type === 'opening') continue;
      // threshold strip across the wall thickness
      const [tx, tz] = at((sp.s + sp.e) / 2);
      const th = add(g, UNIT_BOX, M.threshold, tx, FFL - 0.01, tz); th.scale.set(H ? d.w : t, 0.03, H ? t : d.w); th.castShadow = false;
      if (d.type === 'slide') {
        const pw = d.w / 2 + 0.25;
        for (const [off, s] of [[-0.12, sp.s + pw / 2], [0.12, sp.s + pw / 2 + 0.55]]) {
          const [px, pz] = at(s, off);
          piece(px, pz, H ? pw : 0.1, H ? 0.1 : pw, 0, DOOR_H, M.glass);
        }
        continue;
      }
      const side = sp.iv.plus === d.into ? 1 : -1;               // swing side
      const hinges = d.type === 'double' ? [['a', d.w / 2], ['b', d.w / 2]] : [[d.hinge || 'a', d.w]];
      for (const [hg, lw] of hinges) {
        const along = hg === 'a' ? sp.s : sp.e, toward = hg === 'a' ? 1 : -1;
        const [hx, hz] = at(along, side * t / 2);                    // hinge on the wall face
        const n = H ? [0, side] : [side, 0], u = H ? [toward, 0] : [0, toward];
        const cx = hx + n[0] * lw / 2 + u[0] * 0.07, cz = hz + n[1] * lw / 2 + u[1] * 0.07;
        piece(cx, cz, H ? 0.13 : lw, H ? lw : 0.13, 0, DOOR_H, M.door);
        const a0 = Math.atan2(n[1], n[0]), a1 = Math.atan2(u[1], u[0]);
        let da = a1 - a0; if (da > Math.PI) da -= 2 * Math.PI; if (da < -Math.PI) da += 2 * Math.PI;
        const arc = add(g, stripGeo(arcPts(hx, hz, lw - 0.05, a0, a0 + da), 0.1, FFL + 0.03), M.arc);
        arc.castShadow = arc.receiveShadow = false; arc.userData.keep = true; arc.renderOrder = 1;
      }
    }
    for (const w of P.WINDOWS) {
      const sp = P.openingSpan(w), H = sp.axis === 'h';
      const mid = (sp.s + sp.e) / 2;
      const [x, z] = H ? [wx(mid), wz(sp.c)] : [wx(sp.c), wz(mid)];
      piece(x, z, H ? w.w : 0.08, H ? 0.08 : w.w, w.sill, w.head - w.sill, M.glass);
      for (const s of [sp.s + 0.06, sp.e - 0.06]) {                  // frame jambs
        const [jx, jz] = H ? [wx(s), wz(sp.c)] : [wx(sp.c), wz(s)];
        piece(jx, jz, H ? 0.12 : 0.2, H ? 0.2 : 0.12, w.sill, w.head - w.sill, M.door);
      }
    }
  }

  /* ----------------------------------------------------------- stairs --- */
  buildStairs() {
    const g = this.g.stairs;
    const [x0, y0, x1] = P.clearRect(roomById.stairs);
    const riser = 0.55, tread = 7.5 / 9, yStart = 50, yLand = 42.5;
    const step = (xa, ya, xb, yb, b, t) => {
      const m = new THREE.Mesh(UNIT_BOX, M.treads);
      m.position.set(wx((xa + xb) / 2), FFL + b, wz((ya + yb) / 2)); m.scale.set(xb - xa, t - b, yb - ya);
      m.castShadow = m.receiveShadow = true; g.add(m);
    };
    const f1 = [x1 - 5.4, x1], f2 = [x0, x0 + 5.375];
    const line = [];
    for (let i = 0; i < 9; i++) {
      const top = (i + 1) * riser, ya = yStart - (i + 1) * tread, yb = yStart - i * tread;
      step(f1[0], ya, f1[1], yb, 0, top);
      line.push([wx((f1[0] + f1[1]) / 2), FFL + top + 0.03, wz((ya + yb) / 2)]);
    }
    step(x0, y0, x1, yLand, 0, 10 * riser);                         // landing
    for (let j = 0; j < 9; j++) step(f2[0], yLand + j * tread, f2[1], yLand + (j + 1) * tread, 10 * riser + j * riser - 0.6, 10 * riser + (j + 1) * riser);
    // mid wall between the flights
    const mw = new THREE.Mesh(UNIT_BOX, M.walls);
    mw.position.set(wx((f2[1] + f1[0]) / 2), FFL - 0.02, wz((yStart + yLand) / 2)); mw.scale.set(0.45, 11.3, yStart - yLand);
    mw.castShadow = mw.receiveShadow = true; mw.userData.wall = true; mw.userData.cad = M.cadWalls;
    g.add(mw); CUTS.push({ m: mw, y0: -0.02, y1: 11.28 });
    // UP arrow up the first flight
    line.unshift([line[0][0], FFL + 0.03, wz(yStart + 0.9)]);
    const arrow = new THREE.Line(new THREE.BufferGeometry().setFromPoints(line.map(p => new THREE.Vector3(...p))), new THREE.LineBasicMaterial({ color: 0x111111 }));
    arrow.userData.keep = true; g.add(arrow);
    const tip = add(g, cached('tip', () => new THREE.ConeGeometry(0.45, 1.1, 3).rotateX(-Math.PI / 2)), M.cadBlack, ...line[line.length - 1]);
    tip.position.z -= 0.6; tip.castShadow = false; tip.userData.keep = true;
  }

  /* -------------------------------------------------------- furniture --- */
  buildFurniture() {
    const outdoor = new Set(['pillar', 'keralaColumn', 'charupadi']);   // architecture, not loose furniture
    for (const f of P.FURNITURE) {
      const g = new THREE.Group();
      F[f.t](g, f);
      g.position.set(wx(f.x), FFL + (f.lift || 0), wz(f.y));
      g.rotation.y = (f.rot || 0) * DEG;
      (outdoor.has(f.t) ? this.g.base : this.g.furniture).add(g);
    }
  }

  /* ----------------------------------------------------------- labels --- */
  buildLabels() {
    const g = this.g.labels;
    for (const room of P.ROOMS) {
      const s = P.roomSize(room), rot = room.labelRot || 0;
      // text grows with the room, then shrinks if it would not fit between the walls
      const k = room.labelScale || Math.min(1.75, Math.max(0.95, Math.min(s.w, s.d) / 10));
      const m = textMesh([
        { text: room.name.toUpperCase(), size: 1.0 * k },
        { text: `${P.ftIn(s.w)} × ${P.ftIn(s.d)}`, size: 0.7 * k, mono: true, weight: 500, color: '#4a4a4a' },
      ]);
      m.geometry.computeBoundingBox();
      const lw = m.geometry.boundingBox.max.x - m.geometry.boundingBox.min.x;
      const avail = room.labelW || (rot ? s.d : s.w) * 0.86;
      if (lw > avail && room.id !== 'sitout') m.scale.setScalar(avail / lw);
      const [x, y] = room.label;
      m.position.set(wx(x), room.id === 'sitout' ? 0.06 : FFL + 0.045, wz(room.id === 'sitout' ? 80.9 : y));
      m.rotation.y = rot * DEG;
      m.userData.room = room.id;
      g.add(m);
    }
    for (const t of P.TAGS) {
      const m = textMesh([{ text: t.text, size: t.text === 'UP' || t.text === 'GATE' ? 0.9 : 0.62, color: '#222' }]);
      m.position.set(wx(t.x), FFL + 0.05, wz(t.y));
      g.add(m);
    }
  }

  /* -------------------------------------------- dimensions + north arrow --- */
  buildDims() {
    const g = this.g.dims;
    const add = (...a) => { const m = addMesh(...a); m.userData.keep = true; return m; };   // dims stay ink in CAD
    const dim = (ax, ay, bx, by, text, off) => {
      const H = ay === by, h = 0.06;
      const pts = [[wx(ax), wz(ay)], [wx(bx), wz(by)]];
      add(g, stripGeo(pts, 0.12, h), M.dim).castShadow = false;
      for (const [px, py] of [[ax, ay], [bx, by]]) {
        const [X, Z] = [wx(px), wz(py)];
        add(g, stripGeo([[X - 0.7, Z + 0.7], [X + 0.7, Z - 0.7]], 0.14, h), M.dim).castShadow = false;
        const e = H ? [[X, Z + off], [X, Z - 0.9]] : [[X - off, Z], [X + 0.9, Z]];   // from the building out past the line
        add(g, stripGeo(e, 0.06, h), M.dim).castShadow = false;
      }
      const lab = textMesh([{ text, size: 1.1, mono: true, weight: 600, color: '#222' }]);
      lab.position.set(wx((ax + bx) / 2) + (H ? 0 : -1.1), h, wz((ay + by) / 2) + (H ? -1.1 : 0));
      if (!H) lab.rotation.y = 90 * DEG;
      g.add(lab);
    };
    dim(-7.4, -6.5, -0.375, -6.5, P.ftIn(7.025), 6.1);
    dim(-0.375, -6.5, 64.375, -6.5, P.ftIn(64.75), 6.1);
    dim(77, -0.375, 77, 72.375, P.ftIn(72.75), 12.6);
    // north arrow (north = +X on this east-facing plan)
    const [nx, nz] = [wx(70.5), wz(81.5)];
    add(g, stripGeo(arcPts(nx, nz, 3.2, 0, Math.PI * 2, 48), 0.14, 0.06), M.dim).castShadow = false;
    const tri = new THREE.Shape([new THREE.Vector2(4.2, 0), new THREE.Vector2(-2.2, 1.5), new THREE.Vector2(-1.2, 0), new THREE.Vector2(-2.2, -1.5)]);
    add(g, new THREE.ShapeGeometry(tri).rotateX(-Math.PI / 2), M.dim, nx, 0.07, nz).castShadow = false;
    const n = textMesh([{ text: 'N', size: 1.6 }]);
    n.position.set(nx + 6.1, 0.07, nz); g.add(n);
    const caption = textMesh([{ text: 'MAIN DOOR FACES EAST', size: 0.7, mono: true, weight: 500, color: '#444' }]);
    caption.position.set(nx + 1.5, 0.07, nz + 4.6); g.add(caption);
  }

  /* ------------------------------------------------------------ vastu --- */
  buildVastu() {
    const g = this.g.vastu;
    const [X0, Y0, X1, Y1] = P.BLOCK, cw = (X1 - X0) / 3, rh = (Y1 - Y0) / 3, h = FFL + 0.2;
    const mat = basic(0x111111, { transparent: true, opacity: 0.55, depthTest: false, depthWrite: false });
    const dash = (ax, ay, bx, by) => {
      const L = Math.hypot(bx - ax, by - ay), n = Math.floor(L / 1.6);
      for (let i = 0; i < n; i++) {
        const t0 = i / n, t1 = (i + 0.55) / n;
        const m = add(g, stripGeo([[wx(ax + (bx - ax) * t0), wz(ay + (by - ay) * t0)], [wx(ax + (bx - ax) * t1), wz(ay + (by - ay) * t1)]], 0.18, h), mat);
        m.castShadow = false; m.renderOrder = 5; m.userData.keep = true;
      }
    };
    for (let i = 0; i <= 3; i++) { dash(X0 + i * cw, Y0, X0 + i * cw, Y1); dash(X0, Y0 + i * rh, X1, Y0 + i * rh); }
    // zone tags sit in each cell's rear-left corner on a white chip, clear of the room names
    P.VASTU.forEach((row, r) => row.forEach(([dir, name], c) => {
      const m = textMesh([{ text: `${dir === 'C' ? '' : dir + ' · '}${name.toUpperCase()}`, size: 0.95, mono: true, weight: 600, color: '#111' }], { bg: 'rgba(255,255,255,0.9)' });
      m.material.depthTest = false; m.renderOrder = 9; m.userData.keep = true;
      m.geometry.computeBoundingBox();
      const half = m.geometry.boundingBox.max.x;
      m.position.set(wx(X0 + c * cw + 0.9 + half), h, wz(Y0 + r * rh + 1.4)); g.add(m);
    }));
  }

  /* ------------------------------------------------------------- roof --- */
  buildRoof() {
    const g = this.g.roof;
    const tex = canvasTexture(128, 128, (c, w, h) => { c.fillStyle = '#404040'; c.fillRect(0, 0, w, h); c.fillStyle = '#2a2a2a'; for (let i = 0; i < 4; i++) c.fillRect(0, i * h / 4, w, 3); for (let i = 0; i < 2; i++) c.fillRect(i * w / 2, 0, 2, h); });
    const mat = std(0xffffff, 0.8, 0, { map: tex, side: THREE.DoubleSide });
    const faces = (quads) => {
      const pos = [], uv = [];
      for (const poly of quads) for (let i = 1; i < poly.length - 1; i++) for (const p of [poly[0], poly[i], poly[i + 1]]) { pos.push(...p); uv.push(p[0] / 3, p[2] / 3); }
      const geo = new THREE.BufferGeometry();
      geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
      geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
      geo.computeVertexNormals();
      return geo;
    };
    // hip roof with the ridge along the long (east–west) axis
    const [ex0, ey0, ex1, ey1] = [-8.5, -2.5, 66.5, 75.5], hE = FFL + WALL_H - 0.8;
    const half = (ex1 - ex0) / 2, hR = hE + half * Math.tan(24 * DEG), xm = (ex0 + ex1) / 2;
    const v = (x, h, y) => [wx(x), h, wz(y)];
    const A = v(ex0, hE, ey0), B = v(ex1, hE, ey0), C = v(ex1, hE, ey1), D = v(ex0, hE, ey1);
    const R1 = v(xm, hR, ey0 + half), R2 = v(xm, hR, ey1 - half);
    add(g, faces([[A, B, R1], [C, D, R2], [D, A, R1, R2], [B, C, R2, R1]]), mat);
    // Kerala gable (mukhappu) over the entrance
    const gx0 = 10.5, gx1 = 27.5, gm = 19, gy0 = 58, gy1 = 79.5, hG = hE + (gm - gx0) * Math.tan(38 * DEG);
    add(g, faces([[v(gx0, hE, gy1), v(gm, hG, gy1), v(gm, hG, gy0), v(gx0, hE, gy0)], [v(gm, hG, gy1), v(gx1, hE, gy1), v(gx1, hE, gy0), v(gm, hG, gy0)]]), mat);
    add(g, faces([[v(gx0 + 0.6, hE + 0.3, gy1 - 0.3), v(gx1 - 0.6, hE + 0.3, gy1 - 0.3), v(gm, hG - 0.3, gy1 - 0.3)]]), M.gable);
    // fascia along the eaves
    for (const [x0, y0, x1, y1] of [[ex0, ey0, ex1, ey0], [ex0, ey1, ex1, ey1], [ex0, ey0, ex0, ey1], [ex1, ey0, ex1, ey1]]) {
      const m = add(g, UNIT_BOX, M.roofEdge, wx((x0 + x1) / 2), hE - 0.6, wz((y0 + y1) / 2));
      m.scale.set(Math.max(0.35, x1 - x0), 0.6, Math.max(0.35, y1 - y0));
    }
  }

  /* ------------------------------------------------ night room lights --- */
  buildLamps() {
    for (const id of ['hall', 'family', 'dining', 'open_kitchen', 'master_bed', 'bed2_bed', 'foyer', 'game', 'porch', 'pooja']) {
      const [x, y] = P.roomCentroid(roomById[id]);
      const l = new THREE.PointLight(0xffffff, 0, 34, 1.4);
      l.position.set(wx(x), FFL + 8.5, wz(y));
      this.g.lamps.add(l);
    }
  }

  /* ----------------------------------------------------- state changes --- */
  setCut(h) {
    this.cut = h;
    for (const { m, y0, y1 } of CUTS) {
      const v = Math.min(y1, h) - y0;
      m.visible = v > 0.005;
      if (m.visible) m.scale.y = v;
    }
    this.dirty = this.shadows = true;
  }

  setLayer(name, on) {
    const g = this.g[name];
    if (!g) return;
    if (name === 'roof') this.setRoof(on);
    else g.visible = on && !(this.cadOn && name === 'site');
    this.dirty = this.shadows = true;
  }

  setRoof(on) {
    this.g.roof.visible = on && !this.cadOn;
    const slider = document.getElementById('cut');
    if (on) { this.cutBeforeRoof ??= this.cut; this.setCut(WALL_H); }
    else if (this.cutBeforeRoof != null) { this.setCut(this.cutBeforeRoof); this.cutBeforeRoof = null; }
    slider.value = this.cut; slider.disabled = on;
    this.showCut();
    document.querySelector('[data-layer="roof"]').checked = on;
  }

  setLight(name) {
    const L = LIGHTS[name];
    this.light = name;
    if (!this.cadOn) this.scene.background.set(L.bg);
    M.ground.color.set(L.bg);
    this.hemi.intensity = L.hemi;
    this.sun.intensity = L.sun;
    this.sun.position.set(...L.sunPos);
    this.fill.intensity = L.fill;
    this.g.lamps.children.forEach(l => { l.intensity = L.rooms; });
    document.body.classList.toggle('night', name === 'night' && !this.cadOn);
    this.dirty = this.shadows = true;
  }

  // CAD drawing: white fills + black outlines, black cut walls, no shadows.
  setCad(on) {
    this.cadOn = on;
    const lineGroups = ['furniture', 'stairs', 'base', 'openings'];
    this.scene.traverse(o => {
      if (!o.isMesh || o.userData.keep) return;
      if (on) {
        o.userData.mat3d ??= o.material;
        o.material = o.userData.cad || M.cadWhite;
        if (o.userData.rug) o.visible = false;
        if (!o.userData.edges && lineGroups.some(n => this.inGroup(o, n))) {
          const src = o.geometry.userData.outline || o.geometry;
          const e = new THREE.LineSegments(cached('e' + src.uuid, () => new THREE.EdgesGeometry(src, 25)), M.cadLine);
          e.userData.keep = true; o.add(e); o.userData.edges = e;
        }
        if (o.userData.edges) o.userData.edges.visible = true;
      } else if (o.userData.mat3d) {
        o.material = o.userData.mat3d;
        if (o.userData.rug) o.visible = true;
        if (o.userData.edges) o.userData.edges.visible = false;
      }
    });
    this.scene.background.set(on ? 0xffffff : LIGHTS[this.light].bg);
    this.sun.castShadow = !on;
    this.g.site.visible = !on && document.querySelector('[data-layer="site"]').checked;
    this.g.lamps.visible = !on;
    this.g.roof.visible = !on && document.querySelector('[data-layer="roof"]').checked;
    document.body.classList.toggle('cad', on);
    document.body.classList.toggle('night', !on && this.light === 'night');
    this.dirty = this.shadows = true;
  }
  inGroup(o, name) { for (let p = o.parent; p; p = p.parent) if (p === this.g[name]) return true; return false; }

  /* ------------------------------------------------------------ views --- */
  freeArea() {
    const W = this.el.clientWidth, H = this.el.clientHeight, pad = 12;
    const area = { x0: 0, y0: 0, x1: W, y1: H };
    const rect = id => { const el = document.getElementById(id); return el && getComputedStyle(el).display !== 'none' && !el.classList.contains('collapsed') ? el.getBoundingClientRect() : null; };
    if (W > 820) {
      const l = rect('leftcol'), r = rect('panel-right');
      if (l) area.x0 = l.right + pad;
      if (r) area.x1 = r.left - pad;
    }
    // only boxes that actually hang over the free column push it down / up
    for (const id of ['titleblock', 'actions']) {
      const b = rect(id);
      if (b && b.right > area.x0 && b.left < area.x1) area.y0 = Math.max(area.y0, b.bottom + pad);
    }
    const bar = rect('views');
    if (bar) area.y1 = bar.top - pad;
    return area;
  }

  // Shift the projection centre into the free area between the panels.
  applyOffset(cam, area = this.freeArea()) {
    const W = this.el.clientWidth, H = this.el.clientHeight;
    const dx = (area.x0 + area.x1) / 2 - W / 2, dy = (area.y0 + area.y1) / 2 - H / 2;
    const fw = W + 2 * Math.abs(dx), fh = H + 2 * Math.abs(dy);
    cam.aspect = fw / fh;
    if (cam.isOrthographicCamera) { const hh = 60; Object.assign(cam, { left: -hh * fw / fh, right: hh * fw / fh, top: hh, bottom: -hh }); }
    cam.setViewOffset(fw, fh, Math.abs(dx) - dx, Math.abs(dy) - dy, W, H);
    cam.updateProjectionMatrix();
  }

  // Distance (perspective) or zoom (ortho) that fits `box` inside the free area.
  fitState(cam, dir, target, box) {
    const area = this.freeArea(), pad = 18;
    const W = this.el.clientWidth, H = this.el.clientHeight;
    this.applyOffset(cam, area);
    const pts = [];
    for (const x of [box.min.x, box.max.x]) for (const y of [box.min.y, box.max.y]) for (const z of [box.min.z, box.max.z]) pts.push(new THREE.Vector3(x, y, z));
    const v = new THREE.Vector3();
    const fits = () => {
      cam.updateMatrixWorld(); cam.updateProjectionMatrix();
      return pts.every(p => {
        v.copy(p).project(cam);
        const sx = (v.x + 1) / 2 * W, sy = (1 - v.y) / 2 * H;
        return v.z < 1 && sx > area.x0 + pad && sx < area.x1 - pad && sy > area.y0 + pad && sy < area.y1 - pad;
      });
    };
    const d = new THREE.Vector3(...dir).normalize();
    if (cam.isPerspectiveCamera) {
      let lo = 5, hi = 4000;
      for (let i = 0; i < 40; i++) { const m = (lo + hi) / 2; cam.position.copy(target).addScaledVector(d, m); cam.lookAt(target); if (fits()) hi = m; else lo = m; }
      return { pos: target.clone().addScaledVector(d, hi), target: target.clone(), zoom: 1 };
    }
    cam.position.copy(target).addScaledVector(d, 600); cam.lookAt(target);
    let lo = 0.02, hi = 60;
    for (let i = 0; i < 40; i++) { const m = (lo + hi) / 2; cam.zoom = m; if (fits()) lo = m; else hi = m; }
    return { pos: cam.position.clone(), target: target.clone(), zoom: lo };
  }

  // What a preset must fit: the house plus its dimension strings (plans) or roof (street).
  houseBox(street) {
    return street
      ? new THREE.Box3(new THREE.Vector3(wx(-11), 0, wz(-4)), new THREE.Vector3(wx(74), 30, wz(80)))
      : new THREE.Box3(new THREE.Vector3(wx(-11), 0, wz(-9)), new THREE.Vector3(wx(79), FFL + 3, wz(87)));
  }

  setView(name, instant = false) {
    const V = VIEWS[name];
    this.view = name;
    const cam = V.cam === 'ortho' ? this.ortho : this.persp;
    if (V.fov) cam.fov = V.fov;
    if (this.camera && this.camera !== cam) this.controls[this.camera === this.ortho ? 'ortho' : 'persp'].enabled = false;
    this.camera = cam;
    const ctl = this.controls[V.cam];
    ctl.enabled = true;
    const flat = V.cam === 'ortho';
    ctl.enableRotate = !V.cad;
    ctl.mouseButtons.LEFT = V.cad ? THREE.MOUSE.PAN : THREE.MOUSE.ROTATE;
    ctl.touches.ONE = V.cad ? THREE.TOUCH.PAN : THREE.TOUCH.ROTATE;
    if (!!V.cad !== !!this.cadOn) this.setCad(!!V.cad);
    // plan views read labels like print: always on top. Angled views let walls hide them.
    const onTop = name !== 'iso' && name !== 'street';
    this.g.labels.traverse(o => { if (o.material) { o.material.depthTest = !onTop; o.renderOrder = onTop ? 8 : 2; } });
    const roofBox = document.querySelector('[data-layer="roof"]');
    if (V.roof && !roofBox.checked) this.setRoof(true);
    if (!V.roof && name !== 'iso' && roofBox.checked) this.setRoof(false);
    const street = name === 'street';
    const target = new THREE.Vector3(wx(street ? 30 : 36), street ? 9 : FFL, wz(street ? 38 : 40));
    const s0 = { pos: cam.position.clone(), target: ctl.target.clone(), zoom: cam.zoom };
    const s1 = this.fitState(cam, V.dir, target, this.houseBox(street));
    if (instant || flat !== this.lastFlat) this.applyState(cam, ctl, s1);
    else { this.applyState(cam, ctl, s0); this.tween = { cam, ctl, s0, s1, t0: performance.now(), dur: 750 }; }
    this.lastFlat = flat;
    document.getElementById('scalebar').hidden = !flat;
    document.querySelectorAll('#views button').forEach(b => b.classList.toggle('on', b.dataset.view === name));
    document.getElementById('hint').textContent = V.cad ? 'Drag to pan · scroll to zoom · click a room' : 'Drag to orbit · right-drag to pan · scroll to zoom · click a room';
    this.dirty = true;
  }

  applyState(cam, ctl, s) {
    cam.position.copy(s.pos); cam.zoom = s.zoom; ctl.target.copy(s.target);
    cam.lookAt(s.target); cam.updateProjectionMatrix(); ctl.update();
  }

  focusRoom(id) {
    const room = roomById[id];
    const xs = room.rects.flatMap(r => [r[0], r[2]]), ys = room.rects.flatMap(r => [r[1], r[3]]);
    const box = new THREE.Box3(new THREE.Vector3(wx(Math.min(...xs)) - 2, FFL, wz(Math.min(...ys)) - 2), new THREE.Vector3(wx(Math.max(...xs)) + 2, FFL + 3, wz(Math.max(...ys)) + 2));
    const target = box.getCenter(new THREE.Vector3()).setY(FFL);
    const cam = this.camera, ctl = this.controls[cam === this.ortho ? 'ortho' : 'persp'];
    const dir = cam.position.clone().sub(ctl.target).normalize();
    const s0 = { pos: cam.position.clone(), target: ctl.target.clone(), zoom: cam.zoom };
    const s1 = this.fitState(cam, dir.toArray(), target, box);
    this.applyState(cam, ctl, s0);
    this.tween = { cam, ctl, s0, s1, t0: performance.now(), dur: 700 };
  }

  /* ------------------------------------------------------- interaction --- */
  initInteraction() {
    const dom = this.renderer.domElement;
    this.ray = new THREE.Raycaster();
    this.pickables = [...this.floorMeshes, ...this.wallMeshes];
    dom.addEventListener('pointermove', e => { this.pointer = e; this.needsPick = true; });
    dom.addEventListener('pointerleave', () => { this.pointer = null; this.setHover(null); });
    dom.addEventListener('pointerdown', e => { this.down = [e.clientX, e.clientY]; });
    dom.addEventListener('pointerup', e => {
      if (!this.down) return;
      const moved = Math.hypot(e.clientX - this.down[0], e.clientY - this.down[1]);
      this.down = null;
      if (moved < 6) this.select(this.pick(e));
    });
    dom.addEventListener('dblclick', e => { const id = this.pick(e); if (id) this.focusRoom(id); });
    window.addEventListener('keydown', e => {
      if (e.key === 'Escape') this.select(null);
      const k = Object.keys(VIEWS)[Number(e.key) - 1];
      if (k && !e.target.closest('input, textarea')) this.setView(k);
    });
  }

  pick(e) {
    const r = this.renderer.domElement.getBoundingClientRect();
    const ndc = new THREE.Vector2(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
    this.ray.setFromCamera(ndc, this.camera);
    const hit = this.ray.intersectObjects(this.pickables, false).find(h => h.object.visible);
    return hit?.object.userData.room || null;
  }

  tint(id, opacity) {
    for (const o of this.overlays.get(id) || []) { o.visible = opacity > 0; o.material.opacity = opacity; }
  }

  setHover(id, e) {
    if (id !== this.hovered) {
      if (this.hovered && this.hovered !== this.selected) this.tint(this.hovered, 0);
      this.hovered = id;
      if (id && id !== this.selected) this.tint(id, this.cadOn ? 0.05 : 0.07);
      document.querySelectorAll('#schedule .row').forEach(r => r.classList.toggle('hover', r.dataset.room === id));
      this.renderer.domElement.style.cursor = id ? 'pointer' : '';
      this.dirty = true;
    }
    const tip = document.getElementById('tooltip');
    if (!id || !e) { tip.hidden = true; return; }
    const room = roomById[id], s = P.roomSize(room);
    tip.innerHTML = `<b>${room.name}</b><span>${P.ftIn(s.w)} × ${P.ftIn(s.d)} · ${P.sqft(P.roomArea(room))} sq.ft</span>`;
    tip.hidden = false;
    tip.style.transform = `translate(${e.clientX + 16}px, ${e.clientY + 16}px)`;
  }

  select(id) {
    if (this.selected) this.tint(this.selected, 0);
    this.selected = id;
    this.outline?.userData.dispose(); this.outline?.removeFromParent();
    this.outline = null;
    if (id) {
      this.tint(id, this.cadOn ? 0.08 : 0.12);
      const room = roomById[id], g = new THREE.Group();
      room.rects.forEach((_, i) => {
        const [a, b, c, d] = P.clearRect(room, i).map((v, k) => v + (k < 2 ? 0.45 : -0.45));   // inset so it never merges with the black walls
        const m = add(g, stripGeo([[wx(a), wz(b)], [wx(c), wz(b)], [wx(c), wz(d)], [wx(a), wz(d)], [wx(a), wz(b)]], 0.2, FFL + 0.05), M.outline);
        m.castShadow = false; m.renderOrder = 3;
      });
      this.g.fx.add(g); this.outline = g;
      g.userData.dispose = () => g.children.forEach(m => m.geometry.dispose());
    }
    this.fillInspector(id);
    document.querySelectorAll('#schedule .row').forEach(r => r.classList.toggle('on', r.dataset.room === id));
    this.dirty = true;
  }

  /* --------------------------------------------------------------- UI --- */
  initUI() {
    const $ = id => document.getElementById(id);
    const indoor = P.ROOMS.filter(r => !r.outdoor);
    const carpet = indoor.reduce((s, r) => s + P.roomArea(r), 0);
    const covered = P.ROOMS.filter(r => r.outdoor).reduce((s, r) => s + P.roomArea(r), 0);
    $('stats').innerHTML = [
      ['Carpet area', `${P.sqft(carpet)} sq.ft`], ['Verandah + porch', `${P.sqft(covered)} sq.ft`],
      ['Footprint', `${P.ftIn(64.75)} × ${P.ftIn(72.75)}`], ['Facing', `${P.FACING} · 2 suites`],
    ].map(([k, v]) => `<div><dt>${k}</dt><dd>${v}</dd></div>`).join('');

    $('schedule').innerHTML = P.GROUPS.map(gname => {
      const rows = P.ROOMS.filter(r => r.group === gname).map(r => `<button class="row" data-room="${r.id}"><span>${r.name}</span><span class="num">${P.sqft(P.roomArea(r))}</span></button>`).join('');
      return `<div class="grp"><h3>${gname}</h3>${rows}</div>`;
    }).join('') + `<div class="total"><span>Carpet area (indoor)</span><span class="num">${P.sqft(carpet)} sq.ft</span></div>`;
    $('schedule').addEventListener('click', e => { const r = e.target.closest('.row'); if (r) { this.select(r.dataset.room); this.focusRoom(r.dataset.room); } });
    $('schedule').addEventListener('pointerover', e => { const r = e.target.closest('.row'); if (r && r.dataset.room !== this.hovered) this.setHover(r.dataset.room); });
    $('schedule').addEventListener('pointerleave', () => this.setHover(null));

    const cut = $('cut');
    cut.addEventListener('input', () => { this.setCut(Number(cut.value)); this.showCut(); });
    this.showCut();
    document.querySelectorAll('[data-layer]').forEach(el => el.addEventListener('change', () => this.setLayer(el.dataset.layer, el.checked)));
    document.querySelectorAll('#light button').forEach(b => b.addEventListener('click', () => {
      document.querySelectorAll('#light button').forEach(x => x.classList.toggle('on', x === b));
      this.setLight(b.dataset.light);
    }));
    document.querySelectorAll('#views button').forEach(b => b.addEventListener('click', () => this.setView(b.dataset.view)));
    $('i-close').addEventListener('click', () => { this.select(null); if (innerWidth <= 820) $('panel-right').classList.remove('open'); });
    $('i-focus').addEventListener('click', () => this.selected && this.focusRoom(this.selected));
    $('btn-shot').addEventListener('click', () => this.snapshot());
    $('btn-refs').addEventListener('click', () => $('refs').showModal());
    $('refs').addEventListener('click', e => { if (e.target === $('refs') || e.target.closest('[data-close]')) $('refs').close(); });
    // phone: Layers / Rooms open as bottom sheets, one at a time
    for (const [btn, panel, other] of [['btn-layers', 'panel-left', 'panel-right'], ['btn-rooms', 'panel-right', 'panel-left']]) {
      $(btn).addEventListener('click', () => { $(other).classList.remove('open'); $(panel).classList.toggle('open'); });
    }
    document.querySelectorAll('[data-collapse]').forEach(b => b.addEventListener('click', () => {
      const p = b.closest('.side'); p.classList.toggle('collapsed');
      b.setAttribute('aria-expanded', !p.classList.contains('collapsed'));
      this.applyOffset(this.camera); this.dirty = true;
    }));
  }

  showCut() {
    const out = document.getElementById('cut-val');
    out.textContent = this.cut >= WALL_H ? 'Full height' : P.ftIn(this.cut);
  }

  fillInspector(id) {
    const $ = x => document.getElementById(x), box = $('inspector');
    box.hidden = !id;
    document.body.classList.toggle('has-selection', !!id);
    if (!id) return;
    const room = roomById[id], s = P.roomSize(room), area = P.roomArea(room);
    const [cx, cy] = P.roomCentroid(room), [zd, zn] = P.vastuZone(cx, cy);
    const acc = P.access(id).map(r => roomById[r].name);
    const wins = P.roomWindows(id);
    const faces = [...new Set(wins.map(w => w.faces))];
    $('i-group').textContent = room.group + (room.outdoor ? ' · outdoor' : '');
    $('i-name').textContent = room.name;
    $('i-local').textContent = room.local || '';
    $('i-chips').innerHTML = `<span class="chip">Vastu · ${zd === 'C' ? 'Centre' : zd} ${zn}</span><span class="chip">${room.floor === 'wet' ? 'Anti-skid tile' : { tile: 'Vitrified tile', wood: 'Wood floor', marble: 'Marble', paver: 'Pavers', oxide: 'Red-oxide floor', stone: 'Granite', carpet: 'Carpet' }[room.floor]}</span>`;
    $('i-facts').innerHTML = [
      ['Clear size', `${P.ftIn(s.w)} × ${P.ftIn(s.d)}`, `${P.metres(s.w)} × ${P.metres(s.d)} m`],
      ['Area', `${P.sqft(area)} sq.ft`, `${P.sqm(area)} m²`],
      ['Access from', acc.join(' · ') || '—', ''],
      ['Windows', wins.length ? `${wins.length} · faces ${faces.join(', ')}` : room.outdoor ? 'Open-sided' : 'None (inner room)', ''],
    ].map(([k, v, m]) => `<div><dt>${k}</dt><dd>${v}${m ? `<small>${m}</small>` : ''}</dd></div>`).join('');
    $('i-notes').innerHTML = room.notes.map(n => `<li>${n}</li>`).join('');
    const panel = document.getElementById('panel-right');
    panel.classList.add('open');
    if (panel.classList.contains('collapsed')) { panel.classList.remove('collapsed'); this.applyOffset(this.camera); }
  }

  snapshot() {
    const r = this.renderer, pr = r.getPixelRatio(), W = this.el.clientWidth, H = this.el.clientHeight;
    r.setPixelRatio(Math.min(3, pr * 2));
    r.setSize(W, H, false);
    r.shadowMap.needsUpdate = true;
    r.render(this.scene, this.camera);
    const a = document.createElement('a');
    a.download = `tropical-villa-${this.view}.png`;
    a.href = r.domElement.toDataURL('image/png');
    a.click();
    r.setPixelRatio(pr); r.setSize(W, H, false);
    this.dirty = true;
  }

  updateHud() {
    const cam = this.camera, ctl = this.controls[cam === this.ortho ? 'ortho' : 'persp'];
    const a = ctl.target.clone().project(cam), b = ctl.target.clone().add(new THREE.Vector3(1, 0, 0)).project(cam);
    const ang = Math.atan2(-(b.y - a.y) * this.el.clientHeight, (b.x - a.x) * this.el.clientWidth) + Math.PI / 2;
    document.getElementById('rose').style.setProperty('--a', `${ang}rad`);
    if (cam.isOrthographicCamera) {
      const pxPerFt = this.el.clientHeight * (1 / (cam.top - cam.bottom)) * cam.zoom * (cam.view ? cam.view.fullHeight / cam.view.height : 1);
      const ft = [5, 10, 20, 40, 80].find(f => f * pxPerFt > 70) || 80;
      const sb = document.getElementById('scalebar');
      sb.querySelector('.bar').style.width = `${ft * pxPerFt}px`;
      sb.querySelector('span').textContent = `${ft}'-0"`;
    }
  }

  onResize() {
    const W = this.el.clientWidth, H = this.el.clientHeight;
    this.renderer.setSize(W, H);
    this.applyOffset(this.persp); this.applyOffset(this.ortho);
    this.dirty = true;
  }

  loop() {
    requestAnimationFrame(() => this.loop());
    if (this.tween) {
      const { cam, ctl, s0, s1, t0, dur } = this.tween;
      const k = Math.min(1, (performance.now() - t0) / dur), e = 1 - Math.pow(1 - k, 3);
      cam.position.lerpVectors(s0.pos, s1.pos, e); ctl.target.lerpVectors(s0.target, s1.target, e);
      cam.zoom = s0.zoom + (s1.zoom - s0.zoom) * e; cam.updateProjectionMatrix();
      if (k >= 1) this.tween = null;
      this.dirty = true;
    }
    const ctl = this.controls[this.camera === this.ortho ? 'ortho' : 'persp'];
    ctl.update();
    if (this.pointer && this.needsPick) { this.needsPick = false; this.setHover(this.pick(this.pointer), this.pointer); }
    if (this.dirty) {
      this.dirty = false;
      if (this.shadows) { this.renderer.shadowMap.needsUpdate = true; this.shadows = false; }
      // ponytail: ~1.4k draw calls; merge static furniture per material if phones struggle
      this.renderer.render(this.scene, this.camera);
      this.updateHud();
    }
  }
}

// Labels are drawn into canvases, so wait (briefly) for the web fonts first.
const fonts = ['700 40px "Plus Jakarta Sans"', '500 40px "JetBrains Mono"', '600 40px "JetBrains Mono"'].map(f => document.fonts.load(f));
Promise.race([Promise.all(fonts), new Promise(r => setTimeout(r, 2500))]).finally(() => { window.villa = new Villa(); });
