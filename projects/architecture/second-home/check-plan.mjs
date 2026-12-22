// Rule check for the Second Home — run: node projects/architecture/second-home/check-plan.mjs
// Fails loudly if the Second Home stops being the First Home duplicated and extended (every First Home room and fitting
// still there on the same coordinates), the plot or a room is wrong, the farm breaks its own rules (whole-plot Vastu, the
// gates, space per animal, distances from the house, the water and the bees, the roads reaching the gates), or BUDGET.md
// is stale. Animal numbers and every spacing figure are my planning figures (PLAN.md), not a code.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import * as P from './plan.js';
import * as F from '../first-home/plan.js';
import * as B from './budget.js';

const { ROOMS, roomById, PLOT, HOME, BLOCK, FARM, HERD } = P;
const overlap = ([a, b, c, d], [e, f, g, h]) => Math.max(0, Math.min(c, g) - Math.max(a, e)) * Math.max(0, Math.min(d, h) - Math.max(b, f));
const inside = (q, box) => Math.abs(overlap(q, box) - overlap(q, q)) < 1e-9;
const area = id => roomById[id].rects.reduce((s, [a, b, c, d]) => s + (c - a) * (d - b), 0);
// distance between two rects (0 when they touch or overlap)
const gap = ([a, b, c, d], [e, f, g, h]) => Math.hypot(Math.max(0, e - c, a - g), Math.max(0, f - d, b - h));
const pt = (x, y) => [x, y, x, y];
const within = (x, y, [a, b, c, d]) => x >= a && x <= c && y >= b && y <= d;
const box = id => { const rs = roomById[id].rects; return [Math.min(...rs.map(r => r[0])), Math.min(...rs.map(r => r[1])), Math.max(...rs.map(r => r[2])), Math.max(...rs.map(r => r[3]))]; };
const [X0, Y0, X1, Y1] = PLOT, MX = (X0 + X1) / 2, MY = (Y0 + Y1) / 2;
const quad = (x, y) => (x >= MX ? 'N' : 'S') + (y >= MY ? 'E' : 'W');

// 1. The First Home, duplicated: every room, door, window and fitting of the First Home is here unchanged.
for (const r of F.ROOMS) assert.deepEqual(roomById[r.id]?.rects, r.rects, `the First Home's ${r.id} moved or is missing`);
const key = o => JSON.stringify(o);
const here = new Set(P.FURNITURE.map(key));
assert.ok(F.FURNITURE.every(f => here.has(key(f))), 'a First Home fitting was changed or dropped');
for (const [a, b] of [[F.DOORS, P.DOORS], [F.WINDOWS, P.WINDOWS]]) assert.ok(a.every(o => b.some(p => key(p) === key(o))), 'a First Home door or window was changed');
assert.deepEqual(BLOCK, F.BLOCK, 'the house block changed');

// 2. The plot: 2 acres, the First Home's old plot in its south-west corner, roads on the north and east.
const acres = (X1 - X0) * (Y1 - Y0) / 43560;
assert.ok(Math.abs(acres - 2) < 0.01, `the plot is ${acres.toFixed(2)} acres, not 2`);
assert.deepEqual(HOME, F.PLOT, 'the home compound is not the First Home\'s old plot');
assert.ok(HOME[0] === X0 && HOME[1] === Y0, 'the home compound is not in the plot\'s south-west corner');
for (const lv of [0]) {
  const rects = ROOMS.filter(r => r.level === lv).flatMap(r => r.rects.map(q => ({ id: r.id, q })));
  for (let i = 0; i < rects.length; i++) for (let j = i + 1; j < rects.length; j++)
    assert.ok(overlap(rects[i].q, rects[j].q) < 1e-9, `overlap: ${rects[i].id} / ${rects[j].id}`);
  for (const { id, q } of rects) assert.ok(inside(q, PLOT), `${id} sticks out of the plot`);
}
const NEW = ROOMS.filter(r => !F.ROOMS.some(o => o.id === r.id));
for (const r of NEW) for (const q of r.rects) assert.ok(overlap(q, HOME) < 1e-9, `${r.id} is inside the home compound`);
for (const f of P.FURNITURE.filter(f => f.level === 0)) assert.ok(f.x >= X0 && f.x <= X1 && f.y >= Y0 && f.y <= Y1, `${f.t} at (${f.x}, ${f.y}) is outside the plot`);

// 3. Whole-plot Vastu: the house in the south-west, the cattle and goats in the north-west, water (the pond, the farm
// borewell) in the north-east, the centre open, no pit or pond in the south-west quadrant outside the First Home as it was.
assert.equal(quad((BLOCK[0] + BLOCK[2]) / 2, (BLOCK[1] + BLOCK[3]) / 2), 'SW', 'the house is not in the south-west');
for (const id of ['dairy_shed', 'goat_shed2', 'dairy_store']) { const [a, b, c, d] = box(id); assert.equal(quad((a + c) / 2, (b + d) / 2), 'NW', `${id} is not in the north-west`); }
assert.equal(quad(FARM.pond.x, FARM.pond.y), 'NE', 'the farm pond is not in the north-east');
assert.equal(quad(FARM.borewell2.x, FARM.borewell2.y), 'NE', 'the farm borewell is not in the north-east');
assert.ok(within(MX, MY, roomById.brahmasthan.rects[0]), 'the Brahmasthan clearing is not on the plot\'s centre');
const NEW_TREES = P.PLANTING.slice(F.PLANTING.length);
for (const t of NEW_TREES) {
  assert.ok(!within(t.x, t.y, roomById.brahmasthan.rects[0]), `${t.name} at (${t.x}, ${t.y}) is in the Brahmasthan`);
  if (t.cls === 'L') assert.notEqual(quad(t.x, t.y), 'NE', `tall ${t.name} at (${t.x}, ${t.y}) in the north-east`);
  const okRooms = ['forest_main', 'forest_west', 'fodder_n', 'forage_ne', 'dairy_paddock', 'goat_run2', 'chicken_run'];
  assert.ok(okRooms.some(id => roomById[id].rects.some(q => within(t.x, t.y, q))), `${t.name} at (${t.x}, ${t.y}) is not in the food forest, orchard or fodder`);
  assert.ok(!P.ROADS.some(r => gap(pt(t.x, t.y), r.rect) < Math.min(t.r, 3)), `${t.name} at (${t.x}, ${t.y}) stands on a road`);
}
for (const [x, y] of [[FARM.biogas2.x, FARM.biogas2.y], [FARM.pond.x, FARM.pond.y]]) assert.notEqual(quad(x, y), 'SW', 'a pit or pond in the south-west');
// gates on good padas: east wall counted from the north, north wall from the west
const padE = P.padaOf('h', (P.GATE.a + P.GATE.b) / 2), padN = P.padaOf('v', (P.EXTRA_GATES[0].a + P.EXTRA_GATES[0].b) / 2);
assert.ok([3, 4].includes(padE), `the main gate is in pada ${padE} of the east wall (want Jayanta 3 or Mahendra 4)`);
assert.ok([3, 4, 5].includes(padN), `the farm gate is in pada ${padN} of the north wall (want Mukhya, Bhallata or Soma)`);
assert.ok(P.compoundWalls().every(w => !(w.axis === 'h' && w.c === Y1 && w.a < P.GATE.b && w.b > P.GATE.a)), 'the wall closes the main gate');
assert.ok(P.compoundWalls().every(w => !(w.axis === 'v' && w.c === X1 && w.a < P.EXTRA_GATES[0].b && w.b > P.EXTRA_GATES[0].a)), 'the wall closes the farm gate');

// 4. Roads: the drive reaches the main gate, the approach the home gate, the farm road the farm gate; the road net is joined.
const R = Object.fromEntries(P.ROADS.map(r => [r.id, r.rect]));
assert.ok(R.drive[3] >= Y1 - 0.5 && R.drive[0] >= P.GATE.a && R.drive[2] <= P.GATE.b, 'the drive does not reach the main gate');
assert.ok(R.farm_road[2] >= X1 - 0.5 && R.farm_road[1] >= P.EXTRA_GATES[0].a && R.farm_road[3] <= P.EXTRA_GATES[0].b, 'the farm road does not reach the farm gate');
assert.ok(gap(R.home_link, R.approach) < 1e-9 && R.home_link[0] >= P.HOME_GATE.a && R.home_link[2] <= P.HOME_GATE.b, 'the approach does not reach the home gate');
const seen = new Set(['drive']), queue = ['drive'];
while (queue.length) { const a = queue.shift(); for (const b of Object.keys(R)) if (!seen.has(b) && gap(R[a], R[b]) < 1e-9) { seen.add(b); queue.push(b); } }
assert.equal(seen.size, P.ROADS.length, `roads not joined: ${Object.keys(R).filter(k => !seen.has(k)).join(', ')}`);
for (const id of ['dairy_paddock', 'goat_run2', 'hay_shed', 'biogas_yard']) assert.ok(gap(box(id), R.yard_path) < 3, `${id} is not on the animal yard path`);
assert.ok(gap(box('chicken_run'), R.poultry_path) < 1e-9, 'the chicken run is not on the poultry path');
for (const r of P.ROADS) for (const q of ROOMS.filter(o => o.level === 0).flatMap(o => o.rects.map(rr => ({ id: o.id, rr }))))
  assert.ok(overlap(r.rect, q.rr) < 1e-9, `${r.id} runs through ${q.id}`);

// 5. Space per animal (my planning minimums: a cow 40 sq.ft, a calf or young goat counted as half and a third, a goat 12,
// a chicken 3 indoors and 20 in the run, a duck 4).
const per = (id, head) => area(id) / head;
assert.ok(per('dairy_shed', HERD.cows.n + HERD.cows.young / 2) >= HERD.cows.perHead, 'the dairy shed is too small');
assert.ok(per('goat_shed2', HERD.goats.n + HERD.goats.young / 3) >= HERD.goats.perHead, 'the goat shed is too small');
assert.ok(per('chicken_house', HERD.chickens.n) >= HERD.chickens.perHead, 'the chicken house is too small');
assert.ok(per('chicken_run', HERD.chickens.n) >= HERD.chickens.runPerHead, 'the chicken run is too small');
assert.ok(per('duck_house', HERD.ducks.n) >= HERD.ducks.perHead, 'the duck house is too small');
assert.equal(P.FURNITURE.filter(f => f.t === 'beeBox').length - F.FURNITURE.filter(f => f.t === 'beeBox').length, HERD.bees.indian + HERD.bees.stingless, 'bee boxes do not match the herd');

// 6. Distances (feet): the new animal sheds and runs 60' or more from the house, the play area and the kinaru's well
// head; every water source (kinaru, both borewells) 49' (15 m) or more from every shed, run and pit; the apiary 50' or
// more from the animals, the house, the play area and the drives, and 30' or more from the road walls; the duck house by the pond.
const ANIMAL = ['dairy_shed', 'dairy_paddock', 'goat_shed2', 'goat_run2', 'chicken_house', 'chicken_run', 'duck_house', 'duck_run', 'biogas_yard'];
const houseBox = [BLOCK[0] - 8, BLOCK[1] - 12, BLOCK[2], 50.625];    // the house with its veranda, laundry court and portico steps
for (const id of ANIMAL) {
  assert.ok(gap(box(id), houseBox) >= 60, `${id} is ${gap(box(id), houseBox).toFixed(0)}' from the house`);
  assert.ok(gap(box(id), roomById.play_area.rects[0]) >= 60, `${id} is too near the play area`);
}
const WATER = [[F.FARM.kinaru.x, F.FARM.kinaru.y, 'kinaru'], [F.FARM.borewell.x, F.FARM.borewell.y, 'borewell'], [FARM.borewell2.x, FARM.borewell2.y, 'farm borewell']];
const PITS = [[FARM.biogas2.x, FARM.biogas2.y, 'biogas plant'], [F.FARM.septic.x, F.FARM.septic.y, 'septic tank'], [F.FARM.wSeptic.x, F.FARM.wSeptic.y, 'worker septic tank']];
for (const [wx, wy, wn] of WATER) {
  for (const id of ANIMAL) assert.ok(gap(pt(wx, wy), box(id)) >= 49, `the ${wn} is within 15 m of ${id}`);
  for (const [px, py, pn] of PITS) assert.ok(Math.hypot(wx - px, wy - py) >= 49, `the ${wn} is within 15 m of the ${pn}`);
}
const api = roomById.apiary.rects[0];
for (const id of ANIMAL) assert.ok(gap(api, box(id)) >= 50, `the apiary is within 50' of ${id}`);
for (const [id, r] of [['house', houseBox], ['play area', roomById.play_area.rects[0]], ['drive', R.drive], ['approach', R.approach]]) assert.ok(gap(api, r) >= 50, `the apiary is within 50' of the ${id}`);
assert.ok(Y1 - api[3] >= 30, 'the apiary is within 30\' of the east road wall');
assert.ok(gap(box('duck_house'), box('farm_pond')) <= 30, 'the duck house is not by the pond');

// 7. The loops (PLAN.md 4): the biogas plant big enough for the dairy's dung (50 kg a day for a 2 m³ fixed-dome plant,
// 75 kg for 3 m³: 25 kg a m³), the rain tank clear of the roads and the rooms, every rain roof a real shed.
assert.ok(FARM.biogas2.m3 * 25 >= 75, `a ${FARM.biogas2.m3} m³ biogas plant is too small for 75 kg of dung a day`);
const RT = FARM.rainTank2, rainBox = [RT.x - RT.w / 2, RT.y - RT.d / 2, RT.x + RT.w / 2, RT.y + RT.d / 2];
assert.ok(Math.abs(RT.w * RT.d * RT.depth * 28.3168 - RT.litres) / RT.litres < 0.05, 'the rain tank\'s size does not give its litres');
for (const r of P.ROADS) assert.ok(overlap(rainBox, r.rect) < 1e-9, `the rain tank is under ${r.id}`);
for (const r of ROOMS.filter(o => o.level === 0)) for (const q of r.rects) assert.ok(overlap(rainBox, q) < 1e-9, `the rain tank is under ${r.id}`);
assert.ok(FARM.rainRoofs.every(id => roomById[id]), 'a rain roof is not a room');
// shade: a tree in the paddock, the goat run and the chicken run, bananas in the duck run; every new tree clear of the
// farm sheds' floors and the pits by its root class (P.CLEARANCE)
const inRoom = (o, id) => roomById[id].rects.some(q => within(o.x, o.y, q));
for (const id of ['dairy_paddock', 'goat_run2', 'chicken_run']) assert.ok(NEW_TREES.some(t => inRoom(t, id)), `no shade tree in ${id}`);
assert.ok(P.FURNITURE.some(f => f.t === 'banana' && inRoom(f, 'duck_run')), 'no shade in the duck run');
const SHEDS = ['dairy_shed', 'dairy_store', 'hay_shed', 'goat_shed2', 'chicken_house', 'duck_house'];
for (const t of NEW_TREES) {
  const c = P.CLEARANCE[t.cls], at = `${t.name} at (${t.x}, ${t.y})`;
  for (const id of SHEDS) assert.ok(gap(pt(t.x, t.y), box(id)) >= c.plinth, `${at} is within ${c.plinth}' of ${id}`);
  assert.ok(Math.hypot(t.x - FARM.biogas2.x, t.y - FARM.biogas2.y) - FARM.biogas2.r >= c.pit, `${at} is within ${c.pit}' of the biogas plant`);
  assert.ok(gap(pt(t.x, t.y), rainBox) >= c.pit, `${at} is within ${c.pit}' of the rain tank`);
}

// 8. Fodder and the budget.
assert.ok(B.FODDER.share[0] >= 20, `the plot grows only ${B.FODDER.share[0]}% of the green fodder`);
assert.equal(readFileSync(new URL('./BUDGET.md', import.meta.url), 'utf8'), B.budgetMarkdown() + '\n', 'BUDGET.md is stale: run npm run budget:second-home');

const septicQuad = quad(F.FARM.septic.x, F.FARM.septic.y);
console.log(`✓ Second Home: the First Home (${F.ROOMS.length} rooms, ${F.FURNITURE.length} fittings) unchanged in the south-west of a ${acres.toFixed(2)}-acre plot; ${NEW.length} new farm rooms, ${NEW_TREES.length} new trees and palms, ${P.ROADS.length} road pieces`);
console.log(`  gates: main on the east wall pada ${padE}, farm on the north wall pada ${padN}; herd ${HERD.cows.n} cows, ${HERD.goats.n} goats, ${HERD.chickens.n} chickens, ${HERD.ducks.n} ducks, ${HERD.bees.indian + HERD.bees.stingless} bee boxes (plus the First Home's own)`);
console.log(`  fodder ${B.FODDER.grown.join('–')} t a year against ${B.FODDER.need} t needed (${B.FODDER.share.join('–')}%); budget ₹${B.ALL.join('–')} lakh all in, ₹${B.EXTENSION.join('–')} lakh for the extension; farm net ₹${B.NET.net.join(' to ')} lakh a year (middle ₹${B.NET.middle} lakh)`);
console.log(`  loops: ${FARM.biogas2.m3} m³ biogas; the shed roofs' rain about ${B.RAIN.m3} m³ a year (${B.RAIN.share.join('–')}% of the animals' water); ${B.AREAS.azollaBeds} azolla beds; silage in the hay shed; ${B.AREAS.shadeTrees.length} shade trees in the yards`);
if (septicQuad === 'SW') console.log('  note: the First Home\'s house septic tank stays where it was, in the plot\'s south-west quadrant (no room for it in the home compound\'s north-west without moving a First Home shed; PLAN.md 7)');
