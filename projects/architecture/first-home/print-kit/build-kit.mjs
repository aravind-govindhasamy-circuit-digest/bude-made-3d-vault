// First Home print kit: cuts the house in plan.js into small parts at 1:50 that print on an ordinary bed and slot
// together like a building set. Run: npm run kit:first-home  (writes stl/, plates/, first-home-kit.glb, ASSEMBLY.md, SVGs)
//
// How the parts fit: every floor is a slab cut into tiles that lock with T-shaped tabs; every wall is a flat panel with
// its doors and windows cut through; each panel stands in a groove in the slab under it and its top goes into a groove
// under the slab above. Pillars stand in square sockets. The two stair flights are solid blocks that sit between the
// stair hall's walls. FIT is the one setting for how tight everything is.
import * as P from '../plan.js';
import { ASSUME } from '../services.js';
import { columnSolid, prism, cylinder, checkClosed, volume, bbox, stl, threeMF, glb, uniq } from './mesh.mjs';
import { writeFileSync, mkdirSync, rmSync, existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

export const KIT = {
  scale: 50,      // 1:50
  fit: 0.2,       // mm of play between parts that slot together (raise to 0.3 if parts are too tight on your printer)
  groove: 1.5,    // mm deep, the grooves and sockets that the walls and pillars stand in
  lip: 1.5,       // mm the slabs reach past the outer walls, so every groove has a lip on both sides
  vplay: 0.3,     // mm a wall panel is shorter than the space between its grooves
  maxXY: 100,     // every part fits 100 × 100 × 70 mm
  maxZ: 70,
  tile: 88,       // target slab tile size before the tabs
  plate: 200,     // plate size for the 3MF layouts (fits a 220 mm bed)
};
const S = 304.8 / KIT.scale;                    // mm per foot
const { fit: FIT, groove: D, lip: LIP, vplay: VP } = KIT;
const HERE = dirname(fileURLToPath(import.meta.url));
const E = 1e-6;

// plan rect [x0, y0, x1, y1] in feet (x north, y east) -> kit rect in mm (X east, Y north)
const R = ([x0, y0, x1, y1]) => [y0 * S, x0 * S, y1 * S, x1 * S];
const grow = (r, e) => [r[0] - e, r[1] - e, r[2] + e, r[3] + e];
const inR = (r, x, y) => x > r[0] && x < r[2] && y > r[1] && y < r[3];
const floorTop = L => P.LEVELS[L].ffl * S;     // mm above the ground
const BASE_T = P.FFL * S;
const SLAB_T = P.SLAB * S;
const inHouse = (x0, y0, x1, y1) => x0 >= -8.6 && x1 <= 28.6 && y0 >= -1.5 && y1 <= 48;
const nm = id => P.roomById[id]?.name ?? id;
const ftIn = ft => P.ftIn(ft);

const parts = [];

// ── walls ─────────────────────────────────────────────────────────────────────────────────────────────────────────
function segments(level) {
  const segs = P.wallRuns(level)
    .filter(r => r.axis === 'h' ? inHouse(r.a, r.c, r.b, r.c) : inHouse(r.c, r.a, r.c, r.b))
    .map(r => ({ axis: r.axis, c: r.c, a: r.a, b: r.b, t: r.t, h: P.WALL_H, kind: 'wall' }));
  const pv = P.parapets(level).filter(v => v.axis === 'h' ? inHouse(v.a, v.c, v.b, v.c) : inHouse(v.c, v.a, v.c, v.b))
    .sort((p, q) => (p.axis + p.c).localeCompare(q.axis + q.c) || p.c - q.c || p.a - q.a);
  for (const v of pv) {
    const last = segs[segs.length - 1];
    if (last && last.kind === 'parapet' && last.axis === v.axis && last.c === v.c && Math.abs(last.b - v.a) < E) last.b = v.b;
    else segs.push({ axis: v.axis, c: v.c, a: v.a, b: v.b, t: 0.5, h: P.PARAPET_H, kind: 'parapet' });
  }
  const ops = [
    ...P.DOORS.filter(d => (d.level ?? 0) === level).map(d => ({ sp: P.openingSpan(d), y0: 0, y1: d.type === 'arch' || d.type === 'opening' ? P.ARCH_H : P.DOOR_H, ref: d })),
    ...P.WINDOWS.filter(w => (w.level ?? 0) === level).map(w => ({ sp: P.openingSpan(w), y0: w.sill, y1: w.head, ref: w })),
  ].filter(o => o.sp);
  for (const s of segs) s.ops = s.kind === 'parapet' ? [] : ops
    .filter(o => o.sp.axis === s.axis && Math.abs(o.sp.c - s.c) < E && o.sp.s > s.a - E && o.sp.e < s.b + E)
    .map(o => ({ s: o.sp.s, e: o.sp.e, y0: o.y0, y1: o.y1, name: o.ref.name })).sort((p, q) => p.s - q.s);
  const cross = (A, B) => A.axis !== B.axis && B.c >= A.a - E && B.c <= A.b + E && A.c >= B.a - E && A.c <= B.b + E;
  const wins = (B, A) => B.h > A.h || (B.h === A.h && B.axis === 'h' && A.axis === 'v');
  for (const A of segs) {
    A.ea = Math.max(0, ...segs.filter(B => cross(A, B) && Math.abs(B.c - A.a) < E).map(B => B.t / 2));
    A.eb = Math.max(0, ...segs.filter(B => cross(A, B) && Math.abs(B.c - A.b) < E).map(B => B.t / 2));
    A.cuts = segs.filter(B => cross(A, B) && wins(B, A)).map(B => [B.c - B.t / 2, B.c + B.t / 2]);
  }
  // a pillar standing in a parapet's line (the balcony's corner pillar): the parapet stops either side of its base
  for (const f of P.FURNITURE.filter(f => f.t === 'pillar' && (f.level ?? 0) === level)) for (const A of segs) {
    const [along, across] = A.axis === 'h' ? [f.x, f.y] : [f.y, f.x];
    if (Math.abs(across - A.c) < A.t / 2 + 0.75 && along > A.a - 0.75 && along < A.b + 0.75) A.cuts.push([along - 0.75 - FIT / S, along + 0.75 + FIT / S]);
  }
  // two runs on one line meeting end to end (a thicker outer wall going on as a partition, a wall going on as a parapet):
  // only one of them fills the junction
  for (const A of segs) for (const B of segs) {
    if (A === B || A.axis !== B.axis || Math.abs(A.c - B.c) > E || Math.abs(A.b - B.a) > E || !A.eb || !B.ea) continue;
    const aWins = A.h > B.h || (A.h === B.h && A.t >= B.t), j = A.b;
    if (aWins) B.cuts.push([j - A.eb, j + A.eb]); else A.cuts.push([j - B.ea, j + B.ea]);
  }
  return segs;
}

// the groove footprints (kit mm) that a level's walls stand in, or reach up into
const grooveRects = segs => segs.map(s => {
  const r = s.axis === 'h' ? [s.a - s.ea, s.c - s.t / 2, s.b + s.eb, s.c + s.t / 2] : [s.c - s.t / 2, s.a - s.ea, s.c + s.t / 2, s.b + s.eb];
  return grow(R(r), FIT);
});

function sideName(level, s, mid) {
  const iv = P.wallIntervals(level).find(v => v.axis === s.axis && Math.abs(v.c - s.c) < E && v.a - E <= mid && mid <= v.b + E);
  const rooms = [iv?.plus, iv?.minus].filter(Boolean).map(id => P.roomById[id]);
  const inside = rooms.filter(r => !r.outdoor);
  if (s.kind === 'parapet') return `parapet of the ${rooms.map(r => r.name.toLowerCase()).join(' / ')}`;
  if (inside.length === 2) return `between ${inside[0].name} and ${inside[1].name}`;
  const dir = s.axis === 'h' ? (iv?.plus && !P.roomById[iv.plus].outdoor ? 'west' : 'east') : (iv?.plus && !P.roomById[iv.plus].outdoor ? 'south' : 'north');
  return `${dir} outer wall of ${inside[0]?.name ?? rooms[0]?.name}`;
}

function wallPanels(level, prefix) {
  const segs = segments(level), zb = floorTop(level) - D, out = [];
  for (const s of segs) {
    const tS = s.t * S, top = s.kind === 'wall' ? D + s.h * S + D - VP : D + s.h * S;
    const zOf = y => y <= 0 ? 0 : y >= s.h ? top : D + y * S;
    const a = s.a - s.ea, b = s.b + s.eb;
    const pcs = [];                                    // [s0, s1, z0, z1] mm
    let cur = a;
    for (const o of s.ops) {
      pcs.push([cur * S, o.s * S, 0, top]);
      if (o.y0 > 0) pcs.push([o.s * S, o.e * S, 0, zOf(o.y0)]);
      pcs.push([o.s * S, o.e * S, zOf(o.y1), top]);
      cur = o.e;
    }
    pcs.push([cur * S, b * S, 0, top]);
    // solid stretches along the wall once the walls that win the corners are cut out
    let spans = [[a * S, b * S]];
    for (const [c0, c1] of s.cuts) {
      const k0 = c0 * S - 0.1, k1 = c1 * S + 0.1;
      spans = spans.flatMap(([p, q]) => q <= k0 || p >= k1 ? [[p, q]] : [...(k0 > p ? [[p, k0]] : []), ...(k1 < q ? [[k1, q]] : [])]);
    }
    spans = spans.filter(([p, q]) => q - p > 3);   // no slivers
    const full = (q0, q1) => pcs.some(([p0, p1, z0, z1]) => z0 === 0 && z1 === top && p0 <= q0 && p1 >= q1);
    for (const [p, q] of spans) {
      const n = Math.ceil((q - p) / (KIT.maxXY - 1));
      const cuts = [p];
      for (let k = 1; k < n; k++) {
        const target = p + (q - p) * k / n;
        let best = target;
        for (let o = 0; o <= 25; o += 0.5) {
          const c1 = target + o, c2 = target - o;
          if (full(c1 - 3, c1 + 3) && c1 - cuts[cuts.length - 1] < KIT.maxXY - 1 && q - c1 < (n - k) * (KIT.maxXY - 1)) { best = c1; break; }
          if (full(c2 - 3, c2 + 3) && c2 - cuts[cuts.length - 1] < KIT.maxXY - 1 && q - c2 < (n - k) * (KIT.maxXY - 1)) { best = c2; break; }
        }
        cuts.push(best);
      }
      cuts.push(q);
      for (let k = 0; k < cuts.length - 1; k++) {
        const s0 = cuts[k] + (k > 0 ? 0.1 : 0), s1 = cuts[k + 1] - (k < cuts.length - 2 ? 0.1 : 0), len = s1 - s0;
        const mine = pcs.map(([p0, p1, z0, z1]) => [Math.max(p0, s0) - s0, Math.min(p1, s1) - s0, z0, z1]).filter(([p0, p1]) => p1 - p0 > 1e-4);
        const us = uniq([0, len, ...mine.flatMap(m => [m[0], m[1]])]).filter(u => u > -1e-3 && u < len + 1e-3).map(u => Math.min(Math.max(u, 0), len));
        const vs = uniq([0, D, top, ...mine.flatMap(m => [m[2], m[3]])]).filter(v => v > -1e-3 && v < top + 1e-3).map(v => Math.min(Math.max(v, 0), top));
        const get = (i, j) => {
          const uc = (us[i] + us[i + 1]) / 2, vc = (vs[j] + vs[j + 1]) / 2;
          return vc < D || mine.some(([p0, p1, z0, z1]) => p0 < uc && uc < p1 && z0 < vc && vc < z1) ? [0, tS] : null;
        };
        const cells = { xs: us, ys: vs, get };
        const Rm = s.axis === 'h' ? [[0, 0, 1], [1, 0, 0], [0, 1, 0]] : [[1, 0, 0], [0, 0, -1], [0, 1, 0]];
        const t = s.axis === 'h' ? [s.c * S - tS / 2, s0, zb] : [s0, s.c * S + tS / 2, zb];
        const mid = (s0 + s1) / 2 / S;
        const opsIn = s.ops.filter(o => o.s * S >= s0 - 0.01 && o.e * S <= s1 + 0.01).map(o => o.name).filter(Boolean);
        out.push({
          layer: prefix, kind: s.kind, sortKey: [s.axis, s.c, s0], color: [0.93, 0.88, 0.78],
          desc: `${sideName(level, s, mid)}, ${ftIn(len / S)} long${opsIn.length ? '; ' + [...new Set(opsIn)].join(', ') : ''}`,
          solids: [{ cells }], R: Rm, t,
        });
      }
    }
  }
  const walls = out.filter(p => p.kind === 'wall'), paras = out.filter(p => p.kind === 'parapet');
  const order = (p, q) => p.sortKey[0].localeCompare(q.sortKey[0]) || p.sortKey[1] - q.sortKey[1] || p.sortKey[2] - q.sortKey[2];
  walls.sort(order).forEach((p, i) => add(p, `${prefix}-W${String(i + 1).padStart(2, '0')}`));
  paras.sort(order).forEach((p, i) => add(p, `${prefix}-R${String(i + 1).padStart(2, '0')}`));
  return segs;
}

// ── slabs ─────────────────────────────────────────────────────────────────────────────────────────────────────────
function slab({ prefix, letter, what, region, voids = [], T, z0, top = [], bot = [], color = [0.76, 0.75, 0.73] }) {
  const prof = (x, y) => {
    if (!region.some(r => inR(r, x, y)) || voids.some(r => inR(r, x, y))) return null;
    let lo = 0, hi = T;
    if (top.some(r => inR(r, x, y))) hi = T - D;
    if (bot.some(r => inR(r, x, y))) lo = D;
    return hi - lo > 0.5 ? [lo, hi] : null;
  };
  const X0 = Math.min(...region.map(r => r[0])), Y0 = Math.min(...region.map(r => r[1]));
  const X1 = Math.max(...region.map(r => r[2])), Y1 = Math.max(...region.map(r => r[3]));
  const grooves = [...top, ...bot];
  const seamsAt = (lo, hi, axis) => {
    const n = Math.ceil((hi - lo) / KIT.tile), out = [];
    for (let k = 1; k < n; k++) {
      const target = lo + (hi - lo) * k / n;
      const clear = s => !grooves.some(g => axis === 'x'
        ? s > g[0] - 3 && s < g[2] + 3 && g[3] - g[1] > 10 : s > g[1] - 3 && s < g[3] + 3 && g[2] - g[0] > 10);
      let best = target;
      for (let o = 0; o <= 15; o += 0.5) { if (clear(target + o)) { best = target + o; break; } if (clear(target - o)) { best = target - o; break; } }
      out.push(best);
    }
    return out;
  };
  const sx = seamsAt(X0, X1, 'x'), sy = seamsAt(Y0, Y1, 'y');
  const col = x => sx.filter(s => x > s).length, row = y => sy.filter(s => y > s).length;
  const full = (x, y) => { const p = prof(x, y); return p && p[0] === 0 && p[1] === T; };
  const tabs = [];
  const bandsX = [X0 - 1, ...sx, X1 + 1], bandsY = [Y0 - 1, ...sy, Y1 + 1];
  const place = (seam, a0, a1, vertical, ci, ri) => {      // tabs across one seam segment
    const ok = c => {
      for (let u = -7; u <= 7; u += 1) for (let w = -5.5; w <= 5.5; w += 1) {
        const [x, y] = vertical ? [seam + u, c + w] : [c + w, seam + u];
        if (!full(x, y)) return false;
      }
      return true;
    };
    const good = [];
    for (let c = a0 + 6; c <= a1 - 6; c += 0.5) if (ok(c)) good.push(c);
    if (!good.length) return;
    const want = a1 - a0 > 50 ? [a0 + (a1 - a0) / 3, a0 + 2 * (a1 - a0) / 3] : [(a0 + a1) / 2];
    const picks = [];
    for (const w of want) {
      const c = good.reduce((b, g) => Math.abs(g - w) < Math.abs(b - w) ? g : b);
      if (!picks.some(p => Math.abs(p - c) < 12)) picks.push(c);
    }
    for (const c of picks) {
      const sign = (ci + ri) % 2 ? -1 : 1;                 // which side owns the tab, alternating
      const owner = vertical ? (sign > 0 ? [ci, ri] : [ci + 1, ri]) : (sign > 0 ? [ci, ri] : [ci, ri + 1]);
      const span = (p, q) => [Math.min(seam + sign * p, seam + sign * q), Math.max(seam + sign * p, seam + sign * q)];
      const [n0, n1] = span(0, 2.5), [h0, h1] = span(2.5, 6);
      tabs.push({ owner, rects: vertical ? [[n0, c - 2, n1, c + 2], [h0, c - 3.5, h1, c + 3.5]] : [[c - 2, n0, c + 2, n1], [c - 3.5, h0, c + 3.5, h1]] });
    }
  };
  sx.forEach((s, i) => bandsY.slice(0, -1).forEach((_, r) => place(s, bandsY[r], bandsY[r + 1], true, i, r)));
  sy.forEach((s, j) => bandsX.slice(0, -1).forEach((_, c) => place(s, bandsX[c], bandsX[c + 1], false, c, j)));
  const tileOf = (x, y) => {
    for (const tb of tabs) if (tb.rects.some(r => x >= r[0] && x <= r[2] && y >= r[1] && y <= r[3])) return tb.owner.join();
    return [col(x), row(y)].join();
  };
  const h = FIT / 2;
  const xsAll = uniq([...region.flatMap(r => [r[0], r[2]]), ...voids.flatMap(r => [r[0], r[2]]), ...grooves.flatMap(r => [r[0], r[2]]),
    ...sx.flatMap(s => [s - h, s + h]), ...tabs.flatMap(t => t.rects.flatMap(r => [r[0] - h, r[0] + h, r[2] - h, r[2] + h]))]);
  const ysAll = uniq([...region.flatMap(r => [r[1], r[3]]), ...voids.flatMap(r => [r[1], r[3]]), ...grooves.flatMap(r => [r[1], r[3]]),
    ...sy.flatMap(s => [s - h, s + h]), ...tabs.flatMap(t => t.rects.flatMap(r => [r[1] - h, r[1] + h, r[3] - h, r[3] + h]))]);
  const tiles = [];
  for (let ci = 0; ci <= sx.length; ci++) for (let ri = 0; ri <= sy.length; ri++) {
    const id = [ci, ri].join();
    const tx0 = (ci ? sx[ci - 1] : X0) - 8, tx1 = (ci < sx.length ? sx[ci] : X1) + 8;
    const ty0 = (ri ? sy[ri - 1] : Y0) - 8, ty1 = (ri < sy.length ? sy[ri] : Y1) + 8;
    const xs = uniq([tx0, tx1, ...xsAll.filter(x => x > tx0 && x < tx1)]), ys = uniq([ty0, ty1, ...ysAll.filter(y => y > ty0 && y < ty1)]);
    const keep = [];
    for (let i = 0; i < xs.length - 1; i++) { keep.push([]); for (let j = 0; j < ys.length - 1; j++) {
      const x = (xs[i] + xs[i + 1]) / 2, y = (ys[j] + ys[j + 1]) / 2, q = h + 1e-3;
      const p = prof(x, y);
      let ok = !!p && tileOf(x, y) === id;
      if (ok) for (const [dx, dy] of [[q, 0], [-q, 0], [0, q], [0, -q], [q, q], [q, -q], [-q, q], [-q, -q]]) if (tileOf(x + dx, y + dy) !== id) { ok = false; break; }
      keep[i].push(ok ? p : null);
    } }
    // split into connected pieces
    const seen = keep.map(r => r.map(() => false));
    for (let i0 = 0; i0 < xs.length - 1; i0++) for (let j0 = 0; j0 < ys.length - 1; j0++) {
      if (!keep[i0][j0] || seen[i0][j0]) continue;
      const comp = [], stack = [[i0, j0]]; seen[i0][j0] = true;
      while (stack.length) {
        const [i, j] = stack.pop(); comp.push([i, j]);
        for (const [a, b] of [[i + 1, j], [i - 1, j], [i, j + 1], [i, j - 1]])
          if (a >= 0 && b >= 0 && a < xs.length - 1 && b < ys.length - 1 && keep[a][b] && !seen[a][b]) { seen[a][b] = true; stack.push([a, b]); }
      }
      const area = comp.reduce((s, [i, j]) => s + (xs[i + 1] - xs[i]) * (ys[j + 1] - ys[j]), 0);
      if (area < 4) { console.warn(`  ${what}: dropped a ${area.toFixed(1)} mm² sliver`); continue; }
      const inComp = new Set(comp.map(c => c.join()));
      const bx0 = Math.min(...comp.map(([i]) => xs[i])), by0 = Math.min(...comp.map(([, j]) => ys[j]));
      const lx = xs.map(x => x - bx0), ly = ys.map(y => y - by0);
      tiles.push({ ci, ri, area, solids: [{ cells: { xs: lx, ys: ly, get: (i, j) => inComp.has(i + ',' + j) ? keep[i][j] : null } }],
        R: [[1, 0, 0], [0, 1, 0], [0, 0, 1]], t: [bx0, by0, z0] });
    }
  }
  tiles.sort((p, q) => q.ri - p.ri || p.ci - q.ci);      // north row first, west to east
  tiles.forEach((tl, i) => add({ ...tl, layer: prefix, kind: 'tile', color, desc: `${what}, tile ${i + 1} of ${tiles.length}` }, `${prefix}-${letter}${String(i + 1).padStart(2, '0')}`));
}

// ── one-piece parts on a heightfield (stairs, pillars, steps) ─────────────────────────────────────────────────────
function columnsPart({ code, layer, kind, desc, color, rects, z0 }) {
  // rects: [[X0, Y0, X1, Y1, lo, hi]] in kit mm; later rects win where they overlap
  const xs0 = uniq(rects.flatMap(r => [r[0], r[2]])), ys0 = uniq(rects.flatMap(r => [r[1], r[3]]));
  const bx0 = xs0[0], by0 = ys0[0];
  const at = (x, y) => { let v = null; for (const r of rects) if (inR(r, x, y)) v = [r[4], r[5]]; return v; };
  const xs = xs0.map(x => x - bx0), ys = ys0.map(y => y - by0);
  const get = (i, j) => at((xs0[i] + xs0[i + 1]) / 2, (ys0[j] + ys0[j + 1]) / 2);
  add({ layer, kind, desc, color, solids: [{ cells: { xs, ys, get } }], R: [[1, 0, 0], [0, 1, 0], [0, 0, 1]], t: [bx0, by0, z0] }, code);
}

function stair(storey, code, layer) {
  const sp = P.stairPlan(storey), r = P.STAIR.riser;
  const box = grow(R(sp.box), -(LIP + FIT)), up = grow(stairVoid(storey + 1), -FIT);
  const K = [Math.max(box[0], up[0]), Math.max(box[1], up[1]), Math.min(box[2], up[2]), Math.min(box[3], up[3])];
  const clipK = q => [Math.max(q[0], K[0]), Math.max(q[1], K[1]), Math.min(q[2], K[2]), Math.min(q[3], K[3])];
  const rects = [];
  for (const f of sp.flights) {
    const [x0, y0, x1, y1] = f.rect, [dx, dy] = f.dir;
    for (let k = 0; k < f.n; k++) {
      const q = dx < 0 ? [x1 - k - 1, y0, x1 - k, y1] : dx > 0 ? [x0 + k, y0, x0 + k + 1, y1] : dy < 0 ? [x0, y1 - k - 1, x1, y1 - k] : [x0, y0 + k, x1, y0 + k + 1];
      rects.push([...clipK(R(q)), 0, (f.h0 + (k + 1) * r) * S]);
    }
  }
  for (const l of sp.landings) rects.push([...clipK(R(l.rect)), 0, l.h * S]);
  columnsPart({ code, layer, kind: 'stair', color: [0.62, 0.62, 0.64], rects, z0: floorTop(storey),
    desc: `the U stair from the ${P.LEVELS[storey].name.toLowerCase()} to the ${P.LEVELS[storey + 1].name.toLowerCase()} (9, 4 and 6 steps), between the stair hall walls; rails left off` });
}

const pillarAt = ({ x, y }) => grow(R([x - 0.625, y - 0.625, x + 0.625, y + 0.625]), FIT);
function pillar(f, code, layer, height, where) {
  const z0 = floorTop(f.level ?? 0) - D;
  const shaft = R([f.x - 0.625, f.y - 0.625, f.x + 0.625, f.y + 0.625]), foot = R([f.x - 0.75, f.y - 0.75, f.x + 0.75, f.y + 0.75]);
  columnsPart({ code, layer, kind: 'pillar', color: [0.56, 0.53, 0.5], z0, desc: `${where} pillar with its granite base, ${ftIn(height)} tall`,
    rects: [[...foot, D, D + 0.5 * S], [...shaft, 0, D + height * S + D - VP]] });
}

// ── the parts, floor by floor ─────────────────────────────────────────────────────────────────────────────────────
function add(p, code) {
  // move the part so its print box starts at 0, 0, 0 (keeping where it sits in the house)
  const tris = p.solids.flatMap(s => s.cells ? columnSolid(s.cells.xs, s.cells.ys, s.cells.get) : s.tris);
  const [lo] = bbox(tris);
  const shift = tr => tr.map(t => t.map(q => q.map((v, i) => v - lo[i])));
  for (const s of p.solids) if (s.cells) { s.cells.xs = s.cells.xs.map(x => x - lo[0]); s.cells.ys = s.cells.ys.map(y => y - lo[1]); s.cells.dz = -lo[2]; }
    else { s.tris = shift(s.tris); if (s.inside) { const f = s.inside; s.inside = q => f(q.map((v, i) => v + lo[i])); } }
  p.t = p.t.map((v, i) => v + p.R[i][0] * lo[0] + p.R[i][1] * lo[1] + p.R[i][2] * lo[2]);
  p.tris = shift(tris);
  p.code = code;
  parts.push(p);
}

const g0 = segments(0), g1 = segments(1), g2 = segments(2);
const pil0 = P.FURNITURE.filter(f => f.t === 'pillar' && (f.level ?? 0) === 0 && inHouse(f.x, f.y, f.x, f.y));
const pil1 = P.FURNITURE.filter(f => f.t === 'pillar' && f.level === 1);
const portico = pil0.filter(f => f.y > 40), veranda = pil0.filter(f => f.x < -3.5);
const stairVoid = L => { const room = P.ROOMS.find(r => r.level === L && r.stair || (r.level === L && r.id === 'stair_roof')); return grow(R(P.clearRect(room)), -LIP); };
const roomsOn = L => P.ROOMS.filter(r => r.level === L && inHouse(...r.rects[0]));
const slabRegion = L => roomsOn(L).flatMap(r => r.rects.map(q => grow(R(q), P.T_EXT / 2 * S + LIP)));

// Ground: the plinth with the side veranda, cut into tiles
const BASE_REGION = P.SITE.plinths.slice(0, 5).map(q => grow(R(q), LIP));
slab({ prefix: 'G', letter: 'B', what: 'the plinth (the ground-floor base)', T: BASE_T, z0: 0, region: BASE_REGION,
  top: [...grooveRects(g0), ...pil0.map(pillarAt)] });
// the three steps down from the portico and from the side veranda, pushed out past the plinth's lip
P.SITE.steps.slice(0, 4).forEach(([x0, y0, x1, y1, dx, dy], k) => {
  const o = (LIP + FIT) / S, sh = [dx ? Math.sign(dx) * o : 0, dy ? Math.sign(dy) * o : 0];
  const rects = [0, 1, 2].map(i => {
    const q = R([x0 + i * dx + sh[0], y0 + i * dy + sh[1], x1 + i * dx + sh[0], y1 + i * dy + sh[1]]);
    for (const b of BASE_REGION.map(r => grow(r, FIT))) {           // a plinth beside the steps: stop short of its lip
      if (!(q[0] < b[2] && q[2] > b[0] && q[1] < b[3] && q[3] > b[1])) continue;
      if (dy) { if (b[1] > (q[1] + q[3]) / 2) q[3] = Math.min(q[3], b[1]); else if (b[3] < (q[1] + q[3]) / 2) q[1] = Math.max(q[1], b[3]); }
      else { if (b[0] > (q[0] + q[2]) / 2) q[2] = Math.min(q[2], b[0]); else if (b[2] < (q[0] + q[2]) / 2) q[0] = Math.max(q[0], b[2]); }
    }
    return [...q, 0, (P.FFL - (i + 1) * P.FFL / 4) * S];
  });
  columnsPart({ code: `G-K0${k + 1}`, layer: 'G', kind: 'steps', color: [0.16, 0.16, 0.18], rects, z0: 0,
    desc: ['the portico steps (black granite), full 16\' width', 'the side veranda\'s front steps', 'the side veranda\'s steps to the kitchen yard', 'the side veranda\'s back steps'][k] });
});
wallPanels(0, 'G');
portico.forEach((f, i) => pillar(f, `G-P0${i + 1}`, 'G', P.WALL_H, 'a portico'));
veranda.forEach((f, i) => pillar(f, `G-P0${portico.length + i + 1}`, 'G', P.WALL_H + 0.4, 'a side veranda'));
stair(0, 'G-S01', 'G');
// the side veranda's canopy on its pillars, stopping short of the house wall
{
  const [x0, y0, x1, y1] = P.SITE.canopy[0];
  const cz0 = floorTop(0) + (P.WALL_H + 0.4) * S, cT = (P.SLAB - 0.42) * S;
  const reg = R([x0, y0, x1, y1]);
  const region = [[reg[0] - LIP, reg[1] - LIP, reg[2] + LIP, reg[3] - LIP - FIT]];   // kit Y max is plan x max = the house side
  slab({ prefix: 'G', letter: 'C', what: 'the side veranda canopy', T: cT, z0: cz0, region, bot: veranda.map(pillarAt) });
}

// First floor
slab({ prefix: 'F', letter: 'F', what: 'the first-floor slab (with the balcony and a ring round the stair hall)', T: SLAB_T, z0: floorTop(1) - SLAB_T,
  region: slabRegion(1), voids: [stairVoid(1)],
  bot: [...grooveRects(g0), ...portico.map(pillarAt)], top: [...grooveRects(g1), ...pil1.map(pillarAt)] });
wallPanels(1, 'F');
pil1.forEach((f, i) => pillar(f, `F-P0${i + 1}`, 'F', P.WALL_H, 'the balcony'));
stair(1, 'F-S01', 'F');

// Terrace
slab({ prefix: 'T', letter: 'F', what: 'the terrace slab (the roof of the house, with a ring round the stair room)', T: SLAB_T, z0: floorTop(2) - SLAB_T,
  region: slabRegion(2), voids: [stairVoid(2)],
  bot: [...grooveRects(g1), ...pil1.map(pillarAt)], top: grooveRects(g2) });
wallPanels(2, 'T');

// Roof of the stair room and the service room, with the tank and the solar rows
const roofZ = floorTop(2) + P.WALL_H * S;
slab({ prefix: 'R', letter: 'F', what: 'the roof of the stair room and the service room', T: SLAB_T, z0: roofZ,
  region: roomsOn(2).filter(r => !r.outdoor).flatMap(r => r.rects.map(q => grow(R(q), P.T_EXT / 2 * S + LIP))),
  bot: grooveRects(g2.filter(s => s.kind === 'wall')) });
{
  const tk = ASSUME.tank;
  const rad = Math.sqrt(tk.litres / 1000 / (tk.height * 0.3048) / Math.PI) / 0.3048;   // feet, from the volume and the height
  const zTop = roofZ + SLAB_T, st = R([tk.x - rad - 0.2, tk.y - rad - 0.2, tk.x + rad + 0.2, tk.y + rad + 0.2]);
  const [cX, cY] = [tk.y * S, tk.x * S];
  const cylTris = cylinder(cX, cY, 1 * S - 0.4, rad * S, tk.height * S + 0.4).map(t => t.map(([x, y, z]) => [x - st[0], y - st[1], z]));
  const cyl = { tris: cylTris, inside: ([x, y, z]) => Math.hypot(x - (cX - st[0]), y - (cY - st[1])) < rad * S - 0.01 && z > 1 * S - 0.39 && z < 1 * S + tk.height * S - 0.01 };
  const xs = [0, st[2] - st[0]], ys = [0, st[3] - st[1]];
  add({ layer: 'R', kind: 'tank', color: [0.12, 0.12, 0.13], desc: `the ${tk.litres.toLocaleString('en-IN')} L water tank on its 1' stand`,
    solids: [{ cells: { xs, ys, get: () => [0, 1 * S] } }, cyl], R: [[1, 0, 0], [0, 1, 0], [0, 0, 1]], t: [st[0], st[1], zTop] }, 'R-T01');
  const D6 = 6.5, a = 15 * Math.PI / 180, zf = D6 * Math.cos(a) / 2, hb = 1.2 + D6 * Math.sin(a);
  P.FURNITURE.filter(f => f.t === 'solarRow').forEach((f, i) => {
    const len = f.len * S, x0 = (f.x - zf) * S, x1 = (f.x + zf) * S;   // kit Y south..north
    const poly = [[0, 0], [x1 - x0, 0], [x1 - x0, hb * S], [0, 1.2 * S]];  // (kit Y, z), low at the south
    const tris = prism(poly, len, (p, q, r) => [r, p, q]);
    const inside = ([X, Y, Z]) => X > 0.01 && X < len - 0.01 && Y > 0.01 && Y < x1 - x0 - 0.01 && Z > 0.01 && Z < (1.2 * S + (hb - 1.2) * S * Y / (x1 - x0)) - 0.01;
    add({ layer: 'R', kind: 'solar', color: [0.12, 0.2, 0.42], desc: `solar row ${i + 1} (about 1.7 kW of panels tilted 15° south), as a solid wedge`,
      solids: [{ tris, inside }], R: [[1, 0, 0], [0, 1, 0], [0, 0, 1]], t: [(f.y - f.len / 2) * S, x0, zTop] }, `R-V0${i + 1}`);
  });
}

// ── checks ────────────────────────────────────────────────────────────────────────────────────────────────────────
const toWorld = (p, q) => [0, 1, 2].map(i => p.R[i][0] * q[0] + p.R[i][1] * q[1] + p.R[i][2] * q[2] + p.t[i]);
const toLocal = (p, w) => { const d = w.map((v, i) => v - p.t[i]); return [0, 1, 2].map(i => p.R[0][i] * d[0] + p.R[1][i] * d[1] + p.R[2][i] * d[2]); };
const find = (arr, v) => { let lo = 0, hi = arr.length - 2; if (v <= arr[0] || v >= arr[arr.length - 1]) return -1; while (lo < hi) { const m = (lo + hi + 1) >> 1; if (arr[m] <= v) lo = m; else hi = m - 1; } return lo; };
const insideSolid = (s, q) => {
  if (!s.cells) return s.inside(q);
  const i = find(s.cells.xs, q[0]), j = find(s.cells.ys, q[1]);
  if (i < 0 || j < 0) return false;
  const c = s.cells.get(i, j), dz = s.cells.dz ?? 0;
  const tol = 0.01;
  return !!c && q[2] > c[0] + dz + tol && q[2] < c[1] + dz - tol && q[0] > s.cells.xs[i] + tol && q[0] < s.cells.xs[i + 1] - tol && q[1] > s.cells.ys[j] + tol && q[1] < s.cells.ys[j + 1] - tol;
};
const problems = [];
for (const p of parts) {
  let open = 0;
  for (const s of p.solids) open += checkClosed(s.cells ? columnSolid(s.cells.xs, s.cells.ys, s.cells.get) : s.tris);
  if (open) problems.push(`${p.code}: ${open} open or badly joined edges`);
  if (volume(p.tris) <= 0) problems.push(`${p.code}: inside out`);
  const [lo, hi] = bbox(p.tris), size = hi.map((v, i) => v - lo[i]);
  p.size = size;
  if (size[0] > KIT.maxXY + 1e-6 || size[1] > KIT.maxXY + 1e-6 || size[2] > KIT.maxZ + 1e-6) problems.push(`${p.code}: ${size.map(v => v.toFixed(1)).join(' × ')} mm is bigger than ${KIT.maxXY} × ${KIT.maxXY} × ${KIT.maxZ}`);
  const corners = [];
  for (const x of [lo[0], hi[0]]) for (const y of [lo[1], hi[1]]) for (const z of [lo[2], hi[2]]) corners.push(toWorld(p, [x, y, z]));
  p.wlo = [0, 1, 2].map(i => Math.min(...corners.map(c => c[i]))); p.whi = [0, 1, 2].map(i => Math.max(...corners.map(c => c[i])));
  // sample points inside the part
  p.samples = [];
  for (const s of p.solids) {
    if (s.cells) {
      const { xs, ys, get, dz = 0 } = s.cells;
      for (let i = 0; i < xs.length - 1; i++) for (let j = 0; j < ys.length - 1; j++) {
        const c = get(i, j); if (!c) continue;
        const z = (c[0] + c[1]) / 2 + dz;
        for (const [fx, fy] of [[0.5, 0.5], [0.15, 0.15], [0.85, 0.85], [0.15, 0.85], [0.85, 0.15]])
          p.samples.push(toWorld(p, [xs[i] + fx * (xs[i + 1] - xs[i]), ys[j] + fy * (ys[j + 1] - ys[j]), z]));
      }
    } else {
      const [a, b] = bbox(s.tris);
      for (let k = 0; k < 200; k++) { const q = a.map((v, i) => v + (b[i] - v) * ((k * [0.618, 0.414, 0.732][i]) % 1)); if (s.inside(q)) p.samples.push(toWorld(p, q)); }
    }
  }
}
for (let i = 0; i < parts.length; i++) for (let j = i + 1; j < parts.length; j++) {
  const A = parts[i], B = parts[j];
  if ([0, 1, 2].some(k => A.whi[k] <= B.wlo[k] + 0.01 || B.whi[k] <= A.wlo[k] + 0.01)) continue;
  const hit = (X, Y) => X.samples.find(w => { const q = toLocal(Y, w); return Y.solids.some(s => insideSolid(s, q)); });
  const h = hit(A, B) || hit(B, A);
  if (h) problems.push(`${A.code} and ${B.code} overlap near ${h.map(v => v.toFixed(1)).join(', ')} mm`);
}

// ── files ─────────────────────────────────────────────────────────────────────────────────────────────────────────
export { parts, problems };
if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const check = process.argv.includes('--check');
  if (problems.length) { console.error('Print kit problems:\n  ' + problems.join('\n  ')); process.exit(1); }
  if (check) { console.log(`Print kit: ${parts.length} parts, all closed, all fit ${KIT.maxXY} × ${KIT.maxXY} × ${KIT.maxZ} mm, none overlap`); process.exit(0); }
  for (const d of ['stl', 'plates']) { if (existsSync(join(HERE, d))) rmSync(join(HERE, d), { recursive: true }); mkdirSync(join(HERE, d)); }
  for (const p of parts) writeFileSync(join(HERE, 'stl', `${p.code}.stl`), stl(p.code, p.tris));
  // plates: shelf-pack each floor's parts onto 200 mm squares
  const plates = [];
  for (const layer of ['G', 'F', 'T', 'R']) {
    const items = parts.filter(p => p.layer === layer).sort((a, b) => b.size[1] - a.size[1] || b.size[0] - a.size[0]);
    let plate = null, x = 0, y = 0, rowH = 0;
    for (const it of items) {
      const [w, h] = it.size, gap = 4;
      if (!plate || x + w > KIT.plate) { x = 0; y += rowH + (plate ? gap : 0); rowH = 0; }
      if (!plate || y + h > KIT.plate) { plate = { layer, items: [] }; plates.push(plate); x = 0; y = 0; rowH = 0; }
      plate.items.push({ name: it.code, tris: it.tris, at: [x + 10, y + 10] });
      x += w + gap; rowH = Math.max(rowH, h);
    }
  }
  const counts = {};
  for (const pl of plates) {
    counts[pl.layer] = (counts[pl.layer] || 0) + 1;
    pl.name = `plate-${pl.layer}${counts[pl.layer]}.3mf`;
    writeFileSync(join(HERE, 'plates', pl.name), threeMF(pl.items));
  }
  // the assembled kit for Blender: kit X east, Y north, Z up (mm) -> glTF x, y up, -z north (metres)
  const COL = { tile: [0.76, 0.75, 0.73], wall: [0.93, 0.88, 0.78], parapet: [0.93, 0.88, 0.78] };
  writeFileSync(join(HERE, 'first-home-kit.glb'), glb(parts.map(p => ({
    name: `${p.code} ${p.kind}`, material: p.kind, color: p.color ?? COL[p.kind],
    tris: p.tris.map(t => t.map(q => { const w = toWorld(p, q); return [w[0] / 1000, w[2] / 1000, -w[1] / 1000]; })),
  }))));
  writeAssembly(plates);
  console.log(`Print kit: ${parts.length} parts, ${plates.length} plates -> print-kit/`);
}

function writeAssembly(plates) {
  const layers = [
    ['G', 'Ground floor', 'Lay the plinth tiles out (G-B, north row first, west to east) and press their tabs together. Set the steps (G-K) against the plinth\'s edges. Stand each wall panel (G-W) in its groove; panels at a corner butt into the panel that runs on through. Push the pillars (G-P) into their sockets, set the stair block (G-S01) in the stair hall, then lay the side veranda canopy (G-C) on its pillars.'],
    ['F', 'First floor', 'Lay the first-floor tiles (F-F) over the ground-floor walls so their tops go into the grooves underneath, then the walls (F-W), the balcony parapets (F-R), the balcony pillar (F-P01) and the second stair block (F-S01), which sits on the first one\'s top landings.'],
    ['T', 'Terrace', 'Lay the terrace tiles (T-F) over the first-floor walls, then the stair room and service room walls (T-W) and the parapets round the open terrace (T-R).'],
    ['R', 'Roof of the front block', 'Lay the roof tiles (R-F) over the terrace walls, then set the tank (R-T01) at the north end and the three solar rows (R-V) south of it. These last parts have no sockets: a dot of glue holds them.'],
  ];
  let md = `# First Home print kit\n\nGenerated by \`build-kit.mjs\` from \`plan.js\` (run \`npm run kit:first-home\`). Change the plan and run it again for a new kit.\n\n`;
  md += `- **Scale 1:50.** The house is about ${(parts.reduce((m, p) => Math.max(m, p.whi[0]), 0) - parts.reduce((m, p) => Math.min(m, p.wlo[0]), 1e9)).toFixed(0)} × ${(parts.reduce((m, p) => Math.max(m, p.whi[1]), 0) - parts.reduce((m, p) => Math.min(m, p.wlo[1]), 1e9)).toFixed(0)} mm and ${(parts.reduce((m, p) => Math.max(m, p.whi[2]), 0)).toFixed(0)} mm tall with the tank.\n`;
  md += `- **${parts.length} parts**, every one inside ${KIT.maxXY} × ${KIT.maxXY} × ${KIT.maxZ} mm, on ${plates.length} plates of ${KIT.plate} mm.\n`;
  md += `- **How they join:** slab tiles lock with T-shaped tabs; each wall panel stands in a ${KIT.groove} mm groove in the slab under it and its top goes into a groove under the slab above; pillars stand in square sockets. Nothing needs glue except the tank and the solar rows.\n`;
  md += `- **Fit:** ${KIT.fit} mm of play everywhere (\`KIT.fit\` in build-kit.mjs). If parts are tight on your printer, raise it to 0.3 and run the script again.\n`;
  md += `- **Printing:** PLA, 0.2 mm layers, 15% infill, no supports. Print the parts the way the files lie: wall panels flat on their face, tiles with the top up (the grooves underneath bridge 5 mm). The 3MF plates in \`plates/\` are laid out that way.\n`;
  md += `- **Blender:** open \`first-home-kit.glb\` (File > Import > glTF). It is the assembled kit in metres at print size, one named object per part. The STLs are in millimetres; if you import one into Blender, set the import scale to 0.001.\n`;
  md += `- **Left out:** furniture, door leaves, window grills, stair and balcony rails, the thinnais and the farm (a farm kit can follow). The codes are in the file names and on the drawings below, not printed on the parts.\n\n`;
  md += `Codes: the first letter is the floor (G ground, F first, T terrace, R roof), then B plinth tile, F floor tile, C canopy, K steps, W wall, R parapet, P pillar, S stair, T tank, V solar row.\n\n`;
  for (const [L, title, how] of layers) {
    md += `## ${title}\n\n${how}\n\n![${title} layout](assembly-${L}.svg)\n\n| Code | What | Size (mm) |\n|---|---|---|\n`;
    for (const p of parts.filter(p => p.layer === L)) md += `| ${p.code} | ${p.desc} | ${p.size.map(v => v.toFixed(1)).join(' × ')} |\n`;
    md += '\n';
    writeFileSync(join(HERE, `assembly-${L}.svg`), svg(parts.filter(p => p.layer === L), title));
  }
  md += `## Plates\n\n| Plate | Parts |\n|---|---|\n`;
  for (const pl of plates) md += `| ${pl.name} | ${pl.items.map(i => i.name).join(', ')} |\n`;
  writeFileSync(join(HERE, 'ASSEMBLY.md'), md);
}

function svg(list, title) {
  const all = parts;
  const X0 = Math.min(...all.map(p => p.wlo[0])) - 6, X1 = Math.max(...all.map(p => p.whi[0])) + 6;
  const Y0 = Math.min(...all.map(p => p.wlo[1])) - 6, Y1 = Math.max(...all.map(p => p.whi[1])) + 6;
  const W = X1 - X0, H = Y1 - Y0;
  const tx = x => (x - X0).toFixed(2), ty = y => (Y1 - y).toFixed(2);
  let body = '';
  const fill = { tile: '#d9d6d0', wall: '#b0a48c', parapet: '#c9bfa8', pillar: '#6d655e', stair: '#9a9aa0', steps: '#2b2b30', tank: '#222', solar: '#2d4b8a' };
  const order = ['tile', 'steps', 'stair', 'wall', 'parapet', 'pillar', 'tank', 'solar'];
  for (const kind of order) for (const p of list.filter(q => q.kind === kind)) {
    if (p.kind === 'tile') {
      const s = p.solids[0].cells;
      for (let i = 0; i < s.xs.length - 1; i++) for (let j = 0; j < s.ys.length - 1; j++) {
        if (!s.get(i, j)) continue;
        const a = toWorld(p, [s.xs[i], s.ys[j], 0]), b = toWorld(p, [s.xs[i + 1], s.ys[j + 1], 0]);
        body += `<rect x="${tx(Math.min(a[0], b[0]))}" y="${ty(Math.max(a[1], b[1]))}" width="${Math.abs(b[0] - a[0]).toFixed(2)}" height="${Math.abs(b[1] - a[1]).toFixed(2)}" fill="${fill.tile}"/>`;
      }
    } else body += `<rect x="${tx(p.wlo[0])}" y="${ty(p.whi[1])}" width="${(p.whi[0] - p.wlo[0]).toFixed(2)}" height="${(p.whi[1] - p.wlo[1]).toFixed(2)}" fill="${fill[p.kind]}" stroke="#fff" stroke-width="0.2"/>`;
  }
  for (const p of list) {
    const cx = (p.wlo[0] + p.whi[0]) / 2, cy = (p.wlo[1] + p.whi[1]) / 2;
    const vert = p.kind !== 'tile' && (p.whi[1] - p.wlo[1]) > 2.5 * (p.whi[0] - p.wlo[0]);
    const fs = p.kind === 'tile' ? 5 : 2.6;
    const color = ['steps', 'tank', 'solar', 'pillar'].includes(p.kind) ? '#c00' : p.kind === 'tile' ? '#555' : '#111';
    body += `<text x="${tx(cx)}" y="${ty(cy)}" font-size="${fs}" font-family="sans-serif" text-anchor="middle" dominant-baseline="middle" fill="${color}"${vert ? ` transform="rotate(-90 ${tx(cx)} ${ty(cy)})"` : ''}>${p.code}</text>`;
  }
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 -12 ${W.toFixed(1)} ${(H + 12).toFixed(1)}" width="${(W * 3).toFixed(0)}" height="${((H + 12) * 3).toFixed(0)}">` +
    `<rect x="0" y="-12" width="${W.toFixed(1)}" height="${(H + 12).toFixed(1)}" fill="#fff"/>` +
    `<text x="3" y="-5" font-size="5" font-family="sans-serif" fill="#222">First Home print kit: ${title} (north up, road on the right, 1:50)</text>${body}</svg>`;
}
