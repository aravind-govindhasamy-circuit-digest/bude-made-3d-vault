// Rule check for the First Home — run: node projects/architecture/first-home/check-plan.mjs
// Fails loudly if the house breaks the brief (G+1: a master suite upstairs with its walk-in between the bedroom and the
// bath, a window seat set inside the wall, a balcony; the compact U stair in a closed stair hall beside the portico, in front of the
// kitchen and inside the house's own wall line, the house, the stair and the portico making one rectangle; TV units
// with storage; the stair room and the service room as one block with solar on the terrace; a fitted house), a room drops below an
// NBC 2016 minimum, a room cannot be reached, the farm breaks the rules in FARM-PLAN.md section 10 (space per animal,
// distances from the house, the play area and the borewell, tree root clearances), or the generated SERVICES.md and
// BUDGET.md are stale. Prints the room schedule and the budget.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import * as P from './plan.js';
import * as S from './services.js';
import * as B from './budget.js';

const { ROOMS, roomById, LEVELS, BLOCK, PLOT } = P;
const overlap = ([a, b, c, d], [e, f, g, h]) => Math.max(0, Math.min(c, g) - Math.max(a, e)) * Math.max(0, Math.min(d, h) - Math.max(b, f));
const house = ROOMS.filter(r => !r.outer);
const m2 = r => P.roomArea(r) * 0.09290304, m = ft => ft * 0.3048;

// 1. Per level: no overlaps; the ground floor inside the plot, the upper floors inside their blocks.
for (const { id: lv, block } of LEVELS) {
  const rects = ROOMS.filter(r => r.level === lv).flatMap(r => r.rects.map(q => ({ id: r.id, q })));
  for (let i = 0; i < rects.length; i++) for (let j = i + 1; j < rects.length; j++)
    assert.ok(overlap(rects[i].q, rects[j].q) < 1e-9, `level ${lv} overlap: ${rects[i].id} / ${rects[j].id}`);
  for (const { id, q } of rects) assert.ok(Math.abs(overlap(q, block) - overlap(q, q)) < 1e-9, `${id} sticks out of level ${lv}`);
}

// 2. The brief: G+1. Every indoor room of the house inside the house's block, the window seat included (nothing projects
// from the wall); on the terrace, the stair room over the stair and the service room beside it over the balcony, one closed
// block across the front with a door between, the tank and the solar panels on its roof. The stair at the front in its own closed hall, the way it is built beside
// a portico: in front of the kitchen, beside the portico and level with its front, never past the house's south (kitchen
// side) wall, so the house, the sit-out, the stair and the portico fill one rectangle with no notch (only the portico
// steps stand out in front); its foot off the portico, its landing onto the balcony, its top in the stair room.
assert.equal(LEVELS.length, 3, 'ground floor, first floor and terrace');
for (const r of house.filter(r => !r.outdoor && !r.stair && !['stair_roof', 'service_room'].includes(r.id))) for (const q of r.rects)
  assert.ok(Math.abs(overlap(q, BLOCK) - overlap(q, q)) < 1e-9, `${r.id} is outside the house`);
const por0 = roomById.portico.rects[0], st0 = roomById.stairs.rects[0];
assert.deepEqual(roomById.stair_roof.rects, roomById.stairs.rects, 'the stair room is not over the stair');
assert.ok(['stairs', 'stair_upper'].every(id => !roomById[id].outdoor && roomById[id].stair), 'the stair is not a closed stair hall');
assert.ok(st0[2] === por0[0] && st0[3] === por0[3] && st0[0] === BLOCK[0] && st0[1] === BLOCK[3], 'the stair does not sit in front of the kitchen, beside the portico and level with its front');
const plinth0 = P.SITE.plinths[0], front = P.SITE.plinths.slice(0, 4), frontBox = [Math.min(...front.map(q => q[0])), Math.min(...front.map(q => q[1])), Math.max(...front.map(q => q[2])), Math.max(...front.map(q => q[3]))];
for (let i = 0; i < front.length; i++) for (let j = i + 1; j < front.length; j++) assert.ok(overlap(front[i], front[j]) < 1e-9, 'front plinths overlap');
assert.ok(Math.abs(front.reduce((t, q) => t + overlap(q, q), 0) - overlap(frontBox, frontBox)) < 1e-6, 'the house, the stair and the portico do not make one rectangle (a gap in the front)');
assert.ok(frontBox[0] === plinth0[0] && frontBox[2] === plinth0[2] && frontBox[3] === st0[3] + P.T_EXT / 2, 'the stair or the portico sticks out past the house\'s side walls');
const sb = P.stairPlan(0).box;
assert.ok([0, 1].every(k => P.stairPlan(k).flights.every(f => f.rect[0] >= plinth0[0] - 1e-9 && f.rect[2] <= sb[2] + 1e-9)), 'a flight goes past the kitchen-side wall');
assert.ok(P.access('stairs').includes('portico') && P.access('stair_upper').includes('balcony') && P.access('stair_roof').includes('terrace'), 'the stair does not join the portico, the balcony and the terrace');
assert.deepEqual(ROOMS.filter(r => r.level === 2 && !r.outdoor).map(r => r.id).sort(), ['service_room', 'stair_roof'], 'terrace: stair room + service room');
assert.ok(P.access('service_room').includes('terrace'), 'the service room does not open onto the terrace');
// the service room and the stair room: one rectangle across the front of the terrace, a door between, over the balcony
const sr0 = roomById.service_room.rects, srt = roomById.stair_roof.rects[0], top = [...sr0, srt];
const topBox = [Math.min(...top.map(q => q[0])), Math.min(...top.map(q => q[1])), Math.max(...top.map(q => q[2])), Math.max(...top.map(q => q[3]))];
assert.ok(Math.abs(top.reduce((t, q) => t + overlap(q, q), 0) - overlap(topBox, topBox)) < 1e-6 && topBox[0] === BLOCK[0] && topBox[2] === BLOCK[2], 'the stair room and the service room are not one block across the terrace');
assert.ok(P.access('service_room').includes('stair_roof'), 'no door between the stair room and the service room');
assert.deepEqual(sr0, roomById.balcony.rects, 'the service room is not over the balcony');
assert.equal(B.AREAS.ground, (BLOCK[2] - BLOCK[0]) * (BLOCK[3] - BLOCK[1]), 'the ground-floor rooms fill the house block');

// 3. NBC 2016 (Part 3, residential): one habitable room ≥ 9.5 m², the others ≥ 7.5 m², 2.4 m / 2.1 m wide;
// kitchen ≥ 5 m², 1.8 m wide; bath with a WC ≥ 2.8 m², 1.2 m wide; room height ≥ 2.75 m.
const min = { master_suite: [9.5, 2.4], master_bed: [9.5, 2.4], bed2: [7.5, 2.1], study: [7.5, 2.1], suite_bath: [2.8, 1.2], living: [7.5, 2.1], kitchen: [5, 1.8], common_bath: [5, 1.8] };
for (const [id, [area, width]] of Object.entries(min)) {
  const r = roomById[id], { w, d } = P.roomSize(r);
  assert.ok(m2(r) >= area, `${id}: ${m2(r).toFixed(2)} m² is under ${area} m²`);
  assert.ok(m(Math.min(w, d)) >= width, `${id}: ${m(Math.min(w, d)).toFixed(2)} m wide, under ${width} m`);
}
assert.ok(m(P.WALL_H) >= 2.75, 'room height under 2.75 m');
// the dining is open to the living, one hall: together well over a habitable room, the dining strip itself at least 1.6 m deep
assert.ok(m2(roomById.living) + m2(roomById.dining) >= 2 * 9.5 && Math.min(...['w', 'd'].map(k => m(P.roomSize(roomById.dining)[k]))) >= 1.6, 'the living and dining hall is too small');
// stair: riser ≤ 190 mm, tread ≥ 250 mm, and the flights climb one storey
assert.ok(m(P.STAIR.riser) <= 0.19 && m(P.STAIR.tread) >= 0.25, 'stair riser or tread out of NBC range');
// easy for an older person: risers ≤ 160 mm, treads ≥ 300 mm, flights ≥ 1 m wide and straight (every step a full tread,
// no winders), a flat landing at each turn at least as deep as the flight is wide, no flight over 12 steps, railings on
// the well side; and the steps drawn climb exactly one storey
assert.ok(m(P.STAIR.riser) <= 0.16 && m(P.STAIR.tread) >= 0.3, 'stair too steep for an older person');
for (let k = 0; k < 2; k++) {
  const S = P.stairPlan(k), n = f => f.n ?? P.STAIR.treads, on = (v, w) => Math.abs(v - w) < 1e-6;
  assert.ok(S.flights.length === 3 && S.landings.length >= 3, 'the stair is not a compact U of three flights with two landings');
  for (const f of S.flights) {
    const [a, b, c, d] = f.rect, len = f.dir[0] ? c - a : d - b, wid = f.dir[0] ? d - b : c - a;
    assert.ok(Math.abs(len / n(f) - P.STAIR.tread) < 1e-6 && m(wid) >= 1.0 && n(f) <= 12, `a flight of ${n(f)} steps, ${len}' long and ${wid}' wide`);
    const sides = f.dir[0] ? [b, d] : [a, c], ax = f.dir[0] ? 1 : 0, lo = f.dir[0] ? a : b, hi = f.dir[0] ? c : d;
    for (const e of sides) assert.ok(S.rails.some(([p, q]) => on(p[ax], e) && on(q[ax], e) && Math.min(p[1 - ax], q[1 - ax]) <= lo + 1e-6 && Math.max(p[1 - ax], q[1 - ax]) >= hi - 1e-6),
      `a flight without a handrail on one side (storey ${k})`);
  }
  for (const l of S.landings.slice(0, 3)) { const [a, b, c, d] = l.rect; assert.ok(m(Math.min(c - a, d - b)) >= 1.0, 'a turning or top landing under 1 m'); }
  const steps = S.flights.reduce((t, f) => t + n(f) + 1, 0), last = S.flights.at(-1);
  assert.ok(on(S.landings[2].h, LEVELS[k + 1].ffl - LEVELS[k].ffl) && on(last.h0 + (n(last) + 1) * P.STAIR.riser, S.landings[2].h) && steps === 21, 'the stair does not climb one storey in 21 risers');
  // the floor's landing runs on to the foot of the next flight up at least as wide as a flight: nobody squeezes past the well
  const { x1 } = P.OUT, xA = S.flights[0].rect[2];
  assert.ok(m(x1 - xA) >= m(S.width) && x1 - xA >= 3.5, `the walk from the arrival to the next flight is only ${x1 - xA}' wide`);
  for (let i = 1; i < S.flights.length; i++) assert.ok(on(S.flights[i].h0, S.landings[i - 1].h), 'a flight does not start from its landing');
}
for (let k = 1; k < LEVELS.length; k++) {
  const climb = LEVELS[k].ffl - LEVELS[k - 1].ffl, risers = Math.round(climb / P.STAIR.riser);
  assert.ok(Math.abs(risers * P.STAIR.riser - climb) < 0.05, `stair to ${LEVELS[k].name}: ${risers} risers of ${P.STAIR.riser}' do not make ${climb}'`);
}

// 4. Every door and window sits on a wall; every indoor room of the house is reached from the main door.
for (const o of [...P.DOORS, ...P.WINDOWS]) assert.ok(P.openingSpan(o), `opening off any wall at (${o.x}, ${o.y}), level ${o.level ?? 0}`);
const seen = new Set(['living']), queue = ['living'];
while (queue.length) for (const n of P.access(queue.shift())) if (!seen.has(n) && roomById[n] && !roomById[n].outer) { seen.add(n); queue.push(n); }
for (const r of house.filter(r => !r.outdoor && r.id !== 'living')) assert.ok(seen.has(r.id), `${r.id} cannot be reached from the main door`);
assert.equal(P.DOORS.filter(d => d.level === 0 && P.doorRooms(d).length === 1 && !roomById[P.doorRooms(d)[0]].outer).length, 0, 'a door opens straight outside without a sit-out or yard');
const outside = P.DOORS.filter(d => (d.level ?? 0) === 0 && P.doorRooms(d).some(id => roomById[id].outdoor && !roomById[id].outer));
assert.equal(outside.filter(d => !P.doorRooms(d).some(id => roomById[id].stair)).length, 1, 'one door to the outside: the main door (the kitchen has no second door)');
// the stair hall is closed: its one way in on the ground floor is its own gate off the portico; upstairs a door into the
// projector room and one onto the balcony; on the terrace the stair room's doors
const hallDoors = P.DOORS.filter(d => P.doorRooms(d).includes('stairs'));
assert.ok(hallDoors.length === 1 && hallDoors[0].name === 'Stair hall gate' && P.doorRooms(hallDoors[0]).includes('portico'), 'the stair hall has more than its gate off the portico');
assert.ok(['lounge', 'balcony'].every(id => P.DOORS.some(d => d.level === 1 && P.doorRooms(d).includes('stair_upper') && P.doorRooms(d).includes(id))), 'no door from the stair hall\'s landing into the projector room and onto the balcony');
// bedroom privacy downstairs: no bedroom or bath opens off the living or the dining; each opens off the bedroom lobby
// behind a door. Upstairs the master bedroom opens off the far end of the projector room (Aravind, Dec 16: no lobby there)
for (const id of ['master_bed', 'bed2', 'common_bath'])
  assert.ok(!P.access(id).some(n => ['living', 'dining', 'lounge', 'pooja', 'kitchen'].includes(n)), `${id} opens straight off a living room`);
assert.ok(['master_bed', 'bed2', 'common_bath'].every(id => P.access(id).includes('bed_lobby')), 'the ground-floor bedrooms and the bath do not open off the bedroom lobby');
assert.ok(P.DOORS.some(d => d.type === 'single' && P.doorRooms(d).includes('bed_lobby') && P.doorRooms(d).includes('dining')), 'the bedroom lobby has no door of its own to the dining');
assert.ok(P.access('master_suite').includes('lounge') && P.access('lounge').includes('stair_upper'), 'the master bedroom is not reached through the projector room from the stair hall');
assert.ok(P.WINDOWS.filter(w => (w.jali || w.vent) && w.level < 2 && P.openingSpan(w)?.iv && [P.openingSpan(w).iv.plus, P.openingSpan(w).iv.minus].some(id => roomById[id]?.stair)).length >= 4, 'the stair hall has no jali or vented windows for air');

// 5. Wet rooms: one common bath on the ground floor, built for elders, and the master bath over it (one stack); no bath
// beside or above the kitchen or the pooja.
assert.deepEqual(ROOMS.filter(r => r.level === 0 && r.floor === 'wet' && !r.outer && !r.outdoor).map(r => r.id), ['common_bath'], 'the ground floor has more than the one common bath');
assert.ok(P.roomsBelow('suite_bath').includes('common_bath'), 'the master bath is not over the ground bath');
{
  const bd = P.DOORS.filter(d => P.doorRooms(d).includes('common_bath'));
  const inBath = f => f.x > 12 && f.x < 18.5 && f.y > 0 && f.y < 12;
  assert.ok(bd.length === 1 && bd[0].w >= 3 && P.doorRooms(bd[0]).includes('bed_lobby') && bd[0].into === 'bed_lobby', 'the common bath\'s door is not a 3\' door off the lobby that opens out');
  assert.ok(P.FURNITURE.filter(f => f.level === 0 && f.t === 'grabBar' && inBath(f)).length >= 3 && ['showerSeat', 'callButton', 'nightLight'].every(t => P.FURNITURE.some(f => f.level === 0 && f.t === t && inBath(f))), 'the common bath lacks its grab bars, shower seat, call bell or night light');
  assert.ok(!P.FURNITURE.some(f => f.level === 0 && f.t === 'shower' && inBath(f) && f.glass?.length), 'the common bath\'s shower has a glass screen (it should be level and open)');
}
for (const k of ['kitchen', 'pooja']) for (const b of ['common_bath', 'suite_bath', 'service_room']) {
  assert.ok(!P.neighbours(k).includes(b), `${k} shares a wall with ${b}`);
  assert.ok(!P.roomsBelow(b).includes(k), `${b} sits above ${k}`);
}

// 6. The master suite: the walk-in between the bedroom and the bath (the bath reached only through it), the window seat open to
// the bedroom, the balcony reached only from the stair hall (one door); an AC in every bedroom, the living and the work
// space, each outdoor unit on a window sunshade; a loft in every room; a fitted kitchen; rooftop solar.
assert.deepEqual(P.access('suite_bath'), ['walkin'], 'the master bath is not reached only through the walk-in');
assert.ok(['master_suite', 'suite_bath'].every(id => P.access('walkin').includes(id)), 'the walk-in does not join the bedroom and the bath');
assert.ok(P.access('bay').includes('master_suite'), 'the window seat is not off the master bedroom');
assert.deepEqual(P.access('balcony'), ['stair_upper'], 'the balcony has a door other than the one from the stair hall');
assert.equal(P.DOORS.filter(d => P.doorRooms(d).includes('balcony')).length, 1, 'the balcony has more than one door');
const inRoom = (f, id) => { const r = roomById[id]; return r.level === (f.level ?? 0) && r.rects.some(([a, b, c, d]) => f.x >= a && f.x <= c && f.y >= b && f.y <= d); };
const has = (t, id) => P.FURNITURE.some(f => f.t === t && inRoom(f, id));
for (const id of ['master_bed', 'bed2', 'living', 'master_suite', 'study', 'lounge']) assert.ok(has('acIndoor', id), `no AC in ${id}`);
// every AC outdoor unit stands on a sunshade (chajja) over a window, at the sunshade's level; none on the terrace or the ground
{
  const shades = P.FURNITURE.filter(f => f.t === 'chajja'), units = P.FURNITURE.filter(f => f.t === 'acOutdoor');
  assert.equal(units.length, P.FURNITURE.filter(f => f.t === 'acIndoor').length, 'not one AC outdoor unit per AC');
  assert.equal(units.length, 6, 'not six ACs');
  for (const u of units) {
    const c = shades.find(s => s.level === u.level && Math.hypot(s.x - u.x, s.y - u.y) < 0.6 && s.rot === u.rot);
    assert.ok(c && u.lift === (c.y0 ?? 7.5), `the AC outdoor unit at ${u.x},${u.y} is not on a window sunshade`);
    const w = P.WINDOWS.find(w => (w.level ?? 0) === c.level && (c.rot % 180 === 0 ? Math.abs(w.x - c.x) < 0.01 && Math.abs(w.y - c.y) < 2 : Math.abs(w.y - c.y) < 0.01 && Math.abs(w.x - c.x) < 2));
    assert.ok(w && c.w >= w.w && w.head <= (c.y0 ?? 7.5) - (c.th ?? 0.33), `the sunshade at ${c.x},${c.y} is not over a window`);
  }
}
// an RCC loft in every room of the house (Indian homes use them for storage), the walk-in's over its wardrobe
for (const id of ['master_bed', 'bed2', 'common_bath', 'kitchen', 'store', 'pantry', 'dining', 'living', 'pooja', 'master_suite', 'walkin', 'suite_bath', 'study', 'lounge', 'bed_lobby', 'service_room'])
  assert.ok(has('loft', id), `no loft in ${id}`);
for (const f of P.FURNITURE.filter(f => f.t === 'loft')) assert.ok(f.y0 >= P.DOOR_H && f.y0 + f.h <= P.WALL_H - 0.2, `the loft at ${f.x},${f.y} clashes with a door head or the ceiling`);
for (const t of ['chimney', 'fridge', 'dishwasher', 'microwave', 'roPurifier', 'wallCabinet']) assert.ok(has(t, 'kitchen'), `the kitchen has no ${t}`);
for (const t of ['bed', 'windowSeat', 'wardrobe', 'tub', 'vanity', 'desk', 'kettle']) assert.ok(['master_suite', 'bay', 'walkin', 'suite_bath', 'study', 'lounge'].some(id => has(t, id)), `the suite has no ${t}`);
// the solar rows and the tank on the front block's roof, the tank north of the panels (no shade on them) and high enough
// to feed the solar water heater on the terrace by gravity
const rows = P.FURNITURE.filter(f => f.t === 'solarRow' && f.level === 2), onTop = (x, y) => top.some(([a, b, c, d]) => x >= a && x <= c && y >= b && y <= d);
assert.ok(rows.length >= 3 && rows.every(f => f.lift === P.WALL_H + 0.6 && onTop(f.x, f.y) && onTop(f.x - 3.2, f.y - f.len / 2) && onTop(f.x + 3.2, f.y + f.len / 2)), 'the solar rows are not on the stair room and service room roof');
const TK = S.ASSUME.tank, HT = S.ASSUME.heater;
assert.ok(onTop(TK.x, TK.y) && rows.every(f => f.x + 3.2 < TK.x - 1.7), 'the tank is not on the front block, north of the panels');
assert.ok(TK.base > HT.base + 5, 'the tank is not above the solar water heater');
// every TV sits on a unit with storage (drawers, shutters and a cabinet over it); shelves in the store room and the pantry
const tvs = P.FURNITURE.filter(f => f.t === 'tvUnit');
assert.ok(tvs.length >= 2 && tvs.every(f => f.storage), 'a TV unit without storage');
// the lounge is a projector room (Aravind, Dec 16: never a TV in the middle, a projector): no TV unit in it, the screen
// on a wall, the projector on the ceiling over the seats about 1.2 to 1.5 screen widths away, blackout curtains, no fan
{
  const L = roomById.lounge, ht = P.FURNITURE.find(f => f.t === 'homeTheatre' && inRoom(f, 'lounge')), pj = P.FURNITURE.find(f => f.t === 'projector' && inRoom(f, 'lounge'));
  assert.ok(!has('tvUnit', 'lounge') && ht && pj && has('sofa', 'lounge') && has('curtain', 'lounge') && !has('ceilingFan', 'lounge'), 'the lounge is not a projector room');
  const [x0, y0, x1, y1] = P.clearRect(L, 0);
  assert.ok([y0, y1].some(e => Math.abs(ht.y - 0.7 - e) < 0.05 || Math.abs(ht.y + 0.7 - e) < 0.05), 'the projector screen is not on a wall');
  const throwR = Math.abs(pj.y - (ht.y - 0.66)) / ht.w;
  assert.ok(throwR >= 1.1 && throwR <= 1.6 && Math.abs(pj.x - ht.x) < 0.5, `the projector throw is ${throwR.toFixed(2)} screen widths`);
}
// the baths (Aravind, Dec 16: "aligned and for day to day use"): each in one line on its wet wall, dry to wet from the door,
// the WC and the basin of the master bath exactly over the common bath's, the wet zone at the window end
{
  for (const [lv, id, sink] of [[0, 'common_bath', 'basinCounter'], [1, 'suite_bath', 'vanity']]) {
    const f = t => P.FURNITURE.find(g => g.t === t && (g.level ?? 0) === lv && inRoom(g, id));
    const wc = f('wc'), bs = f(sink), sh = f('shower');
    assert.ok(wc && bs && sh && wc.rot === 90 && bs.rot === 90 && sh.rot === 90, `${id}: the WC, the basin and the shower are not on the one wet wall`);
    assert.ok(bs.y > wc.y && wc.y > sh.y, `${id}: not laid out dry to wet (basin, WC, shower) from the door`);
    const dr = P.DOORS.find(d => d.level === lv && P.doorRooms(d).includes(id));
    assert.ok(dr && dr.y >= bs.y - 2 && dr.y > wc.y + 1.5, `${id}: its door is not at the dry end`);
  }
  const wc0 = P.FURNITURE.find(g => g.t === 'wc' && (g.level ?? 0) === 0 && inRoom(g, 'common_bath')), wc1 = P.FURNITURE.find(g => g.t === 'wc' && g.level === 1 && inRoom(g, 'suite_bath'));
  assert.ok(Math.hypot(wc0.x - wc1.x, wc0.y - wc1.y) < 0.1, 'the master bath\'s WC is not over the common bath\'s');
  assert.ok(P.FURNITURE.some(g => g.t === 'glassScreen' && g.level === 1 && inRoom(g, 'suite_bath')), 'the master bath has no glass screen between the wet and dry zones');
}
// the master bedroom's door (Aravind, Dec 16: no first-floor lobby, the door at the end by the work room): at the far end
// of the projector room from the stair, beside the work space door
{
  const md = P.DOORS.find(d => d.name === 'Master bedroom door'), wd = P.DOORS.find(d => d.name === 'Work space door'), sd = P.DOORS.find(d => d.name === 'Stair hall to projector room');
  assert.ok(md && wd && sd && md.into === 'master_suite' && P.doorRooms(md).includes('lounge') && Math.hypot(md.x - wd.x, md.y - wd.y) < 3 && Math.abs(md.y - sd.y) > 15, 'the master bedroom door is not at the far end of the projector room beside the work space door');
}
// the work space: two desks with a computer each, one with two monitors and the PS5
{
  const desks = P.FURNITURE.filter(f => f.t === 'desk' && inRoom(f, 'study'));
  assert.ok(desks.length === 2 && desks.some(d => d.monitors === 2) && P.FURNITURE.filter(f => f.t === 'pcTower' && inRoom(f, 'study')).length === 2 && has('ps5', 'study'), 'the work space lacks its second desk, the two monitors, the computers or the PS5');
}
assert.ok(['store', 'pantry'].every(id => has('shelves', id)), 'no shelves in the store room or the pantry');
// the bigger kitchen Aravind asked for (Dec 15): the old pantry space joined in, at least 13 m² clear; the walk-in pantry
// opens straight off the kitchen with no door, and the kitchen's way in from the dining is a wide arch (3'-6" or more)
assert.ok(m2(roomById.kitchen) >= 13, `the kitchen is only ${m2(roomById.kitchen).toFixed(1)} m²`);
const arches = P.DOORS.filter(d => (d.level ?? 0) === 0 && d.type === 'arch'), joins = (d, a, b) => { const r = P.doorRooms(d); return r.includes(a) && r.includes(b); };
assert.ok(arches.some(d => joins(d, 'kitchen', 'pantry')), 'the pantry does not open off the kitchen');
assert.ok(arches.some(d => joins(d, 'kitchen', 'dining') && d.w >= 3.5), 'the kitchen arch from the dining is not wide');
assert.ok(P.DOORS.every(d => !(P.doorRooms(d).includes('pantry') && !P.doorRooms(d).includes('kitchen'))), 'the pantry has a door that is not off the kitchen');

// The finish Aravind picked (MODERN-OPTIONS.md section 2), changed on Dec 17 to light floors mixed by room (their words "mixed
// please, use them all as per need in the rooms"): light vitrified in the living rooms and bedrooms, light granite in the kitchen,
// pantry and stair, cream oxide in the store, red oxide on the veranda and the terrace's stair room, anti-skid ceramic in the wet
// rooms, Athangudi at the sit-out and the pooja; the blue dado band only on outside faces, uPVC window frames, a teak main door.
assert.ok(['living', 'dining', 'master_bed', 'bed2', 'master_suite', 'study', 'lounge', 'walkin', 'bed_lobby', 'bay'].every(id => roomById[id].floor === 'tile'), 'a living room or bedroom not in vitrified tile');
assert.ok(['kitchen', 'pantry', 'stairs', 'stair_upper', 'portico'].every(id => roomById[id].floor === 'stone') && roomById.store.floor === 'oxideLight', 'granite or cream oxide missing where planned');
assert.ok(roomById.veranda.floor === 'oxide' && P.THEME.dado?.outside, 'the veranda lost its red oxide, or the blue band is back inside');
// Dec 17 congestion fixes: a six-seat table with a wall bench in the 6' dining, a queen bed in Bedroom 2, its wardrobe clear of the bed
{
  const t = P.FURNITURE.find(f => f.t === 'diningTable' && f.level === 0 && f.x < 28);
  assert.ok(t.bench && t.wid <= 3 && t.y - t.wid / 2 - 1.3 > 16.375, 'the dining table is not the benched one clear of the lobby wall');
  const b = P.FURNITURE.find(f => f.t === 'bed' && f.level === 0 && f.x > 18.5 && f.y < 12), w = P.FURNITURE.find(f => f.t === 'wardrobe' && f.x > 25 && f.y > 10 && f.level === 0);
  assert.ok(b.w <= 5 && w.y - w.len / 2 > b.y + b.w / 2 + 1.5 && w.y + w.len / 2 <= 15.625, 'Bedroom 2: not a queen, or its wardrobe still crowds the bed');
}
assert.ok(['sitout', 'pooja'].every(id => roomById[id].floor === 'athangudi'), 'Athangudi gone from the sit-out or the pooja');
assert.ok(P.FITOUT.windowFrame === 'upvc' && P.FITOUT.flushDoors && P.DOORS.find(d => d.name === 'Main door')?.finish === 'teak', 'not uPVC windows, flush doors and a teak main door');

// The farm's automation (MODERN-OPTIONS.md section 1, picks 1 to 8): the controller in the feed store, drinking bowls in
// the sheds, the coop door, the hen feeder, the cow shed's fan and mister, two shed cameras; the sensors and valves in services.js.
const inR = (f, id) => roomById[id].rects.some(([a, b, c, d]) => f.x >= a && f.x <= c && f.y >= b && f.y <= d);
const farmHas = (t, id, n = 1) => P.FURNITURE.filter(f => f.t === t && inR(f, id)).length >= n;
assert.ok(farmHas('tankController', 'feed_store') && farmHas('bowl', 'cow_shed', 2) && farmHas('bowl', 'goat_shed') && farmHas('coopDoor', 'hen_run') && farmHas('henFeeder', 'hen_run') && farmHas('ceilingFan', 'cow_shed') && farmHas('mister', 'cow_shed'), 'a farm automation item is missing');
assert.ok(S.NODES.filter(n => n.kind === 'sensor').length >= 7 && S.NODES.filter(n => n.kind === 'mvalve').length === 4 && S.CIRCUITS.some(c => c.id === 'F8' && c.db === 'FB'), 'the farm controller\'s sensors, valves or circuit are missing');

// 7. The farm (FARM-PLAN.md section 10): the house's three additions, space per animal, distances, the shop on the
// street, tree root clearances, every animal drawn.
for (const id of ['portico', 'veranda', 'kitchen_yard', 'laundry_court']) assert.ok(roomById[id] && !roomById[id].outer, `${id} is missing`);
// portico steps: the portico's full width, risers ≤ 190 mm and treads ≥ 250 mm (NBC), as the viewer draws them (3 steps)
const por = roomById.portico.rects[0], pSteps = P.SITE.steps.find(([x0, y0, x1, y1, dx, dy]) => dy > 0 && y0 >= por[3] && y0 <= por[3] + 0.5);
assert.ok(pSteps && pSteps[0] <= por[0] && pSteps[2] >= por[2], 'the portico steps do not run its full width');
assert.ok(m(P.FFL / 4) <= 0.19 && m(pSteps[3] - pSteps[1]) >= 0.25, 'portico steps out of NBC range');
// the kitchen yard is reached from the side veranda by steps, and the veranda by steps at its front end; no veranda
// across the front
assert.ok(P.SITE.steps.some(([x0, y0, x1, y1, dx]) => dx === -1 && x1 === roomById.kitchen_yard.rects[0][2]), 'no steps from the veranda down to the kitchen yard');
assert.ok(roomById.veranda.rects.every(([a, b, c, d]) => c <= BLOCK[0] && d <= BLOCK[3]), 'the side veranda runs across the front');
assert.ok(P.SITE.steps.some(([x0, y0, x1, y1, dx, dy]) => dy > 0 && x0 === roomById.veranda.rects[0][0]), 'no steps at the side veranda\'s front end');
assert.equal(P.FURNITURE.filter(f => f.t === 'thinnai').length, 2, 'two thinnais on the sit-out');
for (const t of ['carport', 'car', 'twoWheeler']) assert.ok(P.FURNITURE.some(f => f.t === t && f.x > roomById.parking.rects[0][0] && f.x < roomById.parking.rects[0][2]), `no ${t} in the car and bike shed`);
assert.ok(roomById.laundry_court.rects[0][3] <= BLOCK[1] && overlap(roomById.laundry_court.rects[0], [BLOCK[0], -20, BLOCK[2], BLOCK[1]]) > 0, 'the laundry court is not straight behind the house');
const sq = id => P.roomArea(roomById[id]), coop = P.FURNITURE.find(f => f.t === 'coop');
const SPACE = { cow_shed: 59, paddock: 108, goat_shed: 54, goat_run: 81 };   // sq.ft needed (FARM-PLAN.md section 3)
for (const [id, need] of Object.entries(SPACE)) assert.ok(sq(id) >= need, `${id}: ${sq(id)} sq.ft, needs ${need}`);
assert.ok(coop && coop.w * coop.d >= 11 * 1.5, 'hen coop too small for 11 birds');
assert.equal(P.FURNITURE.filter(f => f.t === 'cow' && !f.calf).length, 1, 'one cow');
const rectGap = ([a, b, c, d], [e, f, g, h]) => Math.hypot(Math.max(0, e - c, a - g), Math.max(0, f - d, b - h));
const housePlinth = P.SITE.plinths[0], play = roomById.play_area.rects[0];
for (const id of ['cow_shed', 'paddock', 'goat_shed', 'goat_run', 'hen_run']) {
  assert.ok(rectGap(roomById[id].rects[0], housePlinth) >= 25, `${id} is under 25' from the house`);
  assert.ok(rectGap(roomById[id].rects[0], play) >= 30, `${id} is under 30' from the play area`);
}
const F = P.FARM, box = (c, w, d = w) => [c.x - w / 2, c.y - d / 2, c.x + w / 2, c.y + d / 2];
const PITS = { septic: box(F.septic, F.septic.w, F.septic.d), soak: box(F.soak, F.soak.d), wSeptic: box(F.wSeptic, F.wSeptic.w, F.wSeptic.d), wSoak: box(F.wSoak, F.wSoak.d),
  trench: box(F.trench, F.trench.d), biogas: box(F.biogas, 2 * F.biogas.r) };
assert.ok(rectGap(PITS.biogas, housePlinth) >= 15 && rectGap(roomById.compost_shed.rects[0], housePlinth) >= 15, 'biogas or compost under 15\' from the house');
const bore = [F.borewell.x, F.borewell.y, F.borewell.x, F.borewell.y];
for (const [id, q] of Object.entries(PITS)) if (id !== 'trench') assert.ok(rectGap(q, bore) >= 49.2, `${id} is under 15 m from the borewell`);
// the kinaru (open well): 15 m from every pit and from the animal sheds and runs, a parapet and a cover drawn, its pump
// filling the sump on a farm board circuit with a level sensor
const kin = box(F.kinaru, F.kinaru.d + 2 * F.kinaru.wall);
for (const [id, q] of Object.entries(PITS)) assert.ok(rectGap(q, kin) >= 49.2, `${id} is under 15 m from the kinaru`);
for (const id of ['cow_shed', 'paddock', 'goat_shed', 'goat_run', 'hen_run', 'compost_shed'])
  assert.ok(rectGap(roomById[id].rects[0], kin) >= 49.2, `${id} is under 15 m from the kinaru`);
assert.ok(F.kinaru.parapet >= 3 && P.FURNITURE.some(f => f.t === 'kinaru' && f.h >= 3), 'the kinaru needs a 3\' parapet and its cover drawn');
assert.ok(['Kinaru suction pipe to the pumpset', 'Kinaru pumpset to the sump', 'Kinaru pumpset to the thanni thotti'].every(l => S.SEGMENTS.some(sg => sg.label === l)) && S.CIRCUITS.some(c => c.db === 'FB' && /Kinaru pump/.test(c.name))
  && S.NODES.some(n => n.kind === 'sensor' && /kinaru/.test(n.label ?? n.what ?? '')), 'the kinaru pump, its pipe to the sump and its level sensor');
// the pumpset room and the thanni thotti beside the kinaru: small, the pump inside the room, clear of the well's parapet
{ const pr = roomById.kinaru_pumpset, [a, b, c, d] = pr.rects[0], pump = P.FURNITURE.find(f => f.t === 'pumpSet'), T = F.thotti;
  assert.ok(pr.outer && (c - a) * (d - b) <= 48 && pump.x > a && pump.x < c && pump.y > b && pump.y < d, 'the pumpset room is small and holds the pump');
  assert.ok(P.DOORS.some(o => o.into === 'kinaru_pumpset') && P.FURNITURE.some(f => f.t === 'thotti') && T.w * T.d <= 25, 'the pumpset room door and a small thanni thotti');
  assert.ok(rectGap(pr.rects[0], kin) >= 0.75 && rectGap(box(T, T.w, T.d), kin) >= 0.75 && rectGap(box(T, T.w, T.d), pr.rects[0]) >= 1.25, 'the room and the thotti crowd the kinaru');
  assert.ok(P.FURNITURE.filter(f => f.t === 'fodder').every(f => rectGap(f.rot === 90 ? [f.x - f.d / 2, f.y - f.len / 2, f.x + f.d / 2, f.y + f.len / 2] : [f.x - f.len / 2, f.y - f.d / 2, f.x + f.len / 2, f.y + f.d / 2], kin) > 0), 'a fodder bed runs into the kinaru'); }
const shop = roomById.shop.rects[0];
assert.ok(shop[3] === PLOT[3] && ((shop[0] >= P.GATE.b && shop[0] - P.GATE.b <= 6) || (shop[2] <= P.GATE.a && P.GATE.a - shop[2] <= 6)), 'the shop is not on the street beside the gate');
// one gate building: the shop, a common bathroom, the utility room and the worker's home side by side under one roof on the
// street; no separate pump room (both pumps submersible); the dog in its own kennel, away from the worker's home
{
  const gb = ['shop', 'gate_bath', 'utility_room', 'worker_room', 'worker_kitchen', 'worker_bath'].map(id => roomById[id]);
  assert.ok(gb.every(r => r && r.annex === 'gatehouse' && r.outer), 'the shop, the common bathroom, the utility room and the worker\'s home are not one gate building');
  assert.ok(!roomById.pump_room && !roomById.dog_shed && !ROOMS.some(r => r.annex === 'gate'), 'the old pump room by the gate or the dog shed is still there (the kinaru pumpset room is its own)');
  const k = roomById.kennel;
  assert.ok(k && k.grade && rectGap(k.rects[0], roomById.worker_room.rects[0]) >= 15, 'the dog\'s kennel is not on its own, 15\' or more from the worker\'s home');
  assert.ok(F.sump && F.pump[0] === F.sump.x && F.pump[1] === F.sump.y, 'the sump pump is not a submersible in the sump');
  const ys = gb.flatMap(r => r.rects.flatMap(q => [q[1], q[3]])), xs = gb.flatMap(r => r.rects.flatMap(q => [q[0], q[2]]));
  assert.ok(Math.max(...ys) === PLOT[3] && Math.max(...ys) - Math.min(...ys) <= 12 && Math.max(...xs) - Math.min(...xs) <= 39, 'the gate building is not one 39\' × 12\' block on the street');
  const gd = P.DOORS.filter(d => P.doorRooms(d).includes('gate_bath'));
  assert.ok(gd.length === 1 && gd[0].w >= 3 && gd[0].y < PLOT[3], 'the common bathroom has no 3\' door off the compound');
  assert.ok(!roomById.dog_kennel && !ROOMS.some(r => r.annex === 'worker'), 'the old kennel or worker corner is still there');
}
assert.ok(P.WINDOWS.some(w => w.y === PLOT[3] && w.x > shop[0] && w.x < shop[2]), 'the shop has no street window');
for (const t of ['cow', 'goat', 'hen', 'dog']) assert.ok(P.FURNITURE.some(f => f.t === t), `no ${t} drawn`);
// the round's changes: a 4' terrace parapet and a railing round the block roof, a 7' compound wall, the family terrace,
// the UPS room under the stair with the inverter in it, the veranda and the yard under steel on posts (no RCC canopy or
// pillars there), the portico on its corner pillar only
assert.ok(P.PARAPET_H >= 4 && P.COMPOUND_H >= 7, 'the terrace parapet is under 4\' or the compound wall under 7\'');
assert.ok(P.FURNITURE.filter(f => f.t === 'railing' && f.level === 2 && f.lift === P.WALL_H + 0.6).length >= 4, 'no railing round the block roof');
assert.ok(['pergola', 'oonjal', 'diningTable', 'counter', 'planterBed'].every(t => has(t, 'terrace')), 'the family terrace is not furnished');
{
  const bk = P.FURNITURE.find(f => f.t === 'bunker'), inB = f => bk && Math.abs(f.x - bk.x) <= bk.d / 2 && Math.abs(f.y - bk.y) <= bk.w / 2;
  assert.ok(bk && inRoom(bk, 'stairs') && ['inverter', 'batteryBank'].every(t => P.FURNITURE.some(f => f.t === t && f.level === 0 && inB(f))), 'the inverter and battery are not in the UPS room under the stair');
}
assert.ok(!P.SITE.canopy?.length && !P.FURNITURE.some(f => f.t === 'pillar' && inRoom(f, 'veranda')), 'the side veranda still has an RCC canopy or pillars');
assert.ok(P.FURNITURE.filter(f => f.t === 'leanTo' && f.sheet).length >= 2, 'no steel-sheet roof over the veranda and the kitchen yard');
assert.deepEqual(P.FURNITURE.filter(f => f.t === 'pillar' && f.level === 0 && f.y > 47).map(f => f.x), [27.25], 'the portico has filler pillars');
// structure (Aravind, Dec 16: "the structure is not correct, beams"): one column grid going up through every floor; every
// upper wall stands on a wall below or on a listed beam; every beam ends on a column, the portico pillar, a wall or another
// beam, spans at most 16'-3" and is at least span / 12 deep; no beam hangs lower than 8' over a floor (door heads are 7')
{
  const cols = [...P.columns(), ...P.PILLARS], at = (x, y) => cols.some(([cx, cy]) => Math.hypot(cx - x, cy - y) < 1.1);
  for (const p of P.COLUMN_GRID) assert.ok(P.columns().includes(p), `grid column ${p} not built`);
  for (const L of [1, 2]) for (const p of P.columnsOn(L)) assert.ok(P.columns().includes(p), `column ${p} on level ${L} does not come up from the ground`);
  const covered = (v, lower) => lower.filter(w => w.axis === v.axis && Math.abs(w.c - v.c) < 1e-9)
    .reduce((t, w) => t + Math.max(0, Math.min(v.b, w.b) - Math.max(v.a, w.a)), 0) > v.b - v.a - 1e-6;
  const inHouse = v => (v.axis === 'h' ? v.a : v.c) >= -3 && (v.axis === 'h' ? v.b : v.c) <= 28 && (v.axis === 'h' ? v.c : v.a) >= 0 && (v.axis === 'h' ? v.c : v.b) <= 49;
  for (const L of [1, 2]) for (const v of P.wallIntervals(L).filter(v => v.t > 0 && inHouse(v)))
    assert.ok(covered(v, [...P.wallIntervals(L - 1).filter(w => w.t > 0), ...P.BEAMS.filter(b => b.level === L)]), `level ${L} wall ${v.axis}${v.c} ${v.a}–${v.b} has no wall or beam under it`);
  const onRunAt = (x, y, r) => r.axis === 'h' ? Math.abs(y - r.c) < 0.6 && x >= r.a - 0.6 && x <= r.b + 0.6 : Math.abs(x - r.c) < 0.6 && y >= r.a - 0.6 && y <= r.b + 0.6;
  for (const b of P.BEAMS) {
    const span = b.b - b.a, ends = b.axis === 'h' ? [[b.a, b.c], [b.b, b.c]] : [[b.c, b.a], [b.c, b.b]];
    assert.ok(span <= 16.25 && b.d >= span / 12 && P.WALL_H - b.d >= 8, `beam ${b.axis}${b.c} ${b.a}–${b.b}: ${span}' span, ${b.d}' deep`);
    for (const [x, y] of ends) assert.ok(at(x, y) || [...P.wallIntervals(b.level - 1).filter(w => w.t > 0), ...P.BEAMS.filter(o => o !== b && o.axis !== b.axis)].some(r => onRunAt(x, y, r)),
      `beam ${b.axis}${b.c} ${b.a}–${b.b} has nothing under its end at ${x},${y}`);
  }
  // every column-grid span in the house is 16'-3" or less along each grid line that carries a wall or a beam
  const gx = [...new Set(P.COLUMN_GRID.map(p => p[1]))];
  for (const y of gx) { const xs = P.COLUMN_GRID.filter(p => p[1] === y).map(p => p[0]).sort((a, b) => a - b);
    for (let i = 1; i < xs.length; i++) assert.ok(xs[i] - xs[i - 1] <= 16.25, `columns ${xs[i - 1]} and ${xs[i]} on line y ${y} are ${xs[i] - xs[i - 1]}' apart`); }
}
// tree roots: clear of every plinth, every pit and tank, every buried pipe (class M for the palms)
const allPits = [...Object.values(PITS), kin, box(F.sump, F.sump.w, F.sump.d), box(F.recharge, F.recharge.d), box(F.rainTank, F.rainTank.w, F.rainTank.d), bore];
const buried = S.SEGMENTS.filter(sg => sg.a[2] < 0 && sg.b[2] < 0);
const segGap = (x, y, a, b) => { const dx = b[0] - a[0], dy = b[1] - a[1], l = dx * dx + dy * dy, t = l ? Math.max(0, Math.min(1, ((x - a[0]) * dx + (y - a[1]) * dy) / l)) : 0; return Math.hypot(x - a[0] - t * dx, y - a[1] - t * dy); };
const trees = [...P.PLANTING, ...P.PALMS.map(([x, y]) => ({ name: 'Coconut palm', cls: 'M', x, y }))];
for (const p of trees) {
  const c = P.CLEARANCE[p.cls], pt = [p.x, p.y, p.x, p.y];
  for (const q of P.SITE.plinths) assert.ok(rectGap(pt, q) >= c.plinth, `${p.name} at (${p.x}, ${p.y}) is ${rectGap(pt, q).toFixed(1)}' from a plinth, needs ${c.plinth}'`);
  for (const q of allPits) assert.ok(rectGap(pt, q) >= c.pit, `${p.name} at (${p.x}, ${p.y}) is ${rectGap(pt, q).toFixed(1)}' from a pit, needs ${c.pit}'`);
  for (const sg of buried) assert.ok(segGap(p.x, p.y, sg.a, sg.b) >= c.pipe, `${p.name} at (${p.x}, ${p.y}) is ${segGap(p.x, p.y, sg.a, sg.b).toFixed(1)}' from ${sg.label}, needs ${c.pipe}'`);
}

// 8. Services: the house's 14 fittings (4 on the ground floor, 6 upstairs, the terrace's barbecue sink, 3 in the yards), the gate building's 6; the away switch keeps only L3 in the
// house; the farm board is never cut; SERVICES.md current.
assert.equal(S.FIXTURES.length, 14, 'wet fittings of the house and its yards');
assert.ok(S.FIXTURES.every(f => roomById[f.room] && !roomById[f.room].outer), 'a house fitting outside the house');
assert.equal(S.FARM_FIXTURES.length, 6, 'the gate building\'s wet fittings (the worker\'s home and the common bathroom)');
// rain tank and lightning protection
assert.ok(P.FARM.rainTank?.litres >= 10000 && S.NODES.some(n => n.sys === 'rain' && n.kind === 'tank') && S.RUNS.some(r => r.sys === 'rain' && /overflow to the recharge pit/.test(r.label ?? r.what ?? '')), 'no 10,000 L rain tank');
assert.ok(P.LIGHTNING.terminals.length >= 4 && P.LIGHTNING.down.length >= 2, 'no lightning protection (four air terminals, two down conductors)');
assert.equal(S.CIRCUITS.filter(c => c.db === 'DB' && c.always).map(c => c.id).join(), 'L3,N1', 'away switch keeps only L3 and the network box');
// the electrical layout: a light and a switch board for every room of the house (a bath may be switched from outside its
// door), an AC and a geyser each on a circuit of its own, CPWD's limits per circuit, two sockets with USB-C at every bed,
// the kitchen's appliances, the desks, two-way switching on the stair and in the long rooms, the EV point, the backup
// section kept off the heavy loads, the phases balanced
{
  const pts = S.POINTS, inRoom = (id, f = () => true) => pts.filter(p => p.room === id && f(p));
  for (const r of house.filter(r => !r.outdoor)) {
    assert.ok(inRoom(r.id, p => p.kind === 'light').length, `${r.name} has no light point`);
    assert.ok(inRoom(r.id, p => p.kind === 'board').length || pts.some(p => p.kind === 'board' && p.serves?.split(' ').includes(r.id)) || /bay/.test(r.id), `${r.name} has no switch board`);
  }
  const acs = P.FURNITURE.filter(f => f.t === 'acIndoor' && f.level <= 1), gs = P.FURNITURE.filter(f => f.t === 'geyser' && f.level <= 1);
  assert.equal(S.CIRCUITS.filter(c => c.kind === 'ac' && c.points === 1).length, acs.length, 'every AC on its own circuit');
  assert.equal(S.CIRCUITS.filter(c => c.kind === 'geyser' && c.points === 1).length, gs.length, 'every geyser on its own circuit');
  for (const c of S.CIRCUITS.filter(c => c.db === 'DB')) {
    const ps = pts.filter(p => p.circuit === c.id);
    if (c.kind === 'light' || c.kind === 's6') assert.ok(c.points <= 10, `${c.id} has ${c.points} points, more than ten`);
    assert.ok(ps.filter(p => p.kind === 's16').length <= 2, `${c.id} has more than two 16 A sockets`);
    assert.ok(c.load / 230 <= c.mcb, `${c.id} draws ${(c.load / 230).toFixed(1)} A on a ${c.mcb} A MCB`);
  }
  for (const b of P.FURNITURE.filter(f => f.t === 'bed' && f.level <= 1 && f.x < 28 && f.y < 37)) {
    const near = pts.filter(p => p.usb && p.level === b.level && Math.hypot(p.x - b.x, p.y - b.y) < 7);
    assert.ok(near.length >= 2, `the bed at (${b.x}, ${b.y}) needs a USB-C socket on each side`);
  }
  for (const w of ['fridge', 'RO', 'chimney', 'induction', 'microwave', 'OTG', 'dishwasher', 'wet grinder', 'mixie', 'gas leak'])
    assert.ok(inRoom('kitchen', p => p.what?.includes(w)).length, `the kitchen has no point for the ${w}`);
  assert.ok(inRoom('study', p => /desk 1/.test(p.what ?? '')).length >= 4 && inRoom('study', p => /desk 2/.test(p.what ?? '')).length >= 4 && inRoom('study', p => /PS5/.test(p.what ?? '')).length, 'each desk needs four sockets and the PS5 its own');
  assert.ok(S.NODES.filter(n => n.sys === 'av').length >= 7, 'the projector room needs its speakers and the projector cable');
  for (const r of ['stairs', 'stair_upper', 'stair_roof', 'lounge', 'master_suite', 'master_bed', 'bed2', 'bed_lobby'])
    assert.ok(inRoom(r, p => p.twoWay).length >= (/stair/.test(r) ? 1 : 2), `${r} needs two-way switching`);
  const ev = S.CIRCUITS.find(c => c.kind === 'ev');
  assert.ok(ev && ev.cable >= 6 && ev.mcb === 32 && pts.some(p => p.circuit === ev.id && p.room === 'parking'), 'no EV-ready point in the car shed');
  const bk = S.CIRCUITS.filter(c => c.backup);
  assert.ok(bk.every(c => !['ac', 'geyser', 'ev'].includes(c.kind)) && ['K1', 'N1'].every(id => bk.some(c => c.id === id)), 'the backup section must carry the fridge and the network box, never an AC, a geyser or the EV');
  assert.ok(S.BACKUP.hours >= 4, `the battery lasts only ${S.BACKUP.hours.toFixed(1)} hours`);
  const ph = Object.values(S.PHASES);
  assert.ok(Math.max(...ph) - Math.min(...ph) <= 0.2 * Math.max(...ph), 'the three phases are out of balance');
  assert.ok(S.NODES.filter(n => n.kind === 'earthPit' && n.sys === 'earth').length >= 3, 'two house earth pits and the farm\'s');
}
// the extras: geyser timers, surge strips, spare conduits, motion lights, kitchen strips, the energy monitor, the Wi-Fi
// bridge to the sheds, the sanctioned load above the peak, and the overhead tanks drawn on their roofs
{
  const pts = S.POINTS, nd = k => S.NODES.filter(n => n.kind === k), txt = n => n.label ?? n.what ?? '';
  assert.equal(nd('timer').length, P.FURNITURE.filter(f => f.t === 'geyser' && f.level <= 1).length, 'a timer on every geyser');
  assert.ok(S.NODES.filter(n => /surge/i.test(txt(n))).length >= 3, 'surge strips at the two desks and the AV console');
  assert.equal(S.SEGMENTS.filter(sg => sg.sys === 'spare').map(sg => sg.label).filter((l, i, a) => a.indexOf(l) === i).length, 3, 'three spare conduits');
  assert.ok(pts.filter(p => p.motion).length >= 5 && pts.filter(p => p.fitting === 'strip').length >= 2, 'motion lights and the kitchen strips');
  assert.ok(nd('sensor').some(n => /Energy monitor/.test(txt(n))) && S.NODES.filter(n => /bridge/i.test(txt(n))).length >= 2, 'the energy monitor and both ends of the Wi-Fi bridge');
  assert.ok(S.ASSUME.sanctioned * 1000 >= S.dbLoad('DB').demand + S.dbLoad('FB').demand, 'the sanctioned load is under the peak');
  assert.ok(P.FURNITURE.filter(f => f.t === 'waterTank').length >= 3, 'the overhead tanks are not drawn');
}
assert.ok(S.BOARDS.FB && S.CIRCUITS.filter(c => c.db === 'FB').every(c => c.always), 'the farm board is cut by AWAY');
for (const p of S.POINTS.filter(p => p.room)) assert.ok(roomById[p.room], `point in unknown room ${p.room}`);
const fresh = (file, text) => assert.equal(readFileSync(new URL(file, import.meta.url), 'utf8'), text + '\n', `${file} is stale: run its npm script`);
fresh('./SERVICES.md', S.servicesMarkdown());

// The facade (NEXT-CHANGES Round 9): Kerala + Chettinad + modern on the same plan. Nothing new stands past the house's
// rectangle by more than 9"; the frame, the stone, the strip and the round window, the glass railing at 4' in all.
{
  const F = P.FURNITURE, of = t => F.filter(f => f.t === t), EDGE = { front: 49.375, north: 28.375, south: -3.375 }, near = (a, b) => Math.abs(a - b) < 1e-6;
  assert.ok(P.FACADE?.coping && P.FACADE.wall?.stone >= 2 && P.FACADE.wall.gateSlats, 'the copings, the street stone or the slatted gate are missing');
  assert.equal(P.FITOUT.windowFinish, 'wood', 'the windows are not in a wood-grain finish');
  for (const f of of('frontFrame')) {
    assert.ok(f.y + (f.d ?? 1.25) - EDGE.front <= 0.75 + 1e-6, 'the front frame stands more than 9" off the house');
    assert.ok(f.x - f.w / 2 >= -3.375 && f.x + f.w / 2 <= EDGE.north + 1e-6, 'the front frame runs past the house\'s sides');
  }
  assert.deepEqual(of('frontFrame').map(f => f.part).sort(), ['high', 'low'], 'the front frame needs its lower and upper halves');
  for (const c of of('cladding')) {
    assert.ok(c.rot === 90 ? near(c.x, EDGE.north) : c.rot === 270 ? near(c.x, EDGE.south) : near(c.y, EDGE.front), `cladding off its wall face (${c.facade})`);
    for (const o of c.holes) {
      const [x, y, hw, hh] = o.r ? [o.x, o.y, o.r, o.r] : [o[0], o[1], o[2] / 2, o[3] / 2];
      assert.ok(Math.abs(x) + hw < c.w / 2 && y - hh > 0 && y + hh < c.h, `a hole runs off a cladding panel (${c.facade}, level ${c.level})`);
    }
  }
  assert.deepEqual(of('cladding').filter(c => c.facade === 'front').map(c => c.level).sort(), [0, 1, 2], 'the stone tower front needs a panel a floor');
  // the tall glass window: one line up the stair tower's front on all three floors, each floor's panel meeting the slab
  // (the slab bands behind dark spandrels), a vent in every panel, the round window clear of it
  const tall = P.WINDOWS.filter(w => w.curtain);
  assert.deepEqual(tall.map(w => [w.level, w.x, w.w, w.y]), [[0, 5, 5, 49], [1, 5, 5, 49], [2, 5, 5, 49]], 'the tall glass window is not one line up the stair tower');
  assert.ok(tall.every(w => w.vent && (w.level === 2 || w.head === P.WALL_H) && (w.level === 0 || w.sill === 0)), 'the tall glass window has a gap between floors or a panel with no vent');
  const rnd = P.WINDOWS.find(w => w.round);
  assert.ok(Math.abs(rnd.x - 5) >= (rnd.w + 5) / 2 + 0.75, 'the round window runs into the tall glass');
  assert.ok(of('cladding').filter(c => c.facade === 'front' && c.level < 2).every(c => c.fills?.length), 'the slab bands in the tall glass have no spandrel panels');
  assert.ok(P.WINDOWS.some(w => w.round && w.level === 2 && w.head - w.sill === w.w), 'the round window is missing or not square behind its circle');
  for (const w of P.WINDOWS.filter(w => w.frame || w.tileShade)) assert.ok([-3, 28].includes(w.x) || [0, 49].includes(w.y), 'a window frame or tile shade on an inside wall');
  const rail = P.GLASS_RAIL?.[0], glass = of('glassRail')[0];
  assert.ok(rail && glass && near(glass.lift, rail.kerb) && rail.kerb + glass.h >= 4 && glass.len >= rail.b - rail.a - 1, 'the balcony\'s kerb and glass railing are under 4\' or short of its front');
  assert.ok(P.parapets(1).some(v => v.axis === rail.axis && v.c === rail.c && v.a <= rail.a && v.b >= rail.b), 'the glass railing is not on the balcony\'s front parapet');
  assert.ok(F.filter(f => f.t === 'pillar' && f.x === 27.25).every(f => f.style === 'chettinad'), 'the portico and balcony pillars are not Chettinad');
  const perg = of('pergola')[0];
  assert.ok(perg.roof === 'gable' && perg.x + perg.w / 2 + 0.8 <= EDGE.north, 'the terrace pavilion has no tile roof or its eave passes the north parapet');
  assert.ok(F.some(f => f.t === 'doorSurround') && of('thinnai').every(f => f.top === 'athangudi') && of('acScreen').length === of('acOutdoor').length, 'the door surround, the thinnai tops or an AC screen is missing');
}

// 8b. Finishing touches (Round 16): all there, each on its own floor space, clear of walls, doorways, door swings and the
// other fittings; the tulsi madam's footing clear of every buried pipe and pit; the Second Home's fit-out list left alone.
{
  // the kitchen's finish: every FITTED look belongs to a piece in the fit-out, its fronts stay on that piece, and no tile covers a window
  for (const k of P.FITTED) {
    const f = P.FURNITURE.find(f => f.level === k.level && f.t === k.t && f.x === k.x && f.y === k.y);
    assert.ok(f, `no ${k.t} at ${k.x}, ${k.y} for its finish`);
    for (const [a, b] of k.fronts ?? []) assert.ok(a < b && Math.max(-a, b) <= f.len / 2 + 0.02, `the ${k.t}'s fronts run past its ends`);
  }
  for (const s of P.SPLASH) for (const [a, b, lo, hi] of s.panels) {
    const south = s.rot === 90, along = south ? [s.y - b, s.y - a] : [s.x - b, s.x - a];
    for (const w of P.WINDOWS.filter(w => w.level === 0 && (south ? w.x === -3 : w.y === 37))) {
      const c = south ? w.y : w.x;
      assert.ok(along[1] <= c - w.w / 2 + 1e-6 || along[0] >= c + w.w / 2 - 1e-6 || hi <= w.sill + 1e-6 || lo >= w.head - 1e-6, 'kitchen wall tiles cover a window');
    }
  }
  const T = P.TOUCHES.filter(f => f.t !== 'backsplash'), size = { dressingTable: f => [f.w, f.d], shoeCabinet: f => [f.w, f.d], uruli: () => [3.2, 3.2], tulsi: () => [2.4, 2.4] };
  for (const [t, n] of [['dressingTable', 2], ['shoeCabinet', 1], ['kolam', 1], ['uruli', 1], ['lampNiche', 1], ['tulsi', 1], ['oonjalHooks', 1]])
    assert.equal(T.filter(f => f.t === t).length, n, `finishing touch missing: ${t}`);
  assert.ok(T.every(f => !P.FURNITURE.includes(f)), 'a finishing touch is in FURNITURE, which the Second Home copies');
  const foot = (f, [w, d]) => { const [a, b] = (f.rot ?? 0) % 180 ? [d, w] : [w, d]; return [f.x - a / 2, f.y - b / 2, f.x + a / 2, f.y + b / 2]; };
  const hit = ([a, b, c, d], [e, g, h, i]) => Math.min(c, h) - Math.max(a, e) > 0.01 && Math.min(d, i) - Math.max(b, g) > 0.01;
  const others = { bed: f => [f.w + 4.2, f.l], wardrobe: f => [f.len, f.d ?? 2], thinnai: f => [f.w, f.d], laundryBasket: () => [1.4, 1.4], floorLamp: () => [1.2, 1.2] };
  for (const f of T.filter(f => size[f.t])) {
    const q = foot(f, size[f.t](f)), lv = f.level;
    for (const w of P.wallRuns(lv)) assert.ok(!hit(q, w.axis === 'h' ? [w.a, w.c - w.t / 2, w.b, w.c + w.t / 2] : [w.c - w.t / 2, w.a, w.c + w.t / 2, w.b]), `${f.t} at (${f.x}, ${f.y}) stands in a wall`);
    for (const d of P.DOORS.filter(d => d.level === lv)) {
      const o = P.openingSpan(d), H = o.axis === 'h', side = o.iv.plus === d.into ? 1 : -1, leaf = d.type === 'arch' ? 0 : d.type === 'double' ? d.w / 2 : d.w;
      const way = H ? [o.s, o.c - 1.5, o.e, o.c + 1.5] : [o.c - 1.5, o.s, o.c + 1.5, o.e];                 // 1'-6" clear on both sides of a doorway
      assert.ok(!hit(q, way), `${f.t} at (${f.x}, ${f.y}) stands in front of the door at (${d.x}, ${d.y})`);
      const at = (d.hinge ?? 'a') === 'a' ? o.s : o.e, far = o.c + side * (o.iv.t / 2 + leaf), open = H ? [at - 0.15, Math.min(o.c, far), at + 0.15, Math.max(o.c, far)] : [Math.min(o.c, far), at - 0.15, Math.max(o.c, far), at + 0.15];
      if (leaf) assert.ok(!hit(q, open), `${f.t} at (${f.x}, ${f.y}) is hit by the open door at (${d.x}, ${d.y})`);
    }
    for (const o of P.FURNITURE.filter(o => (o.level ?? 0) === lv && others[o.t])) assert.ok(!hit(q, foot(o, others[o.t](o))), `${f.t} at (${f.x}, ${f.y}) overlaps the ${o.t} at (${o.x}, ${o.y})`);
  }
  const tl = T.find(f => f.t === 'tulsi'), door = P.DOORS.find(d => d.name === 'Main door');
  assert.equal(tl.x, door.x, 'the tulsi madam is not in line with the main door');
  for (const sg of buried) assert.ok(segGap(tl.x, tl.y, sg.a, sg.b) >= 1.7, `the tulsi madam stands on ${sg.label}`);
  assert.ok(P.BELL_DOORS.every(b => P.DOORS.some(d => d.level === b.level && d.x === b.x && d.y === b.y && d.into === 'pooja')), 'the bell doors are not the pooja\'s');
}

// 9. Budget: parts add up, BUDGET.md current.
const add = ls => ls.reduce((t, x) => [t[0] + x[0], t[1] + x[1]], [0, 0]).map(v => Math.round(v * 10) / 10);
for (const p of B.PARTS) assert.deepEqual(add(p.lines.map(l => l[1])), p.total, `${p.part} subtotal`);
for (const [k, v] of [['house', B.HOUSE], ['fitout', B.FITOUT], ['farm', B.FARM], ['outbuildings', B.OUTBUILDINGS], ['site', B.SITE]])
  assert.deepEqual(add(B.PARTS.filter(p => p.kind === k).map(p => p.total)), v, `${k} total`);
assert.deepEqual(add(B.PARTS.map(p => p.total)), B.ALL, 'all-in total');
assert.deepEqual(add(B.TOUCHES.lines.map(l => l[1])), B.TOUCHES.total, 'finishing touches subtotal');
assert.deepEqual(add([B.ALL, B.TOUCHES.total]), B.ALL_IN, 'total with the finishing touches');
fresh('./BUDGET.md', B.budgetMarkdown());

// Schedule
console.log('First Home: rooms (clear size, m²)');
for (const r of house.filter(r => !r.outdoor)) { const { w, d } = P.roomSize(r); console.log(`  ${r.name.padEnd(16)} ${P.ftIn(w)} × ${P.ftIn(d)}  ${m2(r).toFixed(1)} m²`); }
console.log(`  built-up ${B.AREAS.ground} sq.ft ground + ${B.AREAS.first} sq.ft first floor + ${B.AREAS.roof} sq.ft stair room and service room; budget ₹${B.HOUSE.join('–')} lakh (house), ₹${B.ALL_IN.join('–')} lakh all in with the farm`);
console.log('First Home: all checks pass');
