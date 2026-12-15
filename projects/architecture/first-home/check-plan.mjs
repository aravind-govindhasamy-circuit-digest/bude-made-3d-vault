// Rule check for the First Home — run: node projects/architecture/first-home/check-plan.mjs
// Fails loudly if the house breaks the brief (one storey, a service room on the terrace, bare), a room drops below an
// NBC 2016 minimum, a room cannot be reached, the outer space stops matching the Compact Duplex Lite's, or the
// generated SERVICES.md and BUDGET.md are stale. Prints the room schedule and the budget.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import * as P from './plan.js';
import * as L from '../compact-duplex-lite/plan.js';
import * as S from './services.js';
import * as B from './budget.js';

const { ROOMS, roomById, LEVELS, BLOCK, PLOT } = P;
const overlap = ([a, b, c, d], [e, f, g, h]) => Math.max(0, Math.min(c, g) - Math.max(a, e)) * Math.max(0, Math.min(d, h) - Math.max(b, f));
const house = ROOMS.filter(r => !r.outer);
const m2 = r => P.roomArea(r) * 0.09290304, m = ft => ft * 0.3048;

// 1. Per level: no overlaps; the ground floor inside the plot, the terrace inside the house's block.
for (const { id: lv, block } of LEVELS) {
  const rects = ROOMS.filter(r => r.level === lv).flatMap(r => r.rects.map(q => ({ id: r.id, q })));
  for (let i = 0; i < rects.length; i++) for (let j = i + 1; j < rects.length; j++)
    assert.ok(overlap(rects[i].q, rects[j].q) < 1e-9, `level ${lv} overlap: ${rects[i].id} / ${rects[j].id}`);
  for (const { id, q } of rects) assert.ok(Math.abs(overlap(q, block) - overlap(q, q)) < 1e-9, `${id} sticks out of level ${lv}`);
}

// 2. The brief: one storey of indoor rooms inside the block, and on the terrace only the stair cabin and a service room.
assert.equal(LEVELS.length, 2, 'ground floor and terrace only');
for (const r of house.filter(r => r.level === 0 && !r.outdoor)) for (const q of r.rects)
  assert.ok(Math.abs(overlap(q, BLOCK) - overlap(q, q)) < 1e-9, `${r.id} is outside the house`);
assert.deepEqual(ROOMS.filter(r => r.level === 1 && !r.outdoor).map(r => r.id).sort(), ['service_room', 'stair_roof'], 'terrace: stair cabin + service room');
assert.equal(B.AREAS.ground, (BLOCK[2] - BLOCK[0]) * (BLOCK[3] - BLOCK[1]), 'the ground-floor rooms fill the house block');

// 3. NBC 2016 (Part 3, residential): one habitable room ≥ 9.5 m², the others ≥ 7.5 m², 2.4 m / 2.1 m wide;
// kitchen ≥ 5 m², 1.8 m wide; bath with a WC ≥ 2.8 m², 1.2 m wide; room height ≥ 2.75 m.
const min = { master_bed: [9.5, 2.4], bed2: [7.5, 2.1], living: [7.5, 2.1], dining: [7.5, 2.1], kitchen: [5, 1.8], master_bath: [2.8, 1.2], common_bath: [2.8, 1.2] };
for (const [id, [area, width]] of Object.entries(min)) {
  const r = roomById[id], { w, d } = P.roomSize(r);
  assert.ok(m2(r) >= area, `${id}: ${m2(r).toFixed(2)} m² is under ${area} m²`);
  assert.ok(m(Math.min(w, d)) >= width, `${id}: ${m(Math.min(w, d)).toFixed(2)} m wide, under ${width} m`);
}
assert.ok(m(P.WALL_H) >= 2.75, 'room height under 2.75 m');
// stair: riser ≤ 190 mm, tread ≥ 250 mm, and the flights climb one storey
assert.ok(m(P.STAIR.riser) <= 0.19 && m(P.STAIR.tread) >= 0.25, 'stair riser or tread out of NBC range');
const climb = LEVELS[1].ffl - LEVELS[0].ffl, risers = Math.round(climb / P.STAIR.riser);
assert.ok(Math.abs(risers * P.STAIR.riser - climb) < 0.05, `stair: ${risers} risers of ${P.STAIR.riser}' do not make ${climb}'`);

// 4. Every door and window sits on a wall; every indoor room of the house is reached from the main door.
for (const o of [...P.DOORS, ...P.WINDOWS]) assert.ok(P.openingSpan(o), `opening off any wall at (${o.x}, ${o.y}), level ${o.level ?? 0}`);
const seen = new Set(['living']), queue = ['living'];
while (queue.length) for (const n of P.access(queue.shift())) if (!seen.has(n) && roomById[n] && !roomById[n].outer) { seen.add(n); queue.push(n); }
for (const r of house.filter(r => !r.outdoor && r.id !== 'living')) assert.ok(seen.has(r.id), `${r.id} cannot be reached from the main door`);
assert.equal(P.DOORS.filter(d => d.level === 0 && P.doorRooms(d).length === 1 && !roomById[P.doorRooms(d)[0]].outer).length, 0, 'a door opens straight outside without a sit-out or yard');
const outside = P.DOORS.filter(d => (d.level ?? 0) === 0 && P.doorRooms(d).some(id => roomById[id].outdoor && !roomById[id].outer));
assert.equal(outside.length, 2, 'two doors to the outside: the main door and the service door');

// 5. Wet rooms: the two baths share one wall (one stack); no bath beside or above the kitchen or the pooja.
assert.ok(P.neighbours('master_bath').includes('common_bath'), 'the baths do not share a wall');
for (const k of ['kitchen', 'pooja']) for (const b of ['master_bath', 'common_bath', 'service_room']) {
  assert.ok(!P.neighbours(k).includes(b), `${k} shares a wall with ${b}`);
  assert.ok(!P.roomsBelow(b).includes(k), `${b} sits above ${k}`);
}

// 6. Bare: inside the house only what is built in.
const BUILT_IN = new Set(['counter', 'altar', 'shower', 'wc', 'basinCounter', 'washArea', 'doormat', 'cover']);
const inHouse = f => house.some(r => r.level === (f.level ?? 0) && r.rects.some(([a, b, c, d]) => f.x >= a && f.x <= c && f.y >= b && f.y <= d));
for (const f of P.FURNITURE.filter(inHouse)) assert.ok(BUILT_IN.has(f.t), `${f.t} is loose furniture in a bare house`);

// 7. The outer space is the Compact Duplex Lite's: same plot and gate, its outdoor rooms and outbuildings unchanged,
// every one of its trees, palms and hedges, the same compound wall; the house clear of the trees' root zones.
assert.deepEqual(PLOT, L.PLOT, 'plot differs from the Lite');
assert.deepEqual(P.GATE, L.GATE, 'gate differs from the Lite');
for (const id of P.OUTER) {
  const mine = roomById[id === 'yard' ? 'open_yard' : id];
  assert.ok(mine, `${id} is missing from the outer space`); assert.deepEqual(mine.rects, L.roomById[id].rects, `${id} moved`);
}
const trees = P.FURNITURE.filter(f => f.t === 'tree' || f.t === 'bush');
for (const p of L.PLANTING) assert.ok(trees.some(f => f.x === p.x && f.y === p.y), `${p.name} at (${p.x}, ${p.y}) is missing`);
assert.deepEqual(P.SITE.palms, L.SITE.palms, 'palms differ'); assert.equal(P.FURNITURE.filter(f => f.t === 'hedge').length, L.HEDGES.length, 'hedges differ');
const cw = w => w.map(({ axis, c, a, b }) => `${axis}${c}:${a}-${b}`).sort();
assert.deepEqual(cw(P.compoundWalls()), cw(L.compoundWalls()), 'compound wall differs from the Lite');
const plinth = P.SITE.plinths[0];
const gap = (x, y) => Math.hypot(Math.max(plinth[0] - x, 0, x - plinth[2]), Math.max(plinth[1] - y, 0, y - plinth[3]));
for (const p of L.PLANTING) assert.ok(gap(p.x, p.y) >= L.CLEARANCE[p.cls].plinth, `${p.name} is ${gap(p.x, p.y).toFixed(1)}' from the house, needs ${L.CLEARANCE[p.cls].plinth}'`);

// 8. Services: the house's fittings only, one DB with the away switch, SERVICES.md current.
assert.equal(S.FIXTURES.length, 9, 'wet fittings in the house');
assert.ok(S.FIXTURES.every(f => roomById[f.room] && !roomById[f.room].outer), 'a fitting outside the house');
assert.ok(S.CIRCUITS.filter(c => c.always).map(c => c.id).join() === 'L3,P1', 'away switch keeps only L3 and P1');
for (const p of S.POINTS.filter(p => p.room)) assert.ok(roomById[p.room], `point in unknown room ${p.room}`);
const fresh = (file, text) => assert.equal(readFileSync(new URL(file, import.meta.url), 'utf8'), text + '\n', `${file} is stale: run its npm script`);
fresh('./SERVICES.md', S.servicesMarkdown());

// 9. Budget: parts add up, BUDGET.md current.
const add = ls => ls.reduce((t, x) => [t[0] + x[0], t[1] + x[1]], [0, 0]).map(v => Math.round(v * 10) / 10);
for (const p of B.PARTS) assert.deepEqual(add(p.lines.map(l => l[1])), p.total, `${p.part} subtotal`);
assert.deepEqual(add(B.PARTS.filter(p => !p.outer).map(p => p.total)), B.HOUSE, 'house total');
fresh('./BUDGET.md', B.budgetMarkdown());

// Schedule
console.log('First Home: rooms (clear size, m²)');
for (const r of house.filter(r => !r.outdoor)) { const { w, d } = P.roomSize(r); console.log(`  ${r.name.padEnd(16)} ${P.ftIn(w)} × ${P.ftIn(d)}  ${m2(r).toFixed(1)} m²`); }
console.log(`  built-up ${B.AREAS.ground} sq.ft ground + ${B.AREAS.roof} sq.ft terrace rooms; budget ₹${B.HOUSE.join('–')} lakh (house), ₹${B.BOTH.join('–')} lakh with the outer space`);
console.log('First Home: all checks pass');
