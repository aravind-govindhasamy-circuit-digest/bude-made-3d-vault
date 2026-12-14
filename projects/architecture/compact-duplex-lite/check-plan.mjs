// Rule check for the compact duplex lite plan — run: node projects/compact-duplex-lite/check-plan.mjs
// Fails loudly if the layout breaks one of the owner's rules or a room drops below its working size or an
// NBC 2016 minimum. The lite brief = the compact (../compact-duplex-villa) with bedroom 3 where the pond was,
// a step-free parents' bath, no OTS courtyard, the store where the service court was, the car porch built in as the
// kitchen (south-east, Vastu) + dining + an inside stair on the south, a guest suite where the old kitchens were, the
// game room over bedroom 3, and common toilets on the studio terrace. Prints the schedule side by side with the compact.
import assert from 'node:assert/strict';
import * as P from './plan.js';
import * as D from '../duplex-villa/plan.js';
import * as C from '../compact-duplex-villa/plan.js';

const { ROOMS, roomById, LEVELS } = P;
const overlap = ([a, b, c, d], [e, f, g, h]) => Math.max(0, Math.min(c, g) - Math.max(a, e)) * Math.max(0, Math.min(d, h) - Math.max(b, f));
const onLevel = L => ROOMS.filter(r => r.level === L);
const house = ROOMS.filter(r => !r.annex);

// 1. Per level: no overlaps, everything inside the level's block (the plot on the ground floor).
for (const { id: L, block } of LEVELS) {
  const rects = onLevel(L).flatMap(r => r.rects.map(q => ({ id: r.id, q })));
  for (let i = 0; i < rects.length; i++) for (let j = i + 1; j < rects.length; j++)
    assert.ok(overlap(rects[i].q, rects[j].q) < 1e-9, `level ${L} overlap: ${rects[i].id} / ${rects[j].id}`);
  for (const { id, q } of rects) assert.ok(Math.abs(overlap(q, block) - overlap(q, q)) < 1e-9, `${id} sticks out of level ${L}`);
}

// 2. The front court of the H stays open (the rear court is built over: bedroom 3, the store, the wash area).
for (const [name, court] of Object.entries(P.COURTS))
  for (const r of onLevel(0).filter(r => !r.outdoor)) for (const q of r.rects)
    assert.ok(overlap(q, court) < 1e-9, `${r.id} fills the ${name} court`);

// 3. Bedrooms: three — bedroom 2 (parents) and bedroom 3 on the ground floor (the guest bedroom became the oonjal hall),
// the master upstairs in the south-west, across bedroom 2 and its wardrobe.
const beds = ROOMS.filter(r => r.bedroom);
assert.equal(beds.length, 3, 'three bedrooms');
assert.deepEqual(beds.filter(r => r.level === 0).map(r => r.id).sort(), ['bed2_bed', 'bed3_bed'], 'bedrooms 2 and 3 on the ground floor');
{ const [a, b, c, d] = roomById.bed2_wardrobe.rects[0], [e, f, , h] = roomById.bed2_bed.rects[0];
  assert.deepEqual(roomById.master_bed.rects, [[e, f, c, h]], 'master bedroom does not run across bedroom 2 and its wardrobe');
  assert.equal(P.vastuZone(...P.roomCentroid(roomById.master_bed))[0], 'SW', 'the master bedroom is not in the south-west'); }

// 4. Kitchens and the pooja never touch a bathroom — beside them or directly above them (outbuilding too).
const baths = ['master_bath', 'bed2_bath', 'bed3_bath', 'common_bath', 'worker_bath', 'out_bath', 'mens_bath', 'ladies_bath'];
const kitchens = ['kitchen', 'store', 'worker_kitchen'];
for (const k of [...kitchens, 'pooja']) for (const b of baths) assert.ok(!P.neighbours(k).includes(b), `${k} shares a wall with ${b}`);
for (const b of baths) for (const k of [...kitchens, 'pooja']) assert.ok(!P.roomsBelow(b).includes(k), `${b} sits above ${k}`);

// 5. Suites: master with tub, wet and WC in the bath and the dry basins in the dressing room outside it; parents' (suite 2)
// step-free: seat shower and WC, the dry basins in the dressing lobby outside it, the same layout one above the other.
const divisions = id => P.TAGS.filter(t => t.room === id).map(t => t.text.split(' · ')[1]).sort().join();
assert.equal(divisions('master_bath'), 'TUB,WC,WET');
assert.equal(divisions('master_wardrobe'), 'DRY');
assert.deepEqual(P.access('master_wardrobe').sort(), ['lounge', 'master_bath', 'master_bed'], 'the dressing room must join the lounge, the bedroom and the bath');
assert.ok(!ROOMS.some(r => r.id === 'upper_lobby'), 'the upper lobby is back');
assert.equal(divisions('bed2_bath'), 'SEAT SHOWER,WC');
assert.equal(divisions('bed2_wardrobe'), 'DRY');
assert.deepEqual(roomById.bed2_bath.rects, roomById.master_bath.rects, 'the suite 2 bath does not stack on the master bath');
const footprint = (f, len, dep) => { const q = (f.rot || 0) % 180 === 0; const hx = (q ? len : dep) / 2, hy = (q ? dep : len) / 2; return [f.x - hx, f.y - hy, f.x + hx, f.y + hy]; };
const within = (p, [a, b, c, d], pad = 0) => p.x > a - pad && p.x < c + pad && p.y > b - pad && p.y < d + pad;
const SITE_STEPS_TO = x => P.SITE.steps.some(([x0, , x1, , dx]) => dx < 0 && Math.abs(x0 - (x - 1)) < 0.01 && x1 === x);
const inside = (f, id) => f.level === roomById[id].level && roomById[id].rects.some(([a, b, c, d]) => f.x > a && f.x < c && f.y > b && f.y < d);
// Window seats, master's and bedroom 2's: inside the room, against the wide west window, nothing out past the wall.
for (const room of ['master_bed', 'bed2_bed']) {
  const seat = P.FURNITURE.find(f => f.t === 'windowSeat' && inside(f, room));
  assert.ok(seat && P.roomWindows(room).some(w => w.y === 0 && w.x === seat.x && w.w === seat.w && w.sill === 1.5), `${room} has no thinnai seat under its wide window`);
}
const parents = P.FURNITURE.filter(f => inside(f, 'bed2_bath'));
assert.ok(!parents.some(f => f.t === 'tub'), 'the parents\' bath still has a tub');
assert.ok(parents.some(f => f.t === 'showerSeat'), 'no shower seat in the parents\' bath');
assert.ok(parents.filter(f => f.t === 'grabBar').length >= 2, 'the parents\' bath needs grab bars at the shower and the WC');
assert.ok(P.DOORS.find(d => d.into === 'bed2_bath').w >= 0.9 * 3.2808, 'the parents\' bath door is under 900 mm');
for (const [bed, wr, bath] of [['master_bed', 'master_wardrobe', 'master_bath'], ['bed2_bed', 'bed2_wardrobe', 'bed2_bath']]) {
  assert.ok(P.access(bed).includes(wr), `${bed} has no door to ${wr}`);
  assert.ok(P.access(wr).includes(bath), `${wr} has no door to ${bath}`);
}

// 6. Reachability: the house from the formal living (the room the main door opens into) (the open ground joins the house's outdoor ground-floor spaces); the
// outbuilding from its own outside doors.
const garden = house.filter(r => r.level === 0 && r.outdoor).map(r => r.id);
const next = id => garden.includes(id) ? [...P.access(id), ...garden] : P.access(id);
const reach = (from, skip = new Set()) => {
  const seen = new Set([from]), queue = [from];
  while (queue.length) for (const n of next(queue.shift())) if (!seen.has(n) && !skip.has(n)) { seen.add(n); queue.push(n); }
  return seen;
};
const all = reach('hall');
for (const r of house.filter(r => !r.void && !r.noAccess)) assert.ok(all.has(r.id), `${r.id} cannot be reached from the formal living`);
const annexIn = new Set([...reach('garage'), ...reach('worker_room')]);
for (const r of ROOMS.filter(r => r.annex === 'outbuilding')) assert.ok(annexIn.has(r.id), `${r.id} cannot be reached in the outbuilding`);
const outDoorOf = id => P.DOORS.find(d => { const rs = P.doorRooms(d); return rs.includes(id) && (rs.length === 1 || rs.some(r => r !== id && roomById[r].outdoor)); });
for (const id of ['garage', 'worker_room', 'gate_store', 'wash_store', 'dog_shelter', 'out_bath']) assert.ok(outDoorOf(id), `${id} has no outside door`);

// 7. Entrance: the outside doors to the house only; the main door, at the edge of the front court, opens straight into the
// formal living (no separate foyer), and no view into the family hall from the doorway.
const houseRoom = id => !roomById[id].annex;
const outside = d => P.doorRooms(d).length < 2 || P.doorRooms(d).some(id => roomById[id].outdoor);
const outDoors = P.DOORS.filter(d => d.level === 0 && outside(d) && P.doorRooms(d).every(houseRoom)).map(d => d.name);
assert.deepEqual(outDoors.sort(), ['Laundry door', 'Main door', 'Service door'], `outside doors: ${outDoors}`);
const main = P.DOORS.find(d => d.name === 'Main door'), mainSp = P.openingSpan(main);
assert.ok(!roomById.foyer, 'the foyer is back: the main door should open straight into the formal living');
assert.deepEqual(P.doorRooms(main).sort(), ['hall', 'sitout'], 'the main door does not lead from the front court into the formal living');
{ const [, , x1] = P.COURTS.front;   // at the edge: the door's far jamb within 1' of the court's north corner
  assert.ok(x1 - mainSp.e <= 1, `the main door is not at the edge of the front court (${(x1 - mainSp.e).toFixed(2)}' from its corner)`);
  // Vastu: the east face in nine padas counted from the north-east; the door stays within padas 3 (Jayanta) and 4 (Mahendra)
  const pada = x => Math.floor((P.BLOCK[2] - x) / (P.BLOCK[2] / 9)) + 1;
  assert.ok([pada(mainSp.s), pada(mainSp.e)].every(n => n === 3 || n === 4), `the main door left padas 3-4 (${pada(mainSp.e)}-${pada(mainSp.s)})`); }
// Furniture goes in easily: a 5' door and a 4' arch on to the family hall. The arch stays off the door's centre line, so
// the doorway looks at the lamp on the wall ahead.
{ const on = P.DOORS.filter(d => d !== main && P.doorRooms(d).includes('hall') && P.doorRooms(d).includes('family'));
  assert.equal(on.length, 1, 'the formal living must have one way on to the family hall');
  assert.ok(P.FURNITURE.some(f => f.t === 'nilavilakku' && inside(f, 'hall') && Math.abs(f.x - main.x) < main.w / 2), 'no lamp in line with the main door');
  const sp = P.openingSpan(on[0]);
  assert.equal(sp.axis, mainSp.axis, 'the family hall arch does not face the same way as the main door');
  assert.ok(main.w >= 5 && on[0].w >= 4, `main door ${main.w}', its arch ${on[0].w}': too narrow to carry furniture in`);
  assert.ok(sp.e <= main.x || sp.s >= main.x, 'the family hall shows straight through the main door'); }
// The thinnai is a plain floor, only its pillars stand on it (a downpipe in a chase in the house wall is not on it). The kitchen's service door opens onto its front end, and the
// kitchen yard lies past it on the south side, on the ground: dish counter and cleaning trough under a lean-to on its
// south wall, a jali across its whole front so nothing shows from the gate (10-year plan, fix 2).
for (const f of P.FURNITURE.filter(f => !f.aged)) assert.ok(!inside(f, 'thinnai') || f.t === 'keralaColumn' || f.t === 'downpipe' && f.x > -0.375, `the thinnai is not plain: ${f.t}`);   // as designed; the 10-years view may leave a chair there
assert.ok(!P.FURNITURE.some(f => f.t === 'charupadi'), 'a charupadi is back on the thinnai');
assert.ok(P.doorRooms(P.DOORS.find(d => d.name === 'Service door')).includes('thinnai'), 'the service door does not open onto the thinnai');
{ const yardR = roomById.out_wash, [kx0, ky0, kx1, ky1] = yardR.rects[0], tx0 = roomById.thinnai.rects[0][0];
  assert.ok(yardR.grade && yardR.outdoor && kx1 <= tx0 && ky1 <= P.BLOCK[3], 'the kitchen yard is not on the ground, south of the thinnai, behind the front line');
  for (const t of ['dishSink', 'cleanTrough']) assert.ok(P.FURNITURE.some(f => f.t === t && inside(f, 'out_wash')), `no ${t} in the kitchen yard`);
  const jali = P.FURNITURE.find(f => f.t === 'jaliWall' && inside(f, 'out_wash'));
  assert.ok(jali && !jali.rot && ky1 - jali.y < 0.5 && jali.len >= 0.9 * (kx1 - kx0), 'no jali across the kitchen yard\'s front');
  const sink = P.FURNITURE.find(f => f.t === 'dishSink'), lean = P.FURNITURE.find(f => f.t === 'leanTo' && inside(f, 'out_wash'));
  assert.ok(lean && within(sink, footprint(lean, lean.w, lean.d)), 'the dish wash has no roof over it');
  assert.ok(SITE_STEPS_TO(kx1), 'no steps down from the thinnai into the kitchen yard'); }

// 8. Living: formal living leads nowhere private; the pooja opens off the oonjal hall, in the north-east corner, its altar on
// the east wall; the oonjal hall is one hall with the family hall (a wide opening on a beam); bedroom 3 has its own door off the family hall; dining with the kitchen.
for (const r of ['stairs', 'bed2_bed', 'bed2_wardrobe', 'oonjal', 'pooja', 'guest_lobby']) assert.ok(!P.access('hall').includes(r), `formal living opens straight into ${r}`);
assert.deepEqual(P.access('hall').filter(r => r !== 'sitout'), ['family'], 'the formal living should open only onto the front court and the family hall');
{ const tv = P.FURNITURE.find(f => f.t === 'tvUnit' && inside(f, 'hall')), sofa = P.FURNITURE.find(f => f.t === 'sofa' && inside(f, 'hall'));
  assert.ok(tv && sofa && tv.rot === (sofa.rot + 180) % 360 && Math.abs(tv.y - sofa.y) < 1.5, 'no TV in the formal living facing its sofa'); }
const withoutHall = reach('family', new Set(['hall']));
for (const r of ['master_bed', 'bed2_bed', 'bed3_bed', 'oonjal', 'pooja', 'kitchen', 'studio']) assert.ok(withoutHall.has(r), `${r} is only reachable through the formal living`);
assert.deepEqual(P.access('bed3_bed').filter(id => !id.startsWith('bed3')), ['family'], 'bedroom 3 must have its own door off the family hall (10-year plan, fix 3)');
assert.ok(!P.access('bed2_wardrobe').includes('bed3_bed'), 'bedroom 3 still opens off the parents\' dressing lobby');
assert.deepEqual(P.access('pooja'), ['oonjal'], 'pooja must open off the oonjal hall only');
assert.equal(P.vastuZone(...P.roomCentroid(roomById.pooja))[0], 'NE', 'the pooja is not in the north-east');
{ const altar = P.FURNITURE.find(f => f.t === 'altar'), [, , , y1] = roomById.pooja.rects[0];
  assert.ok(inside(altar, 'pooja') && altar.rot === 180 && y1 - altar.y <= 1.6, 'the altar must stand on the pooja\'s east wall'); }
{ const wide = P.DOORS.find(d => d.type === 'opening' && P.doorRooms(d).includes('family') && P.doorRooms(d).includes('oonjal'));
  assert.ok(wide && wide.w >= 8, 'the oonjal hall is not open to the family hall');
  assert.ok(P.FURNITURE.some(f => f.t === 'oonjal' && inside(f, 'oonjal')), 'no oonjal in the oonjal hall'); }
// Upstairs: the inside stair arrives in the lounge (the cabin opens into the service room); the porch terrace
// is reached through the balcony; the common toilets (men's with a urinal, ladies') open off the
// studio terrace beside a shared handwash.
assert.ok(P.access('stair_upper').includes('lounge') && P.access('stair_roof').includes('service_room'), 'the stair does not reach the lounge and the service room');
assert.deepEqual(P.access('terrace_porch'), ['balcony'], 'the porch terrace must be reached through the balcony, with no door of its own');
assert.ok(P.access('balcony').includes('lounge'), 'no door from the lounge to the balcony');
for (const b of ['mens_bath', 'ladies_bath']) assert.deepEqual(P.access(b), ['terrace_rear'], `${b} must open off the studio terrace only`);
assert.ok(P.FURNITURE.some(f => f.t === 'urinal' && inside(f, 'mens_bath')), 'no urinal in the men\'s bath');
assert.ok(P.FURNITURE.some(f => f.t === 'basinCounter' && inside(f, 'terrace_rear')), 'no shared handwash on the studio terrace');
// Kitchen + dining: the dining opens onto the kitchen and wide into the
// family hall; the family-hall TV faces the dining, and a straight line of sight from the kitchen's breakfast counter
// reaches its screen past every wall and column. The guest lobby: off the family hall, the common bath off it.
assert.ok(['kitchen', 'family'].every(id => P.access('dining').includes(id)), 'dining is not open to the kitchen and the family hall');
assert.ok(P.access('stairs').includes('family') && P.access('bed2_wardrobe').includes('family'), 'the stair and the suite 2 wardrobe do not open off the family hall');
assert.ok(!ROOMS.some(r => r.id === 'lobby'), 'the bedroom lobby is back');
{ const tv = P.FURNITURE.find(f => f.t === 'tvUnit' && inside(f, 'family')), bar = P.FURNITURE.find(f => f.t === 'counter' && inside(f, 'kitchen') && !f.hob?.length && !f.rot);
  assert.ok(tv && bar, 'no family-hall TV or kitchen breakfast counter');
  const screen = [tv.x - 0.6, tv.y], eye = [bar.x - bar.len / 2 + 1, bar.y + 1.6];          // the cook at the counter's dining-side end
  const blocks = ([ax, ay], [bx, by], [x0, y0, x1, y1]) => {                                // does segment a→b cross the rect?
    let t0 = 0, t1 = 1;
    for (const [p, d, lo, hi] of [[ax, bx - ax, x0, x1], [ay, by - ay, y0, y1]]) {
      if (Math.abs(d) < 1e-9) { if (p < lo || p > hi) return false; continue; }
      const [s, e] = [(lo - p) / d, (hi - p) / d].sort((u, v) => u - v);
      t0 = Math.max(t0, s); t1 = Math.min(t1, e);
    }
    return t0 < t1;
  };
  const solid = P.wallPieces(0).filter(p => p.y0 < 5.25 && p.y1 > 5.25)                     // walls at eye height, and the columns
    .map(p => p.axis === 'h' ? [p.a, p.c - p.t / 2, p.b, p.c + p.t / 2] : [p.c - p.t / 2, p.a, p.c + p.t / 2, p.b])
    .concat(P.columns().map(([x, y]) => [x - 0.5, y - 0.5, x + 0.5, y + 0.5]));
  assert.ok(!solid.some(r => blocks(eye, screen, r)), 'the family-hall TV cannot be seen from the kitchen counter'); }
assert.ok(P.access('guest_lobby').includes('family') && P.access('common_bath').includes('guest_lobby'), 'the common bath is not reached from the family hall through the guest lobby');

// 9. Courtyard (nadumuttam) at the centre of the house (Brahmasthan): open to the family hall all round on the ground
// floor, a void through the lounge above it and a raised skylight in the roof, all on one footprint;
// the tulsi maadam stands outdoors in the east.
{ const court = roomById.courtyard, void1 = roomById.ots, sky = roomById.ots_sky;
  assert.ok(court?.outdoor && void1?.void && sky?.void, 'no open-to-sky courtyard');
  assert.ok([void1, sky].every(r => JSON.stringify(r.rects) === JSON.stringify(court.rects)), 'the courtyard void and roof opening do not stack on the courtyard');
  assert.deepEqual(P.vastuZone(...P.roomCentroid(court)), ['C', 'Brahmasthan'], 'the courtyard is not at the centre');
  assert.deepEqual(P.neighbours('courtyard'), ['family'], 'the courtyard is not wrapped by the family hall');
  assert.ok(P.wallIntervals(0).every(v => !(v.plus === 'courtyard' || v.minus === 'courtyard') || v.t === 0), 'a wall stands between the courtyard and the family hall');
  // No glass round it: a bar railing of guard height on every edge of the void. In the roof a raised skylight (10-year plan,
  // fix 1): its cap overhangs the curb at least as far as it stands above it, so rain driven at 45° stays out, and its
  // open sides let the hot air out; the kerbed cleaning drain sits at the centre below it.
  assert.ok(P.GLASS.length === 0 && P.RAIL_H * 0.3048 >= 1.0, 'the courtyard void must have no glass and a 1 m guard');
  assert.ok(P.wallIntervals(1).filter(v => v.plus === 'ots' || v.minus === 'ots').every(v => P.RAILS.some(r => r.bars && r.level === 1 && r.axis === v.axis && r.c === v.c && r.a <= v.a && r.b >= v.b)), 'an edge of the courtyard void has no bar railing');
  const [x0, y0, x1, y1] = sky.rects[0], cap = sky.cap;
  assert.ok(cap && !sky.funnel, 'the courtyard has no raised skylight');
  assert.ok(cap.overhang >= cap.rise * Math.tan(45 * Math.PI / 180), 'driven rain gets under the skylight cap');
  assert.ok(cap.rise * 4 * (x1 - x0) >= 0.5 * (x1 - x0) * (y1 - y0), 'the skylight\'s open sides are too small to let the hot air out');
  const bed = P.FURNITURE.find(f => f.t === 'rainBed');
  assert.ok(bed.level === 0 && bed.x === (x0 + x1) / 2 && bed.y === (y0 + y1) / 2, 'the cleaning drain does not sit at the centre of the courtyard'); }
// Covered walk on the studio terrace (fix 4): every door onto it and the shared handwash lie under its roof.
{ const walks = P.FURNITURE.filter(f => f.t === 'coveredWalk' && f.level === 1).map(f => footprint(f, f.len, f.w));
  for (const d of P.DOORS.filter(d => d.level === 1 && P.doorRooms(d).includes('terrace_rear')))
    assert.ok(walks.some(q => within(d, q, 0.6)), `${d.name || 'a door'} onto the studio terrace has no covered walk`);
  assert.ok(walks.some(q => within(P.FURNITURE.find(f => f.t === 'basinCounter' && inside(f, 'terrace_rear')), q)), 'the shared handwash is not under the covered walk');
  for (const f of P.FURNITURE.filter(f => f.level === 1 && /planter/.test(f.t) && inside(f, 'terrace_rear')))
    assert.ok(!walks.some(q => { const p = footprint(f, f.len, f.d || 1.4); return p[0] < q[2] && p[2] > q[0] && p[1] < q[3] && p[3] > q[1]; }), `a planter at ${f.x},${f.y} blocks the covered walk`); }
{ const tulsi = P.FURNITURE.find(f => f.t === 'tulsi');
  assert.ok(tulsi && tulsi.level === 0 && tulsi.lift === -P.FFL && ['E', 'NE'].includes(P.vastuZone(tulsi.x, tulsi.y)[0]), 'the tulsi maadam is not outdoors in the east'); }

// 10. Work studio upstairs, one long room over the oonjal hall and the formal living, on their walls. The studio is entered from the studio terrace
// only, the game room from the lounge only; the lounge has a door onto that terrace.
const studio = P.roomArea(roomById.studio), game = P.roomArea(roomById.game);
{ const [a, b, c] = roomById.oonjal.rects[0], front = roomById.hall.rects[0][3];
  assert.ok(studio > game && JSON.stringify(roomById.studio.rects) === JSON.stringify([[a, b, c, front]]), `studio ${studio} sq.ft does not run over the oonjal hall and the formal living`); }
assert.deepEqual(P.access('studio'), ['terrace_rear'], 'studio must open off the studio terrace only');
assert.deepEqual(P.access('game'), ['lounge'], 'game room must open off the lounge only');
assert.ok(P.access('lounge').includes('terrace_rear'), 'no door from the lounge to the studio terrace');

// 11. Vastu fixes.
//  a. the dog-legged stair climbs clockwise (from flight 1 it turns right onto flight 2), one storey a run; it stands
//     inside the house in the south (Yama) zone, stacked on all three floors, and no stair is left outside
const S = P.stairPlan(), [f1, f2] = S.flights, centre = ([a, b, c, d]) => [(a + c) / 2, (b + d) / 2];
const [c1, c2] = [centre(f1.rect), centre(f2.rect)], [dx, dy] = f1.dir;
assert.deepEqual(f2.dir, [-dx || 0, -dy || 0], 'the second flight does not come back alongside the first');
assert.ok((c2[0] - c1[0]) * -dy + (c2[1] - c1[1]) * dx > 0, 'the stair turns anticlockwise');
for (const L of [1, 2]) assert.ok(Math.abs(S.rise - (LEVELS[L].ffl - LEVELS[L - 1].ffl)) < 1e-9, `stair rises ${S.rise}, not one storey`);
assert.ok(Math.abs(overlap(S.box, P.BLOCK) - overlap(S.box, S.box)) < 1e-9, 'the stair is not inside the house');
assert.equal(P.vastuZone(...centre(S.box))[0], 'S', 'the stair is not in the south of the house');
for (const id of ['stair_upper', 'stair_roof']) assert.deepEqual(roomById[id].rects, roomById.stairs.rects, `${id} does not stack on the stair`);
assert.ok(!ROOMS.some(r => r.outdoor && /stair/.test(r.id)), 'an outside stair is still in the plan');
//  b. no bathroom in the south-west corner
for (const b of baths.filter(houseRoom)) assert.notEqual(P.vastuZone(...P.roomCentroid(roomById[b]))[0], 'SW', `${b} is in the south-west`);
//  c. every hob lets the cook face east (wall counters face west, islands face east)
for (const f of P.FURNITURE.filter(f => (f.t === 'counter' && f.hob?.length) || f.t === 'island'))
  assert.equal(f.rot || 0, f.t === 'island' ? 0 : 180, `hob at ${f.x},${f.y} does not face the cook east`);
//  c2. the house kitchen in the south-east (Agni), its hob in the kitchen's own south-east quarter
assert.equal(P.vastuZone(...P.roomCentroid(roomById.kitchen))[0], 'SE', 'the kitchen is not in the south-east');
{ const [kx0, ky0, kx1, ky1] = roomById.kitchen.rects[0], hob = P.FURNITURE.find(f => f.hob?.length && inside(f, 'kitchen'));
  const hx = hob.x - hob.hob[0];   // a rot-180 counter runs its offsets toward -x
  assert.ok(hx < (kx0 + kx1) / 2 && hob.y > (ky0 + ky1) / 2, 'the hob is not in the kitchen\'s south-east'); }
//  d. north-east roof kept light: no lawn, pergola, tanks or grow beds there
for (const r of onLevel(2).filter(r => P.vastuZone(...P.roomCentroid(r))[0] === 'NE')) {
  assert.notEqual(r.floor, 'lawn', `${r.id}: soil/lawn on the north-east roof`);
  for (const f of P.FURNITURE.filter(f => f.level === 2 && ['pergola', 'tankStand', 'planterBed'].includes(f.t)))
    assert.ok(!r.rects.some(([a, b, c, d]) => f.x > a && f.x < c && f.y > b && f.y < d), `heavy ${f.t} on the north-east roof`);
}
//  e. beds sleep head-to-south; water tanks in the south-west
for (const f of P.FURNITURE.filter(f => f.t === 'bed' && f.w > 4)) assert.equal(f.rot, 90, `bed at ${f.x},${f.y} is not head-to-south`);
const tank = P.FURNITURE.find(f => f.t === 'tankStand');
assert.equal(P.vastuZone(tank.x, tank.y)[0], 'SW', 'water tanks not in the south-west');

// 12. Structure: first-floor walls stand on ground-floor walls; roof walls on first-floor walls or slab-edge beams; the few
// exceptions are listed in P.BEAMS and span at most 9', short enough for a plain beam.
const covered = (v, lower) => lower.filter(w => w.axis === v.axis && Math.abs(w.c - v.c) < 1e-9)
  .reduce((s, w) => s + Math.max(0, Math.min(v.b, w.b) - Math.max(v.a, w.a)), 0) > v.b - v.a - 1e-9;
assert.ok(P.BEAMS.every(b => b.b - b.a <= 9), 'a beam spans more than 9\'');
const beams = L => P.BEAMS.filter(b => b.level === L);
for (const v of P.wallIntervals(1).filter(v => v.t > 0))
  assert.ok(covered(v, [...P.wallIntervals(0).filter(w => w.t > 0), ...beams(1)]), `first-floor wall ${v.axis}${v.c} ${v.a}–${v.b} has no wall under it`);
for (const v of P.wallIntervals(2).filter(v => v.t > 0))
  assert.ok(covered(v, [...P.wallIntervals(1).filter(w => w.plus !== w.minus), ...beams(2)]), `roof wall ${v.axis}${v.c} ${v.a}–${v.b} has nothing under it`);
for (const L of [1, 2]) for (const p of P.columnsOn(L))
  assert.ok(P.columns().includes(p), `column ${p} on level ${L} does not come up from the ground`);

// 13. Site: compound with an east gate, outbuilding at the front in the south-east, utilities on the roof.
const [X0, Y0, X1, Y1] = P.PLOT;
assert.ok(P.GATE.a > X0 && P.GATE.b < X1, 'gate is not on the east wall');
const ZONE = { outbuilding: 'SE', sump: 'NE', bath: 'NW' };
for (const r of ROOMS.filter(r => r.annex)) {
  const [x, y] = P.roomCentroid(r), zone = ZONE[r.annex];
  if (r.annex !== 'bath') assert.ok(y > P.BLOCK[3], `${r.id} is not in front of the house`);
  assert.equal(P.vastuZone(x, y, P.PLOT)[0], zone, `${r.id} is not in the ${zone} of the plot`);
}
// No toilet anywhere in the north-east — of the house or of the plot; the septic tank in the north-west, well away
// (15 m+) from the borewell.
for (const b of baths) {
  const [x, y] = P.roomCentroid(roomById[b]);
  assert.notEqual(P.vastuZone(x, y, roomById[b].annex ? P.PLOT : P.BLOCK)[0], 'NE', `${b} is in the north-east`);
}
const septic = P.FURNITURE.find(f => f.septic), well = P.FURNITURE.find(f => f.t === 'cover' && f.pipe);
assert.equal(P.vastuZone(septic.x, septic.y, P.PLOT)[0], 'NW', 'septic tank is not in the north-west');
assert.ok(Math.hypot(septic.x - well.x, septic.y - well.y) >= 50, 'septic tank is closer than 15 m to the borewell');
assert.ok(Math.hypot(...P.roomCentroid(roomById.out_bath).map((v, i) => v - [septic.x, septic.y][i])) <= 15, 'the outside bath is not beside the septic tank');
// Sump corner: store window straight onto the road, motor room at the sump, the very NE corner left open
// with the borewell, the dog run fenced apart from the play area, play area out on the ground.
assert.ok(P.WINDOWS.some(w => w.hatch && w.y === Y1 && P.openingSpan(w).iv.minus === 'gate_store'), 'store has no window onto the road');
const sump = P.FURNITURE.find(f => f.t === 'cover' && f.w >= 5 && f.y > 56), [mx0, my0, mx1, my1] = roomById.motor_room.rects[0];
const gap = Math.max(mx0 - (sump.x + sump.w / 2), sump.x - sump.w / 2 - mx1, 0) + Math.max(my0 - (sump.y + sump.d / 2), sump.y - sump.d / 2 - my1, 0);
assert.ok(gap < 1.5, 'sump is not beside the motor room');
// Shop, then one unit split into the motor room + wash store, then the dog room: only the shop on the compound
// wall; three outside doors, all on the south side onto the yard; the motor room is entered from the shop only.
const block = ['gate_store', 'motor_room', 'wash_store', 'dog_shelter'];
const onBoundary = id => roomById[id].rects.some(([a, b, c, d]) => a === X0 || b === Y0 || c === X1 || d === Y1);
assert.deepEqual(block.filter(onBoundary), ['gate_store'], 'only the shop may stand on the compound wall');
assert.deepEqual(P.access('motor_room'), ['gate_store'], 'the motor room must be entered from the shop only');
for (const id of ['gate_store', 'wash_store', 'dog_shelter']) {
  const d = outDoorOf(id), sp = d && P.openingSpan(d);
  assert.ok(sp && sp.axis === 'v' && sp.c === roomById[id].rects[0][0] && P.doorRooms(d).includes('yard'), `${id} has no south door onto the yard`);
}
assert.equal(P.DOORS.filter(d => P.doorRooms(d).includes('yard')).length, 3, 'the block should have exactly three outside doors');
for (const id of ['gate_store', 'dog_shelter']) { const s = P.roomSize(roomById[id]); assert.ok(Math.abs(s.w - s.d) < 0.01, `${id} is not square`); }
const unit = ['motor_room', 'wash_store'].flatMap(id => roomById[id].rects);
const uw = Math.max(...unit.map(r => r[2])) - Math.min(...unit.map(r => r[0])), ud = Math.max(...unit.map(r => r[3])) - Math.min(...unit.map(r => r[1]));
assert.ok(Math.abs(uw - ud) < 0.5, 'motor room + wash store do not make one square unit');
assert.ok(P.neighbours('gate_store').includes('motor_room') && P.neighbours('motor_room').includes('dog_shelter') && P.neighbours('wash_store').includes('dog_shelter'), 'the block is not shop → motor room + wash store → dog room');
assert.ok(roomById.yard.outdoor && roomById.yard.grade, 'the yard must be open ground');
assert.ok(!P.FURNITURE.some(f => f.level === 0 && ['washArea', 'dryingLines'].includes(f.t) && f.y > P.BLOCK[3]), 'washing or drying still stands in front of the house');
assert.ok(P.FURNITURE.filter(f => f.t === 'banana').length >= 5, 'too few banana trees');
const corner = [X1 - 8, Y1 - 16, X1, Y1];
for (const r of ROOMS.filter(r => r.level === 0 && !r.outdoor)) for (const q of r.rects) assert.ok(overlap(q, corner) < 1e-9, `${r.id} builds over the north-east corner`);
const bore = P.FURNITURE.find(f => f.t === 'cover' && f.pipe);
assert.equal(P.vastuZone(bore.x, bore.y, P.PLOT)[0], 'NE', 'borewell is not in the north-east');
assert.ok(!P.neighbours('dog_shelter').includes('play_area'), 'dog shelter touches the play area');
for (const t of ['sandpit', 'slide', 'swing', 'seesaw', 'dogBed', 'pumpSet', 'banana']) assert.ok(P.FURNITURE.some(f => f.t === t), `no ${t} in the sump corner`);
assert.ok(roomById.play_area.outdoor && roomById.play_area.grade, 'play area must be an open garden on the ground');
const roofKit = new Set(P.FURNITURE.filter(f => f.level === 2).map(f => f.t));
for (const t of ['tankStand', 'solarRow', 'solarHeater', 'pergola', 'dryingLines']) assert.ok(roofKit.has(t), `roof has no ${t}`);
assert.ok(!P.FURNITURE.some(f => f.t === 'pond'), 'the lotus pond is still there');

// 14. Openings sit on real walls; doors swing into a room they touch; bedrooms have windows.
for (const d of P.DOORS) {
  const sp = P.openingSpan(d);
  assert.ok(sp && sp.iv.t > 0, `door at ${d.x},${d.y} (level ${d.level}) is not on a wall`);
  if (d.into) assert.ok(P.doorRooms(d).includes(d.into), `door at ${d.x},${d.y} does not touch ${d.into}`);
}
for (const w of P.WINDOWS) {
  const sp = P.openingSpan(w);
  assert.ok(sp && sp.iv.t === P.T_EXT, `window at ${w.x},${w.y} (level ${w.level}) is not on an outer wall`);
}
for (const r of beds) assert.ok(P.roomWindows(r.id).length, `${r.id} has no window`);
for (const { id } of LEVELS) for (const p of P.wallPieces(id)) assert.ok(p.b > p.a && p.y1 > p.y0, 'degenerate wall piece');

// 16. Chettinad finish: every painting and relief hangs flat on a real wall face of its floor, facing out of the wall,
// clear of doors, windows and columns; a kolam at the main door; two elephant statues face the street at the entrance;
// the front and back walls each carry a peacock and an elephant relief.
assert.ok(P.THEME?.dado && P.ROOMS.some(r => r.floor === 'athangudi'), 'no Chettinad palette, dado or Athangudi floor');
const ART = P.FURNITURE.filter(f => f.t === 'mural' || f.t === 'relief');
for (const f of ART) {
  const rot = f.rot || 0, H = rot % 180 === 0, c = H ? f.y : f.x, s = H ? f.x : f.y, out = rot < 180 ? 1 : -1, at = `${f.t} (${f.art}) at ${f.x},${f.y}`;
  const run = P.wallRuns(f.level).find(r => r.axis === (H ? 'h' : 'v') && Math.abs((c - r.c) * out - r.t / 2) < 0.15 && r.a < s - f.w / 2 && s + f.w / 2 < r.b);
  assert.ok(run, `${at} does not hang on a wall face`);
  for (const sp of [...P.DOORS, ...P.WINDOWS].filter(o => o.level === f.level).map(P.openingSpan))
    if (sp.axis === run.axis && Math.abs(sp.c - run.c) < 1e-6) assert.ok(sp.e <= s - f.w / 2 || sp.s >= s + f.w / 2, `${at} covers an opening`);
  for (const [x, y] of P.columnsOn(f.level)) {
    const [pc, ps] = H ? [y, x] : [x, y];
    assert.ok(Math.abs(pc - run.c) > 1e-6 || Math.abs(ps - s) >= f.w / 2 + P.COLUMN / 2, `${at} runs into a column`);
  }
}
assert.ok(P.FURNITURE.some(f => f.t === 'kolam' && Math.hypot(f.x - main.x, f.y - main.y) < 4), 'no kolam at the main door');
{ const pair = P.FURNITURE.filter(f => f.t === 'elephant');
  assert.ok(pair.length === 2 && pair.every(f => !f.rot && f.y > P.BLOCK[3] - 5 && f.lift === -P.FFL), 'two elephant statues must face the street at the entrance'); }
for (const [side, on] of [['front', f => f.y > P.BLOCK[3]], ['back', f => f.y < P.BLOCK[1]]])
  for (const art of ['peacock', 'elephant']) assert.ok(ART.some(f => f.t === 'relief' && f.art === art && on(f)), `no ${art} relief on the ${side} wall`);


// 16. Outer utilities (10-year plan, M2): the kitchen side in the south (Agni), the bath side in the north-west (Vayu),
// with the whole house between them; kitchen water through a grease trap to the garden, never into the soil line.
{ const items = t => P.FURNITURE.filter(f => f.t === t && f.level === 0);
  const one = t => { const f = items(t); assert.ok(f.length, `no ${t} outside`); return f; };
  const south = f => f.x < P.BLOCK[0], northWest = f => f.y < P.BLOCK[1] && f.x > (P.BLOCK[0] + P.BLOCK[2]) / 2;
  for (const t of ['dishSink', 'cleanTrough', 'gasCage', 'grindStone', 'vesselRack', 'adupu', 'dryPlatform', 'compostBin'])
    for (const f of one(t)) assert.ok(south(f), `${t} is not on the kitchen side (south)`);
  for (const t of ['washArea', 'boiler']) for (const f of one(t)) assert.ok(northWest(f), `${t} is not on the bath side (north-west)`);
  assert.ok(items('dryingLines').every(northWest), 'clothes lines are not on the bath side');
  for (const r of ['kitchen_garden', 'out_wash']) assert.ok(south({ x: P.roomCentroid(roomById[r])[0] }), `${r} is not on the south side`);
  assert.ok(northWest(Object.fromEntries(['x', 'y'].map((k, i) => [k, P.roomCentroid(roomById.laundry_court)[i]]))), 'the laundry court is not north-west');
  assert.ok(P.doorRooms(P.DOORS.find(d => d.name === 'Laundry door')).includes('wash') && P.openingSpan(P.DOORS.find(d => d.name === 'Laundry door')).c === P.BLOCK[1], 'the laundry door does not lead from the wash area out to the back');
  const ob = roomById.out_bath.rects[0], gapX = Math.max(ob[0] - P.BLOCK[2], 0), gapY = Math.max(P.BLOCK[1] - ob[3], 0);
  assert.ok(Math.hypot(gapX, gapY) <= 4, 'the outside bath is not beside the house');
  assert.ok(P.access('out_bath').includes('laundry_court') || P.doorRooms(P.DOORS.find(d => d.name === 'Outside bath door')).length === 1, 'the outside bath has no door');
  const trap = P.FURNITURE.find(f => f.grease), pit = P.FURNITURE.find(f => f.pit), septic = P.FURNITURE.find(f => f.septic);
  assert.ok(trap && south(trap) && pit && south(pit), 'no grease trap and banana pit on the kitchen side');
  const drains = P.SITE.drains, near = ([x, y], f, r = 1.6) => Math.abs(x - f.x) <= Math.max(r, (f.w || 0) / 2 + 0.6) && Math.abs(y - f.y) <= Math.max(r, (f.d || 0) / 2 + 0.6);
  assert.ok(drains.filter(d => d.kind === 'grey').every(d => d.pts.every(([x]) => x <= P.BLOCK[0])), 'a kitchen drain runs outside the kitchen side');
  assert.ok(drains.filter(d => d.kind === 'soil').every(d => d.pts.every(([, y]) => y < P.BLOCK[1])), 'a soil drain leaves the back of the house');
  assert.ok(drains.some(d => d.kind === 'grey' && near(d.pts[0], trap) && near(d.pts.at(-1), pit)), 'kitchen water does not run from the grease trap to the banana pit');
  assert.ok(drains.some(d => d.kind === 'soil' && near(d.pts.at(-1), septic, 6)), 'the soil line does not end at the septic tank');
  const chambers = P.FURNITURE.filter(f => f.chamber);
  for (const d of drains.filter(d => d.kind === 'soil' && d.pts.length > 3)) for (const p of d.pts.slice(1, -2)) assert.ok(chambers.some(c => near(p, c)), `no inspection chamber at the bend ${p}`);
  assert.ok(Math.hypot(pit.x - septic.x, pit.y - septic.y) > 50, 'the banana pit is too close to the septic tank'); }

// 17. A house 10 years lived in (10-year plan, M3): everyday household items, all flagged `lived`, where a family puts them;
// none stands in a door's swing.
{ const H = P.FURNITURE.filter(f => f.lived), inRoom = (f, id) => { const r = roomById[id]; return f.level === r.level && r.rects.some(([a, b, c, d]) => f.x > a && f.x < c && f.y > b && f.y < d); };
  const has = (t, id) => H.some(f => f.t === t && inRoom(f, id));
  for (const id of ['hall', 'family', 'dining', 'bed2_bed', 'bed3_bed', 'master_bed', 'lounge', 'studio', 'game']) assert.ok(has('ceilingFan', id), `no ceiling fan in ${id}`);
  assert.ok(!H.some(f => f.t === 'ceilingFan' && (inRoom(f, 'kitchen') || inRoom(f, 'courtyard') || inRoom(f, 'ots'))), 'a ceiling fan over the hob or the courtyard');
  for (const id of ['bed2_bed', 'bed3_bed', 'master_bed', 'worker_room', 'hall']) assert.ok(has('acIndoor', id), `no AC in ${id}`);
  const indoor = H.filter(f => f.t === 'acIndoor'), outdoor = H.filter(f => f.t === 'acOutdoor');
  assert.equal(outdoor.length, indoor.length, 'every AC indoor unit needs its outdoor unit');
  for (const f of outdoor) {
    assert.ok(!P.ROOMS.some(r => !r.outdoor && inRoom(f, r.id)), `an AC outdoor unit at ${f.x},${f.y} is inside a room`);
    const behindOutbuilding = f.rot === 180 && ROOMS.some(r => r.annex === 'outbuilding' && r.rects.some(([a, b, c]) => f.x > a && f.x < c && f.y < b && b - f.y < 2));
    assert.ok(f.y < P.BLOCK[3] - 1 || behindOutbuilding, `an AC outdoor unit at ${f.x},${f.y} is on the front of the house`);
  }
  for (const id of ['bed2_bed', 'bed3_bed']) assert.ok(has('almirah', id), `no almirah in ${id}`);
  for (const t of ['wetGrinder', 'mixie', 'roPurifier', 'riceDrum']) assert.ok(has(t, 'kitchen'), `no ${t} in the kitchen`);
  assert.ok(has('chestFreezer', 'store') && has('inverter', 'utility'), 'no freezer in the store or inverter in the utility');
  // a modern kitchen and the daily-use set: every appliance in the kitchen, a bedside table in every bedroom, a towel rail in
  // every bath with a shower, the puja set in the pooja, a fire extinguisher on each floor people live on
  for (const t of ['fridge', 'dishwasher', 'microwave', 'induction', 'airFryer', 'coffeeMaker', 'kettle', 'toaster', 'riceCooker', 'wallCabinet', 'spiceRack', 'dishRack', 'trashBins', 'fireExtinguisher', 'smokeDetector', 'gasDetector'])
    assert.ok(P.FURNITURE.some(f => f.t === t && inRoom(f, 'kitchen')), `the kitchen has no ${t}`);
  for (const id of ['bed2_bed', 'bed3_bed', 'master_bed']) assert.ok(has('bedsideTable', id), `no bedside table in ${id}`);
  for (const id of ['bed2_bath', 'bed3_bath', 'master_bath', 'common_bath', 'ladies_bath', 'out_bath']) assert.ok(has('towelRail', id) && has('bathBin', id), `${id} has no towel rail or bin`);
  assert.ok(has('pujaKit', 'pooja') && has('tableSet', 'dining') && has('waterCan', 'dining'), 'the pooja or the dining table is missing its daily set');
  for (const L of [0, 1]) assert.ok(H.some(f => f.t === 'fireExtinguisher' && f.level === L), `no fire extinguisher on level ${L}`);
  for (const id of baths.filter(id => P.FURNITURE.some(f => f.t === 'shower' && inRoom(f, id))))
    assert.ok(has('bucket', id) && (has('geyser', id) || id === 'worker_bath'), `${id} has no bucket or geyser`);
  const shed = P.FURNITURE.find(f => f.t === 'carport'), under = f => Math.abs(f.x - shed.x) < shed.w / 2 && Math.abs(f.y - shed.y) < shed.d / 2;
  assert.ok(H.some(f => f.t === 'twoWheeler' && under(f)) && H.some(f => f.t === 'cycle' && under(f)), 'no scooter and cycle under the car shed');
  for (const w of P.WINDOWS) { const sp = P.openingSpan(w); for (const id of [sp?.iv.plus, sp?.iv.minus].filter(id => ['bed2_bed', 'bed3_bed', 'master_bed'].includes(id)))
    assert.ok(H.some(f => f.t === 'curtain' && f.room === id && f.level === (w.level ?? 0) && Math.hypot(f.x - w.x, f.y - w.y) < 1), `a ${id} window at ${w.x},${w.y} has no curtain`); }
  // floor-standing items stay out of every door's swing (a square of the leaf's width on the side it opens to)
  const floorItems = [...H, ...P.FURNITURE.filter(f => f.aged)].filter(f => ['almirah', 'riceDrum', 'chestFreezer', 'inverter', 'bucket', 'twoWheeler', 'cycle', 'acOutdoor', 'plant', 'plasticChairs', 'plasticChair', 'newspapers', 'schoolBag', 'shoePile', 'boxes', 'airCooler', 'dryingRack', 'trashBins', 'waterCan', 'bedsideTable', 'laundryBasket', 'floorLamp', 'sideTable', 'beanBag', 'umbrellaStand', 'pujaKit', 'incenseStand', 'bathBin', 'ironBoard', 'broomSet', 'mopBucket', 'storageDrums', 'gameConsole', 'speakerTower', 'printer', 'garbageBins', 'hoseReel'].includes(f.t) && !f.lift);
  for (const d of P.DOORS.filter(d => d.type === 'single' || d.type === 'double')) {
    const sp = P.openingSpan(d); if (!sp || !d.into) continue;
    const k = sp.iv.plus === d.into ? 1 : -1, leaf = d.type === 'double' ? d.w / 2 : d.w;
    const [lo, hi] = [sp.c, sp.c + k * leaf].sort((a, b) => a - b);
    for (const f of floorItems.filter(f => f.level === (d.level ?? 0))) {
      const [u, v] = sp.axis === 'h' ? [f.x, f.y] : [f.y, f.x];
      assert.ok(!(u > sp.s && u < sp.e && v > lo && v < hi), `${f.t} at ${f.x},${f.y} stands in the swing of ${d.name || 'a door'} at ${d.x},${d.y}`);
    }
  } }

// 18. Ten years later (10-year plan, M4): every ageing mark comes from a rule and carries its cause and its fix, and sits
// where that rule says: damp only on west and north ground-floor faces, bath streaks under wet rooms, moss on north
// parapets, rust under weather-face windows, wear at doors, termite marks at the timber pillars. Clutter is all `aged`.
{ const A = P.AGEING, kinds = new Set(A.map(m => m.kind));
  for (const k of ['damp', 'streak', 'moss', 'rust', 'wear', 'termite']) assert.ok(kinds.has(k), `no ${k} marks`);
  for (const m of A) assert.ok(m.cause?.length > 20 && m.fix?.length > 20, `a ${m.kind} mark has no cause or fix`);
  const ivs = L => P.wallIntervals(L), onLine = m => [...ivs(m.level), ...P.parapets(m.level)].some(v => v.axis === m.axis && Math.abs(v.c - m.c) < 1e-6 && m.a > v.a - 1e-6 && m.b < v.b + 1e-6);
  for (const m of A.filter(m => m.axis)) assert.ok(onLine(m), `a ${m.kind} mark at ${m.c} floats off any wall`);
  for (const m of A.filter(m => m.kind === 'damp')) assert.ok(m.level === 0 && ((m.axis === 'h' && m.side < 0) || (m.axis === 'v' && m.side > 0)), 'damp marked on a dry face');
  for (const m of A.filter(m => m.kind === 'streak' && !m.room?.startsWith('terrace') && !roomById[m.room]?.outdoor)) assert.equal(roomById[m.room].floor, 'wet', `a bath streak under ${m.room}, which is dry`);
  for (const m of A.filter(m => m.kind === 'moss')) assert.ok(m.axis === 'v' && m.side > 0, 'moss on a parapet that does not face north');
  for (const m of A.filter(m => m.kind === 'termite')) assert.ok(P.FURNITURE.some(f => f.t === 'keralaColumn' && f.x === m.x && f.y === m.y), 'a termite mark without a timber pillar');
  for (const m of A.filter(m => m.kind === 'wear')) assert.ok(P.DOORS.some(d => d.x === m.x && d.y === m.y), 'a worn patch away from any door');
  assert.ok(P.FURNITURE.filter(f => f.aged).length >= 10 && !P.FURNITURE.some(f => f.aged && f.lived), 'too little clutter, or clutter mixed with the household items'); }

// 15. Lite: the duplex rooms minus the car porch, the two kitchens and the solar deck, plus bedroom 3, the south-east
// kitchen, the guest lobby, the ground-floor courtyard, the oonjal hall and the roof service room; every duplex room no
// bigger than in the duplex; each room big enough to work.
const added = ['out_wash', 'kitchen_garden', 'laundry_court', 'bed3_bed', 'bed3_bath', 'wash', 'mens_bath', 'ladies_bath', 'kitchen', 'guest_lobby', 'courtyard', 'oonjal', 'service_room'];
const removed = ['porch', 'open_kitchen', 'closed_kitchen', 'roof_solar', 'upper_lobby', 'lobby', 'foyer'];   // the foyer went into the formal living
const houseIds = M => M.ROOMS.filter(r => !r.annex).map(r => r.id).sort();
assert.deepEqual(houseIds(P), [...houseIds(D).filter(id => !removed.includes(id)), ...added].sort(), 'the lite house = the duplex rooms − the porch, the two kitchens and the solar deck + bedroom 3, the wash area, the common toilets, the kitchen, the guest lobby, the courtyard, the oonjal hall and the service room');
// Grown on purpose: the family hall and lounge took the compact's stair and the TV corner, the balcony the game room's
// place and the front court, the sit-out the whole front court as a portico, the open terrace the crossbar's roof.
const grown = ['family', 'lounge', 'balcony', 'sitout', 'roof_utility', 'studio', 'master_bed', 'bed2_wardrobe', 'pooja'];
for (const r of house.filter(r => !added.includes(r.id) && !grown.includes(r.id))) assert.ok(P.roomArea(r) <= D.roomArea(D.roomById[r.id]) + 1e-6, `${r.id} is bigger than in the duplex`);
const site = M => M.ROOMS.filter(r => r.annex).map(r => JSON.stringify([r.id, r.rects])).sort();
assert.deepEqual(site(P).filter(r => !r.includes('"out_bath"')), site(D).filter(r => !r.includes('"out_bath"')), 'outbuildings and the sump corner must stay as in the duplex');
assert.deepEqual([P.PLOT, P.GATE], [D.PLOT, D.GATE], 'plot and gate must stay as in the duplex');
const builtUp = M => M.ROOMS.filter(r => !r.annex && !r.outdoor).reduce((s, r) => s + r.rects.reduce((a, [x0, y0, x1, y1]) => a + (x1 - x0) * (y1 - y0), 0), 0);
const carpetAll = M => M.LEVELS.reduce((s, L) => s + M.carpet(L.id), 0);
const cut = (a, b) => 1 - a / b;
// 5%, not the compact's 25%: bedroom 3, the built-in car porch (kitchen, dining, stair), the roof service room and the
// long work studio added floor area
assert.ok(cut(builtUp(P), builtUp(D)) >= 0.05, `built-up area only ${Math.round(100 * cut(builtUp(P), builtUp(D)))}% smaller`);
assert.ok(cut(carpetAll(P), carpetAll(D)) >= 0.05, `carpet area only ${Math.round(100 * cut(carpetAll(P), carpetAll(D)))}% smaller`);

// NBC 2016 (Part 3) minimums — clear sizes in feet (1 m = 3.2808 ft, 1 m² = 10.764 sq.ft).
const M2 = 10.764, M = 3.2808;
const minSize = (id, area, width) => {
  const r = roomById[id], s = P.roomSize(r), a = P.roomArea(r);
  assert.ok(a >= area - 1e-6, `${id}: ${a.toFixed(1)} sq.ft is under the ${area.toFixed(1)} sq.ft minimum`);
  assert.ok(Math.min(s.w, s.d) >= width - 1e-6, `${id}: ${P.ftIn(Math.min(s.w, s.d))} is under the ${P.ftIn(width)} minimum width`);
};
for (const id of ['bed2_bed', 'bed3_bed', 'oonjal', 'master_bed', 'hall', 'family', 'dining', 'studio', 'game', 'lounge']) minSize(id, 9.5 * M2, 2.4 * M);   // habitable room
minSize('kitchen', 5.0 * M2, 1.8 * M);
for (const id of ['bed2_bath', 'bed3_bath', 'master_bath', 'common_bath', 'out_bath', 'mens_bath', 'ladies_bath']) minSize(id, 2.8 * M2, 1.2 * M);                        // bath + WC
minSize('store', 3.0 * M2, 0);
minSize('garage', 2.5 * 5.0 * M2, 2.5 * M);
assert.ok(P.WALL_H >= 2.75 * M, 'room height under 2.75 m');
assert.ok(P.FFL >= 0.45 * M, 'plinth under 450 mm');
assert.ok(P.PARAPET_H >= 1.0 * M, `parapet ${P.ftIn(P.PARAPET_H)} is under 1.0 m`);
// Stair: 0.9 m flights and landings, 250 mm treads, 190 mm risers, at most 15 risers a flight.
for (const f of S.flights) { const w = f.dir[0] ? f.rect[3] - f.rect[1] : f.rect[2] - f.rect[0]; assert.ok(w >= 0.9 * M, `stair flight ${P.ftIn(w)} wide`); }
for (const { rect: [a, b, c, d] } of S.landings) assert.ok(Math.min(c - a, d - b) >= 0.9 * M, 'stair landing shallower than 0.9 m');
assert.ok(P.STAIR.treads + 1 <= 15, 'too many risers in one flight');
assert.ok(P.STAIR.tread >= 0.25 * M, `stair treads ${(12 * P.STAIR.tread).toFixed(2)}" deep`);
assert.ok(P.STAIR.riser <= 0.19 * M, `stair risers ${(12 * P.STAIR.riser).toFixed(2)}" high`);
// Daylight: window and rooflight area at least 1/10 of the floor in every habitable room and kitchen (the courtyard's
// skylight counts for the rooms round it).
const rooflight = id => P.FURNITURE.filter(f => f.t === 'skylight' && inside({ ...f, level: f.level - 1 }, id)).reduce((s, f) => s + f.w * f.d, 0)
  + (P.neighbours(id).some(n => ['courtyard', 'ots'].includes(n)) ? roomById.ots_sky.rects.reduce((s, [a, b, c, d]) => s + (c - a) * (d - b), 0) : 0);   // the whole opening, under clear glass
for (const id of ['bed2_bed', 'bed3_bed', 'oonjal', 'master_bed', 'hall', 'family', 'dining', 'studio', 'game', 'lounge', 'kitchen']) {
  const glass = P.roomWindows(id).reduce((s, w) => s + w.w * (w.head - w.sill), 0) + rooflight(id);
  assert.ok(glass >= P.roomArea(roomById[id]) / 10, `${id}: ${glass.toFixed(1)} sq.ft of window for ${P.roomArea(roomById[id]).toFixed(0)} sq.ft of floor`);
}

// Furniture fit: the furniture each room is planned for, with working clearances (feet).
const clear = id => P.roomSize(roomById[id]);
const bed = P.FURNITURE.find(f => f.t === 'bed' && f.level === 0 && f.w > 6);
for (const id of ['bed2_bed', 'master_bed'])   // king bed: 2' walk space both sides, 2'-6" at the foot
  assert.ok(clear(id).w >= bed.l + 2.5 && clear(id).d >= bed.w + 2 * 2, `${id} does not fit a king bed with clearances`);
const queen = P.FURNITURE.find(f => f.t === 'bed' && inside(f, 'bed3_bed'));   // bedroom 3: queen bed, same clearances
assert.ok(clear('bed3_bed').w >= queen.l + 2.5 && clear('bed3_bed').d >= queen.w + 2 * 2, 'bedroom 3 does not fit a queen bed with clearances');
const table = P.FURNITURE.find(f => f.t === 'diningTable');   // chairs pulled out 2'-6" on every side
assert.ok(clear('dining').w >= table.len + 2 * 2.5 && clear('dining').d >= table.wid + 2 * 2.5, 'dining does not fit its table with chairs pulled out');
const counterRun = 2, aisle = 3.5;                              // galley: counters both sides, 3'-6" work aisle
assert.ok(clear('kitchen').d >= 2 * counterRun + aisle, 'kitchen galley aisle under 3\'-6"');
assert.ok(clear('bed2_wardrobe').w >= 2 + 2.5, 'walk-in wardrobe aisle under 2\'-6"');
{ const lamp = P.FURNITURE.find(f => f.t === 'nilavilakku' && inside(f, 'hall'));   // room to step in and turn before the lamp
  assert.ok(main.y - lamp.y >= 3.5, 'the entry end of the formal living is too shallow to step in and turn'); }

// 19. Simulations (10-year plan, M5 and M6): the sun model gives known sun positions, every roof drains to an outlet off
// the street face, the sums add up, the family's day runs without gaps, and every issue carries a cause and a fix.
{
  const S = await import('./sim.js');
  const lat = S.ASSUME.site.lat, noon = m => S.sunPosition(m, 12);
  assert.ok(Math.abs(noon(3).alt - (90 - lat - 2)) < 3 && Math.abs(noon(9).alt - (90 - lat + 2)) < 3, 'equinox noon sun not at 90° − latitude');
  assert.ok(Math.abs(noon(12).alt - (90 - lat - 23.3)) < 2 && noon(12).az === 180, 'December noon sun not low in the south');
  assert.ok(noon(6).az < 1 || noon(6).az > 359, 'June noon sun at this latitude should stand in the north');
  assert.ok(S.sunPosition(4, 8).az < 110 && S.sunPosition(4, 16).az > 250, 'morning sun not in the east or afternoon sun not in the west');
  assert.ok(S.WINDOWS_OUT.length >= 40, 'too few outer windows found for the sun model');
  const ws = S.WINDOWS_OUT.filter(w => w.face === 'West' && w.cover.kind === 'sunshade');
  assert.ok(ws.every(w => S.sunlit(w, S.sunPosition(4, 12).vec) === 0), 'a west window sees the noon sun');
  const R = S.runAll(), cats = S.catchments();
  for (const c of cats) assert.ok(P.DOWNPIPES.some(p => p.serves.includes(c.id)), `roof ${c.id} has no rain-water outlet`);
  for (const p of P.DOWNPIPES) {
    for (const id of p.serves) assert.ok(cats.some(c => c.id === id), `${p.id} serves ${id}, which is not a roof`);
    assert.ok(p.y < P.BLOCK[3] - 1 || p.concealed, `${p.id} comes down the street face`);
  }
  assert.ok(Math.abs(R.rain.roofM2 - cats.reduce((s, c) => s + c.m2, 0)) < 1e-6 && R.rain.roofM2 > 150, 'roof area off');
  assert.ok(R.rain.rows.every(r => r.each <= S.ASSUME.pipeLps), 'a downpipe is overloaded in the design storm');
  assert.equal(Object.values(S.ASSUME.use).reduce((a, b) => a + b, 0), S.ASSUME.lpcd, 'the water uses do not add up to 135 L');
  assert.ok(R.water.tankDays > 3, 'the roof tanks hold under three days of water');
  assert.ok(R.water.showers.filter(s => !s.far).every(s => s.bar > 0.3), 'a shower in the house gets under 0.3 bar');
  for (const [id, a] of Object.entries(R.air.rooms)) for (const v of Object.values(a.score)) assert.ok([0, 1, 2].includes(v), `airflow score off for ${id}`);
  for (const [k, r] of Object.entries(R)) for (const i of r.issues) {
    assert.ok(i.title && i.why?.length > 20 && i.fix?.length > 20, `${k} issue without a cause or a fix: ${i.title}`);
    assert.ok(!i.room || roomById[i.room], `${k} issue names an unknown room ${i.room}`);
  }
  // day in the life: everyone gets everywhere, the grandparents never climb, the dinner table seats everyone
  for (const i of R.day.issues) assert.ok(!/can't get from/.test(i.title), i.title);
  for (const p of R.day.people.filter(p => /Grand/.test(p.name))) assert.equal(p.flights, 0, `${p.name} climbs the stair`);
  assert.ok(R.day.people.length === 6 && R.day.dining.max <= 8, 'the day-in-the-life family or the dinner seats are off');
  for (const f of S.FAMILY) for (let k = 1; k < f.day.length; k++) {
    const t = x => { const [h, m] = x[0].split(':').map(Number); return h * 60 + m; };
    assert.equal(t(f.day[k]), t(f.day[k - 1]) + f.day[k - 1][2], `${f.name}'s day has a gap or an overlap at ${f.day[k][0]}`);
  }
  // damp risk: only where a rule puts it; the maintenance calendar covers the plan's long-run list
  // the studio under the terrace garden carries the most damp risk; with the construction spec (fix plan F4) it and
  // every other room are low, and each spec detail is written out
  assert.equal(R.damp.rows[0]?.id, 'studio', 'the studio under the terrace garden should carry the most damp risk');
  assert.ok(P.SPEC && Object.values(P.SPEC).every(v => v.length > 30), 'the construction spec is written out');
  assert.ok(R.damp.rows.every(r => r.band === 'low'), `damp risk left with the spec: ${R.damp.rows.filter(r => r.band !== 'low').map(r => r.id)}`);
  // nobody climbs the stair more than 6 times a day (fix plan F4); every left-open issue still shows
  assert.ok(R.day.people.every(p => p.flights <= 6), 'someone climbs the stair more than 6 times a day');
  for (const l of S.LEFT) assert.ok(R[l.sim].issues.some(i => i.room === l.room), `left-open issue no longer found: ${l.room}`);
  for (const k of ['tank', 'septic', 'waterproofing', 'Repaint the outside', 'Termite']) assert.ok(S.MAINTENANCE.some(m => m.task.includes(k)), `maintenance calendar misses ${k}`);
  // nothing fixed in the first round (FIX-PLAN.md) comes back
  for (const f of S.FIXES) {
    assert.ok(P.roomById[f.room] && S.SIMS.some(x => x.id === f.sim), `fix record names an unknown room or sim: ${f.room}`);
    const back = R[f.sim].issues.filter(i => i.room === f.room);
    assert.equal(back.length, 0, `fixed issue is back: ${f.was} -> ${back.map(i => i.title).join('; ')}`);
  }
  assert.ok(P.WINDOWS.filter(w => w.shade).every(w => w.shade.d >= 1.5 && w.shade.d <= 3), 'window sunshades are 1\'-6" to 3\' deep');
  // ISSUES.md is generated from the simulations: it must match them
  const { readFileSync } = await import('node:fs');
  assert.equal(readFileSync(new URL('./ISSUES.md', import.meta.url), 'utf8'), S.issuesMarkdown(R), 'ISSUES.md is out of date: run npm run sim:issues');
  console.log(`✓ simulations: ${Object.entries(R).map(([k, r]) => `${k} ${r.issues.length}`).join(', ')} issues`);
}

// ---- services: plumbing and wiring (services.js) ----
{
  const V = await import('./services.js');
  const { readFileSync } = await import('node:fs');
  // every wet fitting in the plan sits in a zone, has a supply, and drains where it should
  const wet = P.FURNITURE.filter(f => V.WET_TYPES.includes(f.t) && !f.aged && !(f.t === 'counter' && !f.sink?.length) && !(f.t === 'vanity' && !f.basins));
  assert.ok(V.FIXTURES.length >= wet.length, `every wet fitting is in the services model (${V.FIXTURES.length} of ${wet.length})`);
  const near = (p, q, d = 0.05) => Math.hypot(p[0] - q[0], p[1] - q[1]) < d && Math.abs(p[2] - q[2]) < d;
  const ends = sys => V.RUNS.filter(r => sys.includes(r.sys)).map(r => r.pts.at(-1));
  for (const f of V.FIXTURES) {
    assert.ok(f.zone, `${f.t} in ${f.room} belongs to a plumbing zone`);
    const tap = [f.tx, f.ty, f.floor + f.tap];
    if (f.cold) assert.ok(ends(['cold', 'boosted', 'hot']).some(e => near(e, tap)), `${f.t} in ${f.room} has a supply pipe to its tap`);
    if (f.hot) assert.ok(ends(['hot']).some(e => near([e[0], e[1], 0], [f.tx, f.ty, 0])), `${f.t} in ${f.room} has hot water`);
    if (f.drain) assert.ok(V.RUNS.some(r => (r.sys === f.drain || r.sys === 'waste') && [[f.x, f.y], [(f.x + f.tx) / 2, (f.y + f.ty) / 2]].some(([x, y]) => Math.hypot(r.pts[0][0] - x, r.pts[0][1] - y) < 0.05)), `${f.t} in ${f.room} has a drain`);
  }
  // soil stacks: each one vented above its roof, each one's way to the sewer ends at a chamber or a septic tank
  const pits = V.NODES.filter(n => ['chamber', 'septic'].includes(n.kind));
  for (const s of V.STACK_LIST) {
    assert.ok(s.ventTop >= s.roof.h + (s.roof.use === 'terrace' ? 6.5 : 3.3) - 0.01, `${s.zone} vent ends ${s.roof.use === 'terrace' ? '2 m over the terrace' : '1 m over the roof'}`);
    assert.ok(pits.some(n => Math.hypot(n.x - s.out[0], n.y - s.out[1]) < 1.5 || (n.kind === 'septic' && Math.hypot(n.x - s.out[0], n.y - s.out[1]) < 6)), `${s.zone} soil stack reaches a chamber or a septic tank`);
  }
  assert.ok(V.NODES.some(n => n.kind === 'septic' && !n.assumed) && V.NODES.some(n => n.kind === 'soak'), 'the drain main ends in the septic tank and its soak pit');
  // no pipe or cable cuts a diagonal, except the plan's own drain lines
  const diag = V.SEGMENTS.filter(s => [0, 1, 2].filter(i => Math.abs(s.a[i] - s.b[i]) > 1e-6).length > 1 && !/plan\.js|grey line/.test(s.label));
  assert.equal(diag.length, 0, `runs are square: ${diag.map(s => s.label).join('; ')}`);
  // no run above ground floats outside the building it serves
  const inAny = (l, x, y) => P.ROOMS.some(r => r.level === l && r.rects.some(([a, b, c, d]) => x >= a - 0.8 && x <= c + 0.8 && y >= b - 0.8 && y <= d + 0.8));
  for (const s of V.SEGMENTS) {
    const h = s.a[2];
    if (Math.abs(h - s.b[2]) > 1e-6 || h < 0.5 || Math.hypot(s.b[0] - s.a[0], s.b[1] - s.a[1]) < 1.5) continue;   // a short jog to a wall-hung unit is fine
    const l = h < P.LEVELS[1].ffl ? 0 : h < P.LEVELS[2].ffl ? 1 : 2;
    for (const t of [0, 0.5, 1]) assert.ok(inAny(l, s.a[0] + (s.b[0] - s.a[0]) * t, s.a[1] + (s.b[1] - s.a[1]) * t), `${s.label}: runs inside a building, or buried`);
  }
  // wiring: loads within breakers, cables carry their breaker, the IS 732 limits per circuit
  for (const c of V.CIRCUITS) {
    assert.ok(c.amps <= c.mcb, `${c.id} ${c.desc}: ${c.amps} A on a ${c.mcb} A breaker`);
    assert.ok(V.ASSUME.cableA[c.cable] >= c.mcb, `${c.id}: ${c.cable} mm² carries ${c.mcb} A`);
    if (c.kind === 'light') assert.ok(c.points.length <= V.ASSUME.maxLightPts && c.load <= V.ASSUME.maxLightW, `${c.id}: lighting circuit within 10 points and 800 W`);
    if (c.kind === 's6') assert.ok(c.n <= V.ASSUME.maxS6, `${c.id}: at most ${V.ASSUME.maxS6} sockets`);
    if (c.kind === 's16') assert.ok(c.n <= V.ASSUME.maxS16, `${c.id}: at most 2 power sockets`);
    if (['ac', 'geyser', 'ev', 'pump'].includes(c.kind)) assert.equal(c.points.length, 1, `${c.id}: ${c.kind} on its own circuit`);
  }
  const acs = P.FURNITURE.filter(f => f.t === 'acIndoor').length, geysers = P.FURNITURE.filter(f => f.t === 'geyser' && !f.aged).length;
  assert.equal(V.CIRCUITS.filter(c => c.kind === 'ac').length, acs, 'every AC has its own circuit');
  assert.equal(V.CIRCUITS.filter(c => c.kind === 'geyser').length, geysers, 'every geyser has its own circuit');
  for (const r of P.ROOMS.filter(r => !r.outdoor && !r.void)) {
    assert.ok(V.POINTS.some(p => p.kind === 'light' && p.room === r.id && p.level === r.level), `${r.name} has a light point`);
    assert.ok(V.ROOM_BOARDS.some(b => b.room === r.id && b.level === r.level), `${r.name} has a switch board`);
  }
  for (const db of ['MDB', 'SDB', 'ADB']) {
    const ph = Object.values(V.PHASES[db]), avg = ph.reduce((a, b) => a + b, 0) / 3;
    assert.ok(Math.max(...ph) - Math.min(...ph) <= Math.max(0.3 * avg, V.ASSUME.design.ev), `${db}: phases balanced (${ph.join(' / ')} W)`);
  }
  // earthing: two pits or more for the main DB, far enough apart
  const mp = V.EARTH.filter(e => e.for === 'MDB');
  assert.ok(mp.length >= 2, 'the main DB has at least two earth pits');
  for (let i = 0; i < mp.length; i++) for (let j = i + 1; j < mp.length; j++) assert.ok(Math.hypot(mp[i].x - mp[j].x, mp[i].y - mp[j].y) >= V.ASSUME.earthSpacing, `${mp[i].id}–${mp[j].id} are 6 m apart`);
  // fit-out for living in it: each item the first review found missing is now in the model
  const has = (sys, re) => V.RUNS.some(r => r.sys === sys && (!re || re.test(r.label)));
  assert.ok(V.NODES.some(n => n.kind === 'treat') && has('rising', /treatment/), 'the borewell water goes through a treatment skid before the tanks');
  assert.ok(has('city') && V.NODES.some(n => n.sys === 'city' && n.kind === 'valve'), 'a capped corporation water line with a meter reaches the sump');
  const acIn = P.FURNITURE.filter(f => f.t === 'acIndoor' && !f.aged);
  assert.equal(V.AC_LINES.length, acIn.length, 'every AC indoor unit has its refrigerant pair and a condensate drain');
  for (const a of V.AC_LINES) assert.ok(a.refM > 0 && a.drainM > 0, `${a.room} AC is piped`);
  const acEnds = V.RUNS.filter(r => r.sys === 'acDrain').map(r => r.pts.at(-1));
  for (const e of acEnds) { const r = V.roomAt(e[2] > P.LEVELS[1].ffl ? 1 : 0, e[0], e[1]); assert.ok(!r || r.outdoor, 'AC drains end outside, never inside a room'); }
  assert.ok(P.FITOUT?.insectMesh && P.FITOUT?.windowGrills, 'every glazed window gets insect mesh and a safety grill');
  assert.equal(P.FURNITURE.filter(f => f.t === 'stairGate').length, 2, 'child gates at the foot and the head of the stair');
  assert.ok(V.FIXTURES.some(f => f.room === 'worker_bath' && f.heater), "the worker's bath has a water heater");
  assert.ok(V.COLD_ONLY.every(f => ['dining', 'terrace_rear'].includes(f.room)), 'only the dining and rear terrace basins are cold only');
  assert.ok(V.POINTS.filter(p => p.kind === 'light').every(p => V.FITTINGS[p.fitting]), 'every light point has a fitting');
  assert.ok(P.FURNITURE.some(f => f.t === 'chimney') && has('duct') && (() => { const e = V.RUNS.find(r => r.sys === 'duct').pts.at(-1); return !V.roomAt(0, e[0], e[1]); })(), 'the kitchen chimney is ducted outside');
  for (const r of P.ROOMS.filter(r => /_bed$/.test(r.id) || r.id === 'worker_room')) assert.ok(P.FURNITURE.some(f => f.t === 'smokeDetector' && f.level === r.level && f.room === r.id), `${r.name} has a smoke detector`);
  assert.ok(P.FURNITURE.some(f => f.t === 'fireBlanket' && f.room === 'kitchen') && P.FURNITURE.some(f => f.t === 'fireExtinguisher' && f.room === 'kitchen'), 'the kitchen has a fire blanket and an extinguisher');
  assert.ok(V.NODES.some(n => n.kind === 'lpsMast') && V.RUNS.filter(r => r.sys === 'lps' && /Down conductor/.test(r.label)).length >= 2 && V.EARTH.filter(e => e.for === 'LPS').length >= 2, 'lightning protection: an air terminal, two down conductors, two earth pits');
  assert.ok(V.APPROVALS.length >= 5, 'the approvals checklist is in SERVICES.md');
  // SERVICES.md is generated from services.js: it must match
  assert.equal(readFileSync(new URL('./SERVICES.md', import.meta.url), 'utf8'), V.servicesMarkdown(), 'SERVICES.md is out of date: run npm run services');
  console.log(`✓ services: ${V.FIXTURES.length} wet fittings piped, ${V.STACK_LIST.length} soil stacks vented, ${V.CIRCUITS.length} circuits within their breakers, ${V.EARTH.length} earth pits`);
}

// ---- garden: every tree, shrub and palm keeps its roots clear of the house, the pits and the buried pipes ----
{
  const V = await import('./services.js');
  const pits = V.NODES.filter(n => ['septic', 'soak', 'recharge', 'sump', 'bore', 'filter', 'grease', 'pit', 'earthPit', 'chamber', 'gully', 'treat', 'greyTank'].includes(n.kind));
  const buried = V.SEGMENTS.filter(s => !['drip', 'reuse'].includes(s.sys) && Math.max(s.a[2], s.b[2]) < 0.5 && Math.abs(s.a[0] - s.b[0]) + Math.abs(s.a[1] - s.b[1]) > 0.01);
  const dSeg = (x, y, a, b) => { const dx = b[0] - a[0], dy = b[1] - a[1], L = dx * dx + dy * dy, t = L ? Math.max(0, Math.min(1, ((x - a[0]) * dx + (y - a[1]) * dy) / L)) : 0; return Math.hypot(x - a[0] - t * dx, y - a[1] - t * dy); };
  const dRect = (x, y, [x0, y0, x1, y1]) => Math.hypot(Math.max(x0 - x, 0, x - x1), Math.max(y0 - y, 0, y - y1));
  const [X0, Y0, X1, Y1] = P.PLOT;
  const all = [...P.PLANTING, ...P.PALMS.map(([x, y]) => ({ name: 'Coconut palm', cls: 'S', x, y }))];
  for (const t of all) {
    const k = P.CLEARANCE[t.cls], at = `${t.name} at ${t.x},${t.y}`;
    assert.ok(k, `${at} has no root class`);
    assert.ok(t.x > X0 + 1.5 && t.x < X1 - 1.5 && t.y > Y0 + 1.5 && t.y < Y1 - 1.5, `${at} is outside the compound wall`);
    const dp = Math.min(...P.SITE.plinths.map(q => dRect(t.x, t.y, q)));
    assert.ok(dp >= k.plinth, `${at} is ${dp.toFixed(1)}' from a plinth (needs ${k.plinth}')`);
    for (const n of pits) assert.ok(Math.hypot(t.x - n.x, t.y - n.y) >= k.pit, `${at} is too close to the ${n.kind} at ${n.x},${n.y}`);
    const pipe = buried.find(s => dSeg(t.x, t.y, s.a, s.b) < k.pipe);
    assert.ok(!pipe, `${at} is within ${k.pipe}' of a buried pipe (${pipe?.label})`);
  }
  // big trees only in the south and west of the plot (Vastu), and they stand off the west wall to shade it
  for (const t of P.PLANTING.filter(t => t.cls === 'L')) assert.ok(t.y < 0, `${t.name} is a big tree outside the west garden`);
  assert.ok(P.PLANTING.filter(t => t.cls !== 'S' && t.y < 0 && t.x > -1 && t.x < 58).length >= 4, 'too few shade trees along the west wall');
  assert.ok(!P.PLANTING.some(t => t.cls !== 'S' && t.x > 38 && t.y > 46), 'only shrubs and small trees in the north-east');
  for (const t of P.PLANTING) assert.ok(P.FURNITURE.some(f => f.x === t.x && f.y === t.y && (f.t === 'tree' || f.t === 'bush')), `${t.name} at ${t.x},${t.y} is not drawn`);
  assert.ok(P.HEDGES.every(h => P.FURNITURE.some(f => f.t === 'hedge' && f.x === h.x && f.y === h.y)), 'the front path hedge is not drawn');
  console.log(`✓ garden: ${P.PLANTING.filter(t => t.form !== 'bush').length} trees, ${P.PLANTING.filter(t => t.form === 'bush').length} shrubs and ${P.PALMS.length} palms clear of the plinths, pits and buried pipes`);
}

// ---- living additions (README 23-30) ----
{
  const V = await import('./services.js');
  const fIn = (t, room) => P.FURNITURE.filter(f => f.t === t && !f.aged && (!room || inside(f, room)));
  const ptsIn = room => V.POINTS.filter(p => p.room === room);
  // 1 workshop: in the old store room, off the garage, its bench and tools powered from the annex board
  assert.ok(P.roomById.annex_store.annex && P.DOORS.some(d => P.doorRooms(d).includes('annex_store') && P.doorRooms(d).includes('garage')), 'the workshop is not off the garage');
  for (const t of ['workbench', 'toolWall', 'printer3d', 'dustExtractor', 'exhaustFan', 'fireExtinguisher']) assert.ok(fIn(t, 'annex_store').length, `the workshop has no ${t}`);
  assert.ok(ptsIn('annex_store').some(p => p.kind === 's16') && ptsIn('annex_store').some(p => p.kind === 'ups' && p.label === 'printer3d') && ptsIn('annex_store').every(p => p.db === 'ADB'), 'the workshop is not wired from the annex DB with the printer on the inverter');
  // 2 smart home: a home server on the inverter with a cable to the hub, a smart lock on the main door, motion lights, a gate motor
  const srv = V.POINTS.find(p => p.label === 'homeServer');
  assert.ok(srv?.circuit?.backup && V.RUNS.some(r => r.sys === 'data' && /home server/.test(r.label)), 'the home server is not on the inverter and the network');
  const main = P.DOORS.find(d => d.name === 'Main door');
  assert.ok(fIn('smartLock').some(f => Math.abs(f.x - main.x) < main.w / 2 && Math.abs(f.y - main.y) < 0.6), 'no smart lock on the main door');
  assert.ok(V.POINTS.filter(p => p.motion).length >= 4 && V.POINTS.find(p => p.label === 'gateMotor')?.circuit, 'motion lights or the gate motor are not wired');
  // 3 water smarts: a tank controller wired to the pump, leak sensors at every sink, washer and geyser, drip on timers, greywater to trees only
  const tc = V.POINTS.find(p => p.label === 'tankController');
  assert.ok(tc?.circuit && tc.room === 'motor_room' && V.RUNS.some(r => r.sys === 'data' && /pump starter/.test(r.label)) && V.NODES.filter(n => n.kind === 'sensor').length >= 2, 'the tank controller is not wired to the pump with level sensors');
  const wet = V.FIXTURES.filter(f => ['washer', 'dishwasher', 'geyser', 'counter'].includes(f.t) && !f.zone.startsWith('W'));
  for (const f of wet) assert.ok(V.NODES.some(n => n.kind === 'leak' && n.x === f.x && n.y === f.y), `no leak sensor at the ${f.t} in ${f.room}`);
  assert.ok(V.NODES.some(n => n.kind === 'mvalve') && V.NODES.filter(n => n.kind === 'timer').length >= 2, 'no shut-off valve or drip timers');
  const greyEnds = V.RUNS.filter(r => r.sys === 'reuse').map(r => r.pts.at(-1));
  const edible = P.ROOMS.filter(r => ['kitchen_garden'].includes(r.id));
  assert.ok(greyEnds.every(([x, y, h]) => h < 0 && !edible.some(r => r.rects.some(q => x >= q[0] && x <= q[2] && y >= q[1] && y <= q[3]))), 'greywater must stay below ground and out of the kitchen garden');
  assert.ok(V.GREY_TREES.length >= 3 && V.FIXTURES.filter(f => f.t === 'washer' && f.level === 0).every(f => V.RUNS.some(r => r.sys === 'reuse' && r.pts.some(p => Math.abs(p[1] - 0.6) < 0.01))), 'the washers are not diverted to the trees');
  assert.ok(V.CIRCUITS.some(c => /Greywater pump/.test(c.desc)), 'the greywater pump is not wired');
  // 4 solar: the canopy over the open terrace, a second DC string and a battery on the inverter, bonded to E3, net-metered
  const cnp = fIn('solarCanopy')[0];
  assert.ok(cnp && cnp.level === 2 && P.roomById.roof_utility.rects.some(([a, b, c, d]) => cnp.x - cnp.w / 2 >= a && cnp.x + cnp.w / 2 <= c && cnp.y - cnp.d / 2 >= b && cnp.y + cnp.d / 2 <= d), 'the solar canopy is not over the open terrace');
  assert.ok(!P.FURNITURE.some(f => f.level === 2 && f.t === 'rwh' && Math.abs(f.x - cnp.x) < cnp.w / 2 + 1.2 && Math.abs(f.y - cnp.y) < cnp.d / 2 + 1.2 - 0.5), 'the canopy stands on the rain-water filter');
  assert.ok(V.NODES.filter(n => n.kind === 'pv').length === 2 && V.RUNS.filter(r => r.sys === 'dc' && /PV DC/.test(r.label)).length === 2 && V.NODES.some(n => n.kind === 'battery') && fIn('batteryBank', 'utility').length, 'the solar canopy, its string or the battery is missing');
  assert.ok(V.RUNS.some(r => r.sys === 'earth' && /canopy/.test(r.label)) && V.APPROVALS.some(a => /Net-metering.*kWp/.test(a)) && V.ASSUME.inverterVA >= 8000, 'the canopy is not earthed, or net metering and the inverter are not sized for both arrays');
  // 5 parents' comfort: night lights in each room on the way from their bed to their toilet, call buttons cabled with chimes, a shaded bench reached by steps
  const night = V.POINTS.filter(p => p.night);
  for (const r of ['bed2_bed', 'bed2_wardrobe', 'bed2_bath']) assert.ok(night.some(p => p.room === r && p.h - P.FFL < 1.5), `no low night light in ${r}`);
  assert.ok(night.every(p => p.circuit?.backup), 'the night lights are not on the inverter');
  assert.ok(['bed2_bed', 'bed2_bath'].every(r => fIn('callButton').some(f => f.room === r)) && V.RUNS.filter(r => r.sys === 'data' && /call (button|chime)/.test(r.label)).length >= 4, 'no cabled call buttons by the parents\' bed and WC, with chimes');
  const bench = fIn('bench').find(f => f.y < 0 && f.x < 10), shade = P.PLANTING.find(t => t.cls !== 'S' && bench && Math.hypot(t.x - bench.x, t.y - bench.y) < 8);
  assert.ok(bench && shade && P.SITE.steps.some(([a, b, c, d, dx, dy]) => dy === -1 && c <= 0 && a >= -5), 'no shaded bench in the west garden with steps down to it from the thinnai');
  // 6 storage: shoes and a bench by the carport steps, a loft on every wardrobe, a cupboard under the upper flight, bikes and tools off the car's path
  const steps = P.SITE.steps.find(([a, b, c, d]) => a === -5.4 && b === 46.375);
  for (const t of ['shoeCabinet', 'bench']) assert.ok(fIn(t).some(f => f.y > 46.375 && f.y < 48.5 && f.x > steps[2] && f.x - steps[2] < 15), `no ${t} by the steps from the carport`);
  for (const w of P.FURNITURE.filter(f => f.t === 'wardrobe' && !f.aged)) assert.ok(fIn('loft').some(l => l.level === w.level && l.x === w.x && l.y === w.y && l.len === w.len), `no loft over the wardrobe at ${w.x},${w.y}`);
  { const c = fIn('cupboard', 'stairs')[0], fl = P.stairPlan(0).flights.find(f => f.h0 > 0);
    assert.ok(c && c.x - c.d / 2 >= fl.rect[0] && c.x + c.d / 2 <= fl.rect[2] && c.y - c.w / 2 >= fl.rect[1] - 0.3 && c.y + c.w / 2 <= fl.rect[3] + 0.3, 'no cupboard under the upper flight');
    const under = fl.h0 + (c.x - c.d / 2 - fl.rect[0]) / P.STAIR.tread * P.STAIR.riser - 0.6;
    assert.ok(c.h <= under + 0.1, `the under-stair cupboard (${c.h}') is taller than the flight above it (${under.toFixed(1)}')`); }
  const shut = P.DOORS.find(d => d.name === 'Garage shutter');
  for (const t of ['bikeStand', 'gardenTools']) assert.ok(fIn(t, 'garage').some(f => Math.abs(f.y - shut.y) > shut.w / 2 + 0.5), `no ${t} in the garage clear of the car`);
  // 7 terrace: the tea corner under the canopy with a socket, grow bags in the sun on a drip line, the pergola seating kept
  const inCanopy = f => Math.abs(f.x - cnp.x) < cnp.w / 2 && Math.abs(f.y - cnp.y) < cnp.d / 2;
  assert.ok(['roundTable', 'teaCart'].every(t => fIn(t, 'roof_utility').some(inCanopy)) && fIn('armchair', 'roof_utility').filter(inCanopy).length >= 2 && V.POINTS.some(p => p.label === 'teaCart' && p.circuit), 'no tea corner under the solar canopy with a socket');
  const bags = fIn('growBag', 'roof_utility');
  assert.ok(bags.length >= 5 && !bags.some(inCanopy) && bags.every(b => V.SEGMENTS.some(s => s.sys === 'drip' && s.level === 2 && Math.abs(s.a[1] - b.y) < 0.5 && b.x >= Math.min(s.a[0], s.b[0]) - 0.5 && b.x <= Math.max(s.a[0], s.b[0]) + 0.5)), 'the grow bags are shaded or not on a drip line');
  assert.ok(fIn('pergola', 'roof_garden').length && fIn('sofa', 'roof_garden').length, 'the pergola seating is gone');
  // 8 repair access: an access panel for every indoor wet zone, a cleaning eye on every soil stack, a shaft round each board, every circuit labelled
  for (const z of V.ZONES.filter(z => z.entry && z.rooms.some(id => !P.roomById[id].outdoor))) assert.ok(V.NODES.some(n => n.kind === 'access' && n.zone === z.id && z.rooms.includes(n.room)), `no access panel for ${z.name}`);
  for (const st of V.STACK_LIST) assert.ok(V.NODES.some(n => n.kind === 'cleanout' && n.x === st.x && n.y === st.y), `no cleaning eye on the ${st.zone} soil stack`);
  for (const [id, lvl] of [['MDB', 0], ['SDB', 1]]) assert.ok(fIn('serviceShaft').some(f => f.level === lvl && Math.abs(f.x - 16.2) < 1 && Math.abs(f.y - 23) < f.w / 2), `no service shaft round the ${id}`);
  { const { readFileSync } = await import('node:fs'), md = readFileSync(new URL('./SERVICES.md', import.meta.url), 'utf8'), lab = md.slice(md.indexOf('### Board labels'));
    for (const c of V.CIRCUITS) assert.ok(lab.includes(`\n${c.id.padEnd(4)} ${c.phase}`), `circuit ${c.id} has no board label`); }
  console.log('✓ additions: workshop, smart home, water smarts, solar, parents\' comfort, storage, terrace, repair access');
}

// ---- schedule ----
const size = (M, r) => { const s = M.roomSize(r); return `${M.ftIn(s.w)} × ${M.ftIn(s.d)}`; };
const change = (a, b) => Math.abs(a - b) < 0.5 ? 'same' : `${a > b ? '+' : '−'}${D.sqft(Math.abs(a - b))}`;
for (const { id: L, name } of LEVELS) {
  const ids = [...new Set([...onLevel(L), ...C.ROOMS.filter(r => r.level === L)].filter(r => !r.annex).map(r => r.id))];
  const rows = ids.map(id => {
    const r = roomById[id]?.level === L ? roomById[id] : null, c = C.roomById[id]?.level === L ? C.roomById[id] : null;   // linen moved floors
    const lite = r ? [size(P, r), r.void ? 'void' : P.sqft(P.roomArea(r))] : ['removed', ''];
    const comp = c ? [size(C, c), c.void ? 'void' : C.sqft(C.roomArea(c))] : ['new', ''];
    const delta = r && c && !r.void && !c.void ? change(P.roomArea(r), C.roomArea(c)) : '';
    return `| ${(r || c).name} | ${lite.join(' | ')} | ${comp.join(' | ')} | ${delta} |`;
  });
  console.log(`\n**${name}**: carpet ${P.sqft(P.carpet(L))} sq.ft (compact ${C.sqft(C.carpet(L))})\n\n| Room | Lite | sq.ft | Compact | sq.ft | Change |\n| --- | --- | --- | --- | --- | --- |\n${rows.join('\n')}`);
}
const total = carpetAll(P);
console.log(`\nCarpet area, house (indoor rooms, all floors): ${P.sqft(total)} sq.ft · ${P.sqm(total)} m² (compact ${C.sqft(carpetAll(C))}, duplex ${D.sqft(carpetAll(D))})`);
console.log(`Built-up area, house (wall centre-lines, all floors): ${P.sqft(builtUp(P))} sq.ft (compact ${C.sqft(builtUp(C))}, duplex ${D.sqft(builtUp(D))})`);
console.log(`Outbuildings (garage block, sump-corner block, outside bath): ${P.sqft(P.annexArea())} sq.ft`);
console.log(`Columns: ${P.columns().length} on the ground floor, ${P.columnsOn(1).length} carried up to the first, ${P.columnsOn(2).length} to the roof`);
console.log('All plan rules pass ✓');
