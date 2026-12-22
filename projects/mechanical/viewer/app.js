// Shared 3D parts viewer: ?project=<folder> reads ../<folder>/parts.json and ../<folder>/stl/*.stl
// Modes: assembled, exploded, print bed (shelf-packed plates), part (one file alone on a bed).
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { STLLoader } from 'three/addons/loaders/STLLoader.js';

const $ = (id) => document.getElementById(id);
const wrap = $('canvas-wrap'), side = $('side'), loading = $('loading'), bedSel = $('bed');
const esc = (s) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const mm = (v) => v.toFixed(1).replace(/\.0$/, '');
const fail = (msg) => { loading.hidden = false; loading.classList.add('error'); loading.textContent = msg; };

const project = new URLSearchParams(location.search).get('project') || 'esp32-s3-box-battle-tank';
const base = `../${project}/`;
const MARGIN = 5, GAP = 6;                       // print bed: edge margin and part gap, mm
const ISO = new THREE.Vector3(1, -0.9, 0.75);    // SCAD axes: +X front, +Y left, +Z up
const TOP = new THREE.Vector3(0.12, -0.75, 1.3);

// ---------- scene ----------
const renderer = (() => {
  try { return new THREE.WebGLRenderer({ antialias: true, alpha: true }); }
  catch (e) { fail('This browser could not start WebGL, so the 3D view cannot show.'); throw e; }
})();
renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
wrap.prepend(renderer.domElement);

const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(35, 1, 1, 10000);
camera.up.set(0, 0, 1);
const controls = new OrbitControls(camera, renderer.domElement);
controls.enableDamping = true;

const hemi = new THREE.HemisphereLight(0xffffff, 0x8a96a3, 1.9);
hemi.position.set(0, 0, 1);
const sun = new THREE.DirectionalLight(0xffffff, 2.4);
sun.castShadow = true;
sun.shadow.mapSize.set(2048, 2048);
sun.shadow.normalBias = 0.4;
scene.add(hemi, sun, sun.target);

const edgeMat = new THREE.LineBasicMaterial({ color: 0x0f172a, transparent: true, opacity: 0.18 });
const plateMat = new THREE.MeshStandardMaterial({ color: 0x2f343b, roughness: 0.9 });
const badMat = new THREE.MeshStandardMaterial({ color: 0xdc2626, roughness: 0.6 });
const mats = {};
const matOf = (c) => (mats[c] ||= new THREE.MeshStandardMaterial({ color: c, roughness: 0.7, metalness: 0.05 }));
const edgeCache = new Map();
const edgesOf = (g) => edgeCache.get(g) || edgeCache.set(g, new THREE.EdgesGeometry(g, 35)).get(g);

const asm = new THREE.Group(), asmParts = new THREE.Group(), boughtGroup = new THREE.Group();
const bed = new THREE.Group(), solo = new THREE.Group();
const ground = new THREE.Mesh(new THREE.PlaneGeometry(4000, 4000), new THREE.ShadowMaterial({ opacity: 0.16 }));
ground.receiveShadow = true;
asmParts.add(boughtGroup);
asm.add(ground, asmParts);
scene.add(asm, bed, solo);

function makeMesh(g, mat, pick) {
  const m = new THREE.Mesh(g, mat);
  m.castShadow = !mat.transparent;
  m.receiveShadow = true;
  m.userData.pick = pick;
  m.add(new THREE.LineSegments(edgesOf(g), edgeMat));
  return m;
}

// ---------- state ----------
let data, catalog, parts = [], bought = [], items = [], boxA, boxE, plates = [];
let mode = 'assembled', t = 0, tTarget = 0, sel = null, cur = null, goal = null;
const geo = {};

// ---------- load ----------
async function load() {
  if (!/^[a-z0-9-]+$/.test(project)) throw new Error('Unknown project name in the link.');
  const r = await fetch(base + 'parts.json');
  if (!r.ok) throw new Error(`No parts list found for "${project}" (HTTP ${r.status}).`);
  data = await r.json();
  const files = [...new Set([...data.parts.map((p) => p.file), ...data.print.map((p) => p.file)])];
  const loader = new STLLoader();
  let done = 0;
  await Promise.all(files.map(async (f) => {
    let g;
    try { g = await loader.loadAsync(base + 'stl/' + f); } catch { g = null; }
    // ponytail: an LFS pointer parses as junk or throws; both land here
    if (!g?.attributes.position?.count) throw new Error(`Could not read ${f}. If the STL files are Git LFS pointers, run "git lfs pull".`);
    g.computeBoundingBox();
    geo[f] = g;
    loading.textContent = `Loading parts… ${++done} of ${files.length}`;
  }));
}

// Keep the triangles whose corners all sit inside [x0,y0]..[x1,y1]: one part out of a set file.
function crop(g, [x0, y0, x1, y1]) {
  const p = g.attributes.position.array, n = g.attributes.normal.array, P = [], N = [];
  for (let i = 0; i < p.length; i += 9) {
    let inside = true;
    for (let k = 0; k < 9; k += 3) if (p[i + k] < x0 || p[i + k] > x1 || p[i + k + 1] < y0 || p[i + k + 1] > y1) inside = false;
    if (inside) { P.push(...p.subarray(i, i + 9)); N.push(...n.subarray(i, i + 9)); }
  }
  const out = new THREE.BufferGeometry();
  out.setAttribute('position', new THREE.Float32BufferAttribute(P, 3));
  out.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3));
  out.computeBoundingBox();
  return out;
}

// ---------- assembly ----------
// ponytail: one Mesh per instance (~125 draw calls); InstancedMesh if a project gets into the thousands
function build() {
  for (const p of data.parts) {
    const g = p.crop ? crop(geo[p.file], p.crop) : geo[p.file];
    const mat = new THREE.MeshStandardMaterial({ color: p.color, roughness: 0.7, metalness: 0.05 });
    parts.push({ ...p, g, mat });
    for (const i of p.instances) addItem(makeMesh(g, mat, { kind: 'part', id: p.id }), i.m, i.explode, asmParts);
  }
  data.bought.forEach((b, i) => {
    const g = new THREE.BoxGeometry(...b.size).translate(b.size[0] / 2, b.size[1] / 2, b.size[2] / 2);
    const mat = new THREE.MeshStandardMaterial({ color: b.color, roughness: 0.5, transparent: b.opacity < 1, opacity: b.opacity });
    g.computeBoundingBox();
    bought.push({ ...b, g, mat });
    addItem(makeMesh(g, mat, { kind: 'bought', id: i }), b.m, b.explode, boughtGroup);
  });
  setExplode(1); boxE = new THREE.Box3().setFromObject(asmParts);
  setExplode(0); boxA = new THREE.Box3().setFromObject(asmParts);

  const printed = new Set(data.print.map((p) => p.file));
  catalog = [
    ...data.print.map((p) => ({ file: p.file, name: p.name, qty: p.qty, note: p.note, color: p.color, plate: true })),
    ...data.parts.filter((p) => !printed.has(p.file))
      .map((p) => ({ file: p.file, name: p.name, qty: p.instances.length, note: p.note, color: p.color, plate: false })),
  ].map((c) => ({ ...c, id: c.file.replace(/\.stl$/, '') }));
}

function addItem(mesh, m, ex, parent) {
  mesh.matrixAutoUpdate = false;
  items.push({ mesh, base: new THREE.Matrix4().fromArray(m), ex });
  parent.add(mesh);
}

function setExplode(k) {
  for (const it of items) {
    const e = it.mesh.matrix.copy(it.base).elements;
    e[12] += it.ex[0] * k; e[13] += it.ex[1] * k; e[14] += it.ex[2] * k;
    it.mesh.matrixWorldNeedsUpdate = true;
  }
}

function highlight() {
  const on = (kind, id) => (sel?.kind === kind && sel.id === id ? 0x0b4a80 : 0x000000);
  parts.forEach((p) => p.mat.emissive.setHex(on('part', p.id)));
  bought.forEach((b, i) => b.mat.emissive.setHex(on('bought', i)));
}

// ---------- print bed ----------
function pack(size) {
  const use = size - 2 * MARGIN;
  const list = data.print.flatMap((p) => Array.from({ length: p.qty }, () => {
    const s = geo[p.file].boundingBox.getSize(new THREE.Vector3());
    const rot = s.y > s.x;                        // long side along X packs shelves better
    return { p, rot, w: rot ? s.y : s.x, d: rot ? s.x : s.y };
  })).sort((a, b) => b.d - a.d);
  const out = [];
  for (const it of list) {
    if (it.w > use || it.d > use) { out.push({ alone: true, bad: it.w > size || it.d > size, items: [it] }); continue; }
    if (!out.some((pl) => !pl.alone && place(pl, it, use))) { const pl = { shelves: [], y: 0, items: [] }; out.push(pl); place(pl, it, use); }
  }
  return out;
}

// Shelf packing: first shelf with room, else a new shelf, else this plate is full.
function place(pl, it, use) {
  const sh = pl.shelves.find((s) => it.d <= s.h && s.x + it.w <= use);
  if (sh) { pl.items.push({ ...it, x: sh.x, y: sh.y }); sh.x += it.w + GAP; return true; }
  if (pl.y + it.d > use) return false;
  pl.shelves.push({ y: pl.y, h: it.d, x: it.w + GAP });
  pl.items.push({ ...it, x: 0, y: pl.y });
  pl.y += it.d + GAP;
  return true;
}

function plateAt(size, x, y, text) {
  const g = new THREE.Group();
  const slab = new THREE.Mesh(new THREE.BoxGeometry(size, size, 3), plateMat);
  slab.position.z = -1.5;
  slab.receiveShadow = true;
  const grid = new THREE.GridHelper(size, Math.round(size / 10), 0x6b7280, 0x464c55);
  grid.rotation.x = Math.PI / 2;
  grid.position.z = 0.05;
  const c = document.createElement('canvas');
  c.width = 512; c.height = 80;
  const x2 = c.getContext('2d');
  x2.font = '700 52px "Plus Jakarta Sans", system-ui, sans-serif';
  x2.fillStyle = '#475569';
  x2.textBaseline = 'middle';
  x2.fillText(text, 4, 42);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  const lw = size * 0.6, lh = lw * 80 / 512;
  const lbl = new THREE.Mesh(new THREE.PlaneGeometry(lw, lh), new THREE.MeshBasicMaterial({ map: tex, transparent: true }));
  lbl.position.set(-size / 2 + lw / 2, -size / 2 - lh / 2 - 4, 0);
  slab.userData.own = grid.userData.own = lbl.userData.own = true;
  g.add(slab, grid, lbl);
  g.position.set(x, y, 0);
  return g;
}

function placed(file, color, x, y, rot, bad) {
  const g = geo[file], bb = g.boundingBox, c = bb.getCenter(new THREE.Vector3());
  const m = makeMesh(g, bad ? badMat : matOf(color), { kind: 'file', id: file });
  m.position.set(-c.x, -c.y, -bb.min.z);
  const holder = new THREE.Group();
  holder.add(m);
  holder.rotation.z = rot ? Math.PI / 2 : 0;
  holder.position.set(x, y, 0);
  return holder;
}

function clear(group) {
  group.traverse((o) => { if (o.userData.own) { o.geometry.dispose(); o.material.map?.dispose(); if (o.material !== plateMat) o.material.dispose(); } });
  group.clear();
}

function buildBed() {
  clear(bed);
  const size = +bedSel.value, use = size - 2 * MARGIN, step = size + 50;
  plates = pack(size);
  const cols = Math.ceil(Math.sqrt(plates.length));
  plates.forEach((pl, i) => {
    const px = (i % cols) * step, py = -Math.floor(i / cols) * step;
    bed.add(plateAt(size, px, py, `Plate ${i + 1}`));
    if (pl.alone) return bed.add(placed(pl.items[0].p.file, pl.items[0].p.color, px, py, pl.items[0].rot, pl.bad));
    const w = Math.max(...pl.items.map((it) => it.x + it.w)), d = pl.y - GAP;   // centre the packed block
    const ox = px - w / 2, oy = py - d / 2;
    for (const it of pl.items) bed.add(placed(it.p.file, it.p.color, ox + it.x + it.w / 2, oy + it.y + it.d / 2, it.rot, false));
  });
  frame(new THREE.Box3().setFromObject(bed), TOP);
}

const sizeOf = (file) => geo[file].boundingBox.getSize(new THREE.Vector3());
const fits = (s, size) => s.x <= size && s.y <= size;   // ponytail: X/Y only; these beds are square and the parts short

function buildSolo() {
  clear(solo);
  cur ||= catalog[0];
  const size = +bedSel.value;
  solo.add(plateAt(size, 0, 0, cur.name));
  solo.add(placed(cur.file, cur.color, 0, 0, false, !fits(sizeOf(cur.file), size)));
  frame(new THREE.Box3().setFromObject(solo), ISO, 0.8);
}

// ---------- camera ----------
function frame(box, dir, k = 0.85) {
  const c = box.getCenter(new THREE.Vector3()), r = box.getSize(new THREE.Vector3()).length() / 2;
  const v = THREE.MathUtils.degToRad(camera.fov), h = 2 * Math.atan(Math.tan(v / 2) * camera.aspect);
  const dist = (r / Math.sin(Math.min(v, h) / 2)) * (camera.aspect < 1 ? 1 : k);   // k < 1 crops on a tall phone canvas
  goal = { pos: c.clone().addScaledVector(dir.clone().normalize(), dist), target: c };
  camera.near = dist / 50; camera.far = dist * 20; camera.updateProjectionMatrix();
  sun.position.copy(c).add(new THREE.Vector3(r * 0.8, -r * 0.5, r * 2));
  sun.target.position.copy(c);
  const sc = sun.shadow.camera;
  sc.left = sc.bottom = -r * 1.2; sc.right = sc.top = r * 1.2; sc.near = 1; sc.far = r * 6;
  sc.updateProjectionMatrix();
}
controls.addEventListener('start', () => { goal = null; });

// ---------- modes ----------
function setMode(m, snap = false) {
  if (!catalog) return;   // clicks or hash changes before the parts finish loading
  mode = m;
  for (const b of document.querySelectorAll('#modes button')) b.setAttribute('aria-pressed', b.dataset.mode === m);
  $('bed-pick').hidden = m !== 'printbed' && m !== 'part';
  asm.visible = m === 'assembled' || m === 'exploded';
  bed.visible = m === 'printbed';
  solo.visible = m === 'part';
  if (asm.visible) { tTarget = m === 'exploded' ? 1 : 0; frame(m === 'exploded' ? boxE : boxA, ISO, 1); }
  if (m === 'printbed') buildBed();
  if (m === 'part') buildSolo();
  if (snap) { t = tTarget; setExplode(t); }
  if (snap && goal) { camera.position.copy(goal.pos); controls.target.copy(goal.target); goal = null; }
  renderSide();
  history.replaceState(null, '', '#' + (m === 'part' ? 'part=' + cur.id : m));
}

function fromHash() {
  const h = decodeURIComponent(location.hash.slice(1));
  if (h.startsWith('part=')) { cur = catalog.find((c) => c.id === h.slice(5)) || null; return 'part'; }
  return ['assembled', 'exploded', 'printbed', 'part'].includes(h) ? h : 'assembled';
}

const showFile = (file) => { cur = catalog.find((c) => c.file === file) || cur; setMode('part'); };

// ---------- sidebar ----------
const sw = (c) => `<span class="sw" style="background:${esc(c)}"></span>`;
const row = (attrs, color, name, sub, qty, on = false, bad = false) =>
  `<button type="button" class="row${on ? ' on' : ''}${bad ? ' bad' : ''}" ${attrs}>${sw(color)}<span class="name">${esc(name)}${sub ? `<small>${esc(sub)}</small>` : ''}</span><span class="qty">${esc(qty)}</span></button>`;
const dims = (s) => `<div class="dims">${mm(s.x)} × ${mm(s.y)} × ${mm(s.z)} <small>mm</small></div>`;
const stl = (file) => `<a class="btn primary" href="${esc(base + 'stl/' + file)}" download="${esc(file)}">Download STL</a>`;
const stat = (n, label) => `<div class="stat"><strong>${n}</strong><span>${label}</span></div>`;

function selCard() {
  if (sel?.kind === 'part') {
    const p = parts.find((q) => q.id === sel.id);
    return `<div class="card"><h3>${esc(p.name)}</h3>${dims(p.g.boundingBox.getSize(new THREE.Vector3()))}
      <dl class="kv"><dt>In the tank</dt><dd>× ${p.instances.length}</dd><dt>File</dt><dd>${esc(p.file)}</dd></dl>
      ${p.note ? `<p class="note">${esc(p.note)}</p>` : ''}
      <div class="actions">${stl(p.file)}<button type="button" class="btn" data-file="${esc(p.file)}">Show alone</button></div></div>`;
  }
  if (sel?.kind === 'bought') {
    const b = bought[sel.id];
    return `<div class="card"><h3>${esc(b.name)}</h3>${dims(new THREE.Vector3(...b.size))}
      <p class="note">Bought part, not printed. Shown as a plain box at its listed size, only to check fit.</p></div>`;
  }
  return '<p class="small">Click a part in the 3D view or in the list for its size and STL.</p>';
}

function renderSide() {
  const size = +bedSel.value;
  if (mode === 'assembled' || mode === 'exploded') {
    const total = parts.reduce((n, p) => n + p.instances.length, 0);
    side.innerHTML = `
      <div class="stats">${stat(total, 'printed parts')}${stat(data.print.length, 'files to print')}</div>
      ${selCard()}
      <section><h2>Printed parts</h2><div class="list">${parts.map((p) =>
        row(`data-part="${esc(p.id)}" aria-pressed="${sel?.kind === 'part' && sel.id === p.id}"`, p.color, p.name, p.file, `× ${p.instances.length}`, sel?.kind === 'part' && sel.id === p.id)).join('')}</div></section>
      <section><h2>Bought parts</h2>
        <label class="switch">Show bought parts <input type="checkbox" id="show-bought" ${boughtGroup.visible ? 'checked' : ''}></label>
        <div class="list">${bought.map((b, i) =>
          row(`data-bought="${i}" aria-pressed="${sel?.kind === 'bought' && sel.id === i}"`, b.color, b.name, 'Box for fit only', '', sel?.kind === 'bought' && sel.id === i)).join('')}</div></section>
      ${data.readme ? `<p class="small"><a href="${esc(data.readme)}">Build notes (README)</a></p>` : ''}`;
  } else if (mode === 'printbed') {
    const bad = plates.filter((pl) => pl.bad).map((pl) => pl.items[0].p.name);
    side.innerHTML = `
      <div class="stats">${stat(plates.length, `plates on a ${size} mm bed`)}${stat(plates.reduce((n, pl) => n + pl.items.length, 0), 'print jobs')}</div>
      ${bad.length ? `<div class="warn"><strong>Too big for a ${size} mm bed:</strong> ${esc(bad.join(', '))}. Shown in red. Pick a bigger bed.</div>` : ''}
      <section><h2>Plates</h2>${plates.map((pl, i) => {
        const count = {};
        for (const it of pl.items) count[it.p.file] = (count[it.p.file] || 0) + 1;
        return `<div class="plate"><h3>Plate ${i + 1} <span>${pl.items.length} ${pl.items.length === 1 ? 'job' : 'jobs'}</span></h3><div class="list">${
          Object.entries(count).map(([f, n]) => { const p = data.print.find((q) => q.file === f); return row(`data-file="${esc(f)}"`, p.color, p.name, p.note, `× ${n}`, false, pl.bad); }).join('')}</div></div>`;
      }).join('')}</section>
      <p class="small">A quick arrangement by this page, with ${MARGIN} mm edges and ${GAP} mm gaps, to count plates. Let your slicer arrange the real plate.</p>`;
  } else {
    const s = sizeOf(cur.file), ok = fits(s, size);
    const list = (plate) => catalog.filter((c) => c.plate === plate).map((c) => {
      const z = sizeOf(c.file);
      return row(`data-file="${esc(c.file)}" aria-pressed="${c === cur}"`, c.color, c.name, `${mm(z.x)} × ${mm(z.y)} × ${mm(z.z)} mm`, `× ${c.qty}`, c === cur, !fits(z, size));
    }).join('');
    side.innerHTML = `
      <div class="card"><h3>${esc(cur.name)}</h3>${dims(s)}
        <p class="fit ${ok ? 'ok' : 'bad'}">${ok ? `Fits a ${size} mm bed` : `Too big for a ${size} mm bed`}</p>
        <dl class="kv"><dt>${cur.plate ? 'To print' : 'In the tank'}</dt><dd>× ${cur.qty}</dd>
          <dt>Triangles</dt><dd>${(geo[cur.file].attributes.position.count / 3).toLocaleString()}</dd><dt>File</dt><dd>${esc(cur.file)}</dd></dl>
        ${cur.note ? `<p class="note">${esc(cur.note)}</p>` : ''}
        <div class="actions">${stl(cur.file)}</div></div>
      <section><h2>Print files</h2><div class="list">${list(true)}</div></section>
      <section><h2>Single parts</h2><div class="list">${list(false)}</div></section>`;
  }
}

side.addEventListener('click', (e) => {
  const b = e.target.closest('button');
  if (!b) return;
  if (b.dataset.file) return showFile(b.dataset.file);
  if (b.dataset.part) sel = { kind: 'part', id: b.dataset.part };
  else if (b.dataset.bought) sel = { kind: 'bought', id: +b.dataset.bought };
  else return;
  highlight(); renderSide();
});
side.addEventListener('change', (e) => {
  if (e.target.id !== 'show-bought') return;
  boughtGroup.visible = e.target.checked;
  if (!boughtGroup.visible && sel?.kind === 'bought') { sel = null; highlight(); renderSide(); }
});

// ---------- picking: a click, not the end of a drag ----------
const ray = new THREE.Raycaster(), ptr = new THREE.Vector2();
let down = null;
renderer.domElement.addEventListener('pointerdown', (e) => { down = [e.clientX, e.clientY]; });
renderer.domElement.addEventListener('pointerup', (e) => {
  if (!down || Math.hypot(e.clientX - down[0], e.clientY - down[1]) > 5 || mode === 'part') return;
  const r = renderer.domElement.getBoundingClientRect();
  ptr.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
  ray.setFromCamera(ptr, camera);
  const hit = ray.intersectObject(mode === 'printbed' ? bed : asmParts, true)
    .find((h) => h.object.isMesh && h.object.userData.pick && (h.object.userData.pick.kind !== 'bought' || boughtGroup.visible));
  const pick = hit?.object.userData.pick;
  if (mode === 'printbed') return pick && showFile(pick.id);
  sel = pick || null;
  highlight(); renderSide();
});

// ---------- chrome ----------
for (const b of document.querySelectorAll('#modes button')) b.addEventListener('click', () => setMode(b.dataset.mode));
bedSel.addEventListener('change', () => setMode(mode));
addEventListener('hashchange', () => setMode(fromHash()));

const fsBtn = $('fullscreen');
fsBtn.hidden = !document.fullscreenEnabled;
fsBtn.addEventListener('click', () => (document.fullscreenElement ? document.exitFullscreen() : $('app').requestFullscreen()));
document.addEventListener('fullscreenchange', () => fsBtn.setAttribute('aria-pressed', !!document.fullscreenElement));

function resize() {
  const w = wrap.clientWidth, h = wrap.clientHeight;
  if (!w || !h) return;
  renderer.setSize(w, h, false);
  camera.aspect = w / h;
  camera.updateProjectionMatrix();
}
resize();
new ResizeObserver(resize).observe(wrap);

renderer.setAnimationLoop(() => {
  if (t !== tTarget) {
    t += (tTarget - t) * 0.14;
    if (Math.abs(tTarget - t) < 1e-3) t = tTarget;
    setExplode(t);
  }
  if (goal) {
    camera.position.lerp(goal.pos, 0.14);
    controls.target.lerp(goal.target, 0.14);
    if (camera.position.distanceTo(goal.pos) < 0.5) goal = null;
  }
  controls.update();
  renderer.render(scene, camera);
});

load()
  .then(() => {
    build();
    $('title').textContent = data.title;
    document.title = `${data.title}: 3D Parts Viewer | Bude Made 3D Vault`;
    $('status').textContent = data.status || '';
    $('status').hidden = !data.status;
    loading.hidden = true;
    setMode(fromHash(), true);
  })
  .catch((e) => fail(location.protocol === 'file:'
    ? 'Open this page through a local web server: run "npm start" in the repo folder, then go to http://localhost:3000/projects/mechanical/viewer/'
    : e.message));
