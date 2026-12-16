// Small mesh toolkit for the First Home print kit: closed solids from 2.5D columns, cylinders and prisms, a check that
// every shell is closed, and writers for binary STL, 3MF (zip, deflate) and GLB. Node built-ins only.
import { deflateRawSync, crc32 } from 'node:zlib';

const r4 = v => Math.round(v * 1e4) / 1e4;
export const uniq = arr => [...new Set(arr.map(r4))].sort((a, b) => a - b);

// A solid made of columns over a grid: cell(i, j) gives [lo, hi] (one solid interval in w) or null.
// xs, ys are the grid lines in u and v. Returns triangles [[u,v,w] x3] in (u, v, w), outward-facing.
// Every vertical edge is split wherever a neighbouring face has a corner, so the shell has no T-junctions.
export function columnSolid(xs, ys, cell) {
  const nx = xs.length - 1, ny = ys.length - 1;
  const C = [];
  for (let i = 0; i < nx; i++) { C.push([]); for (let j = 0; j < ny; j++) C[i].push(cell(i, j)); }
  const at = (i, j) => (i < 0 || j < 0 || i >= nx || j >= ny) ? null : C[i][j];
  const Z = (i, j) => {
    const s = [];
    for (const c of [at(i - 1, j - 1), at(i, j - 1), at(i - 1, j), at(i, j)]) if (c) s.push(c[0], c[1]);
    return s;
  };
  const tris = [];
  const tri = (a, b, c, n) => {
    const e1 = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], e2 = [c[0] - a[0], c[1] - a[1], c[2] - a[2]];
    const x = [e1[1] * e2[2] - e1[2] * e2[1], e1[2] * e2[0] - e1[0] * e2[2], e1[0] * e2[1] - e1[1] * e2[0]];
    tris.push(x[0] * n[0] + x[1] * n[1] + x[2] * n[2] >= 0 ? [a, b, c] : [a, c, b]);
  };
  const minus = (A, B) => {             // the parts of interval A not in B
    if (!A) return [];
    if (!B || B[1] <= A[0] || B[0] >= A[1]) return [A];
    const out = [];
    if (B[0] > A[0]) out.push([A[0], B[0]]);
    if (B[1] < A[1]) out.push([B[1], A[1]]);
    return out;
  };
  // a vertical quad between (pu,pv) and (qu,qv) from z0 to z1, split at the breakpoints of each end
  const side = (pu, pv, qu, qv, zp, zq, z0, z1, n) => {
    const col = zs => [z0, ...uniq(zs.filter(z => z > z0 + 1e-6 && z < z1 - 1e-6)), z1];
    const L = col(zp), R = col(zq);
    let i = 0, k = 0;
    while (i < L.length - 1 || k < R.length - 1) {
      if (k === R.length - 1 || (i < L.length - 1 && L[i + 1] <= R[k + 1])) {
        tri([pu, pv, L[i]], [qu, qv, R[k]], [pu, pv, L[i + 1]], n); i++;
      } else { tri([pu, pv, L[i]], [qu, qv, R[k]], [qu, qv, R[k + 1]], n); k++; }
    }
  };
  for (let i = 0; i < nx; i++) for (let j = 0; j < ny; j++) {
    const c = C[i][j];
    if (!c) continue;
    const [u0, u1, v0, v1] = [xs[i], xs[i + 1], ys[j], ys[j + 1]];
    tri([u0, v0, c[1]], [u1, v0, c[1]], [u1, v1, c[1]], [0, 0, 1]); tri([u0, v0, c[1]], [u1, v1, c[1]], [u0, v1, c[1]], [0, 0, 1]);
    tri([u0, v0, c[0]], [u1, v1, c[0]], [u1, v0, c[0]], [0, 0, -1]); tri([u0, v0, c[0]], [u0, v1, c[0]], [u1, v1, c[0]], [0, 0, -1]);
  }
  for (let i = 0; i <= nx; i++) for (let j = 0; j < ny; j++) {      // faces on the lines u = xs[i]
    const A = at(i - 1, j), B = at(i, j), u = xs[i], zp = Z(i, j), zq = Z(i, j + 1);
    for (const [z0, z1] of minus(A, B)) side(u, ys[j], u, ys[j + 1], zp, zq, z0, z1, [1, 0, 0]);
    for (const [z0, z1] of minus(B, A)) side(u, ys[j], u, ys[j + 1], zp, zq, z0, z1, [-1, 0, 0]);
  }
  for (let j = 0; j <= ny; j++) for (let i = 0; i < nx; i++) {      // faces on the lines v = ys[j]
    const A = at(i, j - 1), B = at(i, j), v = ys[j], zp = Z(i, j), zq = Z(i + 1, j);
    for (const [z0, z1] of minus(A, B)) side(xs[i], v, xs[i + 1], v, zp, zq, z0, z1, [0, 1, 0]);
    for (const [z0, z1] of minus(B, A)) side(xs[i], v, xs[i + 1], v, zp, zq, z0, z1, [0, -1, 0]);
  }
  return tris;
}

// A convex polygon [[p, q], ...] in the plane, extruded from r = 0 to r = len. Points map (p, q, r) -> (u, v, w) by `axes`.
export function prism(poly, len, map) {
  const tris = [], n = poly.length;
  const cx = poly.reduce((s, p) => s + p[0], 0) / n, cy = poly.reduce((s, p) => s + p[1], 0) / n;
  const P = (p, r) => map(p[0], p[1], r);
  for (let i = 1; i < n - 1; i++) { tris.push([P(poly[0], 0), P(poly[i + 1], 0), P(poly[i], 0)]); tris.push([P(poly[0], len), P(poly[i], len), P(poly[i + 1], len)]); }
  for (let i = 0; i < n; i++) {
    const a = poly[i], b = poly[(i + 1) % n];
    tris.push([P(a, 0), P(b, 0), P(b, len)], [P(a, 0), P(b, len), P(a, len)]);
  }
  // make the winding outward whatever the map does
  return orient(tris, [...map(cx, cy, len / 2)]);
}

export function cylinder(cx, cy, z0, r, h, seg = 48) {
  const tris = [], pt = (k, z) => [cx + r * Math.cos(2 * Math.PI * k / seg), cy + r * Math.sin(2 * Math.PI * k / seg), z];
  for (let k = 0; k < seg; k++) {
    const a0 = pt(k, z0), b0 = pt(k + 1, z0), a1 = pt(k, z0 + h), b1 = pt(k + 1, z0 + h);
    tris.push([[cx, cy, z0], b0, a0], [[cx, cy, z0 + h], a1, b1], [a0, b0, b1], [a0, b1, a1]);
  }
  return tris;
}

function orient(tris, c) {
  return tris.map(t => {
    const [a, b, d] = t, e1 = b.map((v, i) => v - a[i]), e2 = d.map((v, i) => v - a[i]);
    const n = [e1[1] * e2[2] - e1[2] * e2[1], e1[2] * e2[0] - e1[0] * e2[2], e1[0] * e2[1] - e1[1] * e2[0]];
    const m = [(a[0] + b[0] + d[0]) / 3 - c[0], (a[1] + b[1] + d[1]) / 3 - c[1], (a[2] + b[2] + d[2]) / 3 - c[2]];
    return n[0] * m[0] + n[1] * m[1] + n[2] * m[2] >= 0 ? t : [a, d, b];
  });
}

// Every directed edge must be used once and its reverse once: a closed, consistently wound shell. Also no zero-area faces.
export function checkClosed(tris) {
  const key = p => p.map(v => Math.round(v * 1e4)).join(',');
  const edges = new Map();
  let bad = 0;
  for (const t of tris) {
    const k = t.map(key);
    if (k[0] === k[1] || k[1] === k[2] || k[0] === k[2]) bad++;
    for (let i = 0; i < 3; i++) { const e = k[i] + '|' + k[(i + 1) % 3]; edges.set(e, (edges.get(e) || 0) + 1); }
  }
  for (const [e, n] of edges) {
    const [a, b] = e.split('|');
    if (n !== 1 || edges.get(b + '|' + a) !== 1) bad++;
  }
  return bad;
}

export const volume = tris => tris.reduce((s, [a, b, c]) =>
  s + (a[0] * (b[1] * c[2] - b[2] * c[1]) - a[1] * (b[0] * c[2] - b[2] * c[0]) + a[2] * (b[0] * c[1] - b[1] * c[0])) / 6, 0);

export function bbox(tris) {
  const lo = [Infinity, Infinity, Infinity], hi = [-Infinity, -Infinity, -Infinity];
  for (const t of tris) for (const p of t) for (let i = 0; i < 3; i++) { lo[i] = Math.min(lo[i], p[i]); hi[i] = Math.max(hi[i], p[i]); }
  return [lo, hi];
}

export function stl(name, tris) {
  const buf = Buffer.alloc(84 + 50 * tris.length);
  buf.write(('First Home print kit ' + name).slice(0, 79), 0, 'ascii');
  buf.writeUInt32LE(tris.length, 80);
  let o = 84;
  for (const [a, b, c] of tris) {
    const e1 = b.map((v, i) => v - a[i]), e2 = c.map((v, i) => v - a[i]);
    let n = [e1[1] * e2[2] - e1[2] * e2[1], e1[2] * e2[0] - e1[0] * e2[2], e1[0] * e2[1] - e1[1] * e2[0]];
    const l = Math.hypot(...n) || 1; n = n.map(v => v / l);
    for (const v of [n, a, b, c]) for (const x of v) { buf.writeFloatLE(x, o); o += 4; }
    buf.writeUInt16LE(0, o); o += 2;
  }
  return buf;
}

// Indexed vertices for 3MF and GLB.
function indexed(tris) {
  const map = new Map(), verts = [], idx = [];
  for (const t of tris) for (const p of t) {
    const k = p.map(v => Math.round(v * 1e4)).join(',');
    if (!map.has(k)) { map.set(k, verts.length); verts.push(p); }
    idx.push(map.get(k));
  }
  return { verts, idx };
}

// A minimal zip (deflate) for the 3MF package.
function zip(files) {
  const locals = [], centrals = [];
  let off = 0;
  for (const [name, data] of files) {
    const raw = Buffer.from(data), comp = deflateRawSync(raw, { level: 9 }), crc = crc32(raw), nb = Buffer.from(name);
    const h = Buffer.alloc(30);
    h.writeUInt32LE(0x04034b50, 0); h.writeUInt16LE(20, 4); h.writeUInt16LE(0, 6); h.writeUInt16LE(8, 8);
    h.writeUInt16LE(0, 10); h.writeUInt16LE(0x21, 12); h.writeUInt32LE(crc, 14); h.writeUInt32LE(comp.length, 18);
    h.writeUInt32LE(raw.length, 22); h.writeUInt16LE(nb.length, 26); h.writeUInt16LE(0, 28);
    const c = Buffer.alloc(46);
    c.writeUInt32LE(0x02014b50, 0); c.writeUInt16LE(20, 4); c.writeUInt16LE(20, 6); c.writeUInt16LE(0, 8); c.writeUInt16LE(8, 10);
    c.writeUInt16LE(0, 12); c.writeUInt16LE(0x21, 14); c.writeUInt32LE(crc, 16); c.writeUInt32LE(comp.length, 20);
    c.writeUInt32LE(raw.length, 24); c.writeUInt16LE(nb.length, 28); c.writeUInt32LE(off, 42);
    locals.push(h, nb, comp); centrals.push(c, nb);
    off += 30 + nb.length + comp.length;
  }
  const cd = Buffer.concat(centrals), end = Buffer.alloc(22);
  end.writeUInt32LE(0x06054b50, 0); end.writeUInt16LE(files.length, 8); end.writeUInt16LE(files.length, 10);
  end.writeUInt32LE(cd.length, 12); end.writeUInt32LE(off, 16);
  return Buffer.concat([...locals, cd, end]);
}

// One 3MF plate: items [{ name, tris (print coords, mm), at: [x, y] }].
export function threeMF(items) {
  let objs = '', build = '';
  items.forEach((it, n) => {
    const { verts, idx } = indexed(it.tris);
    const v = verts.map(p => `<vertex x="${r4(p[0])}" y="${r4(p[1])}" z="${r4(p[2])}"/>`).join('');
    let t = '';
    for (let i = 0; i < idx.length; i += 3) t += `<triangle v1="${idx[i]}" v2="${idx[i + 1]}" v3="${idx[i + 2]}"/>`;
    objs += `<object id="${n + 1}" name="${it.name}" type="model"><mesh><vertices>${v}</vertices><triangles>${t}</triangles></mesh></object>`;
    build += `<item objectid="${n + 1}" transform="1 0 0 0 1 0 0 0 1 ${r4(it.at[0])} ${r4(it.at[1])} 0"/>`;
  });
  const model = `<?xml version="1.0" encoding="UTF-8"?><model unit="millimeter" xml:lang="en-US" xmlns="http://schemas.microsoft.com/3dmanufacturing/core/2015/02"><metadata name="Title">First Home print kit</metadata><resources>${objs}</resources><build>${build}</build></model>`;
  return zip([
    ['[Content_Types].xml', '<?xml version="1.0" encoding="UTF-8"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="model" ContentType="application/vnd.ms-package.3dmanufacturing-3dmodel+xml"/></Types>'],
    ['_rels/.rels', '<?xml version="1.0" encoding="UTF-8"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Target="/3D/3dmodel.model" Id="rel0" Type="http://schemas.microsoft.com/3dmanufacturing/2013/01/3dmodel"/></Relationships>'],
    ['3D/3dmodel.model', model],
  ]);
}

// GLB: nodes [{ name, tris (glTF world, metres), color: [r,g,b] }]. Each node gets its own indexed mesh and a
// translation at its centre so Blender shows each part with its origin on it.
export function glb(nodes) {
  const bins = [], accessors = [], views = [], meshes = [], gnodes = [], materials = [], matIndex = new Map();
  let off = 0;
  const pushView = (buf, target) => {
    const pad = (4 - (buf.length % 4)) % 4;
    views.push({ buffer: 0, byteOffset: off, byteLength: buf.length, target });
    bins.push(buf, Buffer.alloc(pad)); off += buf.length + pad;
    return views.length - 1;
  };
  for (const nd of nodes) {
    const [lo, hi] = bbox(nd.tris), c = lo.map((v, i) => (v + hi[i]) / 2);
    // indexed, no normals: glTF readers (Blender included) shade flat faces themselves, and the file stays small
    const { verts, idx } = indexed(nd.tris);
    const pos = new Float32Array(verts.length * 3);
    verts.forEach((p, k) => { for (let i = 0; i < 3; i++) pos[k * 3 + i] = p[i] - c[i]; });
    const pmin = [Infinity, Infinity, Infinity], pmax = [-Infinity, -Infinity, -Infinity];
    for (let i = 0; i < pos.length; i++) { pmin[i % 3] = Math.min(pmin[i % 3], pos[i]); pmax[i % 3] = Math.max(pmax[i % 3], pos[i]); }
    const ind = new Uint32Array(idx);
    const pv = pushView(Buffer.from(pos.buffer), 34962), iv = pushView(Buffer.from(ind.buffer), 34963);
    accessors.push({ bufferView: pv, componentType: 5126, count: verts.length, type: 'VEC3', min: pmin, max: pmax });
    accessors.push({ bufferView: iv, componentType: 5125, count: ind.length, type: 'SCALAR' });
    const mk = nd.color.join(',');
    if (!matIndex.has(mk)) { matIndex.set(mk, materials.length); materials.push({ name: nd.material || 'part', pbrMetallicRoughness: { baseColorFactor: [...nd.color, 1], metallicFactor: 0, roughnessFactor: 0.8 } }); }
    meshes.push({ name: nd.name, primitives: [{ attributes: { POSITION: accessors.length - 2 }, indices: accessors.length - 1, material: matIndex.get(mk) }] });
    gnodes.push({ name: nd.name, mesh: meshes.length - 1, translation: c });
  }
  const bin = Buffer.concat(bins);
  const json = { asset: { version: '2.0', generator: 'First Home print kit (build-kit.mjs)' }, scene: 0,
    scenes: [{ name: 'First Home print kit', nodes: gnodes.map((_, i) => i) }], nodes: gnodes, meshes, materials, accessors,
    bufferViews: views, buffers: [{ byteLength: bin.length }] };
  let js = Buffer.from(JSON.stringify(json));
  js = Buffer.concat([js, Buffer.alloc((4 - (js.length % 4)) % 4, 0x20)]);
  const head = Buffer.alloc(12), jh = Buffer.alloc(8), bh = Buffer.alloc(8);
  head.writeUInt32LE(0x46546c67, 0); head.writeUInt32LE(2, 4); head.writeUInt32LE(12 + 8 + js.length + 8 + bin.length, 8);
  jh.writeUInt32LE(js.length, 0); jh.writeUInt32LE(0x4e4f534a, 4); bh.writeUInt32LE(bin.length, 0); bh.writeUInt32LE(0x004e4942, 4);
  return Buffer.concat([head, jh, js, bh, bin]);
}
