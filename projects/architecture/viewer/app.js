// =============================================================================
// BUDE HOME PLANS — ONE 3D PLAN VIEWER FOR EVERY HOUSE (Three.js r160)
// ?plan=<id> picks a house from plans.js and loads projects/<id>/plan.js. Every
// storey is generated from it: walls with real door and window openings, RCC
// columns, slabs, stairs, parapets, floor finishes, printed room labels and
// furniture. Everything that differs between houses (plinths, steps, paving,
// planting, dimensions, framing, the pitched roof) is data in plan.SITE; the
// viewer never branches on the plan id. World units are feet;
// plan (x, y) → world (x - SITE.center[0], height, y - SITE.center[1]).
// =============================================================================
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { PLANS } from './plans.js';

const query = new URLSearchParams(location.search);
const META = PLANS.find(p => p.id === query.get('plan')) || PLANS[0];
if (META.href) { location.replace(META.href); await new Promise(() => {}); }   // the homestead has its own viewer
// ponytail: switching plans reloads the page; in-place teardown only if reload speed ever matters
const P = await import(`../${META.id}/plan.js`);
const S = P.SIM ? await import(`../${META.id}/sim.js`) : null;   // simulations (the Simulate panel), only for plans that have them
const SV = P.SERVICES ? await import(`../${META.id}/services.js`) : null;   // plumbing and wiring models (the Services panel)

const { FFL, WALL_H, DOOR_H, SLAB, RAIL_H, PARAPET_H, COLUMN, LEVELS, SITE, roomById } = P;
const [CX, CY] = SITE.center;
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
  crisscross: { ft: 4, draw: (g, w, h) => {                         // pavers laid on the diagonal, both ways (1' diamonds)
    g.fillStyle = '#d6d6d6'; g.fillRect(0, 0, w, h); g.strokeStyle = '#a8a8a8'; g.lineWidth = 3;
    for (let i = -4; i <= 4; i++) { g.beginPath(); g.moveTo(i * w / 4, 0); g.lineTo(i * w / 4 + w, h); g.moveTo(i * w / 4, h); g.lineTo(i * w / 4 + w, 0); g.stroke(); }
  } },
  oxide: { ft: 8, draw: noiseTex(168, 18) },                        // red-oxide thinnai floor
  oxideLight: { ft: 8, draw: noiseTex(168, 18) },                   // cream oxide, the same polished lime finish, paler
  stone: { ft: 6, draw: gridTex('#cdcdcd', '#adadad', 2) },
  carpet: { ft: 4, draw: noiseTex(186, 22, 14000) },
  deck: { ft: 6, draw: plankTex(150, '#7d7d7d', 12), size: 512 },
  roof: { ft: 4, draw: gridTex('#e2e2e2', '#c6c6c6', 4) },          // 1' weathering tiles on the roof slab
  lawn: { ft: 6, draw: noiseTex(160, 46, 16000) },
  pebble: { ft: 3, draw: noiseTex(196, 90, 12000) },               // courtyard pebbles
  soft: { ft: 4, draw: (g, w, h) => { noiseTex(206, 26, 6000)(g, w, h); g.fillStyle = 'rgba(0,0,0,0.13)'; g.fillRect(0, h / 2 - 1, w, 2); g.fillRect(w / 2 - 1, 0, 2, h); } },   // rubber play tiles
  sand: { ft: 3, draw: noiseTex(226, 30, 9000) },
  athangudi: { ft: 2, draw: (g, w) => {                             // hand-made Athangudi tiles, 1' square: blue rounds at the
    const t = w / 2;                                                 // joints, a red-oxide flower in each tile (the one coloured finish)
    g.fillStyle = '#f2ede0'; g.fillRect(0, 0, w, w);
    for (const [x, y] of [[0, 0], [t, 0], [0, t], [t, t]]) {
      g.fillStyle = '#1f4f9c';
      for (const [cx, cy] of [[x, y], [x + t, y], [x, y + t], [x + t, y + t]]) { g.beginPath(); g.arc(cx, cy, t * 0.3, 0, 7); g.fill(); }
      g.fillStyle = '#a8402c';
      for (let k = 0; k < 4; k++) { const a = k * Math.PI / 2; g.beginPath(); g.ellipse(x + t / 2 + Math.cos(a) * t * 0.17, y + t / 2 + Math.sin(a) * t * 0.17, t * 0.17, t * 0.08, a, 0, 7); g.fill(); }
      g.fillStyle = '#d9a441'; g.beginPath(); g.arc(x + t / 2, y + t / 2, t * 0.07, 0, 7); g.fill();
      g.fillStyle = '#d6ccb6'; g.fillRect(x, y, t, 1.5); g.fillRect(x, y, 1.5, t);
    }
  } },
};
// Glazed 6" kitchen wall tiles in an Athangudi pattern: leaf-green petals and a brick-red bud on cream, four tiles to a flower.
FINISH.kitchenTile = { ft: 1, draw: (g, w) => {
  const t = w / 2;
  g.fillStyle = '#f7f1e2'; g.fillRect(0, 0, w, w);
  const petal = (x, y, a, r, c) => { g.fillStyle = c; g.beginPath(); g.ellipse(x + Math.cos(a) * r, y + Math.sin(a) * r, r, r * 0.36, a, 0, 7); g.fill(); };
  for (let k = 0; k < 4; k++) petal(t, t, Math.PI / 4 + k * Math.PI / 2, t * 0.42, '#7f9e88');
  for (const [x, y] of [[0, 0], [w, 0], [0, w], [w, w]]) {
    for (let k = 0; k < 4; k++) petal(x, y, k * Math.PI / 2, t * 0.3, '#e0c48d');
    g.fillStyle = '#bd6b4e'; g.beginPath(); g.arc(x, y, t * 0.17, 0, 7); g.fill();
  }
  g.fillStyle = '#bd6b4e'; g.beginPath(); g.arc(t, t, t * 0.15, 0, 7); g.fill();
  g.fillStyle = '#ddd3bd'; for (const q of [0, t]) { g.fillRect(q, 0, 2, w); g.fillRect(0, q, w, 2); }
} };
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
  plinth: std(0x505050, 0.9), ceiling: std(0x505050, 0.9), stepSide: std(0x6c6c6c, 0.9), stepTop: std(0xc9c9c9, 0.8),
  treadTop: std(0x9a9a9a, 0.7), treadSide: std(0x4a4a4a, 0.8),
  fabricDark: std(0x4a4a4a, 0.95), fabric: std(0x5f5f5f, 0.95),
  linen: std(0xf7f7f7, 0.9), linenGrey: std(0xdcdcdc, 0.9),
  woodDark: std(0x333333, 0.65), woodMid: std(0x7a7a7a, 0.7), woodLight: std(0xb2b2b2, 0.7),
  stone: std(0x1f1f1f, 0.3, 0.1), quartz: std(0xefefef, 0.3), cabinet: std(0xf1f1f1, 0.55),
  porcelain: std(0xffffff, 0.22), water: std(0xe1e1e1, 0.1),
  metal: std(0xc4c4c4, 0.35, 0.6), sheet: std(0x7f93a3, 0.45, 0.5, { side: THREE.DoubleSide }), brass: std(0xa6a6a6, 0.3, 0.75),
  brassIn: std(0xa6a6a6, 0.3, 0.75, { side: THREE.DoubleSide }),
  mirror: std(0xe0e0e0, 0.08, 0.9), screen: std(0x0d0d0d, 0.2),
  glass: std(0xcfcfcf, 0.05, 0, { transparent: true, opacity: 0.38, depthWrite: false }),
  rug: std(0xcfcfcf, 1), rugBorder: std(0xb4b4b4, 1),
  leaf: std(0x7c7c7c, 0.9, 0, { flatShading: true }), pot: std(0x3c3c3c, 0.8),
  palmLeaf: std(0xa9a9a9, 0.9, 0, { flatShading: true, side: THREE.DoubleSide }), trunk: std(0x7a7a7a, 0.95),
  carBody: std(0xf3f3f3, 0.25, 0.3), carGlass: std(0x1c1c1c, 0.1, 0.5), tyre: std(0x151515, 0.9),
  door: std(0x2d2d2d, 0.6), upvc: std(0xf2f2f2, 0.45), pillar: std(0xd6d6d6, 0.8), granite: std(0x555555, 0.7),
  showerFloor: std(0xa8a8a8, 0.8), carpetDark: std(0x8c8c8c, 1), threshold: std(0xdadada, 0.5),
  ground: std(0xe6e6e6, 1), roofEdge: std(0x242424, 0.8), gable: std(0x2f2f2f, 0.7),
  steel: std(0xc3c9cd, 0.3, 0.35), bloomRed: std(0x4a4a4a, 0.9),
  arc: basic(0x777777, { depthWrite: false, side: THREE.DoubleSide }), outline: basic(0x000000, { depthWrite: false, side: THREE.DoubleSide }), dim: basic(0x3d3d3d, { side: THREE.DoubleSide }),
  cadWhite: basic(0xffffff, { polygonOffset: true, polygonOffsetFactor: 1, polygonOffsetUnits: 1 }),
  cadBlack: basic(0x111111), cadLine: new THREE.LineBasicMaterial({ color: 0x111111 }),
};
// Roof kit: water tanks, solar panels (dark cells, light grid), evacuated tubes, soil, jali.
Object.assign(M, {
  tank: std(0x262626, 0.55), soil: std(0x575757, 1), pondWater: std(0x383838, 0.08, 0.3),
  tile: std(0x6e6e6e, 0.85, 0, { side: THREE.DoubleSide, map: canvasTexture(128, 128, (g, w, h) => {   // clay tiles: 1' courses, staggered joints
    g.fillStyle = '#ffffff'; g.fillRect(0, 0, w, h); g.fillStyle = '#b4b4b4';
    for (let i = 0; i < 4; i++) { g.fillRect(0, i * h / 4, w, 4); for (let x = (i % 2) * w / 8; x < w; x += w / 4) g.fillRect(x, i * h / 4, 2, h / 4); }
  }) }),
  mesh: std(0x5a5a5a, 0.7, 0.3, { transparent: true, opacity: 0.32, depthWrite: false, side: THREE.DoubleSide }),
  sand: std(0xffffff, 1, 0, { map: finish('sand') }), play: std(0x9a9a9a, 0.5),
  pv: std(0xffffff, 0.35, 0.2, { map: canvasTexture(120, 240, (g, w, h) => {
    g.fillStyle = '#1b1b1b'; g.fillRect(0, 0, w, h); g.fillStyle = '#5a5a5a';
    for (let i = 1; i < 6; i++) g.fillRect(i * w / 6 - 1, 0, 2, h);
    for (let i = 1; i < 12; i++) g.fillRect(0, i * h / 12 - 1, w, 2);
    g.strokeStyle = '#cfcfcf'; g.lineWidth = 6; g.strokeRect(0, 0, w, h);
  }) }),
  tubes: std(0xffffff, 0.3, 0.3, { map: canvasTexture(256, 64, (g, w, h) => {
    g.fillStyle = '#2b2b2b'; g.fillRect(0, 0, w, h); g.fillStyle = '#9a9a9a';
    for (let i = 0; i < 16; i++) g.fillRect(i * w / 16 + 3, 0, w / 16 - 6, h);
  }, false) }),
  jali: std(0x2e2e2e, 0.6, 0, { side: THREE.DoubleSide, alphaTest: 0.5, map: canvasTexture(128, 128, (g, w, h) => {
    g.fillStyle = '#fff'; g.fillRect(0, 0, w, h);
    g.globalCompositeOperation = 'destination-out';          // four-petal lattice: overlapping round cut-outs
    for (const [x, y] of [[w / 2, h / 2], [0, 0], [w, 0], [0, h], [w, h]]) { g.beginPath(); g.arc(x, y, w * 0.33, 0, 7); g.fill(); }
  }) }),
});
M.jali.map.repeat.set(4, 8);
M.jaliBox = [M.woodDark, M.woodDark, M.woodDark, M.woodDark, M.jali, M.jali];
M.walls = [M.wallSide, M.wallSide, M.wallTop, M.wallSide, M.wallSide, M.wallSide];
M.sillH = [M.wallSide, M.wallSide, basic(0xffffff, { map: windowTop(false) }), M.wallSide, M.wallSide, M.wallSide];
M.sillV = [M.wallSide, M.wallSide, basic(0xffffff, { map: windowTop(true) }), M.wallSide, M.wallSide, M.wallSide];
M.steps = [M.stepSide, M.stepSide, M.stepTop, M.stepSide, M.stepSide, M.stepSide];
M.treads = [M.treadSide, M.treadSide, M.treadTop, M.treadSide, M.treadSide, M.treadSide];
M.cadWalls = Array(6).fill(M.cadBlack);
M.cadSillH = [M.cadBlack, M.cadBlack, M.sillH[2], M.cadBlack, M.cadBlack, M.cadBlack];
M.cadSillV = [M.cadBlack, M.cadBlack, M.sillV[2], M.cadBlack, M.cadBlack, M.cadBlack];

// Outdoor look a plan can ask for (plan.js LOOK): a sky, country ground and the road in the street, back and walk views,
// softer light with tone mapping there, leafy trees. Plans without one keep the drafting-paper look everywhere.
const LOOK = P.LOOK;
if (LOOK) Object.assign(M, {
  canopy: std(0xffffff, 0.95, 0, { map: canvasTexture(256, 256, (g, w, h) => {      // a mass of small leaves, light over dark
    g.fillStyle = '#8f8f8f'; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 2600; i++) {
      const v = 120 + Math.round((i / 2600) * 95 + (rnd() - 0.5) * 60); g.fillStyle = `rgb(${v},${Math.min(255, v + 10)},${v - 14})`;
      g.beginPath(); g.ellipse(rnd() * w, rnd() * h, 5 + rnd() * 4, 2 + rnd() * 2, rnd() * 3.1, 0, 7); g.fill();
    }
  }) }),
  frond: std(0xffffff, 0.8, 0, { side: THREE.DoubleSide, alphaTest: 0.45, map: canvasTexture(512, 128, (g, w, h) => {   // a coconut frond: midrib and leaflets
    g.lineCap = 'round'; g.strokeStyle = '#f2f2c8'; g.lineWidth = 7; g.beginPath(); g.moveTo(0, h / 2); g.lineTo(w - 12, h / 2); g.stroke();
    for (let x = 26; x < w - 8; x += 9) for (const k of [-1, 1]) {
      const l = h * 0.47 * Math.min(1, 0.45 + x / 110) * Math.min(1, (w - x) / 120 + 0.3), v = 190 + Math.round(rnd() * 60);
      g.strokeStyle = `rgb(${v},${v},${v - 20})`; g.lineWidth = 5.5; g.beginPath(); g.moveTo(x, h / 2); g.lineTo(Math.min(w - 2, x + l * 0.55), h / 2 + k * l); g.stroke();
    }
  }, false) }),
});
// A tree crown lobe: one low-poly ball, or with a LOOK a cluster of lumpy, leafy ones
const lobeGeo = () => LOOK?.leafy ? cached('lobe', () => {
  const lump = seed => {
    const g = new THREE.IcosahedronGeometry(1, 2), a = g.attributes.position, uv = g.attributes.uv, v = new THREE.Vector3();
    for (let i = 0; i < a.count; i++) {
      v.fromBufferAttribute(a, i);
      const n = Math.sin(v.x * 5 + seed) * Math.sin(v.y * 6 + seed * 2) + 0.6 * Math.sin(v.z * 9 + seed * 3) * Math.cos(v.x * 8);
      v.multiplyScalar(1 + 0.09 * n); a.setXYZ(i, v.x, v.y, v.z); uv.setXY(i, uv.getX(i) * 4, uv.getY(i) * 2);
    }
    return g;
  };
  const parts = [lump(1).scale(0.72, 0.8, 0.72)];
  for (let i = 0; i < 9; i++) {                       // smaller lumps round the crown, biggest at the sides, a few on top
    const t = i * 2.39996, up = [-0.12, 0.2, -0.05, 0.5, 0.05, 0.62, -0.15, 0.3, 0.1][i], r = Math.sqrt(1 - up * up) * 0.62, k = 0.4 + (i % 3) * 0.05;
    parts.push(lump(i + 2).scale(k, k * 0.9, k).translate(Math.cos(t) * r, up, Math.sin(t) * r));
  }
  for (const g of parts) g.computeVertexNormals();
  const g = mergeGeometries(parts); g.computeBoundingSphere(); return g;
}) : cached('shrub', () => new THREE.IcosahedronGeometry(1, 1));
const farGeo = () => cached('farLobe', () => mergeGeometries([[0, 0, 0, 0.8], [0.45, 0.1, 0.2, 0.55], [-0.4, 0.2, 0.25, 0.55], [0, 0.4, -0.35, 0.5]]
  .map(([x, y, z, k]) => new THREE.IcosahedronGeometry(k, 1).scale(1, 0.85, 1).translate(x, y, z))));   // the far trees: four plain lumps
const crownMat = () => LOOK?.leafy ? M.canopy : M.leaf;

// Optional palette a plan can ship (plan.js THEME): recolour shared materials, tint floor finishes (the tint multiplies
// over the grey texture) and paint a dado band. Plans without one stay grey.
// Facade kit (plans with a FACADE): ledge stone, brick tiles, white frames, wood slats, a warm LED line. Textures are
// in feet (repeat 1/size), so the extruded panels' shape coordinates map straight onto them.
Object.assign(M, {
  cladStone: std(0xffffff, 0.85, 0, { map: (() => { const t = canvasTexture(256, 256, (g, w, h) => {   // grey ledge stone: 4' tile of thin courses
    g.fillStyle = '#8f8f8a'; g.fillRect(0, 0, w, h);
    let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    for (let y = 0; y < h; y += 16) for (let x = -rnd() * 60; x < w; ) { const l = 30 + rnd() * 70, v = 110 + rnd() * 70 | 0;
      g.fillStyle = `rgb(${v},${v},${v - 6})`; g.fillRect(x, y + 1, l - 2, 13); x += l; }
  }); t.repeat.set(0.25, 0.25); return t; })() }),
  brick: std(0xffffff, 0.9, 0, { map: (() => { const t = canvasTexture(128, 128, (g, w, h) => {   // terracotta brick tiles: 2' tile, 9" × 3" bricks
    g.fillStyle = '#e9e2d6'; g.fillRect(0, 0, w, h);
    for (let r = 0; r < 8; r++) for (let x = (r % 2) * -24; x < w; x += 48) { g.fillStyle = r % 3 ? '#b05a36' : '#9c4a2b'; g.fillRect(x + 2, r * 16 + 2, 44, 12); }
  }); t.repeat.set(0.5, 0.5); return t; })() }),
  frame: std(0xffffff, 0.6), led: std(0xffd59a, 0.4, 0, { emissive: 0xffb04a, emissiveIntensity: 1.4 }),
  slat: std(0x9a6a3c, 0.6), darkSteel: std(0x2a2a2a, 0.45, 0.5),
});
const THEME = P.THEME || {};
for (const [k, hex] of Object.entries(THEME.colors || {})) M[k].color.setHex(hex);
if (LOOK) { M.mirror.setValues({ color: 0xc3d3d8, metalness: 0.15, roughness: 0.12 });   // nothing to reflect here, so a metal mirror draws black
  M.canopy.color.copy(M.leaf.color).multiplyScalar(1.6); M.frond.color.copy(M.palmLeaf.color).multiplyScalar(1.1); }
const finishMat = (key, rough) => std(THEME.floors?.[key] ?? 0xffffff, rough, 0, { map: finish(key) });
if (THEME.dado) {
  const d = std(THEME.dado.color, 0.92);
  M.dado = [d, d, M.wallTop, d, d, d];
  M.dadoSillH = [d, d, M.sillH[2], d, d, d];
  M.dadoSillV = [d, d, M.sillV[2], d, d, d];
}

/* =================================================================== art == */
// Chettinad art for themed plans: kolam, wall paintings, elephant and peacock statues and reliefs.
Object.assign(M, {
  nicheIn: std(0x8e3424, 0.9), statue: std(0xf1ede4, 0.65), slate: std(0x6e7787, 0.8), gold: std(0xd4a640, 0.35, 0.7), caparison: std(0xa8232b, 0.8),
  peacockBlue: std(0x1a5bb5, 0.45, 0.1), peacockGreen: std(0x2f8f5b, 0.6, 0, { side: THREE.DoubleSide }),
  fanBack: std(0x1f6b4a, 0.75, 0, { side: THREE.DoubleSide }),
  kolam: std(0xffffff, 0.9, 0, { alphaTest: 0.5, map: canvasTexture(256, 256, (g, w) => {   // white lines on a red-oxide round
    g.fillStyle = '#8e3424'; g.beginPath(); g.arc(w / 2, w / 2, w / 2, 0, 7); g.fill(); g.clip();   // nothing spills past the round
    drawKolam(g, w, '#ffffff');
  }, false) }),
});

// Pulli kolam: a 5 × 5 dot grid, a diamond round every other dot, eight petals round the centre, a ring to close it.
function drawKolam(g, s, ink) {
  const n = 5, d = s / (n + 1), c = s / 2;
  g.strokeStyle = g.fillStyle = ink; g.lineWidth = s / 80; g.lineCap = g.lineJoin = 'round';
  for (let i = 1; i <= n; i++) for (let j = 1; j <= n; j++) {
    const x = i * d, y = j * d;
    g.beginPath(); g.arc(x, y, s / 110, 0, 7); g.fill();
    if ((i + j) % 2) continue;
    g.beginPath(); g.moveTo(x, y - d * 0.7); g.lineTo(x + d * 0.7, y); g.lineTo(x, y + d * 0.7); g.lineTo(x - d * 0.7, y); g.closePath(); g.stroke();
  }
  for (let k = 0; k < 8; k++) { const a = k * Math.PI / 4; g.beginPath(); g.ellipse(c + Math.cos(a) * d * 1.55, c + Math.sin(a) * d * 1.55, d * 0.85, d * 0.38, a, 0, 7); g.stroke(); }
  g.beginPath(); g.arc(c, c, c - g.lineWidth, 0, 7); g.stroke();
}
const frameBand = (g, W, H, color, k = 0.06) => {
  const b = Math.min(W, H) * k;
  g.fillStyle = color; g.fillRect(0, 0, W, b); g.fillRect(0, H - b, W, b); g.fillRect(0, 0, b, H); g.fillRect(W - b, 0, b, H);
  return b;
};
// Elephant in profile, feet at (x, y), facing dir (±1); s = body length in px (drawn in a 100-unit box).
function drawElephant2D(g, x, y, s, dir) {
  g.save(); g.translate(x, y); g.scale(dir * s / 100, s / 100);
  g.fillStyle = g.strokeStyle = '#5d6b80'; g.lineCap = 'round';
  g.beginPath(); g.ellipse(0, -40, 42, 25, 0, 0, 7); g.fill();                                  // body
  for (const lx of [-28, -12, 14, 28]) g.fillRect(lx - 6, -30, 12, 30);                          // legs
  g.beginPath(); g.ellipse(42, -48, 17, 18, 0, 0, 7); g.fill();                                  // head
  g.lineWidth = 9; g.beginPath(); g.moveTo(54, -42); g.quadraticCurveTo(66, -20, 58, -6); g.quadraticCurveTo(54, 0, 62, -4); g.stroke();   // trunk
  g.fillStyle = '#4b576a'; g.beginPath(); g.ellipse(34, -48, 9, 13, 0, 0, 7); g.fill();           // ear
  g.strokeStyle = '#f4efe2'; g.lineWidth = 3; g.beginPath(); g.moveTo(52, -34); g.quadraticCurveTo(60, -28, 64, -32); g.stroke();   // tusk
  g.fillStyle = '#a8232b'; g.fillRect(-22, -66, 40, 32);                                         // caparison
  g.fillStyle = '#d4a640'; g.fillRect(-22, -36, 40, 4);
  for (let i = -19; i < 18; i += 6) { g.beginPath(); g.arc(i, -30, 2, 0, 7); g.fill(); }        // gold fringe
  g.beginPath(); g.ellipse(48, -56, 5, 9, 0, 0, 7); g.fill();                                    // forehead plate
  g.restore();
}
// Peacock displaying, feet at (x, y), fan of radius s raised behind it.
function drawPeacock2D(g, x, y, s) {
  g.save(); g.translate(x, y);
  const cy = -s * 0.45;
  g.fillStyle = '#1f6b4a'; g.beginPath(); g.moveTo(0, cy); g.arc(0, cy, s, Math.PI * 1.05, Math.PI * 1.95); g.closePath(); g.fill();
  for (let i = 0; i <= 14; i++) {
    const a = Math.PI * (1.08 + i * 0.84 / 14), ex = Math.cos(a) * s * 0.86, ey = cy + Math.sin(a) * s * 0.86;
    g.strokeStyle = '#2f8f5b'; g.lineWidth = s / 40; g.beginPath(); g.moveTo(0, cy); g.lineTo(Math.cos(a) * s * 0.95, cy + Math.sin(a) * s * 0.95); g.stroke();
    for (const [r, col] of [[0.09, '#d4a640'], [0.06, '#1a5bb5'], [0.025, '#0d1b3a']]) { g.fillStyle = col; g.beginPath(); g.arc(ex, ey, s * r, 0, 7); g.fill(); }
  }
  g.fillStyle = '#1a5bb5';
  g.beginPath(); g.ellipse(0, cy + s * 0.05, s * 0.16, s * 0.24, 0, 0, 7); g.fill();               // body
  g.beginPath(); g.ellipse(s * 0.05, cy - s * 0.3, s * 0.05, s * 0.16, 0.15, 0, 7); g.fill();       // neck
  g.beginPath(); g.arc(s * 0.08, cy - s * 0.46, s * 0.06, 0, 7); g.fill();                          // head
  g.fillStyle = '#d4a640';
  for (const dx of [-0.03, 0.02, 0.07]) { g.beginPath(); g.arc(s * (0.08 + dx), cy - s * 0.58, s * 0.015, 0, 7); g.fill(); }   // crest
  g.beginPath(); g.moveTo(s * 0.13, cy - s * 0.47); g.lineTo(s * 0.2, cy - s * 0.44); g.lineTo(s * 0.13, cy - s * 0.42); g.fill();   // beak
  g.strokeStyle = '#8a7a5a'; g.lineWidth = s / 60;
  for (const dx of [-0.05, 0.05]) { g.beginPath(); g.moveTo(s * dx, cy + s * 0.25); g.lineTo(s * dx, 0); g.stroke(); }   // legs
  g.restore();
}
// Wall paintings, drawn to the mural's own proportions.
const ART = {
  kolam(g, W, H) {                                     // white kolam on red oxide
    g.fillStyle = '#9c3a26'; g.fillRect(0, 0, W, H);
    const b = frameBand(g, W, H, '#1f4f9c'), s = Math.min(W, H) - 4 * b;
    g.save(); g.translate((W - s) / 2, (H - s) / 2); drawKolam(g, s, '#f6f1e4'); g.restore();
  },
  tanjore(g, W, H) {                                   // gold arch on deep red, gems, a brass lamp on a lotus (no figure)
    g.fillStyle = '#1f6b3a'; g.fillRect(0, 0, W, H);
    const b = Math.min(W, H) * 0.1, aw = W - 2 * b, top = b + aw / 2, i = b * 0.6;
    const arch = (inset, color) => {
      g.fillStyle = color; g.beginPath(); g.moveTo(b + inset, H - b - inset); g.lineTo(b + inset, top);
      g.arc(W / 2, top, aw / 2 - inset, Math.PI, 0); g.lineTo(W - b - inset, H - b - inset); g.closePath(); g.fill();
    };
    arch(0, '#d4a640'); arch(i, '#8e1c1c');
    for (let k = 0; k <= 12; k++) {
      const a = Math.PI + k * Math.PI / 12;
      g.fillStyle = k % 2 ? '#2f8f5b' : '#c0262d';
      g.beginPath(); g.arc(W / 2 + Math.cos(a) * (aw / 2 - i / 2), top + Math.sin(a) * (aw / 2 - i / 2), i * 0.3, 0, 7); g.fill();
    }
    const cx = W / 2, by = H - b - i * 1.6, u = aw / 10;
    g.fillStyle = '#e58fa6';
    for (let k = -2; k <= 2; k++) { g.beginPath(); g.ellipse(cx + k * u * 0.8, by, u * 0.5, u * 1.1, k * 0.35, 0, 7); g.fill(); }
    g.fillStyle = '#d4a640'; g.fillRect(cx - u * 0.25, by - u * 5, u * 0.5, u * 4.5);
    g.beginPath(); g.ellipse(cx, by - u * 0.6, u * 1.6, u * 0.5, 0, 0, 7); g.fill();
    g.beginPath(); g.ellipse(cx, by - u * 5, u * 1.3, u * 0.45, 0, 0, Math.PI); g.fill();
    g.fillStyle = '#ffb02e'; g.beginPath(); g.ellipse(cx, by - u * 5.8, u * 0.3, u * 0.7, 0, 0, 7); g.fill();
  },
  chettinad(g, W, H) {                                 // lime fresco: blue scalloped border, medallion, vines
    g.fillStyle = '#f3ecd9'; g.fillRect(0, 0, W, H);
    const b = frameBand(g, W, H, '#1f4f9c', 0.08), cx = W / 2, cy = H / 2, r = Math.min(W, H) * 0.28;
    g.fillStyle = '#f3ecd9';
    for (let x = b; x < W - b; x += b) { g.beginPath(); g.arc(x + b / 2, b, b / 2, 0, Math.PI); g.fill(); g.beginPath(); g.arc(x + b / 2, H - b, b / 2, Math.PI, 0); g.fill(); }
    g.fillStyle = '#1f4f9c'; g.beginPath(); g.arc(cx, cy, r, 0, 7); g.fill();
    g.fillStyle = '#a8402c';
    for (let k = 0; k < 8; k++) { const a = k * Math.PI / 4; g.beginPath(); g.ellipse(cx + Math.cos(a) * r * 0.55, cy + Math.sin(a) * r * 0.55, r * 0.38, r * 0.16, a, 0, 7); g.fill(); }
    g.fillStyle = '#d9a441'; g.beginPath(); g.arc(cx, cy, r * 0.22, 0, 7); g.fill();
    for (const sx of [-1, 1]) {
      const vx = cx + sx * r * 1.6;
      g.strokeStyle = '#3f7d3a'; g.lineWidth = r / 12;
      g.beginPath(); g.moveTo(vx, cy + r); g.bezierCurveTo(vx + sx * r * 0.5, cy + r * 0.3, vx - sx * r * 0.5, cy - r * 0.3, vx, cy - r); g.stroke();
      for (const k of [-0.7, 0, 0.7]) {
        g.fillStyle = '#3f7d3a'; g.beginPath(); g.ellipse(vx + sx * r * 0.25, cy + k * r, r * 0.2, r * 0.08, sx * 0.6, 0, 7); g.fill();
        g.fillStyle = '#c0262d'; g.beginPath(); g.arc(vx - sx * r * 0.15, cy + k * r - r * 0.2, r * 0.1, 0, 7); g.fill();
      }
    }
  },
  peacock(g, W, H) {
    g.fillStyle = '#f1e6c8'; g.fillRect(0, 0, W, H);
    const b = frameBand(g, W, H, '#1f4f9c');
    drawPeacock2D(g, W / 2, H - b * 1.6, Math.min(W * 0.4, H * 0.62));
  },
  elephant(g, W, H) {                                  // a procession, as many as the width takes
    g.fillStyle = '#e9dcc0'; g.fillRect(0, 0, W, H);
    const b = frameBand(g, W, H, '#a8232b'), n = Math.max(1, Math.round(W / H * 0.9));
    const s = Math.min((W - 2 * b) / n * 0.62, (H - 2 * b) * 0.85);
    for (let i = 0; i < n; i++) drawElephant2D(g, b + (i + 0.5) * (W - 2 * b) / n - s * 0.08, H - b * 1.4, s, 1);
  },
};
const muralMat = (art, w, h) => cached(`mural|${art}|${w}|${h}`, () =>
  std(0xffffff, 0.8, 0, { map: canvasTexture(Math.round(w * 96), Math.round(h * 96), ART[art], false) }));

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
const BOX6 = new THREE.BoxGeometry(1, 1, 1).translate(0, 0.5, 0);        // base at y = 0, one draw group per face
// The same box with its faces in two draw groups, the four sides + bottom (material 0) and the top (material 2):
// walls, steps and treads differ only on top, so each costs 2 draw calls instead of 6.
const UNIT_BOX = BOX6.clone();
UNIT_BOX.setIndex([0, 1, 3, 4, 5, 2].flatMap(f => [...BOX6.index.array.slice(f * 6, f * 6 + 6)]));
UNIT_BOX.clearGroups(); UNIT_BOX.addGroup(0, 30, 0); UNIT_BOX.addGroup(30, 6, 2);
// A wall box with some side faces painted (BoxGeometry's face order: 0 +x, 1 -x, 4 +z, 5 -z): plain sides are material 0,
// painted faces material 1, the top material 2. UNIT_BOX draws all its sides in one group, so it can't paint one face.
const paintedBox = faces => faces.length ? cached(`paint${[...faces].sort()}`, () => {
  const g = BOX6.clone(), plain = [0, 1, 3, 4, 5].filter(f => !faces.includes(f)), painted = [0, 1, 3, 4, 5].filter(f => faces.includes(f));
  g.setIndex([...plain, ...painted, 2].flatMap(f => [...BOX6.index.array.slice(f * 6, f * 6 + 6)]));
  g.clearGroups(); g.addGroup(0, plain.length * 6, 0); g.addGroup(plain.length * 6, painted.length * 6, 1); g.addGroup(30, 6, 2);
  return g;
}) : UNIT_BOX;
// A slab whose soffit (material 1) is the ceiling of the floor below; the rest is material 0.
const SLAB_BOX = BOX6.clone();
SLAB_BOX.setIndex([0, 1, 2, 4, 5, 3].flatMap(f => [...BOX6.index.array.slice(f * 6, f * 6 + 6)]));
SLAB_BOX.clearGroups(); SLAB_BOX.addGroup(0, 30, 0); SLAB_BOX.addGroup(30, 6, 1);
// A box whose texture keeps its size: `ft` feet to a repeat on the top and the sides.
const tiledBox = (w, h, d, ft) => cached(`t${w}|${h}|${d}|${ft}`, () => {
  const g = new THREE.BoxGeometry(w, h, d).translate(0, h / 2, 0), uv = g.attributes.uv;
  [[d, h], [d, h], [w, d], [w, d], [w, h], [w, h]].forEach(([a, b], f) => { for (let i = f * 4; i < f * 4 + 4; i++) uv.setXY(i, uv.getX(i) * a / ft, uv.getY(i) * b / ft); });
  return g;
});
// One panel of wall tiles as a unit box, its pattern running on from the wall's own origin, so panels round a window line up.
const tilePanel = (x0, x1, y0, y1, ft) => cached(`tp${x0}|${x1}|${y0}|${y1}|${ft}`, () => {
  const g = BOX6.clone(), uv = g.attributes.uv;
  for (let i = 0; i < uv.count; i++) uv.setXY(i, (x0 + uv.getX(i) * (x1 - x0)) / ft, (y0 + uv.getY(i) * (y1 - y0)) / ft);
  return g;
});
// A framed (shaker) cabinet door in colour `c`: the raised frame is drawn, so a door is one mesh.
const doorMat = c => cached(`door${c}`, () => std(c, 0.5, 0, { map: canvasTexture(128, 256, (g, w, h) => {
  g.fillStyle = '#ffffff'; g.fillRect(0, 0, w, h);
  g.fillStyle = '#ececec'; g.fillRect(22, 24, w - 44, h - 48);
  g.fillStyle = '#b9b9b9'; g.fillRect(22, 24, w - 44, 4); g.fillRect(22, 24, 3, h - 48);
  g.strokeStyle = '#a9a9a9'; g.lineWidth = 3; g.strokeRect(0, 0, w, h);
}, false) }));
const UNIT_CYL = new THREE.CylinderGeometry(1, 1, 1, 20).translate(0, 0.5, 0), UNIT_BELL = new THREE.CylinderGeometry(0.25, 0.55, 1, 10).translate(0, 0.5, 0);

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
const CUTS = LEVELS.map(() => []);   // one list per storey
let cutLevel = 0;                  // storey the builders are adding to
function tall(g, w, h, d, x, y0, z, mat, geo = UNIT_BOX) {
  const m = add(g, geo, mat, x, y0, z);
  m.scale.set(w, h, d);
  CUTS[cutLevel].push({ m, y0, y1: y0 + h });
  return m;
}

const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const fmtHour = h => `${((Math.floor(h) + 11) % 12) + 1}:${h % 1 ? '30' : '00'} ${h < 12 ? 'am' : 'pm'}`;
const esc = t => String(t).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);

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

// Elephant in profile along x, facing f (±1), feet at y = 0: raised trunk, tusks, red caparison, gold forehead plate.
// Mirrored by f in the geometry itself, never by a negative scale (the merge bakes matrices and would turn it inside out).
function elephantFig(g, f, mat) {
  const sph = cached('sph', () => new THREE.SphereGeometry(1, 20, 14));
  const blob = (x, y, z, rx, ry, rz, m = mat) => add(g, sph, m, x * f, y, z).scale.set(rx, ry, rz);
  blob(0, 2.0, 0, 1.5, 1.0, 0.85);                                          // body
  blob(1.45, 2.35, 0, 0.62, 0.66, 0.6);                                     // head
  for (const s of [-1, 1]) blob(1.1, 2.4, s * 0.62, 0.45, 0.62, 0.08);      // ears
  for (const x of [-0.95, 0.95]) for (const s of [-1, 1]) cyl(g, 0.3, 0.27, 1.45, x * f, 0, s * 0.45, mat, 14);
  add(g, cached('trunk' + f, () => new THREE.TubeGeometry(new THREE.CatmullRomCurve3(
    [[1.9, 2.25], [2.15, 1.7], [2.2, 1.1], [2.4, 0.8], [2.65, 1.1]].map(([x, y]) => new THREE.Vector3(x * f, y, 0))), 24, 0.15, 10)), mat);
  for (const s of [-1, 1]) add(g, cached('tusk' + f, () => new THREE.ConeGeometry(0.07, 0.65, 10).rotateZ(-f * 1.9)), M.statue, 1.95 * f, 1.85, s * 0.24);
  box(g, 1.5, 1.15, 1.78, -0.1 * f, 1.9, 0, M.caparison);                   // caparison over the back
  box(g, 1.6, 0.14, 1.84, -0.1 * f, 1.85, 0, M.gold);                       // its gold fringe
  blob(2.02, 2.3, 0, 0.07, 0.5, 0.32, M.gold);                              // nettipattam
  cyl(g, 0.05, 0.05, 0.8, -1.5 * f, 1.3, 0, mat, 8);                        // tail
}
// Peacock in profile along x, facing f, feet at y = 0, its fan raised behind it (fan back at z = -0.3).
function peacockFig(g, f) {
  const cx = -0.15, cy = 1.25, R = 2.2, sph = cached('sph', () => new THREE.SphereGeometry(1, 20, 14));
  add(g, cached('fan', () => new THREE.CircleGeometry(R, 40, 12 * DEG, 156 * DEG)), M.fanBack, cx * f, cy, -0.3);
  const feather = cached('feather', () => new THREE.BoxGeometry(0.14, R - 0.1, 0.04).translate(0, (R - 0.1) / 2, 0));
  const disc = cached('disc', () => new THREE.CylinderGeometry(1, 1, 0.03, 18).rotateX(Math.PI / 2));
  for (let i = 0; i < 15; i++) {
    const a = (14 + i * 152 / 14) * DEG, x = cx * f + Math.cos(a) * (R - 0.25), y = cy + Math.sin(a) * (R - 0.25);
    add(g, feather, M.peacockGreen, cx * f, cy, -0.25).rotation.z = a - Math.PI / 2;
    for (const [r, m, z] of [[0.2, M.gold, -0.22], [0.12, M.peacockBlue, -0.2], [0.05, M.screen, -0.18]]) add(g, disc, m, x, y, z).scale.set(r, r, 1);
  }
  add(g, sph, M.peacockBlue, 0.05 * f, 1.15, 0).scale.set(0.6, 0.42, 0.35);                         // body
  add(g, cached('neck', () => new THREE.CylinderGeometry(0.1, 0.14, 0.85, 12)), M.peacockBlue, 0.42 * f, 1.85, 0).rotation.z = -0.35 * f;
  add(g, sph, M.peacockBlue, 0.6 * f, 2.3, 0).scale.setScalar(0.16);                                // head
  add(g, cached('beak' + f, () => new THREE.ConeGeometry(0.05, 0.22, 8).rotateZ(-f * Math.PI / 2)), M.gold, 0.8 * f, 2.27, 0);
  for (const dx of [-0.06, 0, 0.06]) {                                                               // crest
    cyl(g, 0.012, 0.012, 0.22, (0.58 + dx) * f, 2.42, 0, M.gold, 6);
    add(g, sph, M.gold, (0.58 + dx) * f, 2.66, 0).scale.setScalar(0.04);
  }
  for (const s of [-1, 1]) cyl(g, 0.035, 0.035, 0.8, 0.05 * f, 0, s * 0.1, M.metal, 6);              // legs
}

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
  tvUnit(g, { w = 7, soundbar = false, storage = false }) {
    rbox(g, w, 1.5, 1.5, 0.05, 0, 0.2, 0, M.woodDark);
    tall(g, w * 0.72, 2.9, 0.12, 0, 3.0, -0.62, M.screen);
    if (soundbar) rbox(g, w * 0.6, 0.25, 0.35, 0.05, 0, 1.72, -0.1, M.screen);
    if (storage) {
      // drawers across the top of the console, shutters below, and a wall cabinet over the screen
      box(g, w - 0.2, 0.04, 0.04, 0, 1.15, 0.77, M.linenGrey);
      const n = Math.max(2, Math.round(w / 1.6));
      for (let i = 1; i < n; i++) tall(g, 0.04, 1.3, 0.04, -w / 2 + i * w / n, 0.3, 0.77, M.linenGrey);
      tall(g, w, 1.2, 1.2, 0, 6.2, -0.15, M.woodDark);
      for (let i = 1; i < n; i++) tall(g, 0.04, 1.0, 0.04, -w / 2 + i * w / n, 6.3, 0.47, M.linenGrey);
    }
  },
  wardrobe(g, { len, d = 2, h = 7.5 }) {
    tall(g, len, h, d, 0, 0, 0, M.woodDark);
    const n = Math.max(2, Math.round(len / 2.2));
    for (let i = 1; i < n; i++) tall(g, 0.05, h - 0.4, 0.05, -len / 2 + i * len / n, 0.2, d / 2 + 0.02, M.linenGrey);
  },
  // A row of cabinet doors from x = a to b, `n` of them, their backs at z: `drawers` splits each into three, brass pulls.
  _doors(g, { a, b, n, y0, h, z, color, drawers = false, low = false }) {
    const w = (b - a) / n, mat = doorMat(color);
    for (let i = 0; i < n; i++) {
      const x = a + (i + 0.5) * w, rows = drawers ? 3 : 1, dh = h / rows;
      for (let k = 0; k < rows; k++) {
        tall(g, w - 0.04, dh - 0.04, 0.06, x, y0 + k * dh + 0.02, z + 0.03, mat);
        if (drawers) box(g, 0.45, 0.05, 0.07, x, y0 + (k + 0.72) * dh, z + 0.09, M.brass);
        else tall(g, 0.05, 0.4, 0.07, x + (i % 2 ? -1 : 1) * (w / 2 - 0.16), low ? y0 + 0.2 : y0 + h - 0.65, z + 0.09, M.brass);
      }
    }
  },
  counter(g, { len, d = 2, sink = [], hob = [], upper = false, color, fronts, hoods = true }) {
    if (fronts) {                                       // coloured fronts over a dark toe-kick (plan.js FITTED)
      box(g, len, 0.35, d - 0.4, 0, 0, -0.2, M.stone);
      box(g, len, 2.45, d - 0.12, 0, 0.35, -0.06, cached(`carcass${color}`, () => std(color, 0.55)));
      for (const [a, b, n, drawers] of fronts) F._doors(g, { a, b, n, drawers, y0: 0.35, h: 2.4, z: d / 2 - 0.12, color });
    } else box(g, len, 2.8, d - 0.12, 0, 0, -0.06, M.cabinet);
    box(g, len, 0.14, d, 0, 2.8, 0, M.stone);
    for (const s of sink) { box(g, 1.9, 0.02, 1.3, s, 2.94, 0.08, M.metal); cyl(g, 0.05, 0.05, 1.0, s, 2.94, -d / 2 + 0.25, M.metal); }
    for (const h of hob) {
      box(g, 2.1, 0.02, 1.6, h, 2.94, 0.05, M.screen); burners(g, h, 2.96, 0.05);
      if (hoods) tall(g, 2.6, 1.8, 1.8, h, 5.4, -d / 2 + 0.9, M.metal);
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
  // bench: a bench on the -z (wall) side instead of chairs, and one end chair, so the table sits close to a wall
  diningTable(g, { len = 8.5, wid = 3.8, bench = false }) {
    rbox(g, len, 0.16, wid, 0.06, 0, 2.3, 0, M.woodDark);
    for (const s of [-1, 1]) box(g, 0.35, 2.3, wid - 0.9, s * (len / 2 - 1.2), 0, 0, M.woodDark);
    const xs = len < 6.5 ? [-len / 4, len / 4] : [-len / 3, 0, len / 3];
    for (const x of xs) { chair(g, x, wid / 2 + 0.55, Math.PI); if (!bench) chair(g, x, -wid / 2 - 0.55, 0); }
    if (bench) {
      const z = -wid / 2 - 0.35;
      rbox(g, len - 0.6, 0.14, 1.1, 0.04, 0, 1.4, z, M.woodDark);
      for (const s of [-1, 1]) box(g, 0.14, 1.4, 0.9, s * (len / 2 - 0.7), 0, z, M.woodDark);
      chair(g, len / 2 + 0.6, 0, -Math.PI / 2);
    } else { chair(g, len / 2 + 0.6, 0, -Math.PI / 2); chair(g, -len / 2 - 0.6, 0, Math.PI / 2); }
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
  urinal(g) { rbox(g, 1.2, 1.8, 1.0, 0.3, 0, 1.1, 0, M.porcelain); },   // wall-hung, rim at 2' (wall behind, -z)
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
  glassScreen(g, { len = 3.5, h = 6.8 }) {              // frameless fixed glass shower screen on a low steel channel, centred
    box(g, len, 0.05, 0.12, 0, 0, 0, M.metal);
    tall(g, len, h, 0.05, 0, 0.05, 0, M.glass);
    box(g, 0.05, 0.05, 1.2, len / 2 - 0.05, h - 0.1, -0.6, M.metal);   // the stay bar back to the wet wall side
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
  shoeCabinet(g, { w = 6, d = 1.4, louvred = false }) {
    if (!louvred) { rbox(g, w, 3.2, d, 0.04, 0, 0.3, 0, M.cabinet); return; }
    box(g, w, 0.3, d - 0.1, 0, 0, 0, M.granite);          // outdoors: a granite kerb, louvred doors so shoes dry, a granite top to sit a bag on
    box(g, w, 2.6, d - 0.1, 0, 0.3, -0.05, M.woodMid); box(g, w + 0.1, 0.12, d + 0.05, 0, 2.9, 0, M.stone);
    for (let y = 0.45; y < 2.75; y += 0.22) for (const s of [-1, 1]) box(g, w / 2 - 0.25, 0.1, 0.1, s * w / 4, y, d / 2 - 0.08, M.woodDark);
  },
  // Dressing table against a wall (-z): a slim top with a drawer, a tall mirror; a stool tucked under it where it is deep enough
  dressingTable(g, { w = 3, d = 1.4, stool: seat = true }) {
    box(g, w, 0.5, d, 0, 2.0, 0, M.woodMid); box(g, w - 0.2, 0.38, 0.04, 0, 2.06, d / 2 + 0.02, M.woodLight);
    for (const s of [-1, 1]) for (const z of d > 1 ? [-1, 1] : [1]) box(g, 0.14, 2.0, 0.14, s * (w / 2 - 0.12), 0, z * (d / 2 - 0.12), M.woodDark);
    tall(g, w * 0.62, 3.1, 0.08, 0, 2.8, -d / 2 + 0.06, M.woodDark); tall(g, w * 0.62 - 0.2, 2.9, 0.04, 0, 2.9, -d / 2 + 0.12, M.mirror);
    for (const [x, h] of [[-w * 0.36, 0.5], [-w * 0.28, 0.35], [w * 0.36, 0.42]]) cyl(g, 0.09, 0.1, h, x, 2.5, -0.1, x > 0 ? M.brass : M.porcelain, 12);
    if (seat) { rbox(g, 1.5, 0.25, 1.1, 0.08, 0, 1.3, d / 2 - 0.1, M.fabric); for (const sx of [-1, 1]) for (const sz of [-1, 1]) box(g, 0.1, 1.3, 0.1, sx * 0.62, 0, d / 2 - 0.1 + sz * 0.42, M.woodDark); }
  },
  // Lamp niche (maadam) in the wall (-z) beside a door: a small arched recess in a plaster frame, a brass oil lamp burning in it
  lampNiche(g, { w = 1.1, h = 1.6, y0 = 4.2 }) {
    const arch = (W, H) => { const s = new THREE.Shape(); s.moveTo(-W / 2, 0); s.lineTo(W / 2, 0); s.lineTo(W / 2, H - W / 2); s.absarc(0, H - W / 2, W / 2, 0, Math.PI); s.lineTo(-W / 2, 0); return s; };
    const frame = arch(w + 0.36, h + 0.3); frame.holes.push(arch(w, h));
    add(g, cached(`niche${w}|${h}`, () => new THREE.ExtrudeGeometry(frame, { depth: 0.16, bevelEnabled: false })), M.stepSide, 0, y0 - 0.05, 0);
    add(g, cached(`nicheIn${w}|${h}`, () => new THREE.ShapeGeometry(arch(w, h))), M.nicheIn, 0, y0 - 0.02, 0.02).castShadow = false;
    box(g, w + 0.5, 0.1, 0.42, 0, y0 - 0.1, 0.2, M.granite);
    cyl(g, 0.2, 0.24, 0.08, 0, y0, 0.2, M.brass, 18); cyl(g, 0.04, 0.05, 0.35, 0, y0 + 0.08, 0.2, M.brass, 8); cyl(g, 0.22, 0.1, 0.12, 0, y0 + 0.42, 0.2, M.brass, 18);
    cyl(g, 0, 0.05, 0.2, 0, y0 + 0.54, 0.2, M.led, 8);
  },
  // Four stainless hooks cast into the slab for an oonjal, on their plates; the swing itself hangs only when it's wanted
  oonjalHooks(g, { w = 4.6, d = 1.4 }) {
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
      const x = sx * w / 2, z = sz * d / 2;
      cyl(g, 0.22, 0.22, 0.06, x, WALL_H - 0.08, z, M.metal, 16); cyl(g, 0.04, 0.04, 0.2, x, WALL_H - 0.28, z, M.metal, 8);
      add(g, cached('hookRing', () => new THREE.TorusGeometry(0.13, 0.035, 8, 18)), M.metal, x, WALL_H - 0.4, z);
    }
  },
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
  gate(g, { w = 12, h = 4.5, slats = false }) {        // slats: black steel with vertical flat bars, wood-look slats set in, a wicket gate
    const mat = slats ? M.darkSteel : M.door;
    for (const y of [0.3, h - 0.3]) box(g, w, 0.14, 0.14, 0, y, 0, mat);
    for (let x = -w / 2; x <= w / 2 + 0.01; x += 0.45) box(g, 0.07, h - 0.6, 0.07, x, 0.3, 0, mat);
    if (slats) { for (const y of [h * 0.35, h * 0.55, h * 0.75]) box(g, w - 0.4, 0.5, 0.1, 0, y, 0.08, M.slat); box(g, 0.14, h - 0.3, 0.14, w / 2 - 3.5, 0.15, 0, mat); }
  },
  pillar(g, { style }) {
    if (style === 'chettinad') {                       // a turned Chettinad pillar: black granite base and capital, a round shaft with rings
      box(g, 1.6, 0.6, 1.6, 0, 0, 0, M.granite); box(g, 1.3, 0.35, 1.3, 0, 0.6, 0, M.granite);
      tall(g, 0.5, WALL_H - 2.4, 0.5, 0, 0.95, 0, M.pillar, UNIT_CYL);
      for (const y of [1.6, 2.1, WALL_H - 2.3, WALL_H - 1.8]) cyl(g, 0.62, 0.62, 0.18, 0, y, 0, M.brass, 20);
      cyl(g, 0.5, 0.7, 0.6, 0, WALL_H - 1.45, 0, M.granite, 20); box(g, 1.5, 0.45, 1.5, 0, WALL_H - 0.85, 0, M.granite); box(g, 1.25, 0.4, 1.25, 0, WALL_H - 0.4, 0, M.granite);
      return;
    }
    box(g, 1.5, 0.5, 1.5, 0, 0, 0, M.granite);
    tall(g, 1.25, WALL_H - 0.5, 1.25, 0, 0.5, 0, M.pillar);
  },
  keralaColumn(g, { h = WALL_H }) {                      // h: up to the beam or roof it carries
    box(g, 1.1, 0.9, 1.1, 0, 0, 0, M.granite);
    cyl(g, 0.48, 0.42, 0.35, 0, 0.9, 0, M.woodDark);
    tall(g, 0.33, h - 1.7, 0.33, 0, 1.25, 0, M.woodDark, UNIT_CYL);
    tall(g, 1.0, 0.45, 1.0, 0, h - 0.45, 0, M.woodDark);
  },
  charupadi(g, { len }) {
    box(g, len, 1.3, 1.25, 0, 0, 0.1, M.stepSide);
    box(g, len, 0.2, 1.6, 0, 1.3, 0, M.woodDark);
    box(g, len, 1.9, 0.18, 0, 1.4, -0.72, M.woodDark).rotation.x = -0.32;
  },
  // Free-standing CNC jali facing the main door, console shelf on the door side.
  jali(g, { w = 4, h = 8 }) {
    tall(g, w, h, 0.14, 0, 0, 0, M.jaliBox, BOX6);   // jali on the ±z faces: needs all six groups
    for (const s of [-1, 1]) tall(g, 0.25, h + 0.25, 0.3, s * (w / 2 + 0.12), 0, 0, M.woodDark);
    box(g, w - 0.6, 0.12, 1.0, 0, 2.6, 0.6, M.woodDark);
    for (const s of [-1, 1]) box(g, 0.1, 2.6, 0.8, s * (w / 2 - 0.5), 0, 0.6, M.woodDark);
    cyl(g, 0.4, 0.28, 0.5, 0, 2.72, 0.6, M.brass);
  },
  planter(g, { len, d = 1.4 }) {
    box(g, len, 1.8, d, 0, 0, 0, M.wallSide);
    box(g, len - 0.3, 0.05, d - 0.3, 0, 1.76, 0, M.soil);
    const ico = cached('ico', () => new THREE.IcosahedronGeometry(1, 0));
    for (let x = -len / 2 + 1; x < len / 2 - 0.5; x += 2.2) add(g, ico, M.leaf, x, 2.3, 0).scale.set(0.8, 0.7, 0.7);
  },
  planterBed(g, { len, d = 3 }) {
    box(g, len, 0.9, d, 0, 0, 0, M.stepSide);
    box(g, len - 0.4, 0.05, d - 0.4, 0, 0.88, 0, M.soil);
    const ico = cached('ico', () => new THREE.IcosahedronGeometry(1, 0));
    for (let x = -len / 2 + 1.2; x < len / 2 - 0.8; x += 2.4) add(g, ico, M.leaf, x, 1.5, 0).scale.set(0.95, 0.8, Math.min(1.1, d / 2.6));
  },
  // One plastic water tank on a 1' pad (an overhead tank on a roof): the body and its lid.
  waterTank(g, { r = 1.7, h = 4.6, stand = 1 }) {
    box(g, r * 2 + 0.4, stand, r * 2 + 0.4, 0, 0, 0, M.wallSide);
    cyl(g, r, r, h, 0, stand, 0, M.tank, 28);
    cyl(g, r * 0.32, r * 0.34, 0.35, 0, stand + h, 0, M.tank, 18);
  },
  // Two 2,000 L tanks on an RCC stand, `leg` feet high.
  tankStand(g, { leg = 4 }) {
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) box(g, 0.75, leg, 0.75, sx * 4.6, 0, sz * 2.3, M.wallSide);
    box(g, 10.4, 0.45, 5.6, 0, leg, 0, M.wallSide);
    for (const sx of [-1, 1]) {
      cyl(g, 2.3, 2.3, 4.9, sx * 2.6, leg + 0.45, 0, M.tank, 32);
      cyl(g, 0.55, 0.6, 0.4, sx * 2.6, leg + 5.35, 0, M.tank, 20);
    }
  },
  ladder(g, { h = 12, w = 1.5 }) {                       // steel cat ladder, wall behind (-z)
    for (const s of [-1, 1]) tall(g, 0.12, h, 0.12, s * w / 2, 0, 0.35, M.door);
    for (let y = 1; y < h; y++) tall(g, w, 0.08, 0.08, 0, y, 0.35, M.door);
  },
  // Car shed: four slim steel posts, side beams, a clay-tile gable roof with its ridge along the car.
  carport(g, { w = 11, d = 19, h = 8 }) {
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) tall(g, 0.3, h, 0.3, sx * (w / 2 - 0.3), 0, sz * (d / 2 - 0.3), M.door, UNIT_CYL);
    for (const sx of [-1, 1]) tall(g, 0.25, 0.5, d, sx * (w / 2 - 0.3), h - 0.5, 0, M.door);
    const run = w / 2 + 0.8, rise = 2.2, slope = Math.hypot(run, rise), mat = M.tile.clone();   // tile courses along the eave
    mat.map = M.tile.map.clone(); mat.map.rotation = Math.PI / 2; mat.map.repeat.set((d + 1.6) / 4, slope / 4);
    for (const s of [-1, 1]) tall(g, slope, 0.2, d + 1.6, s * run / 2, h + rise / 2 - 0.25, 0, mat).rotation.z = -s * Math.atan2(rise, run);
  },
  // Row of solar panels tilted 15° to face the row's front (+z).
  solarRow(g, { len }) {
    const D = 6.5, a = 15 * DEG, zf = D * Math.cos(a) / 2, hb = 1.2 + D * Math.sin(a);
    const p = new THREE.Group(); p.position.set(0, 1.2, zf); p.rotation.x = a; g.add(p);
    const panel = add(p, boxGeo(len, 0.12, D), M.pv.clone(), 0, 0, -D / 2);
    panel.material.map = M.pv.map.clone(); panel.material.map.repeat.set(len / 3.3, 1);
    const n = Math.round(len / 6.6) + 1;
    for (let i = 0; i < n; i++) {
      const x = -len / 2 + 0.6 + i * (len - 1.2) / (n - 1);
      box(g, 0.15, 1.2, 0.15, x, 0, zf - 0.3, M.metal); box(g, 0.15, hb, 0.15, x, 0, -zf + 0.3, M.metal);
    }
  },
  // Evacuated-tube solar water heater, storage tank along the high edge.
  solarHeater(g) {
    const D = 5, a = 35 * DEG, zf = D * Math.cos(a) / 2, top = 0.6 + D * Math.sin(a);
    const p = new THREE.Group(); p.position.set(0, 0.6, zf); p.rotation.x = a; g.add(p);
    add(p, boxGeo(5.5, 0.12, D), M.tubes, 0, 0, -D / 2);
    add(g, cached('swhTank', () => new THREE.CylinderGeometry(0.8, 0.8, 6.2, 24).rotateZ(Math.PI / 2)), M.tank, 0, top + 0.55, -zf);
    for (const s of [-1, 1]) { box(g, 0.12, top, 0.12, s * 2.6, 0, -zf, M.metal); box(g, 0.12, 0.6, 0.12, s * 2.6, 0, zf, M.metal); }
  },
  dryingLines(g, { w = 12 }) {
    for (const s of [-1, 1]) { box(g, 0.15, 6, 0.15, s * w / 2, 0, 0, M.metal); box(g, 0.12, 0.12, 4, s * w / 2, 5.88, 0, M.metal); }
    for (const z of [-1.8, -0.6, 0.6, 1.8]) box(g, w, 0.04, 0.04, 0, 5.94, z, M.metal);
  },
  pergola(g, { w, d, h = 8.5, roof, rise = 4, eave = 0.8 }) {
    if (roof === 'gable') {                            // a Kerala pavilion: slim steel posts, a clay-tile gable roof (ridge along z), the street
      for (const sx of [-1, 1]) for (const z of [-d / 2 + 0.3, 0, d / 2 - 0.3]) box(g, 0.35, h, 0.35, sx * (w / 2 - 0.3), 0, z, M.darkSteel);   // gable end (+z) in wood slats over glass
      for (const sx of [-1, 1]) box(g, 0.3, 0.6, d + 0.4, sx * (w / 2 - 0.3), h - 0.6, 0, M.slat);
      const half = w / 2 + eave, slope = Math.hypot(half, rise + eave * rise / (w / 2)), a = Math.atan2(rise, w / 2);
      const mat = M.tile.clone(); mat.map = M.tile.map.clone(); mat.map.repeat.set(slope / 4, (d + 2 * eave) / 4); mat.map.needsUpdate = true;
      for (const sx of [-1, 1]) { const m = box(g, slope, 0.2, d + 2 * eave, sx * half / 2, h + rise / 2 - eave * Math.tan(a) / 2 - 0.1, 0, mat); m.rotation.z = -sx * a; }
      box(g, 0.4, 0.4, d + 2 * eave, 0, h + rise - 0.1, 0, M.tile);
      const tri = new THREE.Shape(); tri.moveTo(-w / 2, 0); tri.lineTo(w / 2, 0); tri.lineTo(0, rise); tri.closePath();
      const gl = add(g, new THREE.ShapeGeometry(tri), M.glass, 0, h, d / 2 - 0.1); gl.castShadow = false;
      for (let x = -w / 2 + 0.6; x < w / 2; x += 0.6) { const hh = rise * (1 - Math.abs(x) / (w / 2)); if (hh > 0.2) box(g, 0.15, hh, 0.12, x, h, d / 2, M.slat); }
      return;
    }
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) box(g, 0.6, h, 0.6, sx * (w / 2 - 0.3), 0, sz * (d / 2 - 0.3), M.woodDark);
    for (const sz of [-1, 1]) box(g, w + 1, 0.6, 0.35, 0, h, sz * (d / 2 - 0.3), M.woodDark);
    for (let x = -w / 2; x <= w / 2 + 0.01; x += w / 11) box(g, 0.25, 0.45, d + 1, x, h + 0.6, 0, M.woodMid);
  },
  downpipe(g, { h, foot, head, boxed, eye }) {          // 110 mm rain-water pipe, one storey of it; a shoe at the foot, an outlet at the roof
    tall(g, 0.18, h, 0.18, 0, 0, 0, M.metal, UNIT_CYL);
    if (boxed) tall(g, 0.75, h - 0.3, 0.75, 0, 0.3, 0, M.woodMid);              // timber box round it (in the thinnai)
    if (eye) tall(g, 0.34, 0.3, 0.34, 0, 1.2, 0, M.metal);                       // cleaning eye in the chase
    for (let y = 2; y < h - 0.5; y += 6) tall(g, 0.5, 0.15, 0.5, 0, y, 0, M.metal);   // clamps
    if (foot) tall(g, 0.36, 0.5, 0.9, 0, 0, 0.3, M.metal);
    if (head) tall(g, 0.6, 0.5, 0.6, 0, h - 0.6, 0, M.metal);
  },
  exhaustFan(g, { y0 = 8 }) {                           // wall exhaust fan: square grille, back on the wall at z = 0
    box(g, 1.2, 1.2, 0.2, 0, y0, 0.1, M.cabinet);
    cyl(g, 0.45, 0.45, 0.04, 0, y0 + 0.6, 0.21, M.screen, 20).rotation.x = Math.PI / 2;
  },
  pump(g, { vessel = false }) {                         // small pump on a plinth, with a pressure vessel for a booster
    box(g, 1.8, 0.3, 1.0, 0, 0, 0, M.stepSide);
    add(g, cached('pumpCyl', () => new THREE.CylinderGeometry(0.35, 0.35, 1.1, 16).rotateZ(Math.PI / 2)), M.metal, 0, 0.7, 0);
    if (vessel) cyl(g, 0.45, 0.45, 1.4, 1.4, 0, 0, M.carBody, 18);
  },
  spout(g) {                                            // rain-water spout thrown out over the parapet
    tall(g, 0.35, 0.3, 1.8, 0, 0.15, 0.9, M.metal);
  },
  airTerminal(g, { h = 4 }) {                           // lightning air terminal: a copper rod on a base plate
    box(g, 0.6, 0.12, 0.6, 0, 0, 0, M.metal); cyl(g, 0.05, 0.08, h, 0, 0.12, 0, M.brass, 8); cyl(g, 0.12, 0.12, 0.3, 0, h, 0, M.brass, 8);
  },
  downConductor(g, { h = 30 }) {                        // copper tape down an outside wall (wall behind, -z), a test joint at 5'
    box(g, 0.1, h, 0.03, 0, 0, -0.02, M.brass); box(g, 0.45, 0.6, 0.25, 0, 4.7, 0.08, M.cabinet);
  },
  rwh(g) {                                              // rain-water filter drum on the downpipe
    cyl(g, 1.1, 1.1, 2.4, 0, 0, 0, M.tank, 24);
    cyl(g, 0.16, 0.16, 3.4, 0.7, 0, 0.7, M.metal, 10);
  },
  kinaru(g, { d = 8, wall = 1.25, h = 3 }) {           // open well: a stone parapet ring, dark water inside, a lockable steel mesh cover, a pulley frame
    const R = d / 2 + wall / 2, n = 20, seg = 2 * Math.PI * R / n + 0.1;
    for (let i = 0; i < n; i++) {
      const a = (i + 0.5) / n * 2 * Math.PI;
      box(g, seg, h, wall, Math.cos(a) * R, 0, Math.sin(a) * R, M.stone, -a + Math.PI / 2);
    }
    cyl(g, d / 2, d / 2, 0.02, 0, -1.2, 0, M.water, 28).castShadow = false;
    for (let x = -d / 2 + 0.5; x < d / 2; x += 0.75) box(g, 0.06, 0.06, 2 * Math.sqrt(Math.max(0, (d / 2) ** 2 - x * x)), x, h, 0, M.metal);
    box(g, d + 0.2, 0.08, 0.1, 0, h, 0, M.metal);
    for (const s of [-1, 1]) box(g, 0.25, 4.5, 0.25, s * (R + 0.1), h, 0, M.metal);
    box(g, 2 * R + 0.5, 0.2, 0.2, 0, h + 4.5, 0, M.metal); cyl(g, 0.4, 0.4, 0.15, 0, h + 4.0, 0, M.metal, 14);
  },
  thotti(g, { w = 4, d = 5, h = 2.5 }) {               // thanni thotti: a small open cement tank, 4½" walls, water near the top, a tap and an overflow
    const t = 0.375;
    box(g, w, 0.3, d, 0, 0, 0, M.wallSide);
    for (const [x, z, sx, sz] of [[0, -d / 2 + t / 2, w, t], [0, d / 2 - t / 2, w, t], [-w / 2 + t / 2, 0, t, d - 2 * t], [w / 2 - t / 2, 0, t, d - 2 * t]]) box(g, sx, h, sz, x, 0, z, M.wallSide);
    box(g, w - 2 * t, 0.02, d - 2 * t, 0, h - 0.35, 0, M.water).castShadow = false;
    cyl(g, 0.06, 0.06, 0.5, -w / 2 - 0.2, 0.9, 0, M.metal, 8); cyl(g, 0.08, 0.08, 0.6, w / 2 + 0.25, h - 0.3, d / 2 - 0.6, M.metal, 8);
  },
  // ---- facade kit: stone or brick cladding with openings cut, the deep front frame, slats, glass railing ----
  // cladding panel in local x (centred) and y (0 at the group's base), t thick toward +z; holes [x, y, w, h] or {x, y, r};
  // fills [x, y, w, h] are dark aluminium panels (the slab bands in a tall window strip); rings round the round holes
  cladding(g, { w, h, holes = [], fills = [], mat = 'stone', th: t = 0.12 }) {   // th, not t: a fitting's t is its type name
    const sh = new THREE.Shape(); sh.moveTo(-w / 2, 0); sh.lineTo(w / 2, 0); sh.lineTo(w / 2, h); sh.lineTo(-w / 2, h); sh.closePath();
    for (const o of holes) {
      const p = new THREE.Path();
      if (o.r) p.absarc(o.x, o.y, o.r, 0, Math.PI * 2, true);
      else { const [x, y, ww, hh] = o; p.moveTo(x - ww / 2, y - hh / 2); p.lineTo(x - ww / 2, y + hh / 2); p.lineTo(x + ww / 2, y + hh / 2); p.lineTo(x + ww / 2, y - hh / 2); p.closePath(); }
      sh.holes.push(p);
    }
    add(g, new THREE.ExtrudeGeometry(sh, { depth: t, bevelEnabled: false, curveSegments: 32 }), mat === 'brick' ? M.brick : M.cladStone);
    for (const [x, y, ww, hh] of fills) box(g, ww, hh, 0.1, x, y - hh / 2, t / 2, M.darkSteel);
    for (const o of holes.filter(o => o.r)) { const m = add(g, new THREE.TorusGeometry(o.r, 0.12, 8, 40), M.darkSteel, o.x, o.y, t + 0.02); m.castShadow = false; }
  },
  // the deep white frame round the balcony and the service room, in two storeys: `part` 'low' (the legs and the bottom
  // bar) or 'high' (the legs and the top bar with one rounded top corner on +x), t its face width, d its depth toward +z
  frontFrame(g, { w, h, part = 'low', th: t = 1, d = 1.25, r = 3.5 }) {
    if (part === 'low') {
      for (const x of [-w / 2 + t / 2, w / 2 - t / 2]) box(g, t, h, d, x, 0, d / 2, M.frame);
      box(g, w, t, d, 0, 0, d / 2, M.frame);
      return;
    }
    const s = new THREE.Shape(), x0 = -w / 2, x1 = w / 2, ri = Math.max(0.5, r - t);
    s.moveTo(x0, 0); s.lineTo(x0, h); s.lineTo(x1 - r, h); s.absarc(x1 - r, h - r, r, Math.PI / 2, 0, true); s.lineTo(x1, 0);
    s.lineTo(x1 - t, 0); s.lineTo(x1 - t, h - t - ri); s.absarc(x1 - t - ri, h - t - ri, ri, 0, Math.PI / 2, false);
    s.lineTo(x0 + t, h - t); s.lineTo(x0 + t, 0); s.closePath();
    add(g, new THREE.ExtrudeGeometry(s, { depth: d, bevelEnabled: false, curveSegments: 24 }), M.frame);
  },
  // wood slats: vertical battens on a dark backing (a wall panel), or horizontal ones (a screen), w wide and h tall at z = 0
  slats(g, { w, h, gap = 0.4, horizontal = false, backing = true }) {
    if (backing) box(g, w, h, 0.04, 0, 0, 0.02, M.darkSteel);
    if (horizontal) for (let y = 0.15; y < h; y += gap) box(g, w, 0.15, 0.12, 0, y, 0.1, M.slat);
    else for (let x = -w / 2 + 0.1; x < w / 2; x += gap) box(g, 0.15, h, 0.12, x, 0, 0.1, M.slat);
  },
  // a slatted ceiling under a slab: battens along local z, spaced along x, hanging down from y = 0
  slatCeiling(g, { w, d, gap = 0.5 }) { for (let x = -w / 2 + 0.2; x < w / 2; x += gap) box(g, 0.2, 0.2, d, x, -0.2, 0, M.slat); },
  // toughened laminated glass railing on a kerb: glass panes in a steel shoe, a slim top rail
  glassRail(g, { len, h = 2.5 }) {
    const n = Math.max(1, Math.round(len / 4));
    for (let i = 0; i < n; i++) { const m = box(g, len / n - 0.08, h - 0.15, 0.06, -len / 2 + (i + 0.5) * len / n, 0.1, 0, M.glass); m.castShadow = false; }
    box(g, len, 0.12, 0.25, 0, 0, 0, M.darkSteel); box(g, len, 0.08, 0.12, 0, h - 0.08, 0, M.darkSteel);
  },
  // the main door's surround: black granite jambs and a lintel with a stepped top, a thin brass edge (the door's own
  // opening is w × h, the surround stands 2" off the wall)
  doorSurround(g, { w = 3.5, h = 7 }) {
    for (const x of [-w / 2 - 0.3, w / 2 + 0.3]) box(g, 0.6, h + 0.6, 0.18, x, 0, 0.09, M.granite);
    box(g, w + 1.2, 0.7, 0.2, 0, h, 0.1, M.granite); box(g, w + 0.6, 0.25, 0.26, 0, h + 0.7, 0.13, M.granite);
    for (const x of [-w / 2 - 0.02, w / 2 + 0.02]) box(g, 0.05, h, 0.2, x, 0, 0.12, M.brass);
  },
  stepLight(g) { box(g, 0.5, 0.25, 0.1, 0, 0, 0.05, M.darkSteel); box(g, 0.4, 0.05, 0.04, 0, 0.05, 0.11, M.led); },
  // a slatted aluminium screen in front of an AC's outdoor unit on its sunshade (open at the sides for air)
  acScreen(g) { for (let y = 0.2; y < 2.6; y += 0.3) box(g, 3.0, 0.08, 0.2, 0, y, 0.72, M.darkSteel); for (const x of [-1.5, 1.5]) box(g, 0.1, 2.6, 0.1, x, 0, 0.72, M.darkSteel); },
  pond(g, { w = 10, d = 6 }) {                          // lotus pond: stone kerb, dark water, pads and buds
    for (const [x, z, sx, sz] of [[0, -d / 2, w + 0.8, 0.8], [0, d / 2, w + 0.8, 0.8], [-w / 2, 0, 0.8, d], [w / 2, 0, 0.8, d]]) box(g, sx, 0.7, sz, x, 0, z, M.granite);
    box(g, w - 0.2, 0.02, d - 0.2, 0, 0.35, 0, M.pondWater).castShadow = false;
    for (let i = 0; i < 9; i++) { const a = i * 2.4, k = 0.35 + (i % 3) * 0.25; cyl(g, 0.7, 0.7, 0.03, Math.cos(a) * k * w / 2, 0.38, Math.sin(a) * k * d / 2, M.leaf, 16); }
    for (const [x, z] of [[-1.5, 0.6], [1.8, -0.8], [0.3, 1.4]]) cyl(g, 0.25, 0.1, 0.5, x, 0.4, z, M.linen, 10);
  },
  tulsi(g) {                                            // tulsi maadam: stepped pedestal, the plant on top
    box(g, 2.4, 0.5, 2.4, 0, 0, 0, M.stepSide); box(g, 1.8, 2.4, 1.8, 0, 0.5, 0, M.wallSide); box(g, 2.1, 0.25, 2.1, 0, 2.9, 0, M.stepSide);
    const ico = cached('ico', () => new THREE.IcosahedronGeometry(1, 0));
    for (const [x, y, z, s] of [[0, 3.6, 0, 0.6], [0.3, 4.0, 0.2, 0.45], [-0.25, 4.2, -0.15, 0.4]]) add(g, ico, M.leaf, x, y, z).scale.setScalar(s);
  },
  // ---- Chettinad art (plans with a THEME) ----
  kolam(g, { r = 1.5 }) {                               // rice-flour kolam on the floor; hidden in CAD like a rug
    const m = add(g, cached('kolamQuad', () => new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2)), M.kolam, 0, 0.03, 0);
    m.scale.set(2 * r, 1, 2 * r); m.castShadow = false; m.userData.rug = true;
  },
  mural(g, { w = 3, h = 2.5, y0 = 4, art = 'kolam' }) {   // framed painting, back on the wall at z = 0
    box(g, w + 0.3, h + 0.3, 0.1, 0, y0 - 0.15, 0.05, art === 'tanjore' ? M.gold : M.woodDark);
    add(g, cached('plane', () => new THREE.PlaneGeometry(1, 1)), muralMat(art, w, h), 0, y0 + h / 2, 0.105).scale.set(w, h, 1);
  },
  elephant(g) {                                         // free-standing elephant on a pedestal, facing +z
    box(g, 2.3, 1.1, 4.2, 0, 0, 0, M.stepSide); box(g, 2.4, 0.18, 4.3, 0, 1.1, 0, M.door);
    const s = new THREE.Group(); s.rotation.y = -Math.PI / 2; s.position.set(0, 1.28, -0.55); g.add(s);
    elephantFig(s, 1, M.statue);
  },
  relief(g, { w = 4.4, h = 3.6, y0 = 2.6, art = 'elephant', face = 1 }) {   // carved, painted wall panel, back at z = 0
    box(g, w, h, 0.14, 0, y0, 0.07, M.statue);
    const t = 0.2;
    for (const [bw, bh, x, y] of [[w, t, 0, y0], [w, t, 0, y0 + h - t], [t, h, -(w - t) / 2, y0], [t, h, (w - t) / 2, y0]]) box(g, bw, bh, 0.22, x, y, 0.11, M.door);
    const [len, ht, mid, back] = art === 'elephant' ? [4.4, 3.1, 0.55, 0.9] : [4.4, 3.5, -0.15, 0.3];   // figure size, centre, depth behind
    const k = Math.min((w - 0.7) / len, (h - 0.6) / ht), fig = new THREE.Group();
    fig.scale.set(k, k, k * 0.35); fig.position.set(-mid * k * face, y0 + 0.3, 0.14 + back * k * 0.35); g.add(fig);
    if (art === 'elephant') elephantFig(fig, face, M.slate); else peacockFig(fig, face);
  },
  // Garden tree: trunk + canopy. form picks the shape (round, mango, neem, konrai, multi-stem, moringa); bloom adds
  // light dots for flowers or fruit, or hanging chains for the golden shower tree.
  tree(g, { h = 9, r = 5, form = 'round', bloom }) {
    const lobes = [];                                   // [x, y, z, sx, sy, sz] canopy pieces
    if (form === 'multi') {                             // three thin stems from the ground, low wide crown
      for (let i = 0; i < 3; i++) { const a = i * 2.1, s = cyl(g, 0.18, 0.25, h + 0.6, Math.cos(a) * 0.35, 0, Math.sin(a) * 0.35, M.trunk, 8); s.rotation.set(Math.sin(a) * 0.18, 0, -Math.cos(a) * 0.18); }
      lobes.push([0, h + r * 0.25, 0, r, r * 0.6, r]);
    } else if (form === 'moringa') {                    // slim trunk, a few airy tufts
      cyl(g, 0.3, 0.45, h, 0, 0, 0, M.trunk, 8);
      for (const [x, y, z, k] of [[0, 0.55, 0, 0.75], [0.9, 0.2, 0.5, 0.5], [-0.8, 0.05, -0.4, 0.55], [0.2, 0.9, -0.7, 0.45]]) lobes.push([x * r, h + y * r * 0.6, z * r, k * r, k * r * 0.55, k * r]);
    } else {
      cyl(g, form === 'mango' ? 0.75 : 0.5, form === 'mango' ? 1.0 : 0.7, h, 0, 0, 0, M.trunk, 10);
      if (form === 'neem') lobes.push([0, h + r * 0.45, 0, r, r * 0.85, r], [r * 0.35, h + r * 1.05, -r * 0.2, r * 0.6, r * 0.5, r * 0.6]);
      else if (form === 'mango') lobes.push([0, h + r * 0.3, 0, r, r * 0.62, r], [-r * 0.4, h + r * 0.7, r * 0.3, r * 0.6, r * 0.45, r * 0.6]);
      else if (form === 'konrai') lobes.push([0, h + r * 0.3, 0, r, r * 0.55, r]);
      else lobes.push([0, h + r * 0.35, 0, r, r * 0.7, r]);
    }
    for (const [x, y, z, sx, sy, sz] of lobes) add(g, lobeGeo(), crownMat(), x, y, z).scale.set(sx, sy, sz);
    if (!bloom) return;
    const [x0, y0, z0, sx, sy, sz] = lobes[0];
    if (bloom === 'chains') {                           // flower chains hanging under the crown's edge
      const chain = cached('chain', () => new THREE.CylinderGeometry(0.12, 0.04, 1.6, 6));
      for (let i = 0; i < 18; i++) { const a = i * 2.39996, k = 0.45 + (i % 4) * 0.15; add(g, chain, M.linen, x0 + Math.cos(a) * sx * k, y0 - sy * 0.55, z0 + Math.sin(a) * sz * k).castShadow = false; }
      return;
    }
    const dot = bloom === 'fruit' ? cached('fruitDot', () => new THREE.SphereGeometry(0.2, 6, 5)) : cached('bloomDot', () => new THREE.SphereGeometry(0.16, 6, 5));
    const n = Math.round(10 + sx * 4);
    for (let i = 0; i < n; i++) {                       // golden-angle dots over the upper crown
      const t = (i + 0.5) / n, el = Math.asin(t * 0.95), a = i * 2.39996;
      add(g, dot, bloom === 'red' ? M.bloomRed : M.linen, x0 + Math.cos(a) * Math.cos(el) * sx * 1.01, y0 + Math.sin(el) * sy * 1.01, z0 + Math.sin(a) * Math.cos(el) * sz * 1.01).castShadow = false;
    }
  },
  bush(g, { r = 1.5, bloom }) {                         // flowering shrub on the lawn
    add(g, lobeGeo(), crownMat(), 0, r * 0.7, 0).scale.set(r, r * 0.85, r);
    if (!bloom) return;
    const dot = cached('bushDot', () => new THREE.SphereGeometry(0.18, 6, 5));
    for (let i = 0; i < 12; i++) {
      const t = (i + 0.5) / 12, el = Math.asin(t * 0.9), a = i * 2.39996;
      add(g, dot, bloom === 'red' ? M.bloomRed : M.linen, Math.cos(a) * Math.cos(el) * r, r * 0.7 + Math.sin(el) * r * 0.85, Math.sin(a) * Math.cos(el) * r).castShadow = false;
    }
  },
  hedge(g, { len, h = 2.4, d = 1.3 }) { rbox(g, len, h, d, 0.45, 0, 0, 0, M.leaf); },   // clipped hedge, `len` long
  cover(g, { w, d, round = false, pipe = false }) {     // tank / borewell cover flush with the ground
    (round ? cyl(g, w / 2, w / 2, 0.35, 0, 0, 0, M.granite, 24) : box(g, w, 0.35, d, 0, 0, 0, M.granite)).castShadow = false;
    if (pipe) cyl(g, 0.3, 0.3, 1.6, 0, 0.35, 0, M.metal, 12);       // borewell casing
  },
  // ---- sump corner ----
  pumpSet(g) {                                          // pump on a plinth, pressure tank, starter panel, pipe down to the sump
    box(g, 2.4, 0.4, 1.4, -0.6, 0, 0.6, M.stepSide);
    add(g, cached('motorCyl', () => new THREE.CylinderGeometry(0.55, 0.55, 1.6, 18).rotateZ(Math.PI / 2)), M.metal, -0.6, 0.95, 0.6);
    cyl(g, 0.7, 0.7, 2.6, 1.3, 0, -0.8, M.carBody, 20);
    box(g, 1.6, 2.0, 0.4, -0.8, 3.0, -1.6, M.screen);
    cyl(g, 0.15, 0.15, 3.0, -1.7, 0, 0.6, M.metal, 10);
  },
  dogBed(g) {                                           // raised wooden dog bed with a cushion
    box(g, 4.2, 0.7, 3, 0, 0, 0, M.woodMid);
    rbox(g, 3.6, 0.35, 2.4, 0.15, 0, 0.7, 0, M.fabric);
    box(g, 4.2, 1.2, 0.2, 0, 0.7, -1.4, M.woodMid);
  },
  bowl(g) { cyl(g, 0.45, 0.35, 0.25, 0, 0, 0, M.metal, 16); cyl(g, 0.38, 0.38, 0.02, 0, 0.22, 0, M.water, 16); },
  stepRail(g, { len, rise, h = 3 }) {                  // handrail down a flight of outside steps along +z: top post on a step `rise` up, foot post on the ground
    cyl(g, 0.08, 0.08, h, 0, rise, 0, M.metal, 10); cyl(g, 0.08, 0.08, h, 0, 0, len, M.metal, 10);
    const bar = box(g, 0.14, 0.14, Math.hypot(len, rise), 0, rise / 2 + h - 0.14, len / 2, M.metal);
    bar.rotation.x = Math.atan2(rise, len);
  },
  grabBar(g, { len = 2 }) {                             // stainless grab rail at 2'-9" on two stand-offs (wall behind, -z)
    box(g, len, 0.12, 0.12, 0, 2.75, 0, M.metal);
    for (const s of [-1, 1]) box(g, 0.1, 0.1, 0.25, s * (len / 2 - 0.15), 2.76, -0.12, M.metal);
  },
  showerSeat(g, { w = 2 }) {                            // fold-down shower seat on wall brackets (wall behind, -z)
    box(g, w, 0.12, 1.3, 0, 1.55, 0.1, M.woodMid);
    for (const s of [-1, 1]) box(g, 0.1, 0.9, 0.1, s * (w / 2 - 0.15), 0.75, -0.45, M.metal);
  },
  skylight(g, { w = 6, d = 6 }) {                       // glass hip skylight on an upstand curb, MS grill under the glass
    for (const [x, z, sx, sz] of [[0, -d / 2, w + 0.5, 0.25], [0, d / 2, w + 0.5, 0.25], [-w / 2, 0, 0.25, d], [w / 2, 0, 0.25, d]])
      box(g, sx, 1.2, sz, x, 0, z, M.wallSide);
    for (let x = -w / 2 + 1; x < w / 2 - 0.5; x += 1) box(g, 0.08, 0.08, d, x, 1.05, 0, M.door);
    const hip = cached('skyHip', () => new THREE.ConeGeometry(Math.SQRT1_2, 1, 4, 1, true).rotateY(Math.PI / 4).translate(0, 0.5, 0));
    const glass = add(g, hip, M.glass, 0, 1.2, 0); glass.scale.set(w + 0.2, 1.4, d + 0.2); glass.castShadow = false;
  },
  thinnai(g, { w = 5, d = 3, h = 1.5, top }) {          // thinnai on a sit-out: plastered platform, red-oxide (or Athangudi) top, sloped backrest on the wall (-z)
    box(g, w, h - 0.12, d, 0, 0, 0, M.stepSide);
    if (top === 'athangudi') box(g, w + 0.25, 0.08, d + 0.25, 0, h - 0.2, 0, M.granite);   // granite edge under the tiles
    add(g, tiledBox(w + 0.1, 0.12, d + 0.1, 2), top === 'athangudi' ? (M.thinnaiAth ||= std(0xffffff, 0.6, 0, { map: finish('athangudi') })) : (M.thinnaiTop ||= std(0xb5453a, 0.75)), 0, h - 0.12, 0);
    box(g, w, 1.5, 0.35, 0, h, -d / 2 + 0.3, M.stepSide).rotation.x = -0.28;
  },
  windowSeat(g, { w = 5.5, d = 2, h = 1.5 }) {           // thinnai under a window: a plain raised platform, inside the room
    box(g, w, h, d, 0, 0, 0, M.woodMid);
  },
  rainBed(g, { w = 5 }) {                               // where a rain funnel's column lands: granite kerb, floor drain at a corner
    for (const [x, z, sx, sz] of [[0, -w / 2, w + 0.5, 0.25], [0, w / 2, w + 0.5, 0.25], [-w / 2, 0, 0.25, w], [w / 2, 0, 0.25, w]])
      box(g, sx, 0.25, sz, x, 0, z, M.granite);
    box(g, 0.8, 0.03, 0.8, w / 2 - 0.65, 0, w / 2 - 0.65, M.metal);
  },
  oonjal(g, { w = 5, d = 2.4 }) {                       // wooden swing hung from the ceiling on four chains
    box(g, w, 0.25, d, 0, 1.5, 0, M.woodDark);
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) box(g, 0.06, WALL_H - 1.75, 0.06, sx * (w / 2 - 0.2), 1.75, sz * (d / 2 - 0.2), M.metal);
  },
  banana(g, { h = 8 }) {                                // banana plant: soft stem, long paddle leaves arching out, a bunch
    cyl(g, 0.28, 0.42, h, 0, 0, 0, M.trunk, 10);
    const leaf = cached('bananaLeaf', () => { const s = new THREE.Shape(); s.moveTo(0, 0); s.quadraticCurveTo(2.4, 0.95, 5.6, 0); s.quadraticCurveTo(2.4, -0.95, 0, 0); return new THREE.ShapeGeometry(s, 6).rotateX(-Math.PI / 2); });
    for (let i = 0; i < 7; i++) { const f = add(g, leaf, M.palmLeaf, 0, h - 0.2, 0); f.rotation.set(0, i * 0.9 + (i % 2) * 0.4, 0.35 - (i % 3) * 0.32, 'YZX'); f.castShadow = false; }
    add(g, cached('bunch', () => new THREE.ConeGeometry(0.5, 1.4, 8).rotateX(Math.PI).translate(0, 0.7, 0)), M.woodMid, 0.5, h - 2.2, 0);
  },
  // Outside wash, back to the wall: a stone slab on two piers, two deep sinks with taps, a floor drain along the front.
  dishSink(g, { len = 4.6, d = 2 }) {
    box(g, len, 0.2, d, 0, 2.5, 0, M.granite);
    for (const s of [-1, 1]) {
      box(g, 0.4, 2.5, d - 0.2, s * (len / 2 - 0.2), 0, 0, M.stepSide);
      box(g, 1.7, 0.02, 1.3, s * len / 4, 2.7, 0.1, M.metal);
      cyl(g, 0.05, 0.05, 0.9, s * len / 4, 2.7, -d / 2 + 0.2, M.metal, 8);
    }
    box(g, len, 0.04, 0.5, 0, 0, d / 2 + 0.35, M.screen);
  },
  // Floor-level cleaning place: a low kerbed trough with a wall tap and a drain, for mops, buckets and big vessels.
  cleanTrough(g, { w = 2.4, d = 2.6 }) {
    for (const [x, z, sx, sz] of [[0, -d / 2 + 0.1, w, 0.2], [0, d / 2 - 0.1, w, 0.2], [-w / 2 + 0.1, 0, 0.2, d], [w / 2 - 0.1, 0, 0.2, d]]) box(g, sx, 0.4, sz, x, 0, z, M.granite);
    box(g, 0.6, 0.04, 0.6, 0, 0, 0.3, M.screen);
    cyl(g, 0.05, 0.05, 0.7, 0, 1.2, -d / 2 + 0.1, M.metal, 8);
  },
  washArea(g) {                                         // clothes-washing place: platform, washing stone, small water tank + tap, drain
    box(g, 6, 0.3, 4.6, 0, 0, 0, M.stepTop);
    box(g, 1.6, 1.9, 1.2, -1.2, 0.3, 0.6, M.stepSide);
    box(g, 2.6, 0.35, 1.8, -1.2, 2.2, 0.6, M.granite).rotation.x = 0.25;
    const [tx, tz, tw, td, th] = [1.6, -0.9, 2.6, 2.2, 3.0];
    for (const [x, z, sx, sz] of [[tx, tz - td / 2 + 0.12, tw, 0.25], [tx, tz + td / 2 - 0.12, tw, 0.25], [tx - tw / 2 + 0.12, tz, 0.25, td], [tx + tw / 2 - 0.12, tz, 0.25, td]])
      box(g, sx, th, sz, x, 0.3, z, M.wallSide);
    box(g, tw - 0.5, 0.02, td - 0.5, tx, 2.9, tz, M.water);
    cyl(g, 0.06, 0.06, 1.0, 0.25, 2.4, tz, M.metal, 8);
    box(g, 0.5, 0.04, 2.0, -1.2, 0.3, 1.6, M.screen);
  },
  sandpit(g, { w = 7, d = 6 }) {
    for (const [x, z, sx, sz] of [[0, -d / 2, w, 0.5], [0, d / 2, w, 0.5], [-w / 2, 0, 0.5, d], [w / 2, 0, 0.5, d]]) box(g, sx, 0.8, sz, x, 0, z, M.woodMid);
    box(g, w - 0.5, 0.4, d - 0.5, 0, 0, 0, M.sand).castShadow = false;
    cyl(g, 0.35, 0.28, 0.6, 1.2, 0.4, 0.8, M.play, 12);
  },
  slide(g) {                                            // ladder tower at the back, chute down to the front (+z)
    const H = 4;
    for (const s of [-1, 1]) for (const z of [-2.2, -1.0]) box(g, 0.15, H + 2.5, 0.15, s * 0.9, 0, z, M.metal);
    box(g, 2.0, 0.15, 1.4, 0, H, -1.6, M.woodMid);
    for (let i = 1; i < 5; i++) box(g, 1.6, 0.1, 0.12, 0, i * H / 5, -2.25, M.metal);
    const c = new THREE.Group(); c.position.set(0, (H + 0.3) / 2, 1.6); c.rotation.x = Math.atan2(H - 0.3, 5); g.add(c);
    const L = Math.hypot(5, H - 0.3);
    box(c, 1.6, 0.1, L, 0, 0, 0, M.play);
    for (const s of [-1, 1]) box(c, 0.1, 0.45, L, s * 0.8, 0, 0, M.play);
  },
  swing(g, { w = 9 }) {                                 // A-frame swing set with two seats
    const H = 7.5;
    for (const s of [-1, 1]) for (const k of [-1, 1]) box(g, 0.2, H * 1.04, 0.2, s * w / 2, 0, k * 1.9, M.metal).rotation.x = -k * 0.27;
    box(g, w + 0.6, 0.25, 0.25, 0, H * Math.cos(0.27), 0, M.metal);
    for (const x of [-w / 4, w / 4]) {
      for (const s of [-1, 1]) box(g, 0.04, H * Math.cos(0.27) - 1.5, 0.04, x + s * 0.75, 1.5, 0, M.metal);
      box(g, 1.7, 0.12, 0.7, x, 1.5, 0, M.play);
    }
  },
  seesaw(g, { len = 8 }) {
    box(g, 0.8, 1.3, 0.8, 0, 0, 0, M.metal);
    box(g, len, 0.15, 0.9, 0, 1.3, 0, M.play).rotation.z = 0.12;
  },
  stones(g, { len = 8 }) {                              // stepping-stone path along local x
    for (let x = -len / 2 + 0.8, i = 0; x < len / 2; x += 1.6, i++) cyl(g, 0.6, 0.6, 0.08, x, 0.02, i % 2 ? 0.25 : -0.25, M.stepTop, 14);
  },
  // ---- service yards and covered ways ----
  yardWall(g, { len, h = 6.5 }) {                       // plastered yard wall along local x, coping on top
    tall(g, len, h, 0.75, 0, 0, 0, M.walls).userData.cad = M.cadWalls;
    tall(g, len + 0.2, 0.2, 1.0, 0, h, 0, M.stepSide);
  },
  jaliWall(g, { len, h = 7, base = 2 }) {               // terracotta jali on a plastered base along local x, planter in front (+z)
    tall(g, len, base, 0.6, 0, 0, 0, M.walls).userData.cad = M.cadWalls;
    tall(g, len, h - base, 0.18, 0, base, 0, M.jaliBox, BOX6);
    for (const s of [-1, 1]) tall(g, 0.6, h + 0.2, 0.6, s * (len / 2 - 0.3), 0, 0, M.wallSide);
    tall(g, len, 0.2, 0.8, 0, h, 0, M.stepSide);
    const p = new THREE.Group(); p.position.z = 1.0; g.add(p); F.planter(p, { len: len - 1.4, d: 1.2 });
  },
  // Clay-tile lean-to: wall plate along the back (-z) at h, falls `drop` to a beam on steel posts along the front (+z).
  // sheet: a steel-sheet roof on steel pipe posts in place of the tiles; posts: the posts' local x, where they must miss a step.
  leanTo(g, { w, d, h = 8, drop = 1.2, sheet = false, posts, dark = false }) {   // dark: posts painted dark brown, a wood-look fascia
    const n = Math.max(2, Math.round(w / 7) + 1), zf = d / 2 - 0.3, r0 = sheet ? 0.2 : 0.15, pm = dark ? M.woodDark : sheet ? M.metal : M.door, fm = dark ? M.slat : pm;
    for (const x of posts ?? Array.from({ length: n }, (_, i) => -w / 2 + 0.2 + i * (w - 0.4) / (n - 1))) tall(g, r0, h - drop, r0, x, 0, zf, pm, UNIT_CYL);
    tall(g, w, 0.35, 0.2, 0, h - drop - 0.35, zf, fm);
    tall(g, w, 0.3, 0.25, 0, h - 0.3, -d / 2 + 0.15, fm);
    const slope = Math.hypot(d, drop);
    let mat = M.sheet;
    if (!sheet) { mat = M.tile.clone(); mat.map = M.tile.map.clone(); mat.map.rotation = Math.PI / 2; mat.map.repeat.set(w / 4, slope / 4); }
    const r = tall(g, w + 0.6, sheet ? 0.06 : 0.2, slope + 0.4, 0, h - drop / 2 - 0.1, 0, mat);
    r.rotation.x = Math.atan2(drop, d);
    if (sheet) for (let x = -w / 2; x <= w / 2 + 0.01; x += 0.75) tall(g, 0.06, 0.08, slope + 0.4, x, h - drop / 2 - 0.04, 0, mat).rotation.x = Math.atan2(drop, d);   // the sheet's ribs
  },
  // RCC sunshade (chajja) over a window, projecting d from the wall (back at -z) at y0 above the floor
  chajja(g, { w, d = 2, y0 = 7.5, th = 0.33 }) { tall(g, w, th, d, 0, y0 - th, 0, M.walls).userData.cad = M.cadWalls; },
  // a small closed RCC room (the UPS and battery room under the stair): walls t thick, a roof slab, a steel door on its front (+z)
  bunker(g, { w, d, h = 7.5, th: t = 0.5, door = 2.75 }) {
    const W = (x, z, sx, sz, y0 = 0, hh = h) => { const m = tall(g, sx, hh, sz, x, y0, z, M.walls); m.userData.cad = M.cadWalls; };
    W(0, -d / 2 + t / 2, w, t); W(-w / 2 + t / 2, 0, t, d); W(w / 2 - t / 2, 0, t, d);
    const side = (w - door) / 2;
    W(-w / 2 + side / 2, d / 2 - t / 2, side, t); W(w / 2 - side / 2, d / 2 - t / 2, side, t); W(0, d / 2 - t / 2, door, t, 7, h - 7);
    W(0, 0, w, d, h, 0.5);
    tall(g, door - 0.1, 6.9, 0.12, 0, 0.05, d / 2 - 0.1, M.metal);
    box(g, 0.08, 0.08, 0.2, door / 2 - 0.4, 3.4, d / 2 + 0.02, M.door);
  },
  // steel safety railing along local x: posts every ~4', a top rail and two middle rails
  railing(g, { len, h = 3.5, dark = false }) {
    const n = Math.max(1, Math.round(len / 4)), mat = dark ? M.darkSteel : M.metal;   // dark: black flat bars
    for (let i = 0; i <= n; i++) tall(g, 0.12, h, 0.12, -len / 2 + i * len / n, 0, 0, mat);
    if (dark) { tall(g, len, 0.12, 0.2, 0, h - 0.12, 0, mat); for (let x = -len / 2 + 0.4; x < len / 2; x += 0.4) tall(g, 0.05, h - 0.3, 0.2, x, 0.15, 0, mat); }
    else for (const y of [h - 0.1, h * 0.62, h * 0.3]) tall(g, len, 0.1, 0.1, 0, y, 0, mat);
  },
  coveredWalk(g, { len, w = 4.5 }) { F.leanTo(g, { w: len, d: w, h: 8.5, drop: 1 }); },   // walk along local x, house wall at -z
  // ---- kitchen side ----
  gasCage(g) {                                          // two LPG cylinders in a meshed MS cage on a slab, pipe up the wall (-z)
    box(g, 2.8, 0.3, 1.8, 0, 0, 0, M.stepTop);
    for (const x of [-0.65, 0.65]) { cyl(g, 0.5, 0.5, 2.6, x, 0.3, 0, M.caparison, 16); cyl(g, 0.3, 0.5, 0.5, x, 2.9, 0, M.caparison, 16); }
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) box(g, 0.08, 4.2, 0.08, sx * 1.35, 0.3, sz * 0.85, M.metal);
    for (const [w, d, x, z] of [[2.7, 0.02, 0, 0.85], [2.7, 0.02, 0, -0.85], [0.02, 1.7, 1.35, 0], [0.02, 1.7, -1.35, 0]]) box(g, w, 4.1, d, x, 0.35, z, M.mesh);
    box(g, 2.8, 0.08, 1.8, 0, 4.5, 0, M.metal);
    cyl(g, 0.05, 0.05, 5, 0, 3.2, -0.9, M.metal, 8);
  },
  grindStone(g) {                                       // aatukal: a granite block with a hollow, the rolling stone in it
    box(g, 2, 1.1, 2, 0, 0, 0, M.granite);
    cyl(g, 0.45, 0.45, 1.3, 0, 1.1, 0, M.stone, 14);
  },
  vesselRack(g, { w = 3, d = 1.2 }) {                    // steel rack, four shelves, plates standing on edge
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) box(g, 0.06, 5, 0.06, sx * (w / 2 - 0.05), 0, sz * (d / 2 - 0.05), M.metal);
    for (const y of [0.6, 1.9, 3.2, 4.5]) {
      box(g, w, 0.04, d, 0, y, 0, M.metal);
      for (let x = -w / 2 + 0.4; x < w / 2 - 0.2; x += 0.45) cyl(g, 0.4, 0.4, 0.04, x, y + 0.42, 0, M.metal, 16).rotation.z = Math.PI / 2;
    }
  },
  adupu(g) {                                            // firewood stove for big vessels: brick block, two fire mouths, chimney
    box(g, 3, 2.1, 2.2, 0, 0, 0, M.plinth);
    for (const x of [-0.75, 0.75]) { box(g, 0.8, 0.8, 0.05, x, 0.3, 1.11, M.screen); cyl(g, 0.55, 0.55, 0.06, x, 2.1, 0, M.screen, 16); }
    tall(g, 0.6, 7, 0.6, 1.2, 2.1, -0.8, M.plinth);
    cyl(g, 0.5, 0.5, 0.15, 1.2, 9.1, -0.8, M.metal, 12);
  },
  dryPlatform(g, { w = 8, d = 5, h = 1.5 }) {            // raised plastered platform for drying vadam, chillies and grain
    box(g, w, h, d, 0, 0, 0, M.stepTop);
    box(g, w * 0.6, 0.03, d * 0.5, -w * 0.12, h, 0, M.rug);
  },
  compostBin(g) {                                       // two-bay brick compost bin with timber lids
    box(g, 5, 2.5, 2.5, 0, 0, 0, M.plinth);
    box(g, 0.2, 2.5, 2.5, 0, 0, 0, M.stepSide);
    for (const x of [-1.25, 1.25]) box(g, 2.3, 0.15, 2.4, x, 2.5, 0, M.woodMid);
  },
  // ---- household items (10 years lived in): wall-hung pieces have their back at z = -depth / 2 ----
  ceilingFan(g) {                                       // downrod from the ceiling, motor, three blades
    const y = WALL_H - 1.7;
    tall(g, 0.05, 1.5, 0.05, 0, y + 0.2, 0, M.metal, UNIT_CYL);
    tall(g, 0.4, 0.35, 0.4, 0, y, 0, M.woodLight, UNIT_CYL);
    for (let i = 0; i < 3; i++) { const a = i * 2 * Math.PI / 3; tall(g, 2.3, 0.04, 0.45, Math.cos(a) * 1.45, y + 0.12, -Math.sin(a) * 1.45, M.woodLight).rotation.y = a; }
  },
  acIndoor(g, { y0 = 7.3 }) {                           // split AC indoor unit high on the wall
    tall(g, 2.8, 0.95, 0.7, 0, y0, 0, M.porcelain);
    tall(g, 2.4, 0.06, 0.05, 0, y0 + 0.12, 0.35, M.screen);
  },
  acOutdoor(g, { bracket = false }) {                    // condenser on a stand, or on wall brackets upstairs
    const y0 = bracket ? 1.0 : 0.4;
    for (const x of [-0.9, 0.9]) box(g, 0.12, bracket ? 0.12 : y0, 1.0, x, bracket ? y0 - 0.12 : 0, 0, M.metal);
    rbox(g, 2.6, 1.9, 1.0, 0.05, 0, y0, 0, M.porcelain);
    add(g, cached('acGrille', () => new THREE.CylinderGeometry(0.62, 0.62, 0.04, 24).rotateX(Math.PI / 2)), M.screen, -0.35, y0 + 0.95, 0.51);
  },
  almirah(g, { w = 3, d = 1.8 }) {                      // steel almirah
    tall(g, w, 6.5, d, 0, 0, 0, M.metal);
    tall(g, 0.03, 6.1, 0.03, 0, 0.2, d / 2 + 0.01, M.screen);
  },
  wetGrinder(g) { box(g, 1.1, 0.35, 1.0, 0, 0, 0, M.porcelain); cyl(g, 0.42, 0.38, 0.8, 0, 0.35, 0, M.metal, 18); },
  mixie(g) { box(g, 0.6, 0.55, 0.6, 0, 0, 0, M.porcelain); cyl(g, 0.22, 0.18, 0.6, 0, 0.55, 0, M.glass, 14); },
  roPurifier(g, { y0 = 4.6 }) { tall(g, 1.1, 1.6, 0.5, 0, y0, 0, M.porcelain); cyl(g, 0.04, 0.04, 0.3, 0.3, y0 - 0.3, 0.2, M.metal, 8); },
  riceDrum(g) { cyl(g, 0.8, 0.8, 2.2, 0, 0, 0, M.metal, 20); cyl(g, 0.82, 0.82, 0.1, 0, 2.2, 0, M.brass, 20); },
  chestFreezer(g) { rbox(g, 3.6, 2.8, 2.2, 0.08, 0, 0, 0, M.porcelain); box(g, 3.2, 0.05, 0.08, 0, 2.6, 1.1, M.screen); },
  wallClock(g, { y0 = 6.6 }) { add(g, cached('clock', () => new THREE.CylinderGeometry(0.5, 0.5, 0.08, 24).rotateX(Math.PI / 2)), M.porcelain, 0, y0, 0); },
  inverter(g) { box(g, 1.3, 0.9, 0.8, 0, 0, 0, M.screen); box(g, 1.2, 1.5, 0.6, 0, 0.9, 0, M.porcelain); },
  // ---- modern home kit: smart and safety devices (wall-hung pieces have their back at z = -depth / 2) ----
  videoDoorbell(g, { y0 = 4.5 }) { tall(g, 0.25, 0.55, 0.12, 0, y0, 0, M.screen); cyl(g, 0.06, 0.06, 0.02, 0, y0 + 0.4, 0.06, M.glass, 12); },
  doorPhone(g, { y0 = 4.5 }) { tall(g, 0.75, 0.55, 0.1, 0, y0, 0, M.porcelain); tall(g, 0.6, 0.4, 0.02, 0, y0 + 0.08, 0.05, M.screen); },
  smartSpeaker(g) { cyl(g, 0.22, 0.22, 0.5, 0, 0, 0, M.fabricDark, 18); cyl(g, 0.23, 0.23, 0.04, 0, 0.5, 0, M.screen, 18); },
  airPurifier(g) { rbox(g, 1.0, 2.0, 1.0, 0.15, 0, 0, 0, M.porcelain); cyl(g, 0.35, 0.35, 0.03, 0, 2.0, 0, M.screen, 18); },
  wifiAP(g) { cyl(g, 0.35, 0.4, 0.12, 0, WALL_H - 0.12, 0, M.porcelain, 20); },
  smokeDetector(g) { cyl(g, 0.22, 0.25, 0.15, 0, WALL_H - 0.15, 0, M.porcelain, 16); },
  gasDetector(g, { y0 = 1.0 }) { tall(g, 0.4, 0.55, 0.12, 0, y0, 0, M.porcelain); },
  robotVacuum(g, { dock = false }) {
    if (dock) { rbox(g, 1.0, 0.35, 0.3, 0.05, 0, 0, 0, M.screen); return; }
    cyl(g, 0.55, 0.55, 0.3, 0, 0, 0, M.screen, 24); cyl(g, 0.15, 0.15, 0.06, 0, 0.3, -0.2, M.metal, 12);
  },
  dishwasher(g) { box(g, 1.95, 2.55, 0.08, 0, 0.15, 0, M.metal); box(g, 1.4, 0.06, 0.08, 0, 2.45, 0.06, M.screen); },
  microwave(g) { rbox(g, 1.7, 1.0, 1.3, 0.04, 0, 0, 0, M.metal); box(g, 1.1, 0.7, 0.02, -0.2, 0.15, 0.66, M.screen); },
  cctv(g, { y0 = 9 }) { box(g, 0.2, 0.3, 0.2, 0, y0, -0.15, M.porcelain); box(g, 0.28, 0.28, 0.6, 0, y0 - 0.3, 0.2, M.porcelain); box(g, 0.2, 0.2, 0.02, 0, y0 - 0.26, 0.51, M.screen); },
  evCharger(g) { rbox(g, 0.9, 4.2, 0.6, 0.08, 0, 0, 0, M.porcelain); box(g, 0.5, 0.35, 0.02, 0, 3.2, 0.31, M.screen); cyl(g, 0.12, 0.12, 0.15, 0, 2.3, 0.35, M.screen, 10); },
  // ---- daily-use items: a modern kitchen and the everyday things of each room ----
  wallCabinet(g, { len = 4, y0 = 5.2, d = 1.1, color, doors = 2, hood = false }) {
    tall(g, len, 2.3, d, 0, y0, 0, M.cabinet);
    if (color !== undefined) {
      F._doors(g, { a: -len / 2, b: len / 2, n: doors, y0: y0 + (hood ? 0.3 : 0), h: hood ? 2 : 2.3, z: d / 2, color, low: true });
      if (hood) tall(g, 2.2, 0.28, d + 0.3, 0, y0 - 0.02, 0.15, M.metal);   // slim hood built into the cabinet over a second hob
      return;
    }
    for (let i = 1; i < Math.round(len / 1.5); i++) tall(g, 0.04, 2.2, 0.04, -len / 2 + i * len / Math.round(len / 1.5), y0 + 0.05, d / 2 + 0.01, M.metal);
  },
  spiceRack(g, { y0 = 4.3, w = 2 }) { box(g, w, 0.06, 0.4, 0, y0, 0, M.woodMid); for (let i = 0; i < 6; i++) cyl(g, 0.09, 0.09, 0.3, -w / 2 + 0.2 + i * (w - 0.4) / 5, y0 + 0.06, 0, M.glass, 10); },
  utensilRail(g, { y0 = 4.4, w = 2 }) { box(g, w, 0.05, 0.05, 0, y0, 0, M.metal); for (let i = 0; i < 5; i++) box(g, 0.08, 0.9, 0.04, -w / 2 + 0.2 + i * (w - 0.4) / 4, y0 - 0.9, 0.05, M.metal); },
  knifeBlock(g) { box(g, 0.45, 0.7, 0.35, 0, 0, 0, M.woodDark); for (let i = 0; i < 4; i++) box(g, 0.05, 0.25, 0.03, -0.15 + i * 0.1, 0.7, 0, M.screen); },
  induction(g) { box(g, 1.2, 0.08, 1.2, 0, 0, 0, M.screen); },
  airFryer(g) { rbox(g, 0.9, 1.1, 1.0, 0.2, 0, 0, 0, M.screen); },
  coffeeMaker(g) { box(g, 0.7, 1.15, 0.8, 0, 0, 0, M.screen); cyl(g, 0.18, 0.15, 0.4, 0, 0.1, 0.15, M.glass, 12); },
  kettle(g) { cyl(g, 0.22, 0.28, 0.65, 0, 0, 0, M.metal, 14); },
  toaster(g) { rbox(g, 0.9, 0.6, 0.5, 0.08, 0, 0, 0, M.metal); },
  riceCooker(g) { cyl(g, 0.4, 0.4, 0.75, 0, 0, 0, M.porcelain, 16); },
  choppingBoard(g) { box(g, 1.3, 0.06, 0.8, 0, 0, 0, M.woodLight); },
  fruitBowl(g) { cyl(g, 0.45, 0.25, 0.25, 0, 0, 0, M.woodMid, 14); for (const [x, z] of [[-0.15, 0], [0.15, 0.05], [0, -0.15]]) cyl(g, 0.13, 0.13, 0.22, x, 0.18, z, M.play, 10); },
  dishRack(g) { box(g, 1.5, 0.08, 1.1, 0, 0, 0, M.metal); for (let i = 0; i < 6; i++) box(g, 0.04, 0.7, 0.9, -0.6 + i * 0.24, 0.08, 0, M.porcelain); },
  pressureCooker(g) { cyl(g, 0.38, 0.38, 0.7, 0, 0, 0, M.metal, 16); box(g, 0.9, 0.06, 0.12, 0.5, 0.65, 0, M.screen); },
  kadai(g) { cyl(g, 0.55, 0.3, 0.35, 0, 0, 0, M.screen, 16); },
  trashBins(g) { for (const [x, m] of [[-0.8, M.leaf], [0, M.play], [0.8, M.screen]]) rbox(g, 0.7, 1.4, 0.9, 0.08, x, 0, 0, m); },
  waterCan(g) { box(g, 1.1, 2.4, 1.1, 0, 0, 0, M.porcelain); cyl(g, 0.45, 0.45, 1.3, 0, 2.4, 0, M.water, 16); },
  fireExtinguisher(g, { y0 = 3.5 }) { tall(g, 0.4, 1.4, 0.4, 0, y0, 0, M.play, UNIT_CYL); },
  fireBlanket(g, { y0 = 4.2 }) { box(g, 0.9, 1.1, 0.2, 0, y0, 0.1, M.play); box(g, 0.5, 0.12, 0.05, 0, y0 - 0.15, 0.22, M.porcelain); },   // red pouch on the wall, pull tapes below
  chimney(g, { y0 = 6.3 }) {                            // kitchen chimney: a hood over the hob and its duct cover up to the ceiling
    tall(g, 3.0, 0.5, 1.6, 0, y0, 0.8, M.metal);
    tall(g, 1.0, WALL_H - y0 - 0.5, 0.8, 0, y0 + 0.5, 0.4, M.metal);
  },
  stairGate(g, { w = 3.5 }) {                           // lockable child gate across the stair: a frame and close bars, 3' high
    for (const y of [0.15, 2.9]) box(g, w, 0.1, 0.1, 0, y, 0, M.metal);
    for (let x = -w / 2 + 0.05; x <= w / 2 - 0.04; x += 0.25) box(g, 0.05, 2.85, 0.05, x, 0.15, 0, M.metal);
  },
  tableSet(g) { cyl(g, 0.45, 0.4, 0.4, -0.8, 0, 0, M.metal, 16); cyl(g, 0.22, 0.2, 0.9, 0.3, 0, 0, M.glass, 12); for (const x of [0.75, 1.05]) cyl(g, 0.12, 0.1, 0.4, x, 0, 0.3, M.glass, 10); },
  bedsideTable(g) { rbox(g, 1.5, 1.8, 1.4, 0.05, 0, 0, 0, M.woodDark); cyl(g, 0.12, 0.18, 0.7, 0, 1.8, 0, M.brass, 12); cyl(g, 0.35, 0.45, 0.55, 0, 2.5, 0, M.linen, 16); },
  laundryBasket(g) { cyl(g, 0.6, 0.5, 1.8, 0, 0, 0, M.woodLight, 14); },
  floorLamp(g) { cyl(g, 0.4, 0.4, 0.06, 0, 0, 0, M.metal, 14); cyl(g, 0.04, 0.04, 4.8, 0, 0, 0, M.metal, 8); cyl(g, 0.45, 0.6, 0.8, 0, 4.8, 0, M.linen, 16); },
  sideTable(g) { cyl(g, 0.7, 0.7, 0.08, 0, 1.8, 0, M.woodDark, 18); cyl(g, 0.08, 0.3, 1.8, 0, 0, 0, M.woodDark, 10); },
  beanBag(g) { add(g, cached('beanBag', () => new THREE.SphereGeometry(1.2, 16, 10).scale(1, 0.75, 1).translate(0, 0.8, 0)), M.fabric, 0, 0, 0); },
  setTopBox(g) { box(g, 0.9, 0.2, 0.7, 0, 0, 0, M.screen); },
  router(g) { box(g, 0.8, 0.15, 0.5, 0, 0, 0, M.porcelain); for (const x of [-0.3, 0.3]) box(g, 0.04, 0.6, 0.04, x, 0.15, -0.2, M.porcelain); },
  doormat(g, { w = 3 }) { const m = box(g, w, 0.04, 1.6, 0, 0, 0, M.rugBorder); m.castShadow = false; },
  keyHolder(g, { y0 = 4.5 }) { box(g, 1.0, 0.6, 0.12, 0, y0, 0, M.woodDark); for (let i = 0; i < 4; i++) box(g, 0.04, 0.2, 0.12, -0.36 + i * 0.24, y0 - 0.2, 0.08, M.brass); },
  umbrellaStand(g) { cyl(g, 0.35, 0.3, 1.8, 0, 0, 0, M.metal, 12); cyl(g, 0.06, 0.06, 1.2, 0.08, 1.8, 0, M.fabricDark, 6); },
  pujaKit(g) { box(g, 1.4, 0.6, 1.0, 0, 0, 0, M.woodDark); cyl(g, 0.5, 0.5, 0.05, 0, 0.6, 0, M.brass, 18); cyl(g, 0.1, 0.12, 0.45, -0.2, 0.65, 0, M.brass, 10); cyl(g, 0.08, 0.06, 0.35, 0.25, 0.65, 0.1, M.brass, 10); },
  incenseStand(g) { cyl(g, 0.25, 0.3, 0.3, 0, 0, 0, M.brass, 12); for (const x of [-0.06, 0.06]) box(g, 0.02, 0.9, 0.02, x, 0.3, 0, M.woodDark); },
  towelRail(g, { y0 = 4.5, w = 2 }) { box(g, w, 0.06, 0.25, 0, y0, 0, M.metal); box(g, w * 0.8, 1.3, 0.06, 0, y0 - 1.25, 0.08, M.linen); },
  bathBin(g) { cyl(g, 0.35, 0.3, 1.0, 0, 0, 0, M.metal, 12); },
  ironBoard(g) { box(g, 1.2, 4.2, 0.12, 0, 0, 0, M.linenGrey); },
  broomSet(g) { for (const [x, m] of [[-0.25, M.woodLight], [0.25, M.metal]]) box(g, 0.08, 4.2, 0.08, x, 0, 0, m); box(g, 0.7, 0.4, 0.2, -0.25, 0, 0, M.palmLeaf); box(g, 0.9, 0.15, 0.3, 0.25, 0, 0, M.linenGrey); },
  mopBucket(g) { rbox(g, 1.2, 0.9, 0.8, 0.1, 0, 0, 0, M.play); },
  firstAid(g, { y0 = 5 }) { box(g, 1.1, 0.8, 0.3, 0, y0, 0, M.porcelain); box(g, 0.3, 0.1, 0.02, 0, y0 + 0.35, 0.16, M.play); box(g, 0.1, 0.3, 0.02, 0, y0 + 0.25, 0.16, M.play); },
  storageDrums(g) { for (const [x, z] of [[-0.55, 0.3], [0.55, 0.3], [0, -0.55]]) cyl(g, 0.5, 0.5, 2.4, x, 0, z, M.metal, 16); },
  gameConsole(g) { box(g, 3, 1.4, 1.2, 0, 0, 0, M.woodDark); box(g, 1.1, 0.25, 0.8, -0.6, 1.4, 0, M.screen); },
  speakerTower(g) { rbox(g, 0.8, 3.4, 0.9, 0.06, 0, 0, 0, M.woodDark); for (const y of [1.0, 2.3, 3.0]) cyl(g, 0.22, 0.22, 0.02, 0, y, 0.46, M.screen, 12).rotation.x = Math.PI / 2; },
  printer(g) { box(g, 2, 2.3, 1.5, 0, 0, 0, M.woodLight); rbox(g, 1.5, 0.7, 1.2, 0.06, 0, 2.3, 0, M.screen); },
  pcTower(g) { rbox(g, 0.65, 1.5, 1.4, 0.04, 0, 0, 0, M.screen); box(g, 0.5, 0.04, 0.02, 0, 1.2, 0.71, M.metal); },   // desktop computer under a desk
  ps5(g) { box(g, 0.34, 1.3, 0.86, 0, 0, 0, M.porcelain); box(g, 0.14, 1.26, 0.8, 0, 0.02, 0, M.screen); },          // the console standing up
  gamepad(g) { rbox(g, 0.5, 0.1, 0.3, 0.04, 0, 0, 0, M.porcelain); },
  // Home theatre on a wall: a low console with a soundbar, a 16:9 projector screen of width w over it, a tower speaker each side.
  homeTheatre(g, { w = 7.25, y0 = 2.9 }) {
    const h = w * 9 / 16;
    rbox(g, Math.min(6, w), 1.4, 1.4, 0.05, 0, 0, 0, M.woodDark);
    rbox(g, 3.2, 0.25, 0.35, 0.05, 0, 1.42, 0.2, M.screen);
    tall(g, w + 0.25, h + 0.25, 0.08, 0, y0 - 0.12, -0.66, M.screen);
    tall(g, w, h, 0.04, 0, y0, -0.6, M.porcelain);
    for (const s of [-1, 1]) tall(g, 0.85, 3.4, 0.85, s * (w / 2 + 0.45), 0, 0, M.screen);
  },
  // Projector on a ceiling drop rod, its lens to the front (-z, the screen).
  projector(g, { y0 = WALL_H - 1.2 }) {
    box(g, 1.1, 0.42, 1.0, 0, y0, 0, M.porcelain);
    box(g, 0.08, WALL_H - y0 - 0.42, 0.08, 0, y0 + 0.42, 0, M.metal);
    box(g, 0.3, 0.26, 0.06, 0.25, y0 + 0.08, -0.52, M.screen);
  },
  whiteboard(g, { y0 = 3.5, w = 4 }) { box(g, w, 2.8, 0.08, 0, y0, 0, M.porcelain); box(g, w, 0.1, 0.25, 0, y0 - 0.05, 0.1, M.metal); },
  garbageBins(g) { for (const [x, m] of [[-0.8, M.leaf], [0.8, M.peacockBlue]]) { rbox(g, 1.5, 3.1, 1.8, 0.1, x, 0.2, 0, m); cyl(g, 0.2, 0.2, 0.2, x, 0, 0.8, M.tyre, 10); } },
  letterBox(g) { box(g, 0.15, 3.5, 0.15, 0, 0, 0, M.metal); box(g, 1.0, 0.8, 0.6, 0, 3.5, 0, M.play); },
  hoseReel(g) { box(g, 1.2, 1.4, 0.6, 0, 0, 0, M.metal); cyl(g, 0.55, 0.55, 0.45, 0, 1.1, 0, M.leaf, 18).rotation.x = Math.PI / 2; },
  gardenTools(g) { box(g, 2.2, 0.12, 0.4, 0, 3.6, 0, M.woodDark); for (let i = 0; i < 4; i++) box(g, 0.08, 3.5, 0.08, -0.8 + i * 0.53, 0.1, 0.1, M.woodLight); },
  bucket(g) {
    cyl(g, 0.48, 0.38, 1.0, 0, 0, 0, M.play, 18);
    cyl(g, 0.4, 0.4, 0.02, 0, 0.92, 0, M.water, 18);
    cyl(g, 0.2, 0.18, 0.4, 0.8, 0, 0, M.play, 12);
  },
  geyser(g, { y0 = 6.2 }) { tall(g, 0.55, 1.7, 0.55, 0, y0, 0, M.porcelain, UNIT_CYL); },
  twoWheeler(g) {                                       // scooter, front to +z
    const wheel = cached('scooterWheel', () => new THREE.CylinderGeometry(0.75, 0.75, 0.35, 18).rotateZ(Math.PI / 2));
    for (const z of [-1.9, 1.9]) add(g, wheel, M.tyre, 0, 0.75, z);
    rbox(g, 1.8, 1.4, 3.6, 0.3, 0, 0.9, -0.4, M.carBody);
    box(g, 1.2, 0.3, 1.8, 0, 2.3, -0.8, M.fabricDark);
    box(g, 0.5, 2.4, 0.5, 0, 0.9, 1.6, M.carBody);
    box(g, 2.2, 0.12, 0.15, 0, 3.4, 1.6, M.metal);
  },
  cycle(g) {                                            // bicycle, front to +z
    const wheel = cached('cycleWheel', () => new THREE.TorusGeometry(1.1, 0.06, 6, 24).rotateY(Math.PI / 2));
    for (const z of [-1.7, 1.7]) add(g, wheel, M.tyre, 0, 1.1, z);
    box(g, 0.1, 0.1, 3.0, 0, 2.0, 0, M.carBody);
    box(g, 0.1, 1.3, 0.1, 0, 1.1, -0.6, M.carBody);
    box(g, 0.4, 0.12, 0.8, 0, 2.5, -0.6, M.fabricDark);
    box(g, 1.6, 0.08, 0.1, 0, 3.0, 1.5, M.metal);
  },
  dthDish(g) {
    cyl(g, 0.06, 0.06, 2.2, 0, 0, 0, M.metal, 8);
    const d = add(g, cached('dish', () => new THREE.SphereGeometry(1.2, 20, 8, 0, Math.PI * 2, 0, 0.6)), M.porcelain, 0, 2.4, 0);
    d.rotation.x = Math.PI / 2 + 0.6; d.scale.set(1, 0.35, 1);
  },
  curtain(g, { w, sill = 2.5, head = 7 }) {             // rod over the window, two panels drawn back to its sides
    const bottom = Math.max(0.3, sill - 0.6), top = head + 0.35;
    tall(g, w + 1.6, 0.06, 0.06, 0, top, -0.05, M.metal);
    for (const k of [-1, 1]) tall(g, 0.7, top - bottom, 0.15, k * (w / 2 + 0.3), bottom, 0, M.linenGrey);
  },
  // ---- clutter that piles up over 10 years ----
  plasticChair(g) {
    box(g, 1.5, 0.12, 1.5, 0, 1.45, 0, M.play);
    box(g, 1.5, 1.4, 0.1, 0, 1.55, -0.7, M.play);
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) box(g, 0.1, 1.45, 0.1, sx * 0.65, 0, sz * 0.65, M.play);
  },
  plasticChairs(g) { for (let i = 0; i < 5; i++) { const c = new THREE.Group(); c.position.y = i * 0.28; g.add(c); F.plasticChair(c); } },
  newspapers(g) { for (let i = 0; i < 6; i++) box(g, 1.4, 0.08, 1.0, (i % 2) * 0.06, i * 0.08, (i % 3) * 0.04, M.linenGrey).rotation.y = i * 0.07; },
  schoolBag(g) { rbox(g, 1.1, 1.4, 0.55, 0.15, 0, 0, 0, M.peacockBlue); rbox(g, 0.9, 0.6, 0.2, 0.08, 0, 0.3, 0.35, M.peacockBlue); },
  suitcase(g) { rbox(g, 2.4, 0.8, 1.6, 0.1, 0, 0, 0, M.fabricDark); rbox(g, 1.9, 0.6, 1.3, 0.1, 0.1, 0.8, 0, M.caparison); },
  shoePile(g) { for (let i = 0; i < 7; i++) rbox(g, 0.9, 0.35, 0.35, 0.12, (i % 4) * 0.5 - 0.75, 0, Math.floor(i / 4) * 0.55 - 0.25, i % 2 ? M.fabricDark : M.woodMid).rotation.y = i * 0.6; },
  boxes(g) { for (const [x, y, z, w] of [[0, 0, 0, 1.8], [1.9, 0, 0.1, 1.5], [0.2, 1.8, 0, 1.6], [1.8, 1.5, 0.2, 1.2]]) box(g, w, w, w * 0.9, x - 0.9, y, z, M.woodLight); },
  clothesPile(g) { for (let i = 0; i < 4; i++) rbox(g, 1.5 - i * 0.2, 0.18, 1.0 - i * 0.1, 0.08, i * 0.05, i * 0.17, 0, i % 2 ? M.fabric : M.linen).rotation.y = i * 0.4; },
  airCooler(g) { rbox(g, 2, 3.4, 1.4, 0.1, 0, 0.3, 0, M.porcelain); box(g, 1.6, 1.4, 0.05, 0, 1.9, 0.71, M.screen); for (const x of [-0.8, 0.8]) cyl(g, 0.15, 0.15, 0.3, x, 0, 0.5, M.tyre, 10); },
  boiler(g) {                                           // wood-fired water boiler: drum on a brick firebox, flue, tap at the front
    box(g, 2.2, 1.6, 2.2, 0, 0, 0, M.plinth);
    box(g, 0.8, 0.7, 0.05, 0, 0.3, 1.11, M.screen);
    cyl(g, 0.85, 0.85, 2.6, 0, 1.6, 0, M.brass, 18);
    cyl(g, 0.15, 0.15, 5, 0, 4.2, 0, M.metal, 10);
    cyl(g, 0.06, 0.06, 0.5, 0, 2.2, 0.95, M.metal, 8).rotation.x = Math.PI / 2;
  },
  // ---- the eight additions (README 23-30): workshop, smart home, water, solar, parents, storage, terrace, access ----
  workbench(g, { w = 6.5, d = 2.2 }) {                  // hardwood bench with a lower shelf; soldering station, fume extractor, vice
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) box(g, 0.25, 3, 0.25, sx * (w / 2 - 0.2), 0, sz * (d / 2 - 0.2), M.woodDark);
    box(g, w, 0.18, d, 0, 2.9, 0, M.woodMid); box(g, w - 0.3, 0.08, d - 0.3, 0, 0.6, 0, M.woodMid);
    box(g, 0.9, 0.35, 0.7, -w / 2 + 0.9, 3.08, 0.2, M.screen); cyl(g, 0.05, 0.05, 0.8, -w / 2 + 1.5, 3.08, 0.3, M.metal, 8);   // soldering station + iron stand
    box(g, 0.7, 0.8, 0.35, -w / 2 + 2.3, 3.08, -0.5, M.cabinet); cyl(g, 0.25, 0.25, 0.04, -w / 2 + 2.3, 3.5, -0.31, M.screen, 16).rotation.x = Math.PI / 2;   // fume extractor
    box(g, 0.5, 0.45, 0.6, w / 2 - 0.6, 3.08, 0.5, M.metal);                                                                  // bench vice
    box(g, 1.3, 0.06, 0.9, 0.4, 3.08, 0.2, M.screen);                                                                        // laptop
  },
  toolWall(g, { w = 6 }) {                              // pegboard over the bench with hand tools on hooks, back on the wall at z = 0
    box(g, w, 2.6, 0.06, 0, 3.7, 0.03, M.woodLight);
    for (let i = 0; i < 9; i++) box(g, 0.12, 0.5 + (i % 3) * 0.25, 0.08, -w / 2 + 0.5 + i * (w - 1) / 8, 4.6 + (i % 2) * 0.7, 0.12, i % 3 ? M.metal : M.woodDark);
    for (let i = 0; i < 5; i++) cyl(g, 0.16, 0.16, 0.12, -w / 2 + 0.8 + i * (w - 1.6) / 4, 5.9, 0.1, M.play, 12);            // parts bins
  },
  printer3d(g) {                                        // 3D printer in a clear enclosure on a cabinet (filament below)
    rbox(g, 2.2, 2.6, 2.0, 0.05, 0, 0, 0, M.cabinet);
    box(g, 1.7, 0.25, 1.6, 0, 2.6, 0, M.screen); box(g, 1.7, 1.6, 1.6, 0, 2.85, 0, M.glass);
    box(g, 1.2, 0.08, 1.2, 0, 3.0, 0, M.metal); box(g, 0.12, 1.3, 0.12, -0.7, 2.85, -0.6, M.metal); box(g, 0.12, 1.3, 0.12, 0.7, 2.85, -0.6, M.metal);
  },
  dustExtractor(g) {                                    // drum-type dust extractor on castors with its hose
    cyl(g, 0.7, 0.7, 2.2, 0, 0.25, 0, M.play, 18); cyl(g, 0.72, 0.72, 0.5, 0, 2.45, 0, M.screen, 18);
    add(g, cached('hose', () => new THREE.TorusGeometry(0.6, 0.1, 6, 16, Math.PI * 1.4)), M.screen, 0.6, 1.6, 0.4).rotation.set(0, 0, Math.PI / 2);
  },
  homeServer(g, { y0 = 3.6 }) {                         // wall cabinet: Jetson home server, Zigbee/ESP32 gateway, PoE switch, small UPS
    box(g, 1.8, 2.2, 0.9, 0, y0, 0.45, M.screen);
    for (let i = 0; i < 4; i++) box(g, 1.4, 0.04, 0.02, 0, y0 + 0.4 + i * 0.4, 0.91, M.metal);
    for (let i = 0; i < 3; i++) cyl(g, 0.04, 0.04, 0.03, -0.6 + i * 0.15, y0 + 1.95, 0.91, M.linen, 8).rotation.x = Math.PI / 2;
  },
  smartLock(g, { y0 = 3.2 }) { box(g, 0.28, 0.7, 0.14, 0, y0, 0.07, M.screen); box(g, 0.2, 0.05, 0.2, 0, y0 + 0.25, 0.16, M.metal); },
  motionLight(g, { y0 = 8.2 }) {                        // wall light with a PIR sensor
    box(g, 0.5, 0.4, 0.25, 0, y0, 0.12, M.cabinet);
    for (const sx of [-1, 1]) cyl(g, 0.18, 0.2, 0.35, sx * 0.25, y0 - 0.2, 0.35, M.linen, 12).rotation.x = Math.PI / 3;
    add(g, cached('pir', () => new THREE.SphereGeometry(0.1, 8, 6)), M.porcelain, 0, y0 - 0.05, 0.3);
  },
  gateMotor(g) { box(g, 1.4, 0.3, 1.0, 0, 0, 0, M.stepSide); rbox(g, 1.0, 1.1, 0.7, 0.08, 0, 0.3, 0, M.cabinet); },   // sliding-gate motor on its plinth
  tankController(g, { y0 = 4.3 }) { box(g, 0.8, 1.0, 0.3, 0, y0, 0.15, M.cabinet); box(g, 0.5, 0.25, 0.02, 0, y0 + 0.6, 0.31, M.screen); },
  solarCanopy(g, { w, d, h = 8.5, nx = 3, nz = 4 }) {   // raised steel frame over the open terrace, panels tilted south (local -x)
    for (const sx of [-1, 1]) for (const sz of [-1, 0, 1]) box(g, 0.3, h, 0.3, sx * (w / 2 - 0.3), 0, sz * (d / 2 - 0.3), M.metal);
    for (const sz of [-1, 0, 1]) box(g, w, 0.35, 0.25, 0, h, sz * (d / 2 - 0.3), M.metal);
    const pw = w / nx - 0.15, pd = d / nz - 0.12;
    for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) {
      const m = box(g, pw, 0.12, pd, -w / 2 + (i + 0.5) * w / nx, h + 0.5, -d / 2 + (j + 0.5) * d / nz, M.pv);
      m.rotation.z = -0.17;
    }
  },
  batteryBank(g) { for (const x of [-0.55, 0.55]) rbox(g, 1.0, 3.6, 0.9, 0.06, x, 0, 0, M.cabinet); box(g, 2.0, 0.08, 0.02, 0, 3.0, 0.46, M.screen); },
  callButton(g, { y0 = 2.6 }) { box(g, 0.35, 0.35, 0.08, 0, y0, 0.04, M.cabinet); cyl(g, 0.11, 0.11, 0.05, 0, y0 + 0.17, 0.1, M.fabricDark, 12).rotation.x = Math.PI / 2; },
  chime(g, { y0 = 7 }) { cyl(g, 0.3, 0.3, 0.15, 0, y0, 0.08, M.cabinet, 16).rotation.x = Math.PI / 2; },
  nightLight(g, { y0 = 0.9 }) { box(g, 0.45, 0.25, 0.05, 0, y0, 0.03, M.linen); },   // low amber step light with a motion sensor
  loft(g, { len, d = 2, y0 = 7.75, h = 1.8 }) {          // loft cupboard over a wardrobe, up to the ceiling
    tall(g, len, h, d, 0, y0, 0, M.cabinet);
    for (let i = 1; i < Math.round(len / 1.8); i++) tall(g, 0.04, h - 0.1, 0.04, -len / 2 + i * len / Math.round(len / 1.8), y0 + 0.05, d / 2 + 0.01, M.linenGrey);
  },
  // Wall tiles behind a counter: panels [x0, x1, y0, y1] on the wall at z = 0, a thin trim on the open top edges (trim: [x0, x1, y]).
  backsplash(g, { panels, trim = [], tile = 'kitchenTile', color = 0xffffff }) {
    const mat = cached(`splash${tile}`, () => std(0xffffff, 0.25, 0, { map: finish(tile) }));
    for (const [x0, x1, y0, y1] of panels) tall(g, x1 - x0, y1 - y0, 0.04, (x0 + x1) / 2, y0, 0.02, mat, tilePanel(x0, x1, y0, y1, FINISH[tile].ft));
    for (const [x0, x1, y] of trim) tall(g, x1 - x0, 0.06, 0.06, (x0 + x1) / 2, y, 0.03, cached(`carcass${color}`, () => std(color, 0.55)));
  },
  cupboard(g, { w = 3, d = 2, h = 6.5, color }) {       // closed cupboard (under the stair), doors on its front
    if (color !== undefined) {                          // a kitchen tall unit: two pairs of doors in the units' colour
      tall(g, w, h, d, 0, 0, 0, cached(`carcass${color}`, () => std(color, 0.55)));
      F._doors(g, { a: -w / 2, b: w / 2, n: 2, y0: 0.35, h: 4.1, z: d / 2, color }); F._doors(g, { a: -w / 2, b: w / 2, n: 2, y0: 4.5, h: h - 4.55, z: d / 2, color, low: true });
      return;
    }
    tall(g, w, h, d, 0, 0, 0, M.cabinet);
    tall(g, 0.04, h - 0.3, 0.04, 0, 0.15, d / 2 + 0.01, M.linenGrey);
    for (const sx of [-1, 1]) box(g, 0.05, 0.4, 0.05, sx * 0.15, h / 2, d / 2 + 0.04, M.metal);
  },
  bikeStand(g) { for (const x of [-0.6, 0.6]) box(g, 0.1, 0.1, 1.2, x, 1.8, 0, M.metal); box(g, 1.4, 0.15, 0.1, 0, 1.75, -0.6, M.metal); },
  growBag(g, { s = 1 }) {                               // fabric grow bag with a plant
    cyl(g, 0.9 * s, 0.85 * s, 1.1 * s, 0, 0, 0, M.screen, 14);
    const ico = cached('ico', () => new THREE.IcosahedronGeometry(1, 0));
    for (const [x, y, z, r] of [[0, 1.6, 0, 0.6], [0.35, 2.0, 0.2, 0.45], [-0.3, 1.9, -0.25, 0.4]]) add(g, ico, M.leaf, x * s, y * s, z * s).scale.setScalar(r * s);
  },
  teaCart(g) {                                          // tea trolley: kettle, flask and cups on two shelves
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) box(g, 0.08, 2.6, 0.08, sx * 0.9, 0, sz * 0.55, M.metal);
    for (const y of [0.5, 2.5]) box(g, 1.9, 0.08, 1.2, 0, y, 0, M.woodMid);
    cyl(g, 0.3, 0.35, 0.6, -0.4, 2.58, 0, M.metal, 14); cyl(g, 0.15, 0.15, 0.6, 0.15, 2.58, 0.1, M.screen, 12);
    for (let i = 0; i < 3; i++) cyl(g, 0.1, 0.08, 0.2, 0.5 + i * 0.22, 2.58, -0.25, M.porcelain, 10);
  },
  accessPanel(g, { y0 = 3, w = 1 }) { box(g, w, w, 0.05, 0, y0, 0.03, M.linenGrey); box(g, 0.15, 0.05, 0.05, w / 2 - 0.15, y0 + w / 2, 0.07, M.metal); },
  serviceShaft(g, { w = 2.6, d = 1.4, h = 10 }) {        // plastered riser around the DB and the cable risers, a lockable door on its front
    tall(g, w, h, d, 0, 0, 0, M.walls);
    box(g, w - 0.4, h - 1.6, 0.05, 0, 0.3, d / 2 + 0.03, M.woodMid);
    box(g, 0.05, 0.4, 0.06, w / 2 - 0.45, 3.4, d / 2 + 0.08, M.metal);
    box(g, 1.0, 0.35, 0.02, 0, h - 2.2, d / 2 + 0.06, M.linen);        // the board's label card
  },
  greyPump(g) {                                         // greywater pump on a plinth, and the buried tank's cover in front of it
    F.pump(g, {});
    box(g, 3.2, 0.35, 3.2, 0, 0, 2.1, M.granite).castShadow = false;
  },
  // ── farm: animals along local x (head at +x), feet at y = 0; sheds' fittings ──
  cow(g, { s = 1, calf = false }) {                     // a cow (or a calf at s ≈ 0.6): body, head, horns, legs, tail
    const k = calf ? 0.6 * s : s, sph = cached('sph', () => new THREE.SphereGeometry(1, 20, 14)), mat = M.cowHide;
    add(g, sph, mat, 0, 3.0 * k, 0).scale.set(2.5 * k, 1.05 * k, 1.05 * k);
    add(g, sph, mat, 2.7 * k, 3.35 * k, 0).scale.set(0.75 * k, 0.55 * k, 0.45 * k);
    add(g, sph, M.cowDark, 3.35 * k, 3.15 * k, 0).scale.set(0.3 * k, 0.32 * k, 0.36 * k);       // muzzle
    if (!calf) for (const z of [-1, 1]) add(g, cached('horn', () => new THREE.ConeGeometry(0.1, 0.7, 8)), M.cowDark, 2.6 * k, 3.95 * k, z * 0.32 * k);
    for (const x of [-1.7, 1.6]) for (const z of [-0.55, 0.55]) cyl(g, 0.22 * k, 0.18 * k, 2.2 * k, x * k, 0, z * k, mat, 10);
    cyl(g, 0.05 * k, 0.05 * k, 2 * k, -2.55 * k, 1.4 * k, 0, mat, 6);
  },
  goat(g, { s = 1 }) {
    const sph = cached('sph', () => new THREE.SphereGeometry(1, 20, 14)), mat = M.goatHide;
    add(g, sph, mat, 0, 1.75 * s, 0).scale.set(1.25 * s, 0.6 * s, 0.55 * s);
    add(g, sph, mat, 1.45 * s, 2.25 * s, 0).scale.set(0.45 * s, 0.32 * s, 0.28 * s);
    for (const z of [-1, 1]) add(g, cached('ear', () => new THREE.BoxGeometry(0.1, 0.45, 0.1)), mat, 1.4 * s, 2.25 * s, z * 0.3 * s).rotation.x = z * 1.2;
    for (const x of [-0.85, 0.8]) for (const z of [-0.3, 0.3]) cyl(g, 0.1 * s, 0.08 * s, 1.3 * s, x * s, 0, z * s, mat, 8);
  },
  hen(g, { s = 1 }) {
    const sph = cached('sph', () => new THREE.SphereGeometry(1, 20, 14));
    add(g, sph, M.henFeather, 0, 0.75 * s, 0).scale.set(0.5 * s, 0.4 * s, 0.35 * s);
    add(g, sph, M.henFeather, 0.42 * s, 1.15 * s, 0).scale.setScalar(0.2 * s);
    add(g, sph, M.caparison ?? M.cowDark, 0.48 * s, 1.38 * s, 0).scale.set(0.12 * s, 0.1 * s, 0.04 * s);   // comb
    for (const z of [-0.12, 0.12]) cyl(g, 0.03 * s, 0.03 * s, 0.4 * s, 0, 0, z * s, M.metal, 6);
  },
  dog(g, { s = 1 }) {
    const sph = cached('sph', () => new THREE.SphereGeometry(1, 20, 14)), mat = M.dogCoat;
    add(g, sph, mat, 0, 1.55 * s, 0).scale.set(1.1 * s, 0.45 * s, 0.42 * s);
    add(g, sph, mat, 1.2 * s, 2.15 * s, 0).scale.set(0.42 * s, 0.36 * s, 0.32 * s);
    add(g, sph, mat, 1.55 * s, 2.05 * s, 0).scale.set(0.25 * s, 0.16 * s, 0.17 * s);           // snout
    for (const x of [-0.75, 0.75]) for (const z of [-0.25, 0.25]) cyl(g, 0.1 * s, 0.09 * s, 1.15 * s, x * s, 0, z * s, mat, 8);
    add(g, cached('dogTail', () => new THREE.CylinderGeometry(0.06, 0.09, 1.0, 6).rotateZ(0.9)), mat, -1.35 * s, 2.1 * s, 0);
  },
  manger(g, { len = 6 }) {                              // concrete feed manger along a shed's wall (wall behind, -z)
    box(g, len, 2.0, 2.2, 0, 0, 0, M.stepSide);
    box(g, len - 0.4, 0.05, 1.5, 0, 1.96, 0.1, M.soil);
    tall(g, len, 0.12, 0.12, 0, 3.6, 0.9, M.metal);                                        // tie rail
  },
  trough(g, { len = 3 }) {                              // water trough with a float valve
    box(g, len, 1.6, 1.6, 0, 0, 0, M.stepSide);
    box(g, len - 0.3, 0.04, 1.3, 0, 1.5, 0, M.water);
  },
  biogas(g, { r = 4.2 }) {                              // fixed-dome biogas plant: the dome mound, inlet tank, outlet chamber, gas pipe
    add(g, cached('dome' + r, () => new THREE.SphereGeometry(r, 28, 12, 0, Math.PI * 2, 0, Math.PI / 2)), M.stepSide, 0, 0, 0).scale.y = 0.35;
    cyl(g, 1.2, 1.2, 2.6, r + 1.4, 0, 0, M.stepSide, 18); cyl(g, 1.0, 1.0, 0.05, r + 1.4, 2.56, 0, M.soil, 18);   // dung mixing tank
    box(g, 3, 1.2, 3, -(r + 1.6), 0, 0, M.stepSide); box(g, 2.6, 0.04, 2.6, -(r + 1.6), 1.18, 0, M.soil);            // slurry outlet
    cyl(g, 0.1, 0.1, 2.4, 0, r * 0.35, 0, M.metal, 8); cyl(g, 0.25, 0.25, 0.3, 0, r * 0.35 + 2.0, 0, M.metal, 10);  // gas outlet and valve
  },
  fodder(g, { len = 10, d = 4 }) {                      // a bed of Napier fodder grass in clumps
    const blade = cached('napier', () => new THREE.ConeGeometry(0.5, 5.5, 5));
    for (let x = -len / 2 + 0.8; x < len / 2; x += 1.6) for (let z = -d / 2 + 0.8; z < d / 2; z += 1.6)
      add(g, blade, M.leaf, x + ((x * 7 + z * 3) % 1) * 0.3, 0, z).scale.set(1, 0.85 + ((x + z) % 3) * 0.1, 1);
  },
  hayStack(g, { r = 3, h = 6 }) { add(g, cached('hay' + r + h, () => new THREE.ConeGeometry(r, h, 16).translate(0, h / 2, 0)), M.hay, 0, 0, 0); },
  beeBox(g) { box(g, 1.6, 2.0, 0.15, 0, 0, 0, M.metal); box(g, 1.6, 1.2, 1.4, 0, 2.0, 0, M.woodLight); box(g, 1.8, 0.12, 1.6, 0, 3.2, 0, M.woodMid); },
  fence(g, { len, h = 4.5 }) {                          // livestock fence along local x: posts, top and bottom rails, mesh between
    const n = Math.max(1, Math.round(len / 6));
    for (let i = 0; i <= n; i++) tall(g, 0.25, h, 0.25, -len / 2 + i * len / n, 0, 0, M.woodMid);
    for (const y of [0.4, h - 0.2]) tall(g, len, 0.12, 0.1, 0, y, 0, M.woodMid);
    tall(g, len, h - 0.6, 0.02, 0, 0.4, 0, M.mesh);
  },
  goatDeck(g, { w = 12, d = 8, h = 3 }) {               // goats' slatted floor on posts, `h` off the ground, a ramp down at the front (+z)
    for (const sx of [-1, 1]) for (const sz of [-1, 0, 1]) tall(g, 0.3, h, 0.3, sx * (w / 2 - 0.2), 0, sz * (d / 2 - 0.2), M.woodMid);
    for (let x = -w / 2 + 0.2; x < w / 2; x += 0.45) box(g, 0.3, 0.12, d, x + 0.15, h - 0.12, 0, M.woodLight);
    tall(g, w, 2.4, 0.08, 0, h, -d / 2 + 0.04, M.woodMid);                                 // back board against the wall
    const ramp = box(g, 2.2, 0.12, Math.hypot(h, 4.5), -w / 2 + 1.6, h / 2, d / 2 + 2.2, M.woodMid);
    ramp.rotation.x = Math.atan2(h, 4.5);
  },
  coopDoor(g) {                                         // automatic coop door: a guillotine panel in two rails, the motor box and a light sensor on top
    for (const s of [-1, 1]) tall(g, 0.08, 2.6, 0.12, s * 0.75, 0, 0.06, M.metal);
    tall(g, 1.4, 1.3, 0.05, 0, 1.25, 0.08, M.woodLight);
    box(g, 0.7, 0.45, 0.35, 0, 2.6, 0.12, M.cabinet); box(g, 0.18, 0.08, 0.18, 0.2, 3.05, 0.12, M.screen);
  },
  henFeeder(g) {                                        // hanging gravity feeder (hopper over a pan) beside a bucket with nipple drinkers under it
    tall(g, 0.03, 1.4, 0.03, 0, 1.6, 0, M.metal, UNIT_CYL);
    tall(g, 0.45, 1.2, 0.45, 0, 0.6, 0, M.cabinet, UNIT_CYL); tall(g, 0.7, 0.12, 0.7, 0, 0.45, 0, M.metal, UNIT_CYL);
    tall(g, 0.5, 1.1, 0.5, 1.6, 1.3, 0, M.cabinet, UNIT_CYL);
    for (const a of [0, 2.1, 4.2]) tall(g, 0.03, 0.25, 0.03, 1.6 + 0.35 * Math.cos(a), 1.05, 0.35 * Math.sin(a), M.metal, UNIT_CYL);
  },
  mister(g, { len = 10, h = 8 }) {                      // misting line under a shed roof: a pipe along x with nozzles, fed down a post
    tall(g, len, 0.06, 0.06, 0, h, 0, M.metal); tall(g, 0.06, h, 0.06, -len / 2, 0, 0, M.metal);
    for (let x = -len / 2 + 1; x < len / 2; x += 2) tall(g, 0.06, 0.15, 0.06, x, h - 0.15, 0, M.porcelain, UNIT_CYL);
  },
  coop(g, { w = 7, d = 5 }) {                           // country hens' night coop on legs: board walls, mesh front, nest boxes, sloped roof, ramp
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) tall(g, 0.3, 2, 0.3, sx * (w / 2 - 0.2), 0, sz * (d / 2 - 0.2), M.woodMid);
    box(g, w, 0.2, d, 0, 2, 0, M.woodMid);
    tall(g, w, 4, 0.12, 0, 2.2, -d / 2 + 0.06, M.woodLight);
    for (const sx of [-1, 1]) tall(g, 0.12, 4, d, sx * (w / 2 - 0.06), 2.2, 0, M.woodLight);
    tall(g, w, 3.4, 0.03, 0, 2.2, d / 2 - 0.02, M.mesh);
    box(g, w * 0.6, 1.2, 1.4, w * 0.15, 2.2, -d / 2 - 0.7, M.woodMid);                     // nest boxes on the back
    const roof = box(g, w + 0.8, 0.15, d + 1.2, 0, 6.6, 0, M.tile); roof.rotation.x = -0.18;
    const ramp = box(g, 1.2, 0.1, 3.2, -w / 4, 1.0, d / 2 + 1.4, M.woodMid); ramp.rotation.x = 0.68;
  },
  duck(g, { s = 1, swim = false }) {                    // a duck (swim: sitting on a farm pond's water): body, neck and head, a bill; legs on land
    const sph = cached('sph', () => new THREE.SphereGeometry(1, 20, 14)), y = swim ? 0.25 : 0.45;
    add(g, sph, M.duckFeather, 0, y + 0.35 * s, 0).scale.set(0.6 * s, 0.32 * s, 0.36 * s);
    add(g, sph, M.duckFeather, 0.45 * s, y + 0.8 * s, 0).scale.setScalar(0.2 * s);
    add(g, sph, M.duckBill, 0.68 * s, y + 0.76 * s, 0).scale.set(0.14 * s, 0.05 * s, 0.09 * s);
    if (!swim) for (const z of [-0.12, 0.12]) cyl(g, 0.03 * s, 0.03 * s, 0.45 * s, 0, 0, z * s, M.duckBill, 6);
  },
  farmPond(g, { w = 40, d = 50 }) {                     // lined farm pond: an earth bund round it, dark water a little below the bund's top, a ramp for the ducks
    const b = 3;
    for (const [x, z, sx, sz] of [[0, -d / 2 - b / 2, w + 2 * b, b], [0, d / 2 + b / 2, w + 2 * b, b], [-w / 2 - b / 2, 0, b, d], [w / 2 + b / 2, 0, b, d]]) box(g, sx, 1.2, sz, x, 0, z, M.soil);
    box(g, w, 0.02, d, 0, 0.6, 0, M.pondWater).castShadow = false;
    const ramp = box(g, 3, 0.15, 6, -w / 2 + 1.5, 0.6, -d / 2 + 4, M.woodMid); ramp.rotation.x = 0.12;
  },
  azollaBed(g, { w = 6.5, d = 6.5 }) {                  // shallow azolla bed: a low brick kerb, the green fern mat on the water
    for (const [x, z, sx, sz] of [[0, -d / 2, w + 0.6, 0.6], [0, d / 2, w + 0.6, 0.6], [-w / 2, 0, 0.6, d], [w / 2, 0, 0.6, d]]) box(g, sx, 0.8, sz, x, 0, z, M.stepSide);
    box(g, w - 0.2, 0.02, d - 0.2, 0, 0.6, 0, M.leaf).castShadow = false;
  },
};
M.duckFeather = std(0xefece4, 0.9); M.duckBill = std(0xc98a2e, 0.8);
M.cowHide = std(0xe4e0d8, 0.95); M.cowDark = std(0x3a3a3a, 0.9); M.goatHide = std(0x4a4440, 0.95);
M.henFeather = std(0x9a6a44, 0.95); M.dogCoat = std(0xb79063, 0.95); M.hay = std(0xc9b26a, 1);

/* ============================================================ the viewer == */
const VIEWS = {
  plan3d: { cam: 'persp', dir: [0, 1, 0.26], fov: 30 },
  top: { cam: 'ortho', dir: [0, 1, 0.0001] },
  cad: { cam: 'ortho', dir: [0, 1, 0.0001], cad: true },
  iso: { cam: 'persp', dir: [0.72, 0.68, 0.9], fov: 30 },
  street: { cam: 'persp', dir: [0.12, 0.26, 1], fov: 40, whole: true },
  site: { cam: 'persp', dir: [0, 1, 0.42], fov: 30, site: true },
  rear: { cam: 'persp', dir: [-0.12, 0.26, -1], fov: 40, whole: true },   // the street view from the back garden
};
Object.assign(VIEWS.street, SITE.frame.street); Object.assign(VIEWS.rear, SITE.frame.rear);   // a plan may turn these cameras, e.g. past a tree at the door
const LIGHTS = {
  studio: { bg: 0xe6e6e6, hemi: 2.1, sun: 2.3, sunPos: [-45, 110, -35], fill: 0.5, rooms: 0 },
  sun: { bg: 0xe2e2e2, hemi: 1.1, sun: 3.6, sunPos: [18, 38, 120], fill: 0.2, rooms: 0 },
  night: { bg: 0x141414, hemi: 0.22, sun: 0.35, sunPos: [-40, 90, 30], fill: 0, rooms: 60 },
};
if (!P.PLOT) delete VIEWS.site;                      // no compound wall drawn, nothing to frame
const EXPLODE = 14;                                   // extra lift per storey in the stacked view
const MODE_OF = { ...Object.fromEntries(LEVELS.map(L => [L.id, L.key])), all: 'all' };
const KEY_MODE = { ...Object.fromEntries(LEVELS.map(L => [L.key, L.key])), ...(LEVELS.length > 1 && { e: 'all', b: 'all' }) };
const TOUCH = matchMedia('(pointer: coarse)').matches;   // a phone or tablet: no mouse to look with, a small GPU
const shown = o => { for (let p = o; p; p = p.parent) if (!p.visible) return false; return true; };
const lineDrawn = o => { for (let p = o.parent; p; p = p.parent) if (p.userData.lines) return true; return false; };

// A house is ~3k small meshes (chair legs, fronds, door arcs) and each one is a draw call. Once built, fold every
// mesh that never changes on its own into one mesh per layer group + material. Meshes the viewer trims (wall cut),
// picks (floors, walls) or tints (hover overlays) stay separate.
// Ageing materials, made once: translucent so the wall or floor reads through; damp fades out upward.
let _ageMats;
function AGE_MATS() {
  if (_ageMats) return _ageMats;
  const decal = (hex, opacity, o = {}) => std(hex, 0.95, 0, { transparent: true, opacity, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, ...o });
  const fade = canvasTexture(4, 64, (g, w, h) => {
    const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, 'rgba(255,255,255,0)'); gr.addColorStop(0.55, 'rgba(255,255,255,0.7)'); gr.addColorStop(1, 'rgba(255,255,255,1)');
    g.fillStyle = gr; g.fillRect(0, 0, w, h);
  }, false);
  return (_ageMats = {
    damp: decal(0x5b4a32, 0.6, { map: fade }), streak: decal(0x3c3a30, 0.32, { map: fade }), rust: decal(0x8a4a1c, 0.42, { map: fade }),
    moss: decal(0x45612a, 0.85), wear: decal(0xe6d9c8, 0.3), termite: decal(0x2a2015, 0.7),
  });
}

function mergeStatic(layer, apart) {
  layer.updateMatrixWorld(true);
  const inv = layer.matrixWorld.clone().invert(), bins = new Map();
  layer.traverse(o => {
    if (!o.isMesh || apart.has(o) || Array.isArray(o.material) || !o.visible) return;
    const k = [o.material.uuid, o.userData.cad?.uuid, o.castShadow, o.receiveShadow, !!o.userData.rug, !!o.userData.keep, o.renderOrder].join();
    if (!bins.has(k)) bins.set(k, []);
    bins.get(k).push(o);
  });
  const flat = (g, m) => {                       // same attribute set for every piece: non-indexed position / normal / uv
    const x = g.index ? g.toNonIndexed() : g.clone();
    for (const a of Object.keys(x.attributes)) if (!['position', 'normal', 'uv'].includes(a)) x.deleteAttribute(a);
    if (!x.attributes.normal) x.computeVertexNormals();
    if (!x.attributes.uv) x.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array(x.attributes.position.count * 2), 2));
    x.clearGroups();
    return x.applyMatrix4(m);
  };
  for (const ms of bins.values()) {
    if (ms.length < 2) continue;
    const mats = ms.map(o => new THREE.Matrix4().multiplyMatrices(inv, o.matrixWorld));
    const geo = mergeGeometries(ms.map((o, i) => flat(o.geometry, mats[i])));
    if (ms.some(o => o.geometry.userData.outline))  // CAD mode outlines rounded boxes as crisp boxes
      geo.userData.outline = mergeGeometries(ms.map((o, i) => flat(o.geometry.userData.outline || o.geometry, mats[i])));
    const m = new THREE.Mesh(geo, ms[0].material);
    Object.assign(m, { castShadow: ms[0].castShadow, receiveShadow: ms[0].receiveShadow, renderOrder: ms[0].renderOrder });
    Object.assign(m.userData, ms[0].userData);
    ms.forEach(o => o.removeFromParent());
    layer.add(m);
  }
}

// Binary STL for a 3D printer: the meshes' triangles whose centre lies in `box`, at 1:100 (feet → mm), z up.
// Normals stay zero: slicers take them from the winding.
function stl(meshes, box) {
  const toMm = new THREE.Matrix4().makeRotationX(Math.PI / 2).scale(new THREE.Vector3(3.048, 3.048, 3.048));
  const out = [], t = [new THREE.Vector3(), new THREE.Vector3(), new THREE.Vector3()], c = new THREE.Vector3();
  for (const o of meshes) {
    const pos = o.geometry.attributes.position, idx = o.geometry.index, n = idx ? idx.count : pos.count;
    for (let i = 0; i < n; i += 3) {
      t.forEach((v, k) => v.fromBufferAttribute(pos, idx ? idx.getX(i + k) : i + k).applyMatrix4(o.matrixWorld));
      if (!box.containsPoint(c.copy(t[0]).add(t[1]).add(t[2]).divideScalar(3))) continue;
      for (const v of t) out.push(...v.applyMatrix4(toMm).toArray());
    }
  }
  const dv = new DataView(new ArrayBuffer(84 + out.length / 9 * 50));
  dv.setUint32(80, out.length / 9, true);
  out.forEach((x, i) => dv.setFloat32(84 + Math.floor(i / 9) * 50 + 12 + (i % 9) * 4, x, true));
  return dv.buffer;
}

function download(blob, name) {
  const a = document.createElement('a');
  a.download = name; a.href = URL.createObjectURL(blob); a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 10000);
}

const DOWN = new THREE.Vector3(0, -1, 0), UP = new THREE.Vector3(0, 1, 0);

// The walk-through figure: a plain, faceless 5'-6" person (feet at y 0, facing +z, head top at 5.5'), with its legs and
// arms hung from pivots so walkPose() can swing them. Generic on purpose: grey-blue top, dark trousers, no face.
function makeWalker() {
  const skin = std(0xc69c74, 0.7), top = std(0x4f6d7a, 0.85), legs = std(0x3b3f4a, 0.9), shoe = std(0x2a2522, 0.8);
  const cyl = (r0, r1, len, mat, y) => { const m = new THREE.Mesh(new THREE.CylinderGeometry(r0, r1, len, 14), mat); m.position.y = y; return m; };
  const round = (w, h, d, r, mat, y, z = 0) => { const m = new THREE.Mesh(new RoundedBoxGeometry(w, h, d, 2, r), mat); m.position.set(0, y, z); return m; };
  const g = new THREE.Group(), body = new THREE.Group(), u = { body, phase: 0, amp: 0 };
  body.position.y = 2.8; g.add(body);                                       // hip height of a 5'-6" person
  body.add(round(1.05, 0.45, 0.62, 0.15, legs, 0.05));                      // pelvis
  body.add(round(1.2, 1.45, 0.66, 0.25, top, 0.95));                        // chest, shoulders at about 4'-5"
  body.add(cyl(0.14, 0.16, 0.3, skin, 1.78));                               // neck
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.36, 20, 14), skin);
  head.scale.set(0.9, 1.08, 0.95); head.position.y = 2.3; body.add(head);  // eyes about 5'-1", top of head 5'-6"
  for (const s of [-1, 1]) {
    const hip = new THREE.Group(), knee = new THREE.Group(), sh = new THREE.Group(), el = new THREE.Group();
    hip.position.set(s * 0.3, 2.8, 0); g.add(hip);
    hip.add(cyl(0.2, 0.17, 1.3, legs, -0.65));
    knee.position.y = -1.3; hip.add(knee);
    knee.add(cyl(0.16, 0.12, 1.25, legs, -0.625));
    knee.add(round(0.34, 0.24, 0.85, 0.08, shoe, -1.37, 0.17));            // shoe, toe forward
    sh.position.set(s * 0.74, 1.58, 0); sh.rotation.z = s * 0.06; body.add(sh);
    sh.add(cyl(0.13, 0.11, 1.0, top, -0.5));
    el.position.y = -1.0; sh.add(el);
    el.add(cyl(0.1, 0.085, 0.9, skin, -0.45));
    const hand = new THREE.Mesh(new THREE.SphereGeometry(0.11, 10, 8), skin); hand.position.y = -0.98; el.add(hand);
    u[s < 0 ? 'L' : 'R'] = { hip, knee, sh, el };
  }
  const blob = new THREE.Mesh(new THREE.CircleGeometry(0.85, 24), basic(0x000000, { transparent: true, opacity: 0.22, depthWrite: false }));
  blob.rotation.x = -Math.PI / 2; blob.position.y = 0.04; g.add(blob);     // a soft contact shadow, no shadow-map redraws
  g.traverse(o => { if (o.isMesh) o.castShadow = false; });              // (not userData.keep: hideInk() would hide it)
  g.userData = u;
  return g;
}

// Swing the figure's limbs for a ground speed in ft/s: a walk up to about 4.5, a run towards 12, standing still at 0.
function walkPose(fig, dt, speed) {
  const u = fig.userData, k = Math.min(1, speed / 4.5), run = Math.max(0, Math.min(1, (speed - 5) / 6));
  u.amp += ((speed > 0.3 ? 0.3 + 0.3 * k + 0.35 * run : 0) - u.amp) * Math.min(1, dt * 8);
  u.phase += dt * Math.PI * speed / (2.2 + 0.15 * speed);                   // one step per half cycle, longer strides when running
  const s = Math.sin(u.phase), c = Math.cos(u.phase), a = u.amp;
  u.L.hip.rotation.x = -s * a; u.R.hip.rotation.x = s * a;                 // legs swing opposite each other
  u.L.knee.rotation.x = 0.05 + Math.max(0, c) * a * 1.5;                  // the knee bends as its leg swings through
  u.R.knee.rotation.x = 0.05 + Math.max(0, -c) * a * 1.5;
  u.L.sh.rotation.x = s * a * 0.8; u.R.sh.rotation.x = -s * a * 0.8;       // arms swing against the legs
  u.L.el.rotation.x = u.R.el.rotation.x = -(0.15 + 0.25 * k + 0.9 * run);
  u.body.position.y = 2.8 - 0.05 * a + Math.abs(c) * 0.08 * a;             // a little bob, highest as the legs pass
  u.body.rotation.x = 0.03 + 0.16 * run;                                   // lean into a run
}

// Fade the figure (k 0 hidden … 1 solid), so a camera squeezed in close behind it still shows the room.
function fadeWalker(fig, k) {
  k = Math.max(0, Math.min(1, k));
  fig.visible = k > 0.02;
  const op = 0.3 + 0.7 * k, see = op < 0.99;
  if (fig.userData.op === op) return;
  fig.userData.op = op;
  fig.traverse(o => {
    if (!o.isMesh || o.material.opacity === undefined || o.geometry.type === 'CircleGeometry') return;
    if (o.material.transparent !== see) { o.material.transparent = see; o.material.needsUpdate = true; }
    o.material.opacity = see ? op : 1;
  });
}

// The first connected gamepad (any USB or Bluetooth pad; the standard layout is assumed), and a round stick deadzone.
const padNow = () => { const ps = [...(navigator.getGamepads?.() ?? [])].filter(p => p?.connected); return ps.find(p => p.mapping === 'standard') || ps[0] || null; };
const stick = (x = 0, y = 0) => { const m = Math.hypot(x, y), k = Math.min(1, Math.max(0, (m - 0.15) / 0.8)); return m ? [x / m * k, y / m * k, k] : [0, 0, 0]; };

class Viewer {
  constructor() {
    this.el = document.getElementById('stage');
    this.cut = DEFAULT_CUT;
    this.mode = 'g';
    this.view = 'plan3d';
    this.selected = null;
    this.hovered = null;
    this.layers = { labels: true, furniture: true, household: true, openings: true, dims: true, vastu: false, site: true, roof: false };
    this.svc = { show: 'off', alone: false };
    this.floorMeshes = [];
    this.wallMeshes = [];
    this.overlays = new Map();
    this.dirty = true;
    this.initRenderer();
    this.build();
    this.initUI();
    this.initInteraction();
    this.setLight('studio');
    const q = new URLSearchParams(location.search);
    this.setMode(MODE_OF[q.get('floor')] || 'g', true);
    this.setView(VIEWS[q.get('view')] ? q.get('view') : 'plan3d', true);
    if (roomById[q.get('room')]) this.select(q.get('room'));
    if (q.get('years') === '10' && P.AGEING) this.setTenYears(true);
    if (S && q.get('sim')) this.setSim(q.get('sim'));
    if (SV && q.get('services')) this.setServices(q.get('services'), q.get('alone') === '1');
    this.loop();
  }

  get whole() { return !!VIEWS[this.view].whole && !this.cadOn; }
  get active() { return LEVELS.findIndex(L => L.key === this.mode); }     // -1 in the stacked view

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
    this.camera = this.persp;

    this.hemi = new THREE.HemisphereLight(0xffffff, 0x8a8a8a, 2);
    this.sun = new THREE.DirectionalLight(0xffffff, 2.3);
    this.sun.castShadow = true;
    const SR = SITE.shadow ?? 80;                       // a big site (the Second Home's two acres) widens the sun's shadow box
    Object.assign(this.sun.shadow.camera, { left: -SR, right: SR, top: SR, bottom: -SR, near: SR > 80 ? -2 * SR : 1, far: Math.max(500, 3 * SR) });
    this.sun.shadow.mapSize.setScalar(TOUCH ? 2048 : 4096);   // a phone's GPU and memory
    this.sun.shadow.bias = -0.0004; this.sun.shadow.normalBias = 0.03;
    this.fill = new THREE.DirectionalLight(0xffffff, 0.5);
    this.fill.position.set(60, 80, 70);
    this.scene.add(this.hemi, this.sun, this.sun.target, this.fill);
    window.addEventListener('resize', () => this.onResize());
  }

  group(name, parent = this.scene) { const g = new THREE.Group(); g.name = name; parent.add(g); return g; }

  build() {
    this.g = { site: this.group('landscape'), base: this.group('base'), dims: this.group('dims'), vastu: this.group('vastu'), roof: this.group('roof') };
    this.g.base.userData.lines = true;
    this.levels = LEVELS.map(L => {
      const root = this.group(`level-${L.id}`);
      const sub = (name, lines = false) => { const g = this.group(name, root); g.userData.lines = lines; return g; };
      return { ...L, root, floors: sub('floors'), walls: sub('walls'), openings: sub('openings', true), arch: sub('arch', true),
        stairs: sub('stairs', true), furniture: sub('furniture', true), household: sub('household', true), aged: sub('aged', true), art: sub('art', true), labels: sub('labels'), fx: sub('fx'), lamps: sub('lamps'), sim: sub('sim'),
        plumb: sub('plumbing'), wire: sub('wiring'), equip: sub('equipment') };
    });
    this.buildSite();
    for (const L of this.levels) {
      cutLevel = L.id;
      this.buildFloors(L); this.buildWalls(L); this.buildOpenings(L); this.buildFurniture(L); this.buildAgeing(L); this.buildLabels(L); this.buildLamps(L);
      this.buildStairs(L);
    }
    cutLevel = 0;
    this.buildConcrete(); this.buildDims(); this.buildVastu();
    if (SITE.roof) this.buildRoof();
    if (SV) this.buildServices();
    const apart = new Set([...CUTS.flat().map(c => c.m), ...this.floorMeshes, ...this.wallMeshes]);
    for (const g of [this.g.site, this.g.base, this.g.dims, this.g.vastu, this.g.roof, ...this.levels.flatMap(L => [L.openings, L.arch, L.stairs, L.furniture, L.household, L.aged, L.art])])
      mergeStatic(g, apart);
  }

  /* -------------------------------------------------------- services --- */
  // Plumbing and wiring from the plan's services.js, drawn as their own models: every pipe and cable a coloured tube,
  // merged into one mesh per storey and system, with the fittings, boards, points and chambers as small marks. They keep
  // their colours in the CAD view (userData.keep), and the Services panel shows them over the house or alone.
  buildServices() {
    const UP = new THREE.Vector3(0, 1, 0), lv = h => Math.max(0, LEVELS.findLastIndex(L => h >= L.ffl));   // the storey a height falls in
    const mats = {}, mat = (key, color) => (mats[key] ??= std(color, 0.55));
    const radius = s => SV.SYS[s.sys].group === 'plumbing' ? Math.max(0.05, s.size / 304.8 / 2) : s.sys === 'mains' ? 0.08 : s.sys === 'data' ? 0.028 : s.sys === 'earth' ? 0.04 : 0.034;
    const P3 = q => new THREE.Vector3(wx(q[0]), q[2], wz(q[1]));
    const tube = (a, b, r) => {
      const A = P3(a), d = P3(b).sub(A), L = d.length();
      const g = new THREE.CylinderGeometry(r, r, L, 7, 1, true).translate(0, L / 2, 0);
      g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(UP, d.normalize())); g.translate(A.x, A.y, A.z);
      return g;
    };
    const ball = (q, r) => new THREE.SphereGeometry(r, 7, 5).translate(...P3(q).toArray());
    const bins = new Map();     // level|sys → geometries
    const put = (level, key, g) => { const k = `${level}|${key}`; if (!bins.has(k)) bins.set(k, []); bins.get(k).push(g); };
    for (const s of SV.SEGMENTS) put(s.level, s.sys, tube(s.a, s.b, radius(s)));
    for (const r of SV.RUNS) {        // elbows where a pipe turns, so the joints read as fittings
      if (SV.SYS[r.sys].group !== 'plumbing') continue;
      const rr = Math.max(0.05, r.size / 304.8 / 2) * 1.15;
      for (let i = 1; i < r.pts.length - 1; i++) put(lv(r.pts[i][2]), r.sys, ball(r.pts[i], rr));
    }
    // marks: what a fitter would mark on the walls and the ground
    const mark = (level, key, geo, q, color) => { const g = geo.clone().translate(...P3(q).toArray()); put(level, `${key}#${color}`, g); };
    const G = {
      board: new THREE.BoxGeometry(0.55, 0.4, 0.1), socket: new THREE.BoxGeometry(0.3, 0.26, 0.1), light: new THREE.CylinderGeometry(0.32, 0.32, 0.08, 14),
      bollard: new THREE.CylinderGeometry(0.15, 0.15, 3, 10).translate(0, -1.5, 0), fan: new THREE.TorusGeometry(0.42, 0.06, 6, 18).rotateX(Math.PI / 2),
      db: new THREE.BoxGeometry(1.4, 2.0, 0.45), chamber: new THREE.BoxGeometry(1.5, 0.25, 1.5), gully: new THREE.BoxGeometry(0.9, 0.25, 0.9),
      trap: new THREE.CylinderGeometry(0.3, 0.3, 0.05, 12), cowl: new THREE.ConeGeometry(0.3, 0.6, 10).translate(0, 0.3, 0), valve: new THREE.SphereGeometry(0.2, 8, 6),
      pit: new THREE.CylinderGeometry(0.55, 0.55, 0.3, 12), rod: new THREE.CylinderGeometry(0.05, 0.05, 4, 6).translate(0, -2, 0), outlet: new THREE.CylinderGeometry(0.35, 0.35, 0.12, 12),
      tap: new THREE.SphereGeometry(0.22, 8, 6),
      panel: new THREE.BoxGeometry(1, 0.08, 1), batten: new THREE.BoxGeometry(4, 0.1, 0.25), pillar: new THREE.BoxGeometry(0.6, 0.6, 0.6),
      joint: new THREE.BoxGeometry(0.35, 0.5, 0.2), mast: new THREE.CylinderGeometry(0.06, 0.08, 1, 8).translate(0, 0.5, 0), tip: new THREE.ConeGeometry(0.3, 0.8, 10).translate(0, 0.4, 0),
    };
    const wireColor = k => ({ light: 0xff8a00, fan: 0xff8a00, exhaust: 0xff8a00, s6: 0x2a9d5c, ups: 0xc9a800, kitchen: 0x7b2cbf, fridge: 0x7b2cbf, dish: 0x7b2cbf, washer: 0x7b2cbf, s16: 0x7b2cbf, ac: 0x0aa5e8, geyser: 0xd81b60, pump: 0xd81b60, pumpSmall: 0xd81b60, ev: 0xd81b60, board: 0xf5f5f5 })[k] ?? 0x888888;
    for (const p of SV.POINTS) {
      const q = [p.x, p.y, p.h], l = lv(p.h), c = wireColor(p.kind);
      if (p.kind === 'board') mark(l, 'wire', G.board, q, 0x333333);
      else if (p.kind === 'light') {      // the fitting's own shape (SV.FITTINGS): disc, panel, batten, bollard or pillar light
        const sh = SV.FITTINGS?.[p.fitting]?.shape, geo = sh === 'panel' ? G.panel : sh === 'batten' ? G.batten : sh === 'pillar' ? G.pillar : sh === 'bollard' || p.bollard ? G.bollard : G.light;
        mark(l, 'wire', geo, q, c);
      }
      else if (p.kind === 'fan') mark(l, 'wire', G.fan, q, c);
      else mark(l, 'wire', G.socket, q, c);
    }
    const nodeLook = {
      db: [G.db, 0x222222], meter: [G.db, 0x222222], chamber: [G.chamber, 0x6b3a1e], gully: [G.gully, 0xb08a4a], trap: [G.trap, 0xb08a4a], cowl: [G.cowl, 0x8c8c8c],
      valve: [G.valve, null], earthPit: [G.pit, 0x2e7d32], outlet: [G.outlet, 0x14a38f], tap: [G.tap, 0x1f6fe0], hub: [G.board, 0x5c6bc0], inverter: [G.db, 0xc9a800],
      testJoint: [G.joint, 0x8d6e63],
      battery: [G.db, 0xc9a800], access: [G.pillar, 0x795548], cleanout: [G.valve, 0x6b3a1e], sensor: [G.joint, 0x00897b], mvalve: [G.valve, 0x00897b], leak: [G.trap, 0x00bcd4], timer: [G.valve, 0x43a047], diverter: [G.valve, 0x9c7c38],
    };
    for (const n of SV.NODES) {
      const look = nodeLook[n.kind];
      if (!look) continue;
      const grp = SV.SYS[n.sys].group === 'plumbing' ? 'plumb' : 'wire';
      mark(n.level, grp, look[0], [n.x, n.y, n.h + (n.kind === 'chamber' || n.kind === 'gully' ? 0.13 : 0)], look[1] ?? SV.SYS[n.sys].color);
      if (n.kind === 'earthPit') mark(n.level, grp, G.rod, [n.x, n.y, n.h], 0x2e7d32);
    }
    for (const n of SV.NODES.filter(n => n.kind === 'lpsMast')) {      // the lightning air terminal: a mast and its tip, on the roof
      mark(n.level, 'wire', G.mast.clone().scale(1, n.mast, 1), [n.x, n.y, n.h], 0x8d6e63);
      mark(n.level, 'wire', G.tip, [n.x, n.y, n.h + n.mast], 0xb0b0b0);
    }
    // equipment as plain shapes, for the Alone view (the house's own tanks and pumps hide with it)
    const eq = (level, geo, q, color) => mark(level, 'equip', geo, q, color);
    for (const n of SV.NODES) {
      if (n.kind === 'tank') eq(lv(n.h), new THREE.CylinderGeometry(1.7, 1.7, SV.ASSUME.tank.height, 18).translate(0, SV.ASSUME.tank.height / 2, 0), [n.x, n.y, n.h], 0x3a3a3a);
      if (n.kind === 'heater') eq(lv(n.h), new THREE.CylinderGeometry(0.8, 0.8, 6, 14).rotateX(Math.PI / 2).translate(0, 0.8, 0), [n.x, n.y, n.h], 0xe02020);
      if (n.kind === 'pump') eq(lv(n.h), new THREE.BoxGeometry(1.2, 0.9, 0.8).translate(0, 0.45, 0), [n.x, n.y, n.h], SV.SYS[n.sys].color);
      if (['sump', 'septic'].includes(n.kind)) eq(0, new THREE.BoxGeometry(n.w || 4, 3, n.d || 4).translate(0, -1.5, 0), [n.x, n.y, 0.01], n.kind === 'sump' ? 0x0b2f7a : 0x6b3a1e);
      if (['soak', 'recharge', 'bore', 'well', 'pit', 'grease', 'filter', 'greyTank'].includes(n.kind)) eq(0, new THREE.CylinderGeometry((n.d || 2) / 2, (n.d || 2) / 2, 2.5, 14).translate(0, -1.25, 0), [n.x, n.y, 0.01], SV.SYS[n.sys].color);
      if (n.kind === 'treat') for (const [dx, c] of [[-1.3, 0x1f4e9e], [0, 0x2e6fd0], [1.3, 0x9aa7b8]]) eq(0, new THREE.CylinderGeometry(0.5, 0.5, 4.2, 14).translate(0, 2.1, 0), [n.x + dx, n.y + 1.0, n.h], c);
      if (n.kind === 'pv') eq(lv(n.h), new THREE.BoxGeometry(13.2, 0.15, 8).translate(0, 0.1, 0), [n.x, n.y, n.h], 0x1d2a44);
      if (n.kind === 'dish') eq(lv(n.h), new THREE.SphereGeometry(0.9, 10, 6, 0, Math.PI * 2, 0, Math.PI / 2.4).rotateZ(-Math.PI / 2), [n.x, n.y, n.h], 0xcccccc);
    }
    for (const [k, geos] of bins) {
      const [level, key] = k.split('|'), [sys, color] = key.split('#');
      const L = this.levels[+level], grp = color ? (sys === 'equip' ? L.equip : sys === 'plumb' ? L.plumb : L.wire) : SV.SYS[sys].group === 'plumbing' ? L.plumb : L.wire;
      const g = mergeGeometries(geos, false); geos.forEach(x => x.dispose());
      const m = new THREE.Mesh(g, color ? mat(`n${color}`, +color) : mat(sys, SV.SYS[sys].color));
      m.userData.keep = true; m.castShadow = false; m.receiveShadow = false;
      grp.add(m);
    }
    for (const L of this.levels) L.plumb.visible = L.wire.visible = L.equip.visible = false;
  }

  // Services panel: Off, Plumbing, Wiring or Both, over the house or alone; the legend and a summary of the schedules.
  setServices(show, alone = this.svc.alone) {
    if (!SV) return;
    this.svc.show = ['plumbing', 'wiring', 'both'].includes(show) ? show : 'off';
    this.svc.alone = !!alone;
    document.querySelectorAll('#svc-pick button').forEach(b => b.classList.toggle('on', b.dataset.svc === this.svc.show));
    document.getElementById('svc-alone').checked = this.svc.alone;
    const on = this.svc.show !== 'off', groups = this.svc.show === 'both' ? ['plumbing', 'wiring'] : [this.svc.show];
    // buried runs sit under the ground plane: drop it while the services show
    if (this.ground) this.ground.position.y = on ? -6 : -0.01;
    const out = document.getElementById('svc-out');
    if (!on) out.innerHTML = '';
    else {
      const used = new Set(SV.SEGMENTS.map(s => s.sys));
      const legend = Object.entries(SV.SYS).filter(([k, v]) => groups.includes(v.group) && used.has(k))
        .map(([, v]) => `<li><i style="background:#${v.color.toString(16).padStart(6, '0')}"></i>${v.name}</li>`).join('');
      const sch = SV.schedule(), m = g => sch.filter(s => SV.SYS[s.sys].group === g).reduce((t, s) => t + s.m, 0);
      const dbs = SV.BOARDS ? Object.keys(SV.BOARDS).filter(k => SV.CIRCUITS.some(c => c.db === k)) : ['MDB', 'SDB', 'ADB'], ld = dbs.map(SV.dbLoad), con = ld.reduce((t, x) => t + x.connected, 0);
      const lines = [];
      if (groups.includes('plumbing')) lines.push(`<b>Plumbing:</b> ${SV.FIXTURES.length} fittings, ${SV.STACK_LIST.length} soil stacks with vents, about ${m('plumbing')} m of pipe.`);
      if (groups.includes('wiring')) lines.push(`<b>Wiring:</b> ${SV.CIRCUITS.length} circuits on ${dbs.length} board${dbs.length > 1 ? 's' : ''}, ${SV.POINTS.filter(p => p.kind === 'light').length} light points, connected ${(con / 1000).toFixed(1)} kW, about ${(ld.reduce((t, x) => t + (x.demand ?? x.connected * SV.ASSUME.diversity), 0) / 1000).toFixed(0)} kW demand.`);
      lines.push(`Buried runs show best with Alone or in the CAD view. Full schedules: <a href="../${META.id}/SERVICES.md" target="_blank" rel="noopener">SERVICES.md</a>.`);
      out.innerHTML = `<ul class="svc-legend">${legend}</ul><p class="svc-sum">${lines.join('<br>')}</p>`;
    }
    this.applyLevels();
  }

  /* ---------------------------------------------------------- ageing --- */
  // The marks ten years leave (plan.js AGEING): damp bands, drip streaks, moss, worn floor, termite rings. They go in the
  // level's `aged` group, shown with the "10 years later" switch; wall marks are trimmed by the wall cut like walls.
  buildAgeing(L) {
    const marks = (P.AGEING || []).filter(m => m.level === L.id);
    if (!marks.length) return;
    const A = AGE_MATS(), G = new THREE.Group(); G.position.y = L.ffl; L.aged.add(G);
    const strip = (m, a, b, y0, y1, mat) => {          // a decal on the wall face, just proud of it
      const off = m.side * ((m.t || 0.7) / 2 + 0.03), mid = (a + b) / 2, len = b - a;
      return m.axis === 'h' ? tall(G, len, y1 - y0, 0.02, wx(mid), y0, wz(m.c + off), mat) : tall(G, 0.02, y1 - y0, len, wx(m.c + off), y0, wz(mid), mat);
    };
    for (const m of marks) {
      if (m.kind === 'wear') { ellipse(G, m.rx, m.ry, 0.01, wx(m.x), 0.045, wz(m.y), A.wear).castShadow = false; continue; }
      if (m.kind === 'termite') { cyl(G, 0.3, 0.36, 0.6, wx(m.x), 0.9, wz(m.y), A.termite, 14).castShadow = false; continue; }
      if (m.kind === 'moss') {
        const mid = (m.a + m.b) / 2, len = m.b - m.a;
        (m.axis === 'h' ? tall(G, len, 0.04, 0.7, wx(mid), m.top + 0.02, wz(m.c), A.moss) : tall(G, 0.7, 0.04, len, wx(m.c), m.top + 0.02, wz(mid), A.moss)).castShadow = false;
        continue;
      }
      const mat = A[m.kind];
      if (!m.drips) { strip(m, m.a, m.b, m.y0, m.y1, mat).castShadow = false; continue; }
      for (let u = m.a + 0.5, i = 0; u < m.b - 0.4; u += 2.3, i++) {   // drips of varied length hanging from the top
        const len = (m.y1 - m.y0) * (0.45 + 0.55 * ((i * 0.618) % 1));
        strip(m, u, u + 0.6, m.y1 - len, m.y1, mat).castShadow = false;
      }
    }
  }

  /* ------------------------------------------------------- simulate --- */
  // The Simulate panel (plans whose plan.js sets SIM, numbers from their sim.js): a coloured wash over each room's
  // floor for the chosen simulation, a red marker at every problem spot, the sun put where it stands at the chosen month
  // and hour, and the list of issues found, each with its fix. Click an issue to go to its room.
  setSim(id) {
    if (!S) return;
    const was = this.sim;
    this.sim = S.SIMS.some(s => s.id === id) ? id : null;
    this.simRes ??= S.runAll();
    document.querySelectorAll('#sim-pick button').forEach(b => b.classList.toggle('on', b.dataset.sim === (this.sim || 'off')));
    const hr = document.getElementById('sim-hour');
    document.getElementById('sim-sun').hidden = !['heat', 'day'].includes(this.sim);
    document.getElementById('sim-month-l').hidden = this.sim !== 'heat';
    [hr.min, hr.max] = this.sim === 'day' ? [5, 23] : [6, 18];
    if (Number(hr.value) > Number(hr.max)) hr.value = hr.max;
    hr.dispatchEvent(new Event('sync'));
    if (this.sim === 'heat' && was !== 'heat') { this.lightBefore = this.light; this.setLight('sun'); }
    if (was === 'heat' && this.sim !== 'heat') this.setLight(this.lightBefore || 'studio');
    this.drawSim();
  }

  drawSim() {
    for (const L of this.levels) for (const m of [...L.sim.children]) { if (!m.userData.pin) m.geometry.dispose(); m.material.dispose(); m.removeFromParent(); }
    const out = document.getElementById('sim-out'), id = this.sim;
    this.dirty = true;
    if (!id) { out.innerHTML = ''; return; }
    const R = this.simRes[id], month = Number(document.getElementById('sim-month').value), hour = Number(document.getElementById('sim-hour').value);
    const wash = (room, color, opacity) => {
      const r = roomById[room]; if (!r) return;
      const L = this.levels[r.level];
      for (const [x0, y0, x1, y1] of r.rects) {
        const m = new THREE.Mesh(flatQuad(x0, y0, x1, y1, L.ffl + 0.12), new THREE.MeshBasicMaterial({ color, transparent: true, opacity, depthWrite: false }));
        m.renderOrder = 3; m.userData.keep = true; L.sim.add(m);
      }
    };
    const mix = (a, b, t) => new THREE.Color(a).lerp(new THREE.Color(b), Math.max(0, Math.min(1, t)));
    let head = '';
    if (id === 'heat') {
      const sun = S.sunPosition(month, hour), v = sun.vec, gains = S.roomGains(month, hour);
      this.sun.position.set(v[1] * 125, Math.max(v[2], 0.02) * 125, v[0] * 125);
      this.sun.intensity = sun.alt > 0 ? LIGHTS.sun.sun : 0.2;
      this.shadows = true;
      for (const [room, W] of Object.entries(gains)) if (W > 20) wash(room, mix(0xffd56b, 0xd7301f, W / 1500), 0.25 + 0.4 * Math.min(1, W / 1500));
      const top = Object.entries(gains).filter(([, W]) => W > 20).sort((a, b) => b[1] - a[1]).slice(0, 5);
      const dirs = ['north', 'north-east', 'east', 'south-east', 'south', 'south-west', 'west', 'north-west'];
      head = `<p class="note">${MONTHS[month - 1]}, ${fmtHour(hour)} (sun time): the sun is ${sun.alt > 0 ? `${Math.round(sun.alt)}° up in the ${dirs[Math.round(sun.az / 45) % 8]}` : 'down'}.</p>`
        + (top.length ? `<ul class="sim-now">${top.map(([r, W]) => `<li><span>${esc(roomById[r].name)}</span><b>${Math.round(W)} W</b></li>`).join('')}</ul>` : '<p class="note">No direct sun through any window now.</p>');
    } else if (id === 'air') {
      for (const [room, a] of Object.entries(R.rooms)) wash(room, [0xd7301f, 0xf0a030, 0x2e9e5b][a.score.summer], 0.35);
      head = '<p class="note">Summer and south-west monsoon wind: green, air crosses the room; amber, some air; red, still.</p>';
    } else if (id === 'rain') {
      for (const r of R.rows) for (const room of r.roofs) wash(room, 0x2b7bd6, 0.3);
      head = `<p class="note">Blue: roofs that drain to the downpipes (${P.DOWNPIPES.length} outlets).</p>`;
    } else if (id === 'day') {
      const max = Math.max(...Object.values(R.footfall)), at = S.whereAt(R, hour * 60), seen = {};
      for (const [room, n] of Object.entries(R.footfall)) wash(room, mix(0xfff0b3, 0xd7301f, n / max), 0.2 + 0.45 * n / max);
      for (const p of at.filter(p => p.room)) {
        const r = roomById[p.room], L = this.levels[r.level], [cx, cy] = P.roomCentroid(r), k = seen[p.room] = (seen[p.room] || 0) + 1;
        const m = new THREE.Mesh(cached('simPerson', () => new THREE.SphereGeometry(0.9, 16, 12)), new THREE.MeshBasicMaterial({ color: p.color }));
        m.position.set(wx(cx + (k - 1) * 2.2 - 1), L.ffl + 3, wz(cy)); m.userData.keep = m.userData.pin = true; m.renderOrder = 4; L.sim.add(m);
      }
      head = `<p class="note">${fmtHour(hour)}: where everyone is. The wash shows how often each room is walked through in a day.</p>`
        + `<ul class="sim-now">${at.map(p => `<li><span><i style="background:#${p.color.toString(16).padStart(6, '0')}"></i>${esc(p.name)}</span><b>${p.room ? esc(roomById[p.room].name) : 'out'}</b></li>`).join('')}</ul>`;
    } else if (id === 'damp') {
      for (const r of R.rows) wash(r.id, { high: 0xd7301f, medium: 0xf0a030, low: 0xf4d35e }[r.band], 0.35);
      head = '<p class="note">Where damp and wear show first by year 10: red high, amber medium, yellow low.</p>';
    } else if (id === 'water') {
      for (const s of R.showers.filter(s => s.room && !s.far)) wash(s.room, s.bar < 0.5 ? 0xd7301f : s.bar < 0.7 ? 0xf0a030 : 0x2e9e5b, 0.35);
      head = '<p class="note">Baths by shower pressure from the roof tanks: green 0.7 bar and over, amber 0.5 to 0.7, red under 0.5.</p>';
    }
    for (const i of R.issues.filter(i => i.at)) {
      const L = this.levels[i.level ?? 0];
      const m = new THREE.Mesh(cached('simPin', () => new THREE.CylinderGeometry(0.7, 0.7, 0.3, 20)), new THREE.MeshBasicMaterial({ color: 0xd7301f }));
      m.position.set(wx(i.at[0]), L.ffl + 0.3, wz(i.at[1])); m.userData.keep = m.userData.pin = true; m.renderOrder = 4; L.sim.add(m);
    }
    out.innerHTML = head + R.notes.map(n => `<p class="note">${esc(n)}</p>`).join('')
      + `<h3 class="sim-h">${R.issues.length ? `${R.issues.length} issue${R.issues.length > 1 ? 's' : ''} found` : 'No issues found'}</h3>`
      + `<ol class="sim-issues">${R.issues.map(i => `<li data-room="${esc(i.room || '')}"><b>${esc(i.title)}</b> ${esc(i.why || '')}<em>Fix: ${esc(i.fix || '')}</em>${(() => { const l = S.LEFT?.find(x => x.sim === i.sim && x.room === i.room); return l ? `<em>Left by design: ${esc(l.why)}.</em>` : ''; })()}</li>`).join('')}</ol>`
      + (S.FIXES?.some(f => f.sim === id) ? `<p class="note">${S.FIXES.filter(f => f.sim === id).reduce((a, f) => a + S.fixedCount(f), 0)} fixed in the first round: see ISSUES.md.</p>` : '');
  }

  setTenYears(on) {
    this.tenYears = on;
    document.getElementById('tenyears').checked = on;
    // faded paint and doors, algae on the tanks, dust on the panels: lerp shared materials toward their aged colour
    const tints = [[M.door, 0x9a9488, 0.45], [M.dado?.[0], 0xb9c2c8, 0.4], [M.tank, 0x3d5a2c, 0.45], [M.pv, 0xc9bfa6, 0.5], [M.walls, 0xb5ab98, 0.15], [M.wallSide, 0xb5ab98, 0.15]];
    for (const [mat, hex, k] of tints) {
      if (!mat?.color) continue;
      mat.userData.c0 ??= mat.color.getHex();
      mat.color.setHex(mat.userData.c0);
      if (on) mat.color.lerp(new THREE.Color(hex), k);
    }
    this.applyLevels();
    this.shadows = this.dirty = true;
  }

  /* ------------------------------------------------------------- site --- */
  buildSite() {
    const { site, base } = this.g;
    this.ground = add(site, new THREE.PlaneGeometry(3000, 3000).rotateX(-Math.PI / 2), M.ground, 0, -0.01, 0);
    this.ground.castShadow = false;
    const slab = (x0, y0, x1, y1, h0, h1, mats = M.steps) => {
      const m = new THREE.Mesh(UNIT_BOX, mats);
      m.position.set(wx((x0 + x1) / 2), h0, wz((y0 + y1) / 2)); m.scale.set(x1 - x0, h1 - h0, y1 - y0);
      m.castShadow = m.receiveShadow = true; base.add(m); return m;
    };
    for (const r of SITE.plinths) slab(...r, 0, FFL - 0.02, M.plinth);
    // three steps down from the plinth, each moved (dx, dy) on from the one above
    for (const [x0, y0, x1, y1, dx, dy] of SITE.steps)
      for (let i = 0; i < 3; i++) slab(x0 + i * dx, y0 + i * dy, x1 + i * dx, y1 + i * dy, 0, FFL - (i + 1) * FFL / 4);
    // car ramps up to the plinth
    const rampMat = std(0xc4c4c4, 0.9);
    const ramp = (x, y, w, deg) => {
      const g = new THREE.Group(); g.position.set(wx(x), 0, wz(y)); g.rotation.y = deg * DEG; base.add(g);
      const m = new THREE.Mesh(cached('ramp', () => new THREE.BoxGeometry(1, 1, 1).translate(0, 0.5, 0.5)), rampMat);
      const run = 7.5, ang = Math.atan2(FFL, run);
      m.scale.set(w, 0.4, Math.hypot(run, FFL)); m.position.y = FFL - 0.4 * Math.cos(ang) - 0.02; m.rotation.x = ang;
      m.receiveShadow = true; g.add(m);
    };
    for (const r of SITE.ramps) ramp(...r);
    // paving and lawns (pavers sit just above the lawn where they meet)
    const ground = (x0, y0, x1, y1, key, h = 0.02) => { add(site, flatQuad(x0, y0, x1, y1, h, FINISH[key].ft), finishMat(key, 0.9)).castShadow = false; };
    for (const r of SITE.paving) ground(...r);
    // drain runs, drawn on the ground: dark for the soil line to the septic, grey for kitchen water to the garden
    for (const d of SITE.drains || []) {
      const geo = stripGeo(d.pts.map(([x, y]) => [wx(x), wz(y)]), 0.4, 0.05); geo.computeVertexNormals();
      add(site, geo, d.kind === 'grey' ? M.granite : M.screen).castShadow = false;
    }
    if (P.PLOT) this.buildCompound();
    this.buildPlanting();
    if (LOOK) this.buildCountry();
  }

  // The world outside the plot for the street, back and walk views (LOOK): a sky dome that stays round the camera, the
  // road along the east wall, and a scatter of far trees. Scenery only: none of it is in the plan, the exports or the counts.
  buildCountry() {
    const { top, horizon } = LOOK.sky, [X0, Y0, X1, Y1] = P.PLOT;
    const dome = canvasTexture(4, 256, (g, w, h) => {
      const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, top); gr.addColorStop(0.3, top); gr.addColorStop(0.5, horizon); gr.addColorStop(1, horizon);
      g.fillStyle = gr; g.fillRect(0, 0, w, h);
    }, false);
    this.sky = new THREE.Mesh(new THREE.SphereGeometry(1500, 24, 16), basic(0xffffff, { map: dome, side: THREE.BackSide, depthWrite: false, fog: false, toneMapped: false }));
    this.sky.renderOrder = -10; this.sky.frustumCulled = false; this.scene.add(this.sky);
    this.haze = new THREE.Fog(horizon, 260, 1100);
    const g = this.country = this.group('country');
    if (LOOK.road) {
      const [ry0, ry1] = LOOK.road, mid = (ry0 + ry1) / 2;
      const strip = (x0, y0, x1, y1, h, mat, ft = 8) => { const m = add(g, flatQuad(x0, y0, x1, y1, h, ft), mat); m.castShadow = false; };
      strip(-900, ry0 - 4, 900, ry1 + 4, -0.045, std(0xc2ab84, 1, 0, { map: finish('sand') }));
      strip(-900, ry0, 900, ry1, -0.03, std(0x8b8b8b, 0.95, 0, { map: finish('carpet') }));
      for (let x = -300; x < 300; x += 18) strip(x, mid - 0.2, x + 9, mid + 0.2, -0.015, M.linen);
      strip(P.GATE.a + 1, Y1 + 0.5, P.GATE.b - 1, ry0, -0.01, std(0xb9a582, 1, 0, { map: finish('sand') }));   // the crossing from the gate to the road
    }
    const spots = [], far = LOOK.trees ?? 0;
    for (let i = 0; spots.length < far && i < far * 6; i++) {
      const a = rnd() * Math.PI * 2, d = 190 + rnd() * 420, x = (X0 + X1) / 2 + Math.cos(a) * d, y = (Y0 + Y1) / 2 + Math.sin(a) * d;
      if (y > Y1 - 20 && Math.abs(x - (X0 + X1) / 2) < 190) continue;                                             // keep the view from the street clear
      if (LOOK.road && y > LOOK.road[0] - 16 && y < LOOK.road[1] + 16) continue;
      spots.push([x, y, 9 + rnd() * 9]);
    }
    const crowns = new THREE.InstancedMesh(farGeo(), crownMat(), spots.length), trunks = new THREE.InstancedMesh(cylGeo(0.5, 0.8, 1, 6), M.trunk, spots.length), m4 = new THREE.Matrix4();
    spots.forEach(([x, y, r], i) => {
      crowns.setMatrixAt(i, m4.makeScale(r, r * 0.75, r).setPosition(wx(x), r * 1.15, wz(y)));
      trunks.setMatrixAt(i, m4.makeScale(1, r, 1).setPosition(wx(x), 0, wz(y)));
    });
    g.add(crowns, trunks);
  }

  // Switch the outdoor look on for the street, back and walk views, off for the plan views, CAD and the services alone.
  applyLook() {
    if (!LOOK) return;
    const on = this.whole && !(this.svc.show !== 'off' && this.svc.alone), night = this.light === 'night', r = this.renderer;
    this.sky.visible = on; this.country.visible = on && this.layers.site;
    this.sky.material.color.set(night ? 0x182238 : 0xffffff);
    this.haze.color.set(night ? 0x141b2b : LOOK.sky.horizon);
    this.scene.fog = on ? this.haze : null;
    r.toneMapping = on ? THREE.ACESFilmicToneMapping : THREE.NoToneMapping;
    r.toneMappingExposure = 1;
    this.ground.position.y = on ? -0.06 : -0.01;
    if (on) M.ground.color.set(LOOK.land); else M.ground.color.set(LIGHTS[this.light].bg);
    const D = LIGHTS[this.light], day = on && !night;
    this.hemi.color.set(day ? 0xeaf2fb : 0xffffff); this.hemi.groundColor.set(day ? 0xe2d8c6 : 0x8a8a8a);
    this.hemi.intensity = day ? 2.7 : D.hemi;
    this.fill.intensity = day ? 0.35 : D.fill;
    this.sun.color.set(day ? 0xfff1dc : 0xffffff);
    this.sun.intensity = day ? 3.6 : D.sun;
    if (!(S && this.sim === 'heat')) this.sun.position.set(...(day ? LOOK.sun : D.sunPos));
  }

  // compound wall with pillars, the main gate on the east wall
  buildCompound() {
    const { base } = this.g, [X0, Y0, X1, Y1] = P.PLOT;
    const H = P.COMPOUND_H ?? 5.5;                       // a plan may raise its compound wall
    const wall = (x0, y0, x1, y1, h = H, t = 0.75) => {
      const m = new THREE.Mesh(UNIT_BOX, M.walls); m.userData.cad = M.cadWalls;
      m.position.set(wx((x0 + x1) / 2), 0, wz((y0 + y1) / 2)); m.scale.set(Math.max(t, x1 - x0), h, Math.max(t, y1 - y0));
      m.castShadow = m.receiveShadow = true; base.add(m);
    };
    const pillar = (x, y, r = 0.7, h = H + 0.7) => wall(x - r, y - r, x + r, y + r, h);
    for (const s of P.compoundWalls()) {                  // runs stop at the gate and where a building's wall takes over
      const at = t => s.axis === 'h' ? [t, s.c] : [s.c, t];
      wall(...at(s.a), ...at(s.b));
      const n = Math.max(1, Math.round((s.b - s.a) / 13));
      for (let i = 1; i < n; i++) pillar(...at(s.a + i * (s.b - s.a) / n));
    }
    for (const [x, y] of [[X0, Y0], [X1, Y0], [X0, Y1], [X1, Y1]]) pillar(x, y);
    for (const x of [P.GATE.a, P.GATE.b]) pillar(x, Y1, 1, Math.max(7.5, H + 1.5));
    const FC = P.FACADE?.wall;
    if (FC) {                                            // the street face: rubble stone to FC.stone ft, stone-clad gate pillars, caps and lamps
      const stone = (x0, y0, x1, y1, h) => { const m = new THREE.Mesh(UNIT_BOX, M.cladStone); m.position.set(wx((x0 + x1) / 2), 0, wz((y0 + y1) / 2)); m.scale.set(x1 - x0, h, y1 - y0); m.castShadow = m.receiveShadow = true; base.add(m); };
      for (const s of P.compoundWalls().filter(s => s.axis === 'h' && s.c === Y1)) stone(s.a, Y1 + 0.37, s.b, Y1 + 0.55, FC.stone);
      const gh = Math.max(7.5, H + 1.5);
      for (const x of [P.GATE.a, P.GATE.b]) {
        stone(x - 1.08, Y1 - 1.08, x + 1.08, Y1 + 1.08, gh);
        const cap = new THREE.Group(); cap.position.set(wx(x), gh, wz(Y1)); base.add(cap);
        box(cap, 2.6, 0.35, 2.6, 0, 0, 0, M.granite); box(cap, 0.7, 0.9, 0.7, 0, 0.35, 0, M.darkSteel); box(cap, 0.5, 0.6, 0.5, 0, 0.45, 0, M.led);
      }
      for (const s of P.compoundWalls().filter(s => s.axis === 'h' && s.c === Y1)) {
        const k = Math.max(1, Math.round((s.b - s.a) / 13));
        for (let i = 0; i <= k; i++) { const cap = new THREE.Group(); cap.position.set(wx(s.a + i * (s.b - s.a) / k), H + 0.7, wz(Y1)); base.add(cap); box(cap, 1.8, 0.25, 1.8, 0, 0, 0, M.granite); if (i % 2 === 0) box(cap, 0.4, 0.4, 0.4, 0, 0.25, 0, M.led); }
      }
    }
    const gate = new THREE.Group(); gate.position.set(wx((P.GATE.a + P.GATE.b) / 2), 0, wz(Y1)); base.add(gate);
    F.gate(gate, { w: P.GATE.b - P.GATE.a - 2, h: Math.max(4.5, H - 1), slats: !!FC?.gateSlats });
    for (const eg of P.EXTRA_GATES || []) {             // more gates in the compound wall (axis 'h': on a y line, 'v': on an x line)
      const at = t => eg.axis === 'h' ? [t, eg.c] : [eg.c, t], gh = Math.max(7.5, H + 1.5);
      for (const t of [eg.a, eg.b]) pillar(...at(t), 1, gh);
      const g2 = new THREE.Group(), [mx, my] = at((eg.a + eg.b) / 2); g2.position.set(wx(mx), 0, wz(my)); if (eg.axis === 'v') g2.rotation.y = Math.PI / 2; base.add(g2);
      F.gate(g2, { w: eg.b - eg.a - 2, h: Math.max(4.5, H - 1), slats: !!FC?.gateSlats });
    }
  }

  // coconut palms on the south and west sides only (Vastu: tall trees away from the north-east), low shrubs and hedges
  buildPlanting() {
    const { site } = this.g;
    const frond = cached('frond', () => { const s = new THREE.Shape(); s.moveTo(0, 0); s.quadraticCurveTo(4, 1.1, 9, 0); s.quadraticCurveTo(4, -1.1, 0, 0); return new THREE.ShapeGeometry(s, 6).rotateX(-Math.PI / 2); });
    for (const [x, y, h, lean] of SITE.palms) {
      const p = new THREE.Group(); p.position.set(wx(x), 0, wz(y)); p.rotation.set(lean, x * 7 % 6, lean * 0.6); site.add(p);
      add(p, cylGeo(0.45, 0.7, h, 10), M.trunk);
      if (LOOK?.leafy) for (let i = 0; i < 18; i++) {              // drooping feathery fronds in three tiers
        const f = add(p, cached('leafyFrond', () => {
          const s = new THREE.PlaneGeometry(10, 3.2, 10, 2).rotateX(-Math.PI / 2).translate(5, 0, 0), a = s.attributes.position;
          for (let k = 0; k < a.count; k++) { const x0 = a.getX(k), z0 = a.getZ(k); a.setXYZ(k, x0 - x0 * x0 * 0.022, -x0 * x0 * 0.052 - Math.abs(z0) * 0.35, z0); }
          s.computeVertexNormals(); return s;
        }), M.frond, 0, h, 0);
        f.rotation.set(0, i * 2.39996 + rnd() * 0.3, 0.75 - (i % 3) * 0.42 - rnd() * 0.15, 'YZX'); f.scale.setScalar(0.85);
      } else
      for (let i = 0; i < 10; i++) {
        const f = add(p, frond, M.palmLeaf, 0, h, 0);
        f.rotation.set(0, i * 2 * Math.PI / 10 + rnd() * 0.3, -0.35 - rnd() * 0.35, 'YZX');
        f.scale.setScalar(0.8); f.castShadow = false;
      }
      for (let i = 0; i < 4; i++) add(p, cached('nut', () => new THREE.SphereGeometry(0.55, 10, 8)), M.trunk, Math.cos(i * 1.6) * 0.7, h - 0.7, Math.sin(i * 1.6) * 0.7);
    }
    for (const [x, y, r] of SITE.shrubs) add(site, lobeGeo(), crownMat(), wx(x), r * 0.6, wz(y)).scale.set(r, r * 0.8, r);
  }

  /* ----------------------------------------------------------- floors --- */
  buildFloors(L) {
    for (const room of P.ROOMS.filter(r => r.level === L.id)) {
      const mat = finishMat(room.floor, 0.8);
      const rects = room.floorRects || SITE.floors?.[room.id] || room.rects;
      const grow = room.floorRects ? 0 : 0.375;         // part-floors at a stairwell stop at the well edge
      const fy = room.grade ? 0.035 : L.ffl;            // garden rooms sit on the ground, above the lawn
      for (const [x0, y0, x1, y1] of rects) {
        const m = add(L.floors, flatQuad(x0, y0, x1, y1, fy, FINISH[room.floor].ft), mat);
        m.castShadow = false; m.userData.room = room.id;
        this.floorMeshes.push(m);
        if (L.id > 0) {                                   // RCC slab, grown under the outer walls so it reads as one plate
          // a THEME ceiling colour paints the slab's soffit, at one more draw call per slab
          const s = THEME.colors?.ceiling ? new THREE.Mesh(SLAB_BOX, [M.plinth, M.ceiling]) : new THREE.Mesh(UNIT_BOX, M.plinth);
          s.position.set(wx((x0 + x1) / 2), L.ffl - SLAB, wz((y0 + y1) / 2)); s.scale.set(x1 - x0 + 2 * grow, SLAB - 0.01, y1 - y0 + 2 * grow);
          s.castShadow = s.receiveShadow = true; L.floors.add(s);
        }
      }
      // an open stair hall: plaster over the floor slabs' edges on its inside faces, so no plinth colour or gap shows there
      if (THEME.dado?.outside && room.floorRects?.length === 0 && L.id > 0) for (const [x0, y0, x1, y1] of room.rects) {
        const e = 0.39, k = 0.3;                          // to just proud of the wall's inside face, and not out to its outside one
        for (const [a, b, c, d] of [[x0 - k, y0 - k, x1 + k, y0 + e], [x0 - k, y1 - e, x1 + k, y1 + k], [x0 - k, y0, x0 + e, y1], [x1 - e, y0, x1 + k, y1]]) {
          const m = add(L.floors, UNIT_BOX, M.wallSide, wx((a + c) / 2), L.ffl - SLAB - 0.01, wz((b + d) / 2)); m.scale.set(c - a, SLAB + 0.004, d - b);
        }
      }
      // voids (OTS, skylight) have no floor: an invisible plate keeps them clickable
      if (room.void) for (const [x0, y0, x1, y1] of room.rects) {
        const m = add(L.floors, flatQuad(x0, y0, x1, y1, L.ffl), basic(0x000000, { transparent: true, opacity: 0, depthWrite: false }));
        m.castShadow = m.receiveShadow = false; m.userData.room = room.id; m.userData.keep = true;
        this.floorMeshes.push(m);
      }
      // hover / selection tint over the clear area
      room.rects.forEach((_, i) => {
        if (room.floorRects && !room.void) return;
        const [a, b, c, d] = P.clearRect(room, i);
        const o = add(L.fx, flatQuad(a, b, c, d, fy + 0.012), basic(0x000000, { transparent: true, opacity: 0, depthWrite: false }));
        o.castShadow = o.receiveShadow = false; o.userData.keep = true; o.visible = false;
        if (!this.overlays.has(room.id)) this.overlays.set(room.id, []);
        this.overlays.get(room.id).push(o);
      });
    }
  }

  /* ------------------------------------------------------------ walls --- */
  buildWalls(L) {
    const wall = (p, mats, cad, geo = UNIT_BOX) => {
      const len = p.b - p.a, mid = (p.a + p.b) / 2;
      const [cx, cz, sx, sz] = p.axis === 'h' ? [wx(mid), wz(p.c), len, p.t] : [wx(p.c), wz(mid), p.t, len];
      const m = new THREE.Mesh(geo, mats);
      m.position.set(cx, L.ffl + p.y0, cz); m.scale.set(sx, p.y1 - p.y0, sz);
      m.castShadow = m.receiveShadow = true;
      m.userData.wall = true; m.userData.cad = cad;
      L.walls.add(m); this.wallMeshes.push(m);
      return m;
    };
    // A THEME dado splits each piece at the band height: painted below, plaster above; a sill keeps its top symbol.
    // THEME.dado.outside: a band on the ground floor's outdoor faces only, so rooms stay plain plaster inside and the upper
    // floors stay white over it.
    const dado = THEME.dado?.outside && L.id > 0 ? -Infinity : THEME.dado?.h ?? -Infinity;
    // Box faces: 0 +x, 1 -x, 4 +z (plan +y), 5 -z; an interval's plus room lies on its + side.
    const ivs = P.wallIntervals(L.id), outdoors = id => !id || roomById[id]?.outdoor;
    const outFaces = (axis, c, s) => {
      const v = ivs.find(v => v.axis === axis && Math.abs(v.c - c) < 1e-6 && v.a - 1e-6 <= s && s <= v.b + 1e-6 && v.t > 0)
        ?? ivs.find(v => v.axis === axis && Math.abs(v.c - c) < 1e-6 && v.a - 1e-6 <= s && s <= v.b + 1e-6);
      if (!v) return [];
      const [pf, mf] = axis === 'h' ? [4, 5] : [0, 1];
      return [...(outdoors(v.plus) ? [pf] : []), ...(outdoors(v.minus) ? [mf] : [])];
    };
    const paint = mats => [mats[0], M.dado[0], mats[2]];     // for a paintedBox: plain sides, the band, the top
    const cutWall = (p, mats, cad, dadoMats = M.dado, faces = null) => {
      const outside = THEME.dado?.outside;
      if (outside) faces ??= outFaces(p.axis, p.c, (p.a + p.b) / 2);
      for (const [y0, y1, low] of [[p.y0, Math.min(p.y1, dado), true], [Math.max(p.y0, dado), p.y1, false]]) {
        if (y1 - y0 < 0.01) continue;
        const top = y1 === p.y1;
        const lowMats = outside ? paint(top ? mats : M.walls) : top ? dadoMats : M.dado;
        const m = wall({ ...p, y0, y1 }, low ? lowMats : mats, top ? cad : M.cadWalls, low && outside ? paintedBox([...new Set(faces)]) : UNIT_BOX);
        CUTS[L.id].push({ m, y0, y1 });
      }
    };
    // With a band on some faces, a wall that runs into another must not end flush with its outer face: the end cap would
    // flicker through the band. Such ends stop a quarter inch short, inside the other wall.
    const runs = THEME.dado?.outside ? P.wallRuns(L.id) : [];
    for (const q of P.wallPieces(L.id)) {
      const run = runs.find(r => r.axis === q.axis && Math.abs(r.c - q.c) < 1e-6 && r.a < (q.a + q.b) / 2 && (q.a + q.b) / 2 < r.b);
      const p = run ? { ...q, a: q.a < run.a - 1e-6 ? q.a + 0.02 : q.a, b: q.b > run.b + 1e-6 ? q.b - 0.02 : q.b } : q;
      const H = p.axis === 'h';
      if (p.kind === 'sill') cutWall(p, H ? M.sillH : M.sillV, H ? M.cadSillH : M.cadSillV, H ? M.dadoSillH : M.dadoSillV);
      else cutWall(p, M.walls, M.cadWalls);
    }
    // RCC columns on the one grid shared by every floor: 12" square, proud of the 9" and 6" walls
    for (const [x, y] of P.columnsOn(L.id)) cutWall({ axis: 'h', c: y, a: x - COLUMN / 2, b: x + COLUMN / 2, t: COLUMN, y0: -0.02, y1: WALL_H }, M.walls, M.cadWalls,
      M.dado, THEME.dado?.outside ? [...outFaces('h', y, x), ...outFaces('v', x, y)] : null);
    // full-height glass sliding walls round the OTS courtyard, mullions every ~4'
    for (const v of P.wallIntervals(L.id).filter(P.isGlass)) {
      const len = v.b - v.a, H = v.axis === 'h', at = s => H ? [wx(s), wz(v.c)] : [wx(v.c), wz(s)];
      const [px, pz] = at((v.a + v.b) / 2), pane = add(L.walls, UNIT_BOX, M.glass, px, L.ffl, pz);
      pane.scale.set(H ? len : 0.1, WALL_H, H ? 0.1 : len); pane.castShadow = false; pane.userData.cad = M.cadBlack;
      CUTS[L.id].push({ m: pane, y0: 0, y1: WALL_H });
      const n = Math.max(2, Math.round(len / 4));
      for (let i = 0; i <= n; i++) {
        const [mx, mz] = at(v.a + i * len / n), mul = add(L.walls, UNIT_BOX, M.door, mx, L.ffl, mz);
        mul.scale.set(0.15, WALL_H, 0.15); mul.userData.cad = M.cadBlack;
        CUTS[L.id].push({ m: mul, y0: 0, y1: WALL_H });
      }
    }
    // terrace and roof parapets (always 3', never cut)
    for (const v of P.parapets(L.id)) {
      const kerb = P.GLASS_RAIL?.find(r => r.level === L.id && r.axis === v.axis && r.c === v.c)?.kerb, top = kerb ?? PARAPET_H;
      wall({ ...v, t: 0.5, y0: -0.02, y1: top }, M.walls, M.cadWalls);
      if (P.FACADE?.coping && !kerb) {                  // a thin coping with a drip edge, and a warm LED line under its outer lip
        const out = v.plus ? -1 : 1;
        wall({ ...v, t: 0.8, y0: top, y1: top + 0.15 }, M.frame, M.cadWalls);
        wall({ ...v, c: v.c + out * 0.36, t: 0.05, y0: top - 0.1, y1: top - 0.04 }, M.led, M.cadWalls).castShadow = false;
      }
    }
    for (const r of P.RAILS.filter(r => r.level === L.id)) {
      const len = r.b - r.a, mid = (r.a + r.b) / 2;
      const [cx, cz, sx, sz] = r.axis === 'h' ? [wx(mid), wz(r.c), len, 0.06] : [wx(r.c), wz(mid), 0.06, len];
      if (r.bars) {                                       // upright bars at 4", no glass
        const n = Math.round(len / (4 / 12));
        for (let i = 0; i <= n; i++) {
          const s = r.a + i * len / n;
          add(L.arch, UNIT_BOX, M.door, r.axis === 'h' ? wx(s) : wx(r.c), L.ffl, r.axis === 'h' ? wz(r.c) : wz(s)).scale.set(0.06, RAIL_H, 0.06);
        }
      } else add(L.arch, UNIT_BOX, M.glass, cx, L.ffl, cz).scale.set(sx, RAIL_H, sz);
      add(L.arch, UNIT_BOX, M.door, cx, L.ffl + RAIL_H, cz).scale.set(r.axis === 'h' ? len : 0.18, 0.12, r.axis === 'h' ? 0.18 : len);
    }
  }

  /* --------------------------------------------------------- openings --- */
  buildOpenings(L) {
    const g = L.openings;
    const piece = (x, z, sx, sz, y0, h, mat, geo = UNIT_BOX) => {
      const m = add(g, geo, mat, x, L.ffl + y0, z); m.scale.set(sx, h, sz);
      CUTS[L.id].push({ m, y0, y1: y0 + h }); return m;
    };
    for (const d of P.DOORS.filter(d => d.level === L.id)) {
      const sp = P.openingSpan(d), t = sp.iv.t, H = sp.axis === 'h';
      const at = (along, across = 0) => H ? [wx(along), wz(sp.c + across)] : [wx(sp.c + across), wz(along)];
      if (d.type === 'arch' || d.type === 'opening') continue;
      if (d.type === 'shutter') { piece(...at((sp.s + sp.e) / 2), H ? d.w : 0.12, H ? 0.12 : d.w, 0, DOOR_H, M.door); continue; }
      const [tx, tz] = at((sp.s + sp.e) / 2);                       // threshold across the wall
      const th = add(g, UNIT_BOX, M.threshold, tx, L.ffl - 0.01, tz); th.scale.set(H ? d.w : t, 0.03, H ? t : d.w); th.castShadow = false;
      if (d.vent) piece(tx, tz, H ? d.w : t + 0.06, H ? t + 0.06 : d.w, DOOR_H + 0.4, 1.6, M.jali);   // jali ventilator over the door
      if (d.type === 'slide') {
        const pw = d.w / 2 + 0.25;
        for (const [off, s] of [[-0.12, sp.s + pw / 2], [0.12, sp.s + pw / 2 + 0.55]]) {
          const [px, pz] = at(s, off);
          piece(px, pz, H ? pw : 0.1, H ? 0.1 : pw, 0, DOOR_H, M.glass);
        }
        continue;
      }
      // plan FITOUT.flushDoors: light laminated flush leaves inside, a dark teak leaf where the door says finish: 'teak'
      const bells = P.BELL_DOORS?.some(b => b.level === d.level && b.x === d.x && b.y === d.y);   // the pooja's doors: teak panels with rows of small brass bells
      const side = sp.iv.plus === d.into ? 1 : -1, leaf = d.type === 'grille' ? M.mesh : bells ? M.woodMid : P.FITOUT?.flushDoors ? (d.finish === 'teak' ? M.woodDark : M.woodLight) : M.door;
      const hinges = d.type === 'double' ? [['a', d.w / 2], ['b', d.w / 2]] : [[d.hinge || 'a', d.w]];
      for (const [hg, lw] of hinges) {
        const along = hg === 'a' ? sp.s : sp.e, toward = hg === 'a' ? 1 : -1;
        const [hx, hz] = at(along, side * t / 2);
        const n = H ? [0, side] : [side, 0], u = H ? [toward, 0] : [0, toward];
        piece(hx + n[0] * lw / 2 + u[0] * 0.07, hz + n[1] * lw / 2 + u[1] * 0.07, H ? 0.13 : lw, H ? lw : 0.13, 0, DOOR_H, leaf);
        if (bells) for (let r = 0; r < 5; r++) for (let k = 0; k < 3; k++) for (const f of [-1, 1]) {   // both faces, 3 to a row, clear of the bottom 2'-6"
          const o = lw * (k + 1) / 4, q = 0.07 + f * 0.11;
          piece(hx + n[0] * o + u[0] * q, hz + n[1] * o + u[1] * q, 0.13, 0.13, 2.6 + r * 0.85, 0.16, M.brass, UNIT_BELL);
        }
        const a0 = Math.atan2(n[1], n[0]), a1 = Math.atan2(u[1], u[0]);
        let da = a1 - a0; if (da > Math.PI) da -= 2 * Math.PI; if (da < -Math.PI) da += 2 * Math.PI;
        const arc = add(g, stripGeo(arcPts(hx, hz, lw - 0.05, a0, a0 + da), 0.1, L.ffl + 0.03), M.arc);
        arc.castShadow = arc.receiveShadow = false; arc.userData.keep = true; arc.renderOrder = 1;
      }
    }
    for (const w of P.WINDOWS.filter(w => w.level === L.id)) {
      const sp = P.openingSpan(w), H = sp.axis === 'h', mid = (sp.s + sp.e) / 2;
      const [x, z] = H ? [wx(mid), wz(sp.c)] : [wx(sp.c), wz(mid)];
      if (w.hatch) {                                     // open counter window: stone shelf through the wall, shutter rolled up
        const deep = sp.iv.t + 2.4;
        piece(x, z, H ? w.w + 0.6 : deep, H ? deep : w.w + 0.6, w.sill - 0.15, 0.15, M.granite);
        piece(x, z, H ? w.w : 0.6, H ? 0.6 : w.w, w.head - 0.55, 0.5, M.door);
      } else if (w.curtain) {                            // a full-height glass wall, floor by floor: laminated glass in a black aluminium frame,
        const at = (s2, d = 0) => H ? [wx(s2), wz(sp.c + d)] : [wx(sp.c + d), wz(s2)];   // a middle mullion, a transom under the
        const inS = (id => { const r = id && roomById[id]; return !!r && !r.outdoor; })(sp.iv.plus) ? 1 : -1;   // top-hung vent, a steel
        piece(x, z, H ? w.w : 0.08, H ? 0.08 : w.w, w.sill, w.head - w.sill, M.glass);                    // guard bar inside at 3'-2"
        for (const s2 of [sp.s + 0.06, mid, sp.e - 0.06]) { const [jx, jz] = at(s2); piece(jx, jz, H ? 0.15 : 0.25, H ? 0.25 : 0.15, w.sill, w.head - w.sill, M.darkSteel); }
        for (const hh of [w.sill, w.head - 1.6, w.head - 0.12]) piece(x, z, H ? w.w : 0.25, H ? 0.25 : w.w, hh, 0.12, M.darkSteel);
        const g0 = (w.guard ?? 0) + 3.17, [gx, gz] = at(mid, inS * (sp.iv.t / 2 + 0.25));
        if (g0 < w.head - 1.6) piece(gx, gz, H ? w.w : 0.1, H ? 0.1 : w.w, g0, 0.12, M.darkSteel);
      } else if (w.grille) {                             // open grille: vertical MS bars, no glass
        for (let s = sp.s + 0.25; s < sp.e - 0.1; s += 0.4) piece(...(H ? [wx(s), wz(sp.c)] : [wx(sp.c), wz(s)]), 0.08, 0.08, w.sill, w.head - w.sill, M.metal);
      } else {
        piece(x, z, H ? w.w : 0.08, H ? 0.08 : w.w, w.sill, w.head - w.sill, M.glass);
        // fit-out (plan FITOUT): insect mesh outside the glass, an MS safety grill inside it
        const room = id => { const r = id && roomById[id]; return !!r && !r.outdoor && !r.void; };
        const inS = room(sp.iv.plus) ? 1 : room(sp.iv.minus) ? -1 : 0;
        if (inS && P.FITOUT?.insectMesh) {
          const c = sp.c - inS * (sp.iv.t / 2 + 0.06);
          piece(...(H ? [x, wz(c)] : [wx(c), z]), H ? w.w : 0.04, H ? 0.04 : w.w, w.sill, w.head - w.sill, M.mesh);
        }
        if (inS && P.FITOUT?.windowGrills) {
          const c = sp.c + inS * (sp.iv.t / 2 - 0.1), gap = P.FITOUT.grillGap ?? 1 / 3;
          for (let s = sp.s + gap / 2; s < sp.e - 0.05; s += gap) piece(...(H ? [wx(s), wz(c)] : [wx(c), wz(s)]), 0.05, 0.05, w.sill, w.head - w.sill, M.metal);
          for (const hh of [w.sill + 0.05, w.head - 0.1, (w.sill + w.head) / 2]) piece(...(H ? [x, wz(c)] : [wx(c), z]), H ? w.w : 0.05, H ? 0.05 : w.w, hh, 0.05, M.metal);
        }
        for (const s of [sp.s + 0.06, sp.e - 0.06]) {
          const [jx, jz] = H ? [wx(s), wz(sp.c)] : [wx(sp.c), wz(s)];
          piece(jx, jz, H ? 0.12 : 0.2, H ? 0.2 : 0.12, w.sill, w.head - w.sill, P.FITOUT?.windowFinish === 'wood' ? M.slat : P.FITOUT?.windowFrame === 'upvc' ? M.upvc : M.door);   // jambs: white for uPVC frames
        }
      }
      // concrete sunshade (chajja) over windows that face open air, or the plan's own `shade` on a window (its depth,
      // side fins and a rolled outside chick blind), which may face an open terrace or yard
      const inside = id => { const r = id && roomById[id]; return !!r && !r.outdoor && !r.void; };
      const out = !sp.iv.plus ? 1 : !sp.iv.minus ? -1 : w.shade ? (inside(sp.iv.plus) ? -1 : 1) : 0;
      const deep = w.shade?.d ?? 1.75, off = sp.iv.t / 2 + deep / 2;
      if (out && (w.frame || w.tileShade)) {             // facade kit: a deep white box frame (9" proud), or a Kerala clay-tile sunshade
        const face = sp.c + out * sp.iv.t / 2, at = (s, d) => H ? [wx(s), wz(face + out * d)] : [wx(face + out * d), wz(s)];
        if (w.frame) {
          const fd = 0.75, ft = 0.5, [cx, cz] = at(mid, fd / 2);
          piece(cx, cz, H ? w.w + 2 * ft : fd, H ? fd : w.w + 2 * ft, w.head, ft, M.frame);
          piece(cx, cz, H ? w.w + 2 * ft : fd, H ? fd : w.w + 2 * ft, w.sill - ft, ft, M.frame);
          for (const e of [sp.s - ft / 2, sp.e + ft / 2]) { const [fx, fz] = at(e, fd / 2); piece(fx, fz, H ? ft : fd, H ? fd : ft, w.sill - ft, w.head - w.sill + 2 * ft, M.frame); }
          if (w.frame === 'slats') for (let s2 = sp.s + 0.35; s2 < sp.e - 0.1; s2 += 0.7) { const [fx, fz] = at(s2, fd - 0.15); piece(fx, fz, H ? 0.15 : 0.2, H ? 0.2 : 0.15, w.sill, w.head - w.sill, M.slat); }
        } else {
          const td = 2, drop = 0.7, slope = Math.hypot(td, drop), [cx, cz] = at(mid, td / 2);
          const m = new THREE.Mesh(UNIT_BOX, M.tile); m.scale.set(H ? w.w + 1.5 : slope, 0.18, H ? slope : w.w + 1.5);
          m.position.set(cx, L.ffl + w.head + 0.5, cz);
          if (H) m.rotation.x = out * Math.atan2(drop, td); else m.rotation.z = -out * Math.atan2(drop, td);
          m.castShadow = m.receiveShadow = true; g.add(m);
          for (const e of [sp.s - 0.4, sp.e + 0.4]) { const [bx, bz] = at(e, 0.9); piece(bx, bz, H ? 0.1 : 1.8, H ? 1.8 : 0.1, w.head + 0.1, 0.12, M.darkSteel); }
        }
      } else if (out && !w.noShade && (w.shade || w.head <= 8.5)) {
        const at = d => H ? [wx(mid), wz(sp.c + out * d)] : [wx(sp.c + out * d), wz(mid)];
        const [cx, cz] = at(off);
        piece(cx, cz, H ? w.w + 1 : deep, H ? deep : w.w + 1, w.head + 0.15, 0.3, M.wallSide);
        const fins = w.shade?.fins;
        if (fins) for (const e of [sp.s - 0.4, sp.e + 0.4]) {
          const c = sp.c + out * (sp.iv.t / 2 + fins / 2), [fx, fz] = H ? [wx(e), wz(c)] : [wx(c), wz(e)];
          piece(fx, fz, H ? 0.25 : fins, H ? fins : 0.25, w.sill - 0.3, w.head + 0.15 - (w.sill - 0.3), M.wallSide);
        }
        if (w.shade?.blind) {                      // the chick blind, rolled up under the sunshade
          const [bx, bz] = at(sp.iv.t / 2 + 0.35);
          piece(bx, bz, H ? w.w : 0.3, H ? 0.3 : w.w, w.head - 0.2, 0.3, M.woodLight);
        }
      }
    }
  }

  /* ----------------------------------------------------------- stairs --- */
  // One run per storey from plan.stairPlan(storey): flights of treads (along x or y), landings, railings
  // (MS grille sheared to the slope, or glass balustrade panes), RCC posts and walls. Steps are cut with
  // the walls, so a plan shows the stair up to the cut, as drawn by hand.
  buildStairs(L) {
    const g = L.stairs, S = P.stairPlan(L.id), r = P.STAIR.riser, n = P.STAIR.treads;
    const solid = ([xa, ya, xb, yb], b, t, mat = M.treads) => {
      const m = new THREE.Mesh(UNIT_BOX, mat);
      m.position.set(wx((xa + xb) / 2), L.ffl + b, wz((ya + yb) / 2)); m.scale.set(xb - xa, t - b, yb - ya);
      m.castShadow = m.receiveShadow = true; g.add(m);
      CUTS[L.id].push({ m, y0: b, y1: t });
      return m;
    };
    const step = (q, t) => solid(q, Math.max(0, t - 0.6), t);       // waist slab, solid near the floor
    for (const [a, b] of S.rails) {                                  // railing along a → b ([x, y, h])
      const A = new THREE.Vector3(wx(a[0]), L.ffl + a[2], wz(a[1])), B = new THREE.Vector3(wx(b[0]), L.ffl + b[2], wz(b[1])), d = B.clone().sub(A);
      if (S.railKind === 'glass') {                                  // glass pane, tilted to the slope
        const m = new THREE.Mesh(UNIT_BOX, M.glass); m.scale.set(0.06, 3, A.distanceTo(B)); m.castShadow = false;
        m.position.copy(A).lerp(B, 0.5); g.add(m); m.lookAt(B);
        continue;
      }
      if (P.STAIR.bars) {                                            // stainless steel: a round handrail, a bottom rail, upright bars at 4"
        const len = A.distanceTo(B), n = Math.max(1, Math.round(Math.hypot(d.x, d.z) * 3)), tube = (h, r) => {
          const m = new THREE.Mesh(UNIT_CYL, M.steel); m.scale.set(r, len, r); m.position.copy(A).setY(A.y + h);
          m.quaternion.setFromUnitVectors(UP, d.clone().normalize()); m.castShadow = true; g.add(m);
        };
        tube(RAIL_H - 0.5, 0.075); tube(0.3, 0.04);
        for (let i = 0; i <= n; i++) { const q = A.clone().lerp(B, i / n), end = i % n === 0; add(g, UNIT_BOX, M.steel, q.x, q.y, q.z).scale.set(end ? 0.14 : 0.05, RAIL_H - 0.5, end ? 0.14 : 0.05); }
        continue;
      }
      const m = new THREE.Mesh(UNIT_BOX, M.mesh); m.castShadow = false; m.matrixAutoUpdate = false;   // grille, upright, sheared to the slope
      m.matrix.makeBasis(new THREE.Vector3(-d.z, 0, d.x).setLength(0.06), new THREE.Vector3(0, RAIL_H, 0), d).setPosition(A.lerp(B, 0.5));
      g.add(m);
    }
    for (const [x, y, h] of S.posts || []) solid([x - 0.5, y - 0.5, x + 0.5, y + 0.5], 0, h, THEME.dado?.outside ? M.wallSide : M.plinth);
    for (const w of S.walls || []) {                                 // e.g. the mid wall of a dog-legged stair
      const m = solid(w.rect, -0.02, w.h, M.walls); m.userData.wall = true; m.userData.cad = M.cadWalls;
    }
    if (!S.flights.length) return;
    for (const f of S.flights) {
      const [xa, ya, xb, yb] = f.rect, [dx, dy] = f.dir, len = dx ? xb - xa : yb - ya, nf = f.n ?? n;   // a flight may set its own step count
      for (let k = 0; k < nf; k++) {
        const s0 = k / nf * len, s1 = (k + 1) / nf * len;
        step(dx ? (dx > 0 ? [xa + s0, ya, xa + s1, yb] : [xb - s1, ya, xb - s0, yb])
          : (dy > 0 ? [xa, ya + s0, xb, ya + s1] : [xa, yb - s1, xb, yb - s0]), f.h0 + (k + 1) * r);
      }
    }
    for (const l of S.landings) step(l.rect, l.h);
    // walking line + arrow: from the foot along the first flight to the first landing
    const mid = ([xa, ya, xb, yb], h) => new THREE.Vector3(wx((xa + xb) / 2), L.ffl + h, wz((ya + yb) / 2));
    const line = [mid(S.foot, 0.05), mid(S.flights[0].rect, n * r / 2 + 0.05), mid(S.landings[0].rect, S.landings[0].h + 0.05)];
    const arrow = new THREE.Line(new THREE.BufferGeometry().setFromPoints(line), new THREE.LineBasicMaterial({ color: 0x111111 }));
    arrow.userData.keep = true; g.add(arrow);
    const tip = add(g, cached('tipZ', () => new THREE.ConeGeometry(0.45, 1.1, 3).rotateX(Math.PI / 2)), M.cadBlack);
    tip.position.copy(line[1]).lerp(line[2], 0.7); tip.lookAt(line[2]); tip.castShadow = false; tip.userData.keep = true;
  }

  /* -------------------------------------------------------- furniture --- */
  buildFurniture(L) {
    const architecture = new Set(['pillar', 'keralaColumn', 'charupadi', 'thinnai', 'carport', 'ladder', 'yardWall', 'jaliWall', 'leanTo', 'coveredWalk', 'downpipe', 'spout', 'stepRail']), wallArt = new Set(['mural', 'relief']);
    // walk-through: each free-standing piece's box stops the figure; thin facade dressing, curtains and lines don't
    const open = new Set(['cladding', 'frontFrame', 'slats', 'slatCeiling', 'curtain', 'dryingLines', 'rug', 'cover', 'acScreen', 'stepLight', 'doorSurround', 'kolam', 'oonjalHooks', 'lampNiche', 'backsplash']);
    const fitted = f => { const k = P.FITTED?.find(k => k.level === f.level && k.t === f.t && k.x === f.x && k.y === f.y); return k ? { ...f, ...k } : f; };   // FITTED: colours and fronts for pieces already in the fit-out
    L.obstacles = [];
    for (const f of [...P.FURNITURE, ...(P.TOUCHES ?? [])].filter(f => f.level === L.id)) {   // TOUCHES: a plan's finishing touches, kept apart from its fit-out
      const g = new THREE.Group();
      F[f.t](g, fitted(f));
      if (f.lift >= WALL_H) g.traverse(m => m.isMesh && CUTS[L.id].push({ m, y0: 0, y1: f.lift, whole: true }));   // on a roof: above any plan cut
      g.position.set(wx(f.x), L.ffl + (f.lift || 0), wz(f.y));
      g.rotation.y = (f.rot || 0) * DEG;
      const to = f.lived ? L.household : f.aged ? L.aged : architecture.has(f.t) ? L.arch : wallArt.has(f.t) ? L.art : L.furniture;
      if (to === L.furniture && !open.has(f.t)) {
        const b = new THREE.Box3().setFromObject(g), z = b.getSize(new THREE.Vector3());
        // not trees, roofs or anything room-sized, nor thin things on a wall (a doorbell, a frame), but a fence, yes
        if (!b.isEmpty() && z.y < 9 && z.x * z.z < 120 && (Math.min(z.x, z.z) > 0.4 || f.t === 'fence')) L.obstacles.push(b);
      }
      to.add(g);
    }
  }

  /* --------------------------------------------------- concrete frame --- */
  // Flat RCC everywhere: thinnai canopy (SITE.canopy), edge beams under slabs over open space (porch, sit-out,
  // covered balconies, stair landings), the curb + safety grill round an OTS opening, stair-cabin and outbuilding
  // roofs. (Floor and roof slabs come with each level's rooms.)
  buildConcrete() {
    const [L0, ...upper] = this.levels;
    const roofed = THEME.colors?.ceiling;                 // a roof slab's underside is the ceiling of the room below it
    const slab = (L, x0, y0, x1, y1, h0, h1, cut = true, soffit = false) => {
      const m = soffit && roofed ? new THREE.Mesh(SLAB_BOX, [M.plinth, M.ceiling]) : new THREE.Mesh(UNIT_BOX, M.plinth);
      m.position.set(wx((x0 + x1) / 2), L.ffl + h0, wz((y0 + y1) / 2)); m.scale.set(x1 - x0, h1 - h0, y1 - y0);
      m.castShadow = m.receiveShadow = true; L.arch.add(m);
      if (cut) CUTS[L.id].push({ m, y0: h0, y1: h1 });
      return m;
    };
    for (const c of !SITE.canopy ? [] : Array.isArray(SITE.canopy[0]) ? SITE.canopy : [SITE.canopy])   // one rect, or a list of them
      slab(L0, ...c, WALL_H + 0.4, WALL_H + SLAB - 0.02);   // just under any landing floor that crosses it
    if (SITE.skirt) this.buildSkirt(L0);
    const h = 0.36, overRoom = (L, q) => P.ROOMS.some(o => o.level === L.id - 1 && !o.outdoor && o.rects.some(p =>
      Math.min(p[2], q[2]) - Math.max(p[0], q[0]) > 0.01 && Math.min(p[3], q[3]) - Math.max(p[1], q[1]) > 0.01));
    for (const L of upper) for (const room of P.ROOMS.filter(r => r.level === L.id && r.outdoor))
      for (const [x0, y0, x1, y1] of room.rects.filter(q => !overRoom(L, q)))
        for (const [a, b, c, d] of [[x0, y0, x1, y0], [x0, y1, x1, y1], [x0, y0, x0, y1], [x1, y0, x1, y1]])
          slab(L, a - h, b - h, c + h, d + h, -SLAB - 1.25, -SLAB, false);
    // Beams on the column grid that carry a wall or a slab with no wall under them (P.BEAMS that give a depth d): each hangs
    // under the floor it carries, in the room below, and shows only where no wall of that room hides it. Outside ones in
    // the plinth colour like the slab edges, inside ones plastered like the walls.
    for (const bm of (P.BEAMS ?? []).filter(b => b.d)) {
      const L = this.levels[bm.level - 1];
      if (!L) continue;
      const w = bm.w ?? 0.75, H = bm.axis === 'h';
      let pieces = [[bm.a, bm.b]];
      for (const v of P.wallIntervals(L.id).filter(v => v.t > 0 && v.axis === bm.axis && Math.abs(v.c - bm.c) < 1e-6))
        pieces = pieces.flatMap(([a, b]) => [[a, Math.min(b, v.a)], [Math.max(a, v.b), b]]).filter(([a, b]) => b - a > 0.05);
      for (const [a, b] of pieces) {
        const [x0, y0, x1, y1] = H ? [a, bm.c - w / 2, b, bm.c + w / 2] : [bm.c - w / 2, a, bm.c + w / 2, b];
        const m = slab(L, x0, y0, x1, y1, WALL_H - bm.d, WALL_H - 0.01);
        if (!bm.outside) { m.material = M.walls; m.userData.cad = M.cadWalls; }
      }
    }
    for (const room of P.ROOMS.filter(r => r.level >= (P.ROOF_LEVEL ?? 2) && !r.outdoor)) for (const [x0, y0, x1, y1] of room.rects)   // roof-top rooms get their own roof
      slab(this.levels[room.level], x0 - 1.1, y0 - 1.1, x1 + 1.1, y1 + 1.1, WALL_H, WALL_H + 0.6, true, true);
    for (const key of new Set(P.ROOMS.filter(r => r.annex && !r.outdoor).map(r => r.annex))) {   // one roof per outbuilding
      const q = P.ROOMS.filter(r => r.annex === key && !r.outdoor).flatMap(r => r.rects);
      slab(L0, Math.min(...q.map(r => r[0])) - 1.1, Math.min(...q.map(r => r[1])) - 1.1,
        Math.max(...q.map(r => r[2])) + 1.1, Math.max(...q.map(r => r[3])) + 1.1, WALL_H, WALL_H + 0.6, true, true);
    }
    // OTS opening on the roof terrace: curb on the two open sides, MS safety grill across the top
    const ots = roomById.ots_sky, L2 = this.levels[ots?.level];
    if (!ots) return;
    const [sx0, sy0, sx1, sy1] = ots.rects[0], gh = L2.ffl + 1.5;
    if (ots.funnel) this.buildFunnel(L2, ots.rects[0], ots.funnel);
    if (ots.cap) this.buildCap(L2, ots.rects[0], ots.cap);
    const curb = ots.funnel || ots.cap   // a funnel or cap gets its curb on all four sides, outside the opening
      ? [[sx0 - 0.5, sy0 - 0.5, sx1 + 0.5, sy0], [sx0 - 0.5, sy1, sx1 + 0.5, sy1 + 0.5], [sx0 - 0.5, sy0, sx0, sy1], [sx1, sy0, sx1 + 0.5, sy1]]
      : [[sx1 - 0.25, sy0, sx1 + 0.25, sy1 + 0.25], [sx0, sy1 - 0.25, sx1, sy1 + 0.25]];
    for (const [x0, y0, x1, y1] of curb) {
      const m = add(L2.arch, UNIT_BOX, M.walls, wx((x0 + x1) / 2), L2.ffl - 0.02, wz((y0 + y1) / 2)); m.scale.set(x1 - x0, 1.52, y1 - y0);
      m.userData.cad = M.cadWalls;
    }
    if (ots.funnel || ots.cap) return;
    for (let x = sx0 + 1; x < sx1 - 0.5; x += 1) add(L2.arch, UNIT_BOX, M.door, wx(x), gh, wz((sy0 + sy1) / 2)).scale.set(0.08, 0.08, sy1 - sy0);
    for (let y = sy0 + 1; y < sy1 - 0.5; y += 1) add(L2.arch, UNIT_BOX, M.door, wx((sx0 + sx1) / 2), gh, wz(y)).scale.set(sx1 - sx0, 0.08, 0.08);
  }

  // Raised skylight over a roof opening (room.cap): a clear cap on four posts `rise` above the 18" curb, `overhang` past
  // it on every side, its sides open behind insect mesh so hot air still leaves; rain driven at up to atan(overhang / rise)
  // from the vertical stays out.
  buildCap(L, [x0, y0, x1, y1], { rise, overhang }) {
    const curbTop = L.ffl + 1.5, top = curbTop + rise, e = 0.5, g = L.arch;
    const X0 = x0 - e, Y0 = y0 - e, X1 = x1 + e, Y1 = y1 + e, cx = wx((x0 + x1) / 2), cz = wz((y0 + y1) / 2);
    for (const [x, y] of [[X0, Y0], [X1, Y0], [X0, Y1], [X1, Y1]]) add(g, UNIT_BOX, M.door, wx(x), curbTop, wz(y)).scale.set(0.3, rise, 0.3);
    const frame = add(g, UNIT_BOX, M.door, cx, top, cz); frame.scale.set(X1 - X0 + 2 * overhang, 0.25, Y1 - Y0 + 2 * overhang);
    frame.userData.cad = M.cadBlack;
    const glass = add(g, UNIT_BOX, M.glass, cx, top + 0.25, cz); glass.scale.set(X1 - X0 + 2 * overhang - 0.4, 0.06, Y1 - Y0 + 2 * overhang - 0.4);
    glass.castShadow = false;
    for (const [x, y, sx, sz] of [[cx, wz(Y0), X1 - X0, 0.05], [cx, wz(Y1), X1 - X0, 0.05], [wx(X0), cz, 0.05, Y1 - Y0], [wx(X1), cz, 0.05, Y1 - Y0]]) {
      const m = add(g, UNIT_BOX, M.mesh, x, curbTop, y); m.scale.set(sx, rise, sz); m.castShadow = false;
    }
    for (let x = x0 + 1; x < x1 - 0.5; x += 1) add(g, UNIT_BOX, M.door, wx(x), curbTop - 0.1, cz).scale.set(0.08, 0.08, y1 - y0);   // safety grid
    for (let y = y0 + 1; y < y1 - 0.5; y += 1) add(g, UNIT_BOX, M.door, cx, curbTop - 0.1, wz(y)).scale.set(x1 - x0, 0.08, 0.08);
  }

  // Rain funnel in a roof opening (room.funnel): the four sides of the opening fall `drop` to a centred square `neck`,
  // clay tile on top and plaster under it, so the rain leaves in one straight column. A closed wedge from the slab edge
  // to a drip lip, so it prints too. An MS grill across the neck stops a fall and lets the water through.
  buildFunnel(L, [x0, y0, x1, y1], { neck, drop }) {
    const cx = wx((x0 + x1) / 2), cz = wz((y0 + y1) / 2), R = (x1 - x0) / 2, N = neck / 2, lip = 0.25, low = L.ffl - drop;
    const top = L.ffl + 0.75;                             // springs from the curb, so the tile laps over the slab's edge
    const at = (h, y, i) => [cx + h * [-1, 1, 1, -1][i], y, cz + h * [-1, -1, 1, 1][i]];
    const slope = Math.hypot(R - N, top - low) / 4, tile = [], tileUv = [], plaster = [];   // uv: 4' to a repeat, 1' courses
    for (let i = 0; i < 4; i++) {
      const j = (i + 1) % 4, A = at(R, top, i), B = at(R, top, j), C = at(N, low, j), D = at(N, low, i);
      tile.push(...A, ...D, ...C, ...A, ...C, ...B);
      tileUv.push(0, slope, N / R, 0, 2 - N / R, 0, 0, slope, 2 - N / R, 0, 2, slope);
      const quad = (p, q, r, s) => plaster.push(...p, ...q, ...r, ...p, ...r, ...s);
      const As = at(R, L.ffl - SLAB, i), Bs = at(R, L.ffl - SLAB, j), Co = at(N + lip, low, j), Do = at(N + lip, low, i);
      quad(As, Bs, Co, Do);        // the sloping soffit, seen from the lounge
      quad(Do, Co, C, D);          // drip lip
      quad(A, B, Bs, As);          // against the slab edge
    }
    const mesh = (pos, mat, uv) => {
      const g = new THREE.BufferGeometry();
      g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
      if (uv) g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
      g.computeVertexNormals();
      return add(L.arch, g, mat);
    };
    mesh(tile, M.tile, tileUv);
    mesh(plaster, M.wallSide);
    for (let s = -N + 0.5; s < N - 0.1; s += 0.5) {       // 6" MS grid, inside the lip
      add(L.arch, UNIT_BOX, M.door, cx + s, low + 0.15, cz).scale.set(0.08, 0.08, neck);
      add(L.arch, UNIT_BOX, M.door, cx, low + 0.15, cz + s).scale.set(neck, 0.08, 0.08);
    }
  }

  /* ------------------------------------------------------- tiled eave --- */
  // Kerala clay-tile lean-to round the ground floor (SITE.skirt): it springs from the wall line `path` at height `top`
  // and falls `depth` outward (to the left of the path's direction) at `pitch`; the mitred corners make the hips. Each
  // run is a closed slab `t` thick (so it prints too) with a fascia along its eave; shown only when the walls stand whole.
  buildSkirt(L) {
    const { path, depth, pitch, top, t = 0.3 } = SITE.skirt, low = top - depth * Math.tan(pitch * DEG);
    const dirs = path.slice(1).map((p, i) => { const dx = p[0] - path[i][0], dy = p[1] - path[i][1], l = Math.hypot(dx, dy); return [dx / l, dy / l]; });
    const eave = path.map((p, i) => {                       // offset by depth along the outward normal (-dy, dx), mitred
      const a = dirs[Math.max(0, i - 1)], b = dirs[Math.min(dirs.length - 1, i)], k = depth / (1 + a[0] * b[0] + a[1] * b[1]);
      return [p[0] - (a[1] + b[1]) * k, p[1] + (a[0] + b[0]) * k];
    });
    const pos = [], uv = [], v3 = p => new THREE.Vector3(...p);
    dirs.forEach(([dx, dy], i) => {
      const A = path[i], quad = [[A, top], [path[i + 1], top], [eave[i + 1], low], [eave[i], low]];
      const P = [...quad.map(([p, h]) => [wx(p[0]), h, wz(p[1])]), ...quad.map(([p, h]) => [wx(p[0]), h - t, wz(p[1])])];
      const UV = quad.map(([p]) => [((p[0] - A[0]) * dx + (p[1] - A[1]) * dy) / 4, ((p[1] - A[1]) * dx - (p[0] - A[0]) * dy) / 4]);   // 4' a repeat
      const c = P.reduce((s, p) => s.add(v3(p).divideScalar(8)), new THREE.Vector3());
      for (let f of [[0, 1, 2, 3], [4, 5, 6, 7], [0, 4, 5, 1], [1, 5, 6, 2], [2, 6, 7, 3], [3, 7, 4, 0]]) {
        const [a, b, , d] = f.map(k => v3(P[k]));
        if (b.clone().sub(a).cross(d.clone().sub(a)).dot(a.clone().sub(c)) < 0) f = [...f].reverse();   // face out of the slab
        for (const k of [f[0], f[1], f[2], f[0], f[2], f[3]]) { pos.push(...P[k]); uv.push(...UV[k % 4]); }
      }
    });
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
    geo.computeVertexNormals();
    CUTS[L.id].push({ m: add(L.arch, geo, M.tile), y0: low - t - L.ffl, y1: top - L.ffl, whole: true });
    dirs.forEach(([dx, dy], i) => {                          // fascia board along the eave
      const [[x0, y0], [x1, y1]] = [eave[i], eave[i + 1]], m = add(L.arch, UNIT_BOX, M.door, wx((x0 + x1) / 2), low - t - 0.45, wz((y0 + y1) / 2));
      m.scale.set(Math.hypot(x1 - x0, y1 - y0) + 0.15, 0.6, 0.15); m.rotation.y = -Math.atan2(dy, dx);
      CUTS[L.id].push({ m, y0: low - t - 0.45 - L.ffl, y1: low - L.ffl, whole: true });
    });
  }

  /* ----------------------------------------------------------- labels --- */
  buildLabels(L) {
    for (const room of P.ROOMS.filter(r => r.level === L.id)) {
      const s = P.roomSize(room), rot = room.labelRot || 0;
      const k = room.labelScale || Math.min(1.75, Math.max(0.95, Math.min(s.w, s.d) / 10));
      const m = textMesh([
        { text: room.name.toUpperCase(), size: 1.0 * k },
        { text: `${P.ftIn(s.w)} × ${P.ftIn(s.d)}`, size: 0.7 * k, mono: true, weight: 500, color: '#4a4a4a' },
      ]);
      m.geometry.computeBoundingBox();
      const lw = m.geometry.boundingBox.max.x - m.geometry.boundingBox.min.x;
      const avail = room.labelW || (rot ? s.d : s.w) * 0.86;
      if (lw > avail && !room.labelOut) m.scale.setScalar(avail / lw);   // labelOut: printed on the ground outside the room
      const [x, y] = room.label;
      m.position.set(wx(x), (room.grade || room.labelOut ? 0.015 : L.ffl) + 0.045, wz(y));
      m.rotation.y = rot * DEG;
      L.labels.add(m);
    }
    for (const t of P.TAGS.filter(t => t.level === L.id)) {
      const m = textMesh([{ text: t.text, size: /^(UP|DN|MAIN GATE|GATE)/.test(t.text) ? 0.9 : t.small ? 0.55 : 0.62, color: '#222' }]);
      m.position.set(wx(t.x), t.ground ? 0.06 : L.ffl + (t.lift ?? 0) + 0.05, wz(t.y));
      L.labels.add(m);
    }
  }

  /* -------------------------------------------- dimensions + north arrow --- */
  buildDims() {
    const g = this.g.dims;
    const add = (...a) => { const m = addMesh(...a); m.userData.keep = true; m.castShadow = false; return m; };   // dims stay ink in CAD
    const dim = (ax, ay, bx, by, text, off) => {
      const H = ay === by, h = 0.06;
      add(g, stripGeo([[wx(ax), wz(ay)], [wx(bx), wz(by)]], 0.12, h), M.dim);
      for (const [px, py] of [[ax, ay], [bx, by]]) {
        const [X, Z] = [wx(px), wz(py)];
        add(g, stripGeo([[X - 0.7, Z + 0.7], [X + 0.7, Z - 0.7]], 0.14, h), M.dim);
        add(g, stripGeo(H ? [[X, Z + off], [X, Z - 0.9]] : [[X - off, Z], [X + 0.9, Z]], 0.06, h), M.dim);
      }
      const lab = textMesh([{ text, size: 1.1, mono: true, weight: 600, color: '#222' }]);
      lab.position.set(wx((ax + bx) / 2) + (H ? 0 : -1.1), h, wz((ay + by) / 2) + (H ? -1.1 : 0));
      if (!H) lab.rotation.y = 90 * DEG;
      g.add(lab);
    };
    for (const [ax, ay, bx, by, ft, off] of SITE.dims) dim(ax, ay, bx, by, P.ftIn(ft), off);
    if (P.PLOT) {                                                              // plot, along the compound wall
      const [X0, Y0, X1, Y1] = P.PLOT;
      dim(X0, Y0 - 4, X1, Y0 - 4, `PLOT ${P.ftIn(X1 - X0)}`, 3.6);
      dim(X1 + 4, Y0, X1 + 4, Y1, `PLOT ${P.ftIn(Y1 - Y0)}`, 3.6);
    }
    const [nx, nz] = [wx(SITE.north[0]), wz(SITE.north[1])];
    add(g, stripGeo(arcPts(nx, nz, 3.2, 0, Math.PI * 2, 48), 0.14, 0.06), M.dim);
    const tri = new THREE.Shape([new THREE.Vector2(4.2, 0), new THREE.Vector2(-2.2, 1.5), new THREE.Vector2(-1.2, 0), new THREE.Vector2(-2.2, -1.5)]);
    add(g, new THREE.ShapeGeometry(tri).rotateX(-Math.PI / 2), M.dim, nx, 0.07, nz);
    const n = textMesh([{ text: 'N', size: 1.6 }]);
    n.position.set(nx + 6.1, 0.07, nz); g.add(n);
    const caption = textMesh([{ text: `MAIN DOOR FACES ${P.FACING.toUpperCase()}`, size: 0.7, mono: true, weight: 500, color: '#444' }]);
    caption.position.set(nx + 1.5, 0.07, nz + 4.6); g.add(caption);
  }

  /* ------------------------------------------------------------ vastu --- */
  buildVastu() {
    const g = this.g.vastu;
    const [X0, Y0, X1, Y1] = P.BLOCK, cw = (X1 - X0) / 3, rh = (Y1 - Y0) / 3, h = FFL + 0.2;
    const mat = basic(0x111111, { transparent: true, opacity: 0.55, depthTest: false, depthWrite: false, side: THREE.DoubleSide });
    const dash = (ax, ay, bx, by) => {
      const L = Math.hypot(bx - ax, by - ay), n = Math.floor(L / 1.6);
      for (let i = 0; i < n; i++) {
        const t0 = i / n, t1 = (i + 0.55) / n;
        const m = add(g, stripGeo([[wx(ax + (bx - ax) * t0), wz(ay + (by - ay) * t0)], [wx(ax + (bx - ax) * t1), wz(ay + (by - ay) * t1)]], 0.18, h), mat);
        m.castShadow = false; m.renderOrder = 5; m.userData.keep = true;
      }
    };
    for (let i = 0; i <= 3; i++) { dash(X0 + i * cw, Y0, X0 + i * cw, Y1); dash(X0, Y0 + i * rh, X1, Y0 + i * rh); }
    P.VASTU.forEach((row, r) => row.forEach(([dir, name], c) => {
      const m = textMesh([{ text: `${dir === 'C' ? '' : dir + ' · '}${name.toUpperCase()}`, size: 0.95, mono: true, weight: 600, color: '#111' }], { bg: 'rgba(255,255,255,0.9)' });
      m.material.depthTest = false; m.renderOrder = 9; m.userData.keep = true;
      m.geometry.computeBoundingBox();
      m.position.set(wx(X0 + c * cw + 0.9 + m.geometry.boundingBox.max.x), h, wz(Y0 + r * rh + 1.4)); g.add(m);
    }));
  }

  /* ------------------------------------------------------------- roof --- */
  // Tiled hip roof over the eaves rect (SITE.roof), ridge along the long axis, with a Kerala gable (mukhappu)
  // over the entrance. Shown in the street view or with the Roof layer; the walls then stand full height.
  buildRoof() {
    const g = this.g.roof, { eaves, pitch, gable, gablePitch } = SITE.roof;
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
    const [ex0, ey0, ex1, ey1] = eaves, hE = LEVELS.at(-1).ffl + WALL_H - 0.8;
    const half = (ex1 - ex0) / 2, hR = hE + half * Math.tan(pitch * DEG), xm = (ex0 + ex1) / 2;
    const v = (x, h, y) => [wx(x), h, wz(y)];
    const A = v(ex0, hE, ey0), B = v(ex1, hE, ey0), C = v(ex1, hE, ey1), D = v(ex0, hE, ey1);
    const R1 = v(xm, hR, ey0 + half), R2 = v(xm, hR, ey1 - half);
    add(g, faces([[A, B, R1], [C, D, R2], [D, A, R1, R2], [B, C, R2, R1]]), mat);
    if (gable) {
      const [gx0, gy0, gx1, gy1] = gable, gm = (gx0 + gx1) / 2, hG = hE + (gm - gx0) * Math.tan(gablePitch * DEG);
      add(g, faces([[v(gx0, hE, gy1), v(gm, hG, gy1), v(gm, hG, gy0), v(gx0, hE, gy0)], [v(gm, hG, gy1), v(gx1, hE, gy1), v(gx1, hE, gy0), v(gm, hG, gy0)]]), mat);
      add(g, faces([[v(gx0 + 0.6, hE + 0.3, gy1 - 0.3), v(gx1 - 0.6, hE + 0.3, gy1 - 0.3), v(gm, hG - 0.3, gy1 - 0.3)]]), M.gable);
    }
    for (const [x0, y0, x1, y1] of [[ex0, ey0, ex1, ey0], [ex0, ey1, ex1, ey1], [ex0, ey0, ex0, ey1], [ex1, ey0, ex1, ey1]]) {   // fascia along the eaves
      const m = add(g, UNIT_BOX, M.roofEdge, wx((x0 + x1) / 2), hE - 0.6, wz((y0 + y1) / 2));
      m.scale.set(Math.max(0.35, x1 - x0), 0.6, Math.max(0.35, y1 - y0));
    }
  }

  /* ------------------------------------------------ night room lights --- */
  buildLamps(L) {
    for (const id of SITE.lamps) {
      const room = roomById[id];
      if (room.level !== L.id) continue;
      const [x, y] = P.roomCentroid(room);
      const l = new THREE.PointLight(0xffffff, 0, 34, 1.4);
      l.position.set(wx(x), L.ffl + 8.5, wz(y));
      L.lamps.add(l);
    }
  }

  /* ----------------------------------------------------- state changes --- */
  // One place decides what every level shows: visibility, cut height, lift and labels.
  // A floor shows cut; floors below it stand at full height; floors above are hidden.
  applyLevels() {
    const roof = !!SITE.roof && this.layers.roof && !this.cadOn;      // under a roof every wall stands full height
    const whole = this.whole || roof, stack = this.mode === 'all' && !whole, active = this.active;
    const flatView = this.view !== 'iso' && !VIEWS[this.view].whole && !stack;
    for (const L of this.levels) {
      const show = whole || stack || L.id <= active;
      const cut = !whole && (stack || L.id === active) ? this.cut : Infinity;
      L.root.visible = show;
      L.root.position.y = stack ? L.id * EXPLODE : 0;
      for (const { m, y0, y1, whole: w } of CUTS[L.id]) {   // whole: a roof shown entire or not at all, never trimmed
        const v = Math.min(y1, cut) - y0;
        m.visible = w ? cut >= y1 : v > 0.005;
        if (m.visible && !w) m.scale.y = v;
      }
      // labels under a slab would print through it: only the floor you look at keeps them
      L.labels.visible = this.layers.labels && !(LOOK && this.whole) && (whole || stack || L.id === active);   // no names printed on the floors in a real-looking view
      L.labels.traverse(o => { if (o.material) { o.material.depthTest = !flatView; o.renderOrder = flatView ? 8 : 2; } });
      L.furniture.visible = this.layers.furniture;
      L.household.visible = this.layers.furniture && this.layers.household;
      L.aged.visible = !!this.tenYears;
      L.art.visible = this.layers.furniture && cut >= WALL_H;   // wall art only where the walls stand full height, never over a cut
      L.openings.visible = this.layers.openings;
      L.lamps.visible = !this.cadOn;
      const sv = this.svc.show, on = sv !== 'off', alone = on && this.svc.alone;
      L.plumb.visible = sv === 'plumbing' || sv === 'both';
      L.wire.visible = sv === 'wiring' || sv === 'both';
      L.equip.visible = alone;
      L.floors.visible = L.walls.visible = L.arch.visible = L.stairs.visible = L.sim.visible = true;
      if (alone) for (const k of ['floors', 'walls', 'openings', 'arch', 'stairs', 'furniture', 'household', 'aged', 'art', 'lamps', 'sim']) L[k].visible = false;
    }
    const svAlone = this.svc.show !== 'off' && this.svc.alone;
    this.g.site.visible = this.layers.site && !this.cadOn && !svAlone;
    this.g.base.visible = !svAlone;
    this.g.roof.visible = roof && !svAlone;
    this.g.dims.visible = this.layers.dims && !(LOOK && this.whole);
    this.g.vastu.visible = this.layers.vastu && !whole;
    this.g.vastu.position.y = active > 0 ? LEVELS[active].ffl - FFL : 0;
    const slider = document.getElementById('cut');
    slider.disabled = whole; slider.value = whole ? 10 : this.cut;
    this.showCut();
    this.applyLook();
    this.dirty = this.shadows = true;
  }

  setCut(h) { this.cut = h; this.applyLevels(); }

  setLayer(name, on) {
    this.layers[name] = on;
    document.querySelector(`[data-layer="${name}"]`).checked = on;
    this.applyLevels();
  }

  setMode(mode, quiet = false) {
    this.mode = mode;
    document.querySelectorAll('#floor-switch button').forEach(b => b.classList.toggle('on', MODE_OF[b.dataset.floor] === mode));
    this.applyLevels();
    if (!quiet) this.setView(VIEWS[this.view].whole ? 'plan3d' : this.view);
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
    for (const Lv of this.levels) Lv.lamps.children.forEach(l => { l.intensity = L.rooms; });
    document.body.classList.toggle('night', name === 'night' && !this.cadOn);
    this.applyLook();
    this.dirty = this.shadows = true;
  }

  // CAD drawing: white fills + black outlines, black cut walls, no shadows.
  setCad(on) {
    this.cadOn = on;
    this.scene.traverse(o => {
      if (!o.isMesh || o.userData.keep) return;
      if (on) {
        o.userData.mat3d ??= o.material;
        o.material = o.userData.cad || M.cadWhite;
        if (o.userData.rug) o.visible = false;
        if (!o.userData.edges && lineDrawn(o)) {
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
    document.body.classList.toggle('cad', on);
    document.body.classList.toggle('night', !on && this.light === 'night');
    this.applyLevels();
  }

  /* ------------------------------------------------------------ views --- */
  freeArea() {
    const W = this.el.clientWidth, H = this.el.clientHeight, pad = 12;
    const area = { x0: 0, y0: 0, x1: W, y1: H };
    const rect = id => { const el = document.getElementById(id); return el && getComputedStyle(el).display !== 'none' && !el.classList.contains('collapsed') ? el.getBoundingClientRect() : null; };
    if (W > 820) {
      const l = rect('panel-left'), r = rect('panel-right');               // the panel, not its column: collapsed, the view takes the left side
      if (l) area.x0 = l.right + pad;
      if (r) area.x1 = r.left - pad;
    }
    for (const id of W > 820 ? ['actions'] : ['titleblock', 'actions']) {   // wide, the title card is a corner box, not a band
      const b = rect(id);
      if (b && b.right > area.x0 && b.left < area.x1) area.y0 = Math.max(area.y0, b.bottom + pad);
    }
    const bar = rect('views');
    if (bar) area.y1 = bar.top - pad;
    return area;
  }

  applyOffset(cam, area = this.freeArea()) {
    const W = this.el.clientWidth, H = this.el.clientHeight;
    const dx = (area.x0 + area.x1) / 2 - W / 2, dy = (area.y0 + area.y1) / 2 - H / 2;
    const fw = W + 2 * Math.abs(dx), fh = H + 2 * Math.abs(dy);
    cam.aspect = fw / fh;
    if (cam.isOrthographicCamera) { const hh = 60; Object.assign(cam, { left: -hh * fw / fh, right: hh * fw / fh, top: hh, bottom: -hh }); }
    cam.setViewOffset(fw, fh, Math.abs(dx) - dx, Math.abs(dy) - dy, W, H);
    cam.updateProjectionMatrix();
  }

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

  // Height of the floor being looked at (stacked view: halfway up the exploded stack).
  focusHeight() {
    if (this.whole) return 14;
    const top = LEVELS.at(-1);
    return this.mode === 'all' ? (FFL + top.ffl + top.id * EXPLODE) / 2 : LEVELS[this.active].ffl;
  }

  houseBox() {
    if (VIEWS[this.view].site) {
      const [X0, Y0, X1, Y1] = P.PLOT;
      return new THREE.Box3(new THREE.Vector3(wx(X0 - 3), 0, wz(Y0 - 7)), new THREE.Vector3(wx(X1 + 8), this.focusHeight() + 3, wz(Y1 + 4)));
    }
    if (this.whole) {
      const [x0, y0, x1, y1, h = LEVELS.at(-1).ffl + 11] = SITE.frame.whole;
      return new THREE.Box3(new THREE.Vector3(wx(x0), 0, wz(y0)), new THREE.Vector3(wx(x1), h, wz(y1)));
    }
    const top = this.mode === 'all' ? LEVELS.at(-1).ffl + LEVELS.at(-1).id * EXPLODE + 6 : this.focusHeight() + 3, [x0, y0, x1, y1] = SITE.frame.plan;
    return new THREE.Box3(new THREE.Vector3(wx(x0), 0, wz(y0)), new THREE.Vector3(wx(x1), top, wz(y1)));
  }

  setView(name, instant = false) {
    const V = VIEWS[name];
    this.view = name;
    const cam = V.cam === 'ortho' ? this.ortho : this.persp;
    if (V.fov) cam.fov = V.fov;
    if (this.camera !== cam) this.controls[this.camera === this.ortho ? 'ortho' : 'persp'].enabled = false;
    this.camera = cam;
    const ctl = this.controls[V.cam];
    ctl.enabled = true;
    const flat = V.cam === 'ortho';
    ctl.enableRotate = !V.cad;
    ctl.mouseButtons.LEFT = V.cad ? THREE.MOUSE.PAN : THREE.MOUSE.ROTATE;
    ctl.touches.ONE = V.cad ? THREE.TOUCH.PAN : THREE.TOUCH.ROTATE;
    if (!!V.cad !== !!this.cadOn) this.setCad(!!V.cad);
    if (SITE.roof && name !== 'iso') this.layers.roof = !!V.whole;    // the street view shows the roof, plan views take it off
    document.querySelector('[data-layer="roof"]').checked = this.layers.roof;
    this.applyLevels();
    const box = this.houseBox(), target = box.getCenter(new THREE.Vector3()).setY(this.focusHeight());
    const s0 = { pos: cam.position.clone(), target: ctl.target.clone(), zoom: cam.zoom };
    const s1 = this.fitState(cam, V.dir, target, box);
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
    const room = roomById[id], L = this.levels[room.level];
    const y = (room.grade ? 0 : L.ffl) + L.root.position.y;
    const xs = room.rects.flatMap(r => [r[0], r[2]]), ys = room.rects.flatMap(r => [r[1], r[3]]);
    const box = new THREE.Box3(new THREE.Vector3(wx(Math.min(...xs)) - 2, y, wz(Math.min(...ys)) - 2), new THREE.Vector3(wx(Math.max(...xs)) + 2, y + 3, wz(Math.max(...ys)) + 2));
    const target = box.getCenter(new THREE.Vector3()).setY(y);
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
    dom.addEventListener('pointerdown', e => { this.down = this.walker ? null : [e.clientX, e.clientY]; });
    dom.addEventListener('pointerup', e => {
      if (!this.down) return;
      const moved = Math.hypot(e.clientX - this.down[0], e.clientY - this.down[1]);
      this.down = null;
      if (moved < 6) this.select(this.pick(e));
    });
    dom.addEventListener('dblclick', e => { const id = this.pick(e); if (id) this.focusRoom(id); });
    window.addEventListener('keydown', e => {
      if (this.walker) {
        this.walker.keys[e.code] = true;
        if (e.code === 'KeyV' && !e.repeat) this.walker.first = !this.walker.first;
        if (e.code === 'Escape') this.stopWalk();
        return;
      }
      if (e.key === 'Escape') this.select(null);
      if (e.target.closest?.('input, textarea')) return;
      const k = Object.keys(VIEWS)[Number(e.key) - 1];
      if (k) this.setView(k);
      if (KEY_MODE[e.key]) this.setMode(KEY_MODE[e.key]);
    });
    window.addEventListener('keyup', e => { if (this.walker) this.walker.keys[e.code] = false; });
    // walk-through mouse look: the pointer is locked to the view while walking; a gamepad walker keeps going without it
    document.addEventListener('mousemove', e => {
      const w = this.walker;
      if (w && document.pointerLockElement === dom) { w.yaw -= e.movementX * 0.0024; w.pitch -= e.movementY * 0.0024; }
    });
    document.addEventListener('pointerlockchange', () => {
      if (this.walker && document.pointerLockElement !== dom && !this.walker.padSeen && !this.walker.touch) this.stopWalk();   // Esc
    });
    dom.addEventListener('click', () => { if (this.walker && !this.walker.touch && document.pointerLockElement !== dom) this.lockPointer(); });
    window.addEventListener('gamepadconnected', () => { this.hasPad = true; });
  }

  pick(e) {
    const r = this.renderer.domElement.getBoundingClientRect();
    const ndc = new THREE.Vector2(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
    this.ray.setFromCamera(ndc, this.camera);
    const hit = this.ray.intersectObjects(this.pickables, false).find(h => shown(h.object));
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
    tip.innerHTML = `<b>${room.name}</b><span>${LEVELS[room.level].short} · ${P.ftIn(s.w)} × ${P.ftIn(s.d)} · ${P.sqft(P.roomArea(room))} sq.ft</span>`;
    tip.hidden = false;
    tip.style.transform = `translate(${e.clientX + 16}px, ${e.clientY + 16}px)`;
  }

  select(id) {
    if (this.selected) this.tint(this.selected, 0);
    this.selected = id;
    this.outline?.userData.dispose(); this.outline?.removeFromParent();
    this.outline = null;
    if (id) {
      const room = roomById[id], L = this.levels[room.level];
      // a room on another storey switches the floor shown
      if (this.mode !== 'all' && !this.whole && room.level !== this.active) this.setMode(L.key);
      this.tint(id, this.cadOn ? 0.08 : 0.12);
      const g = new THREE.Group();
      room.rects.forEach((_, i) => {
        const [a, b, c, d] = P.clearRect(room, i).map((v, k) => v + (k < 2 ? 0.45 : -0.45));   // inset so it never merges with the black walls
        const m = add(g, stripGeo([[wx(a), wz(b)], [wx(c), wz(b)], [wx(c), wz(d)], [wx(a), wz(d)], [wx(a), wz(b)]], 0.2, (room.grade ? 0.02 : L.ffl) + 0.05), M.outline);
        m.castShadow = false; m.renderOrder = 3;
      });
      g.userData.dispose = () => g.children.forEach(m => m.geometry.dispose());
      L.fx.add(g); this.outline = g;
    }
    this.fillInspector(id);
    document.querySelectorAll('#schedule .row').forEach(r => r.classList.toggle('on', r.dataset.room === id));
    this.dirty = true;
  }

  /* --------------------------------------------------------------- UI --- */
  initUI() {
    const $ = id => document.getElementById(id);
    // which house: title, picker (keys [ and ] step through the plans), and the controls this house needs
    document.title = `${META.name} · Plan`;
    // keep the share and canonical tags on the plan being shown
    const setTag = (sel, attr, val) => document.querySelector(sel)?.setAttribute(attr, val);
    const tagBase = document.querySelector('link[rel="canonical"]')?.href.split('?')[0];
    if (tagBase) {
      setTag('link[rel="canonical"]', 'href', `${tagBase}?plan=${META.id}`);
      setTag('meta[property="og:url"]', 'content', `${tagBase}?plan=${META.id}`);
    }
    setTag('meta[property="og:title"]', 'content', `${META.name} · Interactive 3D House Plan | Bude Made 3D Vault`);
    setTag('meta[name="twitter:title"]', 'content', `${META.name} · Interactive 3D House Plan | Bude Made 3D Vault`);
    $('tb-eyebrow').textContent = META.eyebrow;
    $('tb-title').textContent = META.name;
    $('stage').setAttribute('aria-label', `3D floor plan of the ${META.name}`);
    const go = id => { const q = new URLSearchParams(location.search); q.set('plan', id); q.delete('room'); location.search = q; };
    $('plan').innerHTML = PLANS.map(p => `<option value="${p.id}"${p === META ? ' selected' : ''}>${p.name}</option>`).join('');
    $('plan').addEventListener('change', e => go(e.target.value));
    window.addEventListener('keydown', e => {
      const k = { '[': -1, ']': 1 }[e.key];
      if (k && !e.target.closest?.('input, select, textarea')) go(PLANS[(PLANS.indexOf(META) + k + PLANS.length) % PLANS.length].id);
    });
    $('floor-sec').hidden = LEVELS.length < 2;
    $('floor-switch').innerHTML = LEVELS.map(L => `<button data-floor="${L.id}">${L.short}</button>`).join('') + '<button data-floor="all">Stack</button>';
    $('floor-switch').title = `Keys ${LEVELS.map(L => L.key.toUpperCase()).join(' / ')} / E`;
    $('roof-tog').hidden = !SITE.roof;
    $('household-tog').hidden = !P.FURNITURE.some(f => f.lived);
    $('tenyears-tog').hidden = !P.AGEING;
    $('tenyears').addEventListener('change', e => this.setTenYears(e.target.checked));
    $('sim-sec').hidden = !S;
    if (S) {
      $('sim-pick').innerHTML = '<button data-sim="off" class="on">Off</button>' + S.SIMS.map(s => `<button data-sim="${s.id}" title="${s.name}">${s.name.split(' ')[0]}</button>`).join('');
      $('sim-pick').addEventListener('click', e => { const b = e.target.closest('button'); if (b) this.setSim(b.dataset.sim); });
      const showSun = () => { $('sim-month-v').textContent = MONTHS[$('sim-month').value - 1].slice(0, 3); $('sim-hour-v').textContent = fmtHour(Number($('sim-hour').value)); };
      for (const k of ['sim-month', 'sim-hour']) $(k).addEventListener('input', () => { showSun(); if (this.sim === 'heat' || this.sim === 'day') this.drawSim(); });
      $('sim-hour').addEventListener('sync', showSun);
      showSun();
      $('sim-out').addEventListener('click', e => { const li = e.target.closest('li[data-room]'); const r = li?.dataset.room; if (r && roomById[r]) { this.select(r); this.focusRoom(r); } });
    }
    $('svc-sec').hidden = !SV;
    if (SV) {
      $('svc-pick').addEventListener('click', e => { const b = e.target.closest('button'); if (b) this.setServices(b.dataset.svc); });
      $('svc-alone').addEventListener('change', e => this.setServices(this.svc.show === 'off' ? 'both' : this.svc.show, e.target.checked));
    }
    document.querySelector('#views [data-view="site"]').hidden = !VIEWS.site;

    const total = LEVELS.reduce((s, L) => s + P.carpet(L.id), 0), lv = LEVELS.slice(0, 2);
    const [X0, Y0, X1, Y1] = P.PLOT || P.BLOCK;
    $('stats').innerHTML = [
      ['Carpet, house', `${P.sqft(total)} sq.ft`],
      ...(LEVELS.length > 1 ? [[lv.map(L => L.short).join(' · '), lv.map(L => P.sqft(P.carpet(L.id))).join(' · ')]] : []),
      P.PLOT ? ['Plot', `${X1 - X0}' × ${Y1 - Y0}' · ${((X1 - X0) * (Y1 - Y0) / 43560).toFixed(2)} acre`]
        : ['Footprint', `${P.ftIn(X1 - X0 + P.T_EXT)} × ${P.ftIn(Y1 - Y0 + P.T_EXT)}`],
      ['Facing', `${P.FACING} · ${META.form}`],
    ].map(([k, v]) => `<div><dt>${k}</dt><dd>${v}</dd></div>`).join('');

    $('schedule').innerHTML = LEVELS.map(L => {
      const groups = P.GROUPS.map(gname => {
        const rows = P.ROOMS.filter(r => r.level === L.id && r.group === gname).map(r => `<button class="row" data-room="${r.id}"><span>${r.name}</span><span class="num">${r.void ? 'void' : P.sqft(P.roomArea(r))}</span></button>`).join('');
        return rows && `<div class="grp"><h3>${gname}</h3>${rows}</div>`;
      }).join('');
      return `<div class="lvl"><h3 class="lvl-h"><span>${L.name}</span><span class="num">${P.sqft(P.carpet(L.id))} sq.ft</span></h3>${groups}</div>`;
    }).join('') + `<div class="total"><span>Carpet area, house</span><span class="num">${P.sqft(total)} sq.ft</span></div>`
      + (P.annexArea ? `<div class="total"><span>Outbuildings</span><span class="num">${P.sqft(P.annexArea())} sq.ft</span></div>` : '');
    $('schedule').addEventListener('click', e => { const r = e.target.closest('.row'); if (r) { this.select(r.dataset.room); this.focusRoom(r.dataset.room); } });
    $('schedule').addEventListener('pointerover', e => { const r = e.target.closest('.row'); if (r && r.dataset.room !== this.hovered) this.setHover(r.dataset.room); });
    $('schedule').addEventListener('pointerleave', () => this.setHover(null));

    const cut = $('cut');
    cut.addEventListener('input', () => this.setCut(Number(cut.value)));
    document.querySelectorAll('[data-layer]').forEach(el => el.addEventListener('change', () => this.setLayer(el.dataset.layer, el.checked)));
    document.querySelectorAll('#floor-switch button').forEach(b => b.addEventListener('click', () => this.setMode(MODE_OF[b.dataset.floor])));
    document.querySelectorAll('#light button').forEach(b => b.addEventListener('click', () => {
      document.querySelectorAll('#light button').forEach(x => x.classList.toggle('on', x === b));
      this.setLight(b.dataset.light);
    }));
    document.querySelectorAll('#views button').forEach(b => b.addEventListener('click', () => this.setView(b.dataset.view)));
    $('i-close').addEventListener('click', () => { this.select(null); if (innerWidth <= 820) $('panel-right').classList.remove('open'); });
    $('i-focus').addEventListener('click', () => this.selected && this.focusRoom(this.selected));
    $('btn-shot').addEventListener('click', () => this.snapshot());
    $('btn-walk').addEventListener('click', () => this.walk());
    this.initTouchWalk();
    $('btn-glb').addEventListener('click', () => this.saveModel());
    $('btn-stl').addEventListener('click', () => this.savePrint());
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
    document.getElementById('cut-val').textContent = this.whole || this.cut >= WALL_H ? 'Full height' : P.ftIn(this.cut);
  }

  fillInspector(id) {
    const $ = x => document.getElementById(x), box = $('inspector');
    box.hidden = !id;
    if (!id) return;
    const room = roomById[id], s = P.roomSize(room), area = P.roomArea(room);
    const [cx, cy] = P.roomCentroid(room), [zd, zn] = P.vastuZone(cx, cy, room.annex ? P.PLOT : P.BLOCK);
    const names = ids => ids.map(r => roomById[r].name).join(' · ');
    const wins = P.roomWindows(id), faces = [...new Set(wins.map(w => w.faces))];
    const stack = [];
    if (room.level < LEVELS.length - 1) stack.push(['Above it', names(P.roomsAbove(id)) || 'Open sky', '']);
    if (room.level > 0) stack.push(['Below it', names(P.roomsBelow(id)) || '—', '']);
    $('i-group').textContent = `${LEVELS[room.level].name} · ${room.group}${room.outdoor ? ' · outdoor' : ''}`;
    $('i-name').textContent = room.name;
    $('i-local').textContent = room.local || '';
    const finishName = { wet: 'Anti-skid tile', tile: 'Vitrified tile', wood: 'Wood floor', marble: 'Marble', paver: 'Pavers', oxide: 'Red-oxide floor', oxideLight: 'Cream-oxide floor', stone: 'Granite', carpet: 'Carpet', roof: 'Weathering tiles', lawn: 'Lawn', pebble: 'Pebbles', deck: 'Deck tiles', soft: 'Rubber play tiles', athangudi: 'Athangudi tiles', crisscross: 'Pavers', sand: 'Sand' }[room.floor];
    $('i-chips').innerHTML = `<span class="chip">Vastu · ${zd === 'C' ? 'Centre' : zd} ${zn}</span><span class="chip">${room.void ? 'Open void' : finishName}</span>`;
    $('i-facts').innerHTML = [
      ['Clear size', `${P.ftIn(s.w)} × ${P.ftIn(s.d)}`, `${P.metres(s.w)} × ${P.metres(s.d)} m`],
      ['Area', `${P.sqft(area)} sq.ft`, `${P.sqm(area)} m²`],
      ['Access from', names(P.access(id)) || (room.outdoor ? 'Open garden' : 'Outside'), ''],
      ['Windows', wins.length ? `${wins.length} · faces ${faces.join(', ')}` : room.outdoor || room.void ? 'Open' : 'None (inner room)', ''],
      ...stack,
    ].map(([k, v, m]) => `<div><dt>${k}</dt><dd>${v}${m ? `<small>${m}</small>` : ''}</dd></div>`).join('');
    $('i-notes').innerHTML = room.notes.map(n => `<li>${n}</li>`).join('');
    const panel = $('panel-right');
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
    a.download = `${META.id}-${this.mode}-${this.view}.png`;
    a.href = r.domElement.toDataURL('image/png');
    a.click();
    r.setPixelRatio(pr); r.setSize(W, H, false);
    this.dirty = true;
  }

  /* --------------------------------------------------- walk + export --- */
  // Hide the plan's ink (room names, dimensions, door swings, stair arrows) and `more`; returns the undo.
  hideInk(more = []) {
    const off = [...more, this.g.dims, this.g.vastu, ...this.levels.flatMap(L => [L.labels, L.fx])];
    this.scene.traverse(o => { if (o.userData.keep) off.push(o); });
    const was = off.map(o => o.visible);
    off.forEach(o => { o.visible = false; });
    return () => off.forEach((o, i) => { o.visible = was[i]; });
  }

  // Runs fn on the house as built (every floor full height, no ink, no paper ground); fn must read it synchronously.
  asBuilt(fn) {
    const { view, cadOn } = this;
    this.view = 'street';
    if (cadOn) this.setCad(false); else this.applyLevels();
    const undo = this.hideInk([this.ground, ...(LOOK ? [this.country] : []), ...this.levels.map(L => L.lamps)]);
    this.scene.updateMatrixWorld(true);
    try { return fn(); } finally {
      undo(); this.view = view;
      if (cadOn) this.setCad(true); else this.applyLevels();
    }
  }

  // The house as a .glb (metres, colours, paintings) for Blender, Windows 3D Viewer or a phone's AR viewer.
  async saveModel() {
    const { GLTFExporter } = await import('three/addons/exporters/GLTFExporter.js');
    const glb = this.asBuilt(() => {
      const root = new THREE.Group(), held = [];
      root.scale.setScalar(0.3048);                                          // feet → metres
      root.children.push(...this.scene.children.filter(o => o.isGroup));     // pushed, not added: the scene keeps its groups
      // userData carries CAD materials and outline geometry; the exporter would write them all into the file
      const clear = x => { if (x && Object.keys(x.userData).length) { held.push([x, x.userData]); x.userData = {}; } };
      this.scene.traverse(o => { clear(o); clear(o.geometry); [o.material].flat().forEach(clear); });
      const p = new GLTFExporter().parseAsync(root, { binary: true });       // reads the scene now, encodes the textures after
      held.forEach(([x, u]) => { x.userData = u; });
      return p;
    });
    download(new Blob([await glb]), `${META.id}.glb`);
  }

  // One STL per floor at 1:100, so the floors lift off one another. Glass, doors, flat paint and anything outside
  // the street-view frame (compound wall, gate, palms) stay out.
  savePrint() {
    const [x0, y0, x1, y1] = SITE.frame.whole, size = new THREE.Vector3();
    const frame = new THREE.Box3(new THREE.Vector3(wx(x0), -1, wz(y0)), new THREE.Vector3(wx(x1), 1e4, wz(y1)));
    // ponytail: a glass railing goes with the glass, so its top rail prints floating (the slicer supports it)
    const solid = o => o.isMesh && shown(o) && !o.userData.keep && !o.userData.rug && o.material !== M.glass
      && Math.min(...new THREE.Box3().setFromObject(o).getSize(size).toArray()) > 0.05;
    const files = this.asBuilt(() => this.levels.map(L => {
      const meshes = [];
      for (const g of [L.floors, L.walls, L.stairs, L.arch, L.furniture, L.art, ...(L.id ? [] : [this.g.base])])
        g.traverse(o => { if (solid(o)) meshes.push(o); });
      return [L, stl(meshes, frame)];
    }));
    for (const [L, data] of files) download(new Blob([data]), `${META.id}-1to100-${L.short.toLowerCase()}.stl`);
  }

  // Walk through as a 5'-6" person, starting on the street. Third person over the right shoulder, or first person at
  // 5'-1" eye height (V, or Y / View on a pad). Gamepad (standard layout): left stick walks, right stick looks, hold A,
  // RT or L3 to run, Start stops (Start also begins a walk). Keyboard: W A S D or arrows, mouse to look, Shift runs,
  // Esc stops. Walls, columns, railings, glass, the plinth and furniture stop you; doors stand open; floors, steps and
  // stairs carry you up and down; walls and slabs pull the camera in so it never looks through them.
  walk(byPad = false) {
    if (this.walker) return;
    const view = this.view, cam = this.persp;
    this.select(null);
    this.setView('street', true);                                            // every floor full height
    const [x0, y0, x1, y1] = SITE.frame.whole, c = new THREE.Vector3(wx((x0 + x1) / 2), 0, wz((y0 + y1) / 2));
    const d = new THREE.Vector3(VIEWS.street.dir[0], 0, VIEWS.street.dir[2]).normalize();
    const out = Math.min((x1 - x0) / 2 / Math.abs(d.x), (y1 - y0) / 2 / Math.abs(d.z)) + 6;   // just outside the frame, street side
    const start = SITE.walk;                                                 // a plan's own starting point [x, y] and what it looks at
    const pos = start ? new THREE.Vector3(wx(start.from[0]), 0, wz(start.from[1])) : c.clone().addScaledVector(d, out);
    const to = (start ? new THREE.Vector3(wx(start.to[0]), 0, wz(start.to[1])) : c.clone()).sub(pos);
    this.scene.updateMatrixWorld();
    const fig = makeWalker();
    this.walker = {
      view, keys: {}, t: performance.now(), ray: new THREE.Raycaster(), undo: this.hideInk(),
      pos, yaw: Math.atan2(-to.x, -to.z), pitch: -0.12, face: Math.atan2(to.x, to.z), dir: null, speed: 0, anim: 0,
      first: false, dist: 7, near: 0, fig, padSeen: byPad, prev: padNow()?.buttons.map(b => b.pressed) ?? [],
      boxes: this.levels.flatMap(L => L.obstacles.map(b => ({ L, b: b.clone().translate(L.furniture.getWorldPosition(new THREE.Vector3())) }))),
      walls: [this.g.base, ...this.levels.flatMap(L => [L.walls, L.arch, ...L.stairs.children.filter(o => o.userData.wall)])],
      floors: [this.g.base, this.g.site, ...this.levels.flatMap(L => [L.floors, L.stairs])],
    };
    this.walker.cams = [...this.walker.walls, ...this.walker.floors];
    this.scene.add(fig);
    this.tween = null;
    this.controls.persp.enabled = false;
    Object.assign(cam, { near: 0.25, aspect: this.el.clientWidth / this.el.clientHeight });
    cam.rotation.order = 'YXZ';
    cam.clearViewOffset();
    document.body.classList.add('walking');
    this.showTouch(TOUCH && !byPad);
    if (this.walker.touch && cam.aspect < 1) { this.walker.first = true; document.getElementById('tw-view').classList.add('on'); }   // upright, the figure would fill a phone's screen
    this.walkHint();
    if (!byPad && !TOUCH) this.lockPointer();
    this.walkStep();
  }

  // Touch controls (phones, tablets): the left thumb anywhere on the left half is a joystick, the right thumb drags to look;
  // buttons for run, first person and leave.
  showTouch(on) {
    const w = this.walker;
    if (w) w.touch = on;
    document.getElementById('touchwalk').hidden = !on;
    document.getElementById('tw-run').classList.remove('on'); document.getElementById('tw-view').classList.remove('on');
  }

  initTouchWalk() {
    const $ = id => document.getElementById(id), dom = this.renderer.domElement, R = 48, base = $('tw-stick'), knob = base.firstElementChild;
    let stickId = null, lookId = null, x0 = 0, y0 = 0, lx = 0, ly = 0;
    const rest = () => { stickId = null; base.style.left = base.style.top = ''; knob.style.transform = ''; base.classList.remove('live'); if (this.walker) this.walker.stick = null; };
    dom.addEventListener('pointerdown', e => {
      const w = this.walker;
      if (!w || e.pointerType === 'mouse') return;
      if (!w.touch) { this.showTouch(true); this.walkHint(); }
      if (e.clientX < innerWidth / 2 && stickId === null) {
        stickId = e.pointerId; x0 = e.clientX; y0 = e.clientY; w.stick = [0, 0];
        base.style.left = `${x0 - 60}px`; base.style.top = `${y0 - 60}px`; base.classList.add('live');
      } else if (lookId === null) { lookId = e.pointerId; lx = e.clientX; ly = e.clientY; }
      dom.setPointerCapture?.(e.pointerId);
    });
    dom.addEventListener('pointermove', e => {
      const w = this.walker;
      if (!w) return;
      if (e.pointerId === stickId) {
        const dx = e.clientX - x0, dy = e.clientY - y0, l = Math.hypot(dx, dy), k = l > R ? R / l : 1;
        knob.style.transform = `translate(${dx * k}px, ${dy * k}px)`;
        w.stick = l < 6 ? [0, 0] : [dx * k / R, -dy * k / R];
      } else if (e.pointerId === lookId) { w.yaw -= (e.clientX - lx) * 0.0055; w.pitch -= (e.clientY - ly) * 0.0045; lx = e.clientX; ly = e.clientY; }
    });
    const end = e => { if (e.pointerId === stickId) rest(); if (e.pointerId === lookId) lookId = null; };
    dom.addEventListener('pointerup', end); dom.addEventListener('pointercancel', end);
    $('tw-run').addEventListener('click', e => { if (this.walker) e.currentTarget.classList.toggle('on', this.walker.run = !this.walker.run); });
    $('tw-view').addEventListener('click', e => { if (this.walker) e.currentTarget.classList.toggle('on', this.walker.first = !this.walker.first); });
    $('tw-exit').addEventListener('click', () => { rest(); lookId = null; this.stopWalk(); });
  }

  lockPointer() {
    try { this.renderer.domElement.requestPointerLock()?.catch?.(() => {}); } catch { /* no pointer lock: keys or a pad still walk */ }
  }

  walkHint() {
    document.getElementById('hint').textContent = this.walker?.padSeen
      ? 'Left stick walk · right stick look · hold A or RT to run · Y first / third person · Start to stop'
      : this.walker?.touch ? 'Left thumb walks · right thumb looks round'
      : 'W A S D walk · mouse look · Shift run · V first / third person · Esc stop · a gamepad works too';
  }

  stopWalk() {
    const w = this.walker;
    if (!w) return;
    this.walker = null;
    w.undo();
    this.scene.remove(w.fig);
    w.fig.traverse(o => { if (o.isMesh) { o.geometry.dispose(); o.material.dispose(); } });
    document.body.classList.remove('walking');
    this.showTouch(false);
    this.renderer.toneMappingExposure = 1;
    Object.assign(this.persp, { near: 1 });
    this.persp.rotation.order = 'XYZ';
    if (document.pointerLockElement) document.exitPointerLock();
    this.setView(w.view, true);
  }

  walkStep() {
    const w = this.walker, cam = this.persp, now = performance.now(), dt = Math.min(0.1, (now - w.t) / 1000);
    w.t = now;
    const on = (...codes) => codes.some(c => w.keys[c]) ? 1 : 0;
    const cast = (from, dir, far, targets, glass = true) => {
      w.ray.set(from, dir); w.ray.far = far;
      return w.ray.intersectObjects(targets, true).find(h => shown(h.object) && !h.object.userData.keep && !h.object.userData.rug
        && (glass || h.object.material !== M.glass));
    };
    // input: keys, then the pad's sticks and buttons where they say more
    let mx = on('KeyD', 'ArrowRight') - on('KeyA', 'ArrowLeft'), my = on('KeyW', 'ArrowUp') - on('KeyS', 'ArrowDown');
    let run = on('ShiftLeft', 'ShiftRight') || w.run;
    if (w.stick) [mx, my] = w.stick;
    const gp = padNow();
    if (gp) {
      const btn = i => !!gp.buttons[i]?.pressed, tap = i => btn(i) && !w.prev[i];
      const [lx, ly, lm] = stick(gp.axes[0], gp.axes[1]), [rx, ry, rm] = stick(gp.axes[2], gp.axes[3]);
      if (!w.padSeen && (lm || rm || gp.buttons.some(b => b.pressed))) { w.padSeen = true; this.walkHint(); }
      if (lm > Math.hypot(mx, my) * 0.99) { mx = lx; my = -ly; }
      w.yaw -= rx * 2.6 * dt; w.pitch -= ry * 1.8 * dt;
      if (btn(0) || btn(10) || (gp.buttons[7]?.value ?? 0) > 0.3) run = 1;
      if (tap(3) || tap(8)) w.first = !w.first;
      const stop = tap(9);
      w.prev = gp.buttons.map(b => b.pressed);
      if (stop) { this.stopWalk(); return; }
    }
    const [lo, hi] = w.first ? [-1.35, 1.35] : [-0.9, 0.55];
    w.pitch = Math.max(lo, Math.min(hi, w.pitch));
    // move relative to the camera, easing in and out like a person, not a cursor
    const fwd = new THREE.Vector3(-Math.sin(w.yaw), 0, -Math.cos(w.yaw)), right = new THREE.Vector3(Math.cos(w.yaw), 0, -Math.sin(w.yaw));
    const dir = fwd.clone().multiplyScalar(my).addScaledVector(right, mx), push = Math.min(1, dir.length());
    if (push > 0.01) w.dir = dir.normalize();
    const want = push > 0.01 ? (run ? 12 : 4.5) * push : 0;                 // a 3 mph walk, an 8 mph run
    w.speed += (want - w.speed) * Math.min(1, dt * (want > w.speed ? 6 : 9));
    const from = w.pos.clone(), move = (w.dir ?? fwd).clone().multiplyScalar(w.speed * dt);
    for (let i = 0; i < 3 && move.lengthSq() > 1e-10; i++) {              // blocked: slide along the wall, or ease into a doorway
      const len = move.length(), n0 = move.clone().divideScalar(len), side = new THREE.Vector3(-n0.z, 0, n0.x);
      let best = null, bestS = 0, mid = false;
      for (const y of [1.2, 3.2]) for (const s of [0, 0.55, -0.55]) {       // knee and chest; the middle and both shoulders
        const h = cast(w.pos.clone().setY(w.pos.y + y).addScaledVector(side, s), n0, len + (s ? 0.7 : 1), w.walls);
        if (h && !s) mid = true;
        if (h && (!best || h.distance < best.distance)) { best = h; bestS = s; }
      }
      if (!best) { w.pos.add(move); break; }
      if (!mid) {                                                           // only a shoulder touches: a door jamb, so step round it
        const away = side.clone().multiplyScalar(-Math.sign(bestS));
        if (!cast(w.pos.clone().setY(w.pos.y + 1.2), away, 0.9, w.walls)) { w.pos.addScaledVector(away, len * 0.7).addScaledVector(n0, len * 0.4); break; }
      }
      const n = best.face.normal.clone().transformDirection(best.object.matrixWorld).setY(0);
      if (n.lengthSq() < 1e-6) break;
      n.normalize();
      if (n.dot(n0) > 0) n.negate();
      move.addScaledVector(n, -move.dot(n));
    }
    const R = 0.7, feet = w.pos.y, p = w.pos;                               // furniture: step back out of its footprint
    for (const { L, b } of w.boxes) {
      if (b.min.y > feet + 3 || b.max.y < feet + 0.45 || !shown(L.furniture)) continue;
      const x0 = b.min.x - R, x1 = b.max.x + R, z0 = b.min.z - R, z1 = b.max.z + R;
      if (p.x <= x0 || p.x >= x1 || p.z <= z0 || p.z >= z1) continue;
      const pen = [p.x - x0, x1 - p.x, p.z - z0, z1 - p.z], i = pen.indexOf(Math.min(...pen));
      if (i === 0) p.x = x0; else if (i === 1) p.x = x1; else if (i === 2) p.z = z0; else p.z = z1;
    }
    const ground = cast(p.clone().setY(feet + 1.2), DOWN, Infinity, w.floors, false);   // step up 1'-2", drop any height
    if (ground) p.y += (ground.point.y - p.y) * Math.min(1, dt * 12);
    // the figure: turns toward where it walks and swings its limbs at the speed it really moves
    const moved = Math.hypot(p.x - from.x, p.z - from.z) / Math.max(dt, 1e-3);
    w.anim += (moved - w.anim) * Math.min(1, dt * 10);
    if (w.dir && w.anim > 0.3) { const da = Math.atan2(w.dir.x, w.dir.z) - w.face; w.face += Math.atan2(Math.sin(da), Math.cos(da)) * Math.min(1, dt * 10); }
    w.fig.position.copy(p); w.fig.rotation.y = w.face;
    walkPose(w.fig, dt, w.anim);
    // the camera: first person at the eyes, or behind the right shoulder, pulled in by walls and slabs. Indoors (a slab
    // over the head) it comes in closer and tighter to the shoulder, as games do, so the room fills the view, not the figure.
    const fov = (w.first ? 78 : 70) + (cam.aspect < 1 ? 12 : 0);            // an upright phone sees too narrow a slice otherwise
    if (cam.fov !== fov) { cam.fov = fov; cam.updateProjectionMatrix(); }
    cam.rotation.set(w.pitch, w.yaw, 0, 'YXZ');
    if (LOOK) {                                                             // eyes adapt: rooms brighten when a slab is overhead
      const roofed = !!cast(p.clone().setY(p.y + 5.3), UP, 8, w.floors, false), ex = this.renderer.toneMappingExposure;
      this.renderer.toneMappingExposure = ex + ((roofed && this.light !== 'night' ? LOOK.indoor : 1) - ex) * Math.min(1, dt * 2.5);
    }
    if (w.first) { cam.position.copy(p).setY(p.y + 5.1); fadeWalker(w.fig, 0); }
    else {
      const head = p.clone().setY(p.y + 5.3), back = new THREE.Vector3(Math.sin(w.yaw) * Math.cos(w.pitch), -Math.sin(w.pitch), Math.cos(w.yaw) * Math.cos(w.pitch));
      const inside = !!cast(head, UP, 8, w.floors, false);
      w.near += ((inside ? 1 : 0) - w.near) * Math.min(1, dt * 3);
      const reach = 7 - 2.6 * w.near, shoulder = 1.15 - 0.4 * w.near;     // 7' back outside, 4'-5" back indoors
      const hs = cast(head, right, shoulder + 0.3, w.cams, false), pivot = head.clone().addScaledVector(right, hs ? Math.max(0, hs.distance - 0.3) : shoulder);
      const hb = cast(pivot, back, reach + 0.3, w.cams, false), dist = hb ? Math.max(0.4, hb.distance - 0.3) : reach;
      w.dist += (dist - w.dist) * Math.min(1, dt * (dist < w.dist ? 30 : 4));   // snap in, ease back out
      cam.position.copy(pivot).addScaledVector(back, w.dist);
      fadeWalker(w.fig, (w.dist - 1.4) / 1.8);                              // see through the figure when the camera is close
    }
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
    this.renderer.setSize(this.el.clientWidth, this.el.clientHeight);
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
    if (this.walker) this.walkStep();
    else if (this.hasPad) {                                                 // Start on a gamepad begins a walk
      const start = !!padNow()?.buttons[9]?.pressed;
      if (start && !this.padStart) this.walk(true);
      this.padStart = start;
    }
    if (!this.walker) this.controls[this.camera === this.ortho ? 'ortho' : 'persp'].update();   // update() would lookAt its target
    if (this.pointer && this.needsPick && !this.walker) { this.needsPick = false; this.setHover(this.pick(this.pointer), this.pointer); }
    if (this.dirty) {
      this.dirty = false;
      this.sky?.position.copy(this.camera.position);
      if (this.shadows) { this.renderer.shadowMap.needsUpdate = true; this.shadows = false; }
      // ponytail: ~560 draw calls on one floor, mostly cut-trimmed wall pieces; instance those if phones struggle
      this.renderer.render(this.scene, this.camera);
      this.updateHud();
    }
  }
}

// Labels are drawn into canvases, so wait (briefly) for the web fonts first.
const fonts = ['700 40px "Plus Jakarta Sans"', '500 40px "JetBrains Mono"', '600 40px "JetBrains Mono"'].map(f => document.fonts.load(f));
Promise.race([Promise.all(fonts), new Promise(r => setTimeout(r, 2500))]).finally(() => { window.villa = new Viewer(); document.getElementById('loading')?.remove(); });
