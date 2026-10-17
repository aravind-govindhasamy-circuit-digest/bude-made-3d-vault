// Rule check for plan.js — run: node projects/tropical-courtyard-villa/check-plan.mjs
// Fails loudly if the layout breaks one of the owner's rules; prints the room schedule.
import assert from 'node:assert/strict';
import * as P from './plan.js';

const { ROOMS, roomById } = P;
const indoor = ROOMS.filter(r => !r.outdoor);
const overlap = ([a, b, c, d], [e, f, g, h]) => Math.max(0, Math.min(c, g) - Math.max(a, e)) * Math.max(0, Math.min(d, h) - Math.max(b, f));

// 1. No two rects overlap, and the main block is tiled completely.
const rects = ROOMS.flatMap(r => r.rects.map(q => ({ id: r.id, q })));
for (let i = 0; i < rects.length; i++) for (let j = i + 1; j < rects.length; j++)
  assert.ok(overlap(rects[i].q, rects[j].q) < 1e-9, `overlap: ${rects[i].id} / ${rects[j].id}`);
const [X0, Y0, X1, Y1] = P.BLOCK;
const covered = rects.reduce((s, r) => s + overlap(r.q, P.BLOCK), 0);
assert.ok(Math.abs(covered - (X1 - X0) * (Y1 - Y0)) < 1e-6, `block not fully tiled (${covered})`);

// 2. Master bedroom is exactly 16'-0" x 16'-0" clear.
const mb = P.roomSize(roomById.master_bed);
assert.ok(Math.abs(mb.w - 16) < 1e-9 && Math.abs(mb.d - 16) < 1e-9, `master bed is ${mb.w} x ${mb.d}`);

// 3. Kitchen and pooja never share a boundary with any bathroom.
const baths = ['master_bath', 'bed2_bath', 'common_bath'];
for (const k of ['open_kitchen', 'closed_kitchen', 'pooja'])
  for (const b of baths) assert.ok(!P.neighbours(k).includes(b), `${k} touches ${b}`);

// 4. Both suites: wardrobe + the same 4-division bath (tub, wet, WC, dry) of equal depth.
const divisions = id => P.TAGS.filter(t => t.room === id).map(t => t.text.split(' · ')[1]).sort().join();
assert.equal(divisions('master_bath'), 'DRY,TUB,WC,WET');
assert.equal(divisions('bed2_bath'), divisions('master_bath'));
assert.equal(P.roomSize(roomById.bed2_bath).d, P.roomSize(roomById.master_bath).d);
for (const [bed, wr, bath] of [['master_bed', 'master_wardrobe', 'master_bath'], ['bed2_bed', 'bed2_wardrobe', 'bed2_bath']]) {
  assert.ok(P.access(bed).includes(wr), `${bed} has no door to ${wr}`);
  assert.ok(P.access(wr).includes(bath), `${wr} has no door to ${bath}`);
}

// 5. Every indoor room is reachable from the foyer; the dining opens straight onto the kitchen.
const seen = new Set(['foyer']), queue = ['foyer'];
while (queue.length) for (const n of P.access(queue.shift())) if (!seen.has(n)) { seen.add(n); queue.push(n); }
for (const r of indoor) assert.ok(seen.has(r.id), `${r.id} cannot be reached from the foyer`);
assert.ok(P.access('dining').includes('open_kitchen'), 'dining is not open to the kitchen');
assert.ok(P.access('closed_kitchen').includes('utility'), 'no direct kitchen → utility door');

// 6. Openings sit on real walls, and doors swing into a room they touch.
for (const d of P.DOORS) {
  const sp = P.openingSpan(d);
  assert.ok(sp && sp.iv.t > 0, `door at ${d.x},${d.y} is not on a wall`);
  if (d.into) assert.ok(P.doorRooms(d).includes(d.into), `door at ${d.x},${d.y} does not touch ${d.into}`);
}
for (const w of P.WINDOWS) {
  const sp = P.openingSpan(w);
  assert.ok(sp && sp.iv.t === P.T_EXT, `window at ${w.x},${w.y} is not on an outer wall`);
}
for (const id of ['master_bed', 'bed2_bed', 'family']) assert.ok(P.roomWindows(id).length, `${id} has no window`);

// 7. Wall pieces never collapse to nothing.
for (const p of P.wallPieces()) assert.ok(p.b > p.a && p.y1 > p.y0, 'degenerate wall piece');

// ---- schedule ----
const rows = ROOMS.map(r => {
  const s = P.roomSize(r), [x, y] = P.roomCentroid(r), z = P.vastuZone(x, y);
  return `| ${r.name} | ${r.group} | ${P.ftIn(s.w)} × ${P.ftIn(s.d)} | ${P.sqft(P.roomArea(r))} | ${z[0]} · ${z[1]} |`;
});
const carpet = indoor.reduce((s, r) => s + P.roomArea(r), 0);
console.log('| Room | Group | Clear size | sq.ft | Vastu zone |\n| --- | --- | --- | --- | --- |\n' + rows.join('\n'));
console.log(`\nCarpet area (indoor rooms): ${P.sqft(carpet)} sq.ft · ${P.sqm(carpet)} m²`);
console.log('All plan rules pass ✓');
