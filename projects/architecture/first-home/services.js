// =============================================================================
// FIRST HOME — SERVICES: PLUMBING AND WIRING BASICS AS THEIR OWN 3D MODELS
// The pipes and cables a builder lays in a small, bare house that is often empty:
//   plumbing — the borewell and the sump by the gate, the rising main to the tank on the service room's roof, cold supply
//              to every tap (the kitchen yard and the laundry court included), hot-water lines from a geyser point in each
//              bath, soil to the septic tank behind the laundry court, kitchen and yard water to a grease trap and the
//              banana circle, laundry water to a soak trench, a vent stack, rain to a recharge pit; the farm's own branch
//              to a tank on the feed store for the troughs and the shed taps, the worker's home with its tank and its own
//              septic tank, and the biogas line from the plant behind the sheds to the kitchen hob;
//   wiring   — the meter at the gate, a DB in the house with an "away" isolator that cuts everything but the gate light,
//              a night lamp and the terrace; a farm board in the pump room for the borewell, the sump pump, the sheds,
//              the feed store, the worker's home and the shop, which stays on when the family is away (the animals need
//              it); earth pits, and empty conduits for a camera, Wi-Fi, a TV and an AC in each bedroom later.
// Common Indian practice (NBC 2016, IS 732 wiring, IS 1172 / IS 2065 plumbing, IS 3043 earthing). A coordinated layout
// for planning and costing, not a stamped drawing. Every assumption sits in ASSUME.
// Plan +x = North, +y = East. Points are [x, y, h] with h in feet above the ground outside.
// =============================================================================
import * as P from './plan.js';

const { LEVELS, ROOMS, FURNITURE, WALL_H, FFL, roomById } = P;
const ROOF = LEVELS[1].ffl, CEIL0 = FFL + WALL_H, CEIL1 = ROOF + WALL_H, TOP = CEIL1 + 0.6;   // terrace floor; ceilings; service room roof

export const ASSUME = {
  pipe: 'CPVC for cold and hot supply, uPVC SWR for soil, waste and vents, uPVC for rain, HDPE for the buried rising main',
  cold: 20, coldMain: 25, hot: 15, soil: 110, waste: 50, trap: 75, vent: 75, rain: 110, rising: 25, city: 20,
  branchH: 7,                                 // supply branches in the wall chase at 7' above the floor
  under: FFL - 1.0, buried: -1.5,             // drains in the plinth fill; buried runs outside
  tank: { x: 4, y: 4, base: TOP + 1.0, height: 4.6, litres: 1500 },   // one 1,500 L tank on a 1' stand on the service room roof
  farmTank: { x: 80, y: -14, base: FFL + WALL_H + 0.6 + 1.0, litres: 500 },   // on the feed store's roof: troughs and shed taps by gravity
  workerTank: { x: -9, y: 99, base: FFL + WALL_H + 0.6 + 1.0, litres: 500 },   // on the worker's home
  supply: 'single-phase 230 V from the street pole at the gate (TNEB); about 8 kW sanctioned covers the house and the farm. Three-phase only if a bigger borewell pump is needed',
  design: { light: 60, fan: 60, exhaust: 60, s6: 100, s16: 1000, ac: 1500, geyser: 2000, pump: 750, bore: 1100 },
  cable: { light: 1.5, s6: 2.5, s16: 4, ac: 4, geyser: 2.5, pump: 2.5, bore: 4 }, mcb: { light: 10, s6: 16, s16: 20, ac: 20, geyser: 16, pump: 16, bore: 20 },
  diversity: 0.6, boardH: 4.25, s6H: 1, gas: 15,
  away: 'a 2-pole 40 A isolator on the house DB marked AWAY: it cuts every house circuit but L3 (gate light, night lamp, terrace). The farm board is fed separately from the meter and is never cut, because the animals need water and light every day',
};
const A = ASSUME;

export const SYS = {
  cold:   { group: 'plumbing', name: 'Cold water (CPVC)', color: 0x1f6fe0 },
  hot:    { group: 'plumbing', name: 'Hot water from the geyser points (CPVC)', color: 0xe02020 },
  rising: { group: 'plumbing', name: 'Sump and rising main', color: 0x0b2f7a },
  city:   { group: 'plumbing', name: 'Corporation water line', color: 0x6f9be8 },
  soil:   { group: 'plumbing', name: 'Soil, WC (uPVC SWR)', color: 0x6b3a1e },
  waste:  { group: 'plumbing', name: 'Waste: floor traps, basins, sinks', color: 0xb08a4a },
  vent:   { group: 'plumbing', name: 'Vent stack', color: 0x8c8c8c },
  rain:   { group: 'plumbing', name: 'Rain water to the recharge pit', color: 0x14a38f },
  farm:   { group: 'plumbing', name: 'Farm water: shed tank, troughs, worker\'s home, shop', color: 0x00897b },
  gas:    { group: 'plumbing', name: 'Biogas line to the kitchen hob', color: 0xf2b705 },
  mains:  { group: 'wiring', name: 'Service cable, meter to DB (armoured)', color: 0x111111 },
  light:  { group: 'wiring', name: 'Lights and fans, 1.5 mm²', color: 0xff8a00 },
  s6:     { group: 'wiring', name: '6 A sockets, 2.5 mm²', color: 0x2a9d5c },
  power:  { group: 'wiring', name: '16 A power, kitchen and washer, 4 mm²', color: 0x7b2cbf },
  ac:     { group: 'wiring', name: 'AC points (for later), 4 mm²', color: 0x0aa5e8 },
  heavy:  { group: 'wiring', name: 'Geysers and the pump, 2.5 mm²', color: 0xd81b60 },
  earth:  { group: 'wiring', name: 'Earthing', color: 0x2e7d32 },
  data:   { group: 'wiring', name: 'Empty conduits: camera, Wi-Fi, TV', color: 0x5c6bc0 },
};

const EPS = 1e-6, runs = [], nodes = [];
const len3 = (a, b) => Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]);
const round = (v, d = 3) => Math.round(v * 10 ** d) / 10 ** d;
const run = (sys, pts, size, label) => { const p = pts.filter((q, i) => !i || len3(q, pts[i - 1]) > 1e-4).map(q => q.map(v => round(v))); if (p.length > 1) runs.push({ sys, size, label, pts: p }); return p; };
const node = (kind, sys, x, y, h, label, extra = {}) => { const n = { kind, sys, x: round(x), y: round(y), h: round(h), label, ...extra }; nodes.push(n); return n; };
const ortho = (a, b, h) => [[a[0], a[1], h], [b[0], a[1], h], [b[0], b[1], h]];
const backDir = rot => ({ 0: [0, -1], 90: [-1, 0], 180: [0, 1], 270: [1, 0] })[((rot || 0) % 360 + 360) % 360];

/* ============================================================= PLUMBING === */
const WET = {
  wc:           { cold: true, drain: 'soil', tap: 1.3, back: 1.0 },
  shower:       { cold: true, hot: true, drain: 'waste', tap: 3.6, back: 'd', trap: true },
  basinCounter: { cold: true, hot: true, drain: 'waste', tap: 2.9, back: 0.8 },
  counter:      { cold: true, drain: 'waste', tap: 3.4, back: 0.9, when: f => f.sink?.length },
  washArea:     { cold: true, drain: 'waste', tap: 2.0, back: 1.0, trap: true, outside: true },
  dishSink:     { cold: true, drain: 'waste', tap: 3.4, back: 0.9, outside: true },
  cleanTrough:  { cold: true, drain: 'waste', tap: 2.6, back: 0.8, outside: true },
};
const HOUSE = r => r && !r.outer;                 // the house and its two yards; the farm's rooms are outer
const ALL_FIXTURES = FURNITURE.filter(f => WET[f.t] && (!WET[f.t].when || WET[f.t].when(f))).map(f => {
  const w = WET[f.t], [bx, by] = backDir(f.rot), back = w.back === 'd' ? f.d / 2 - 0.3 : w.back;
  const along = f.sink?.length ? f.sink[0] : 0, [ax, ay] = [by !== 0 ? 1 : 0, bx !== 0 ? 1 : 0].map(v => v * along * (f.rot === 180 || f.rot === 270 ? -1 : 1));
  const level = f.level, floor = f.lift ? 0 : LEVELS[level].ffl, room = ROOMS.find(r => r.level === level && r.rects.some(([x0, y0, x1, y1]) => f.x >= x0 && f.x <= x1 && f.y >= y0 && f.y <= y1));
  return { t: f.t, level, room: room?.id, house: HOUSE(room), x: f.x + bx * back + ax, y: f.y + by * back + ay, floor, ...w };
});
export const FIXTURES = ALL_FIXTURES.filter(f => f.house);
export const FARM_FIXTURES = ALL_FIXTURES.filter(f => !f.house);   // the worker's kitchen sink, WC, shower and basin

// the wet wall: both baths share the wall at x 12–17, y 6; one downtake above it, one soil stack outside the west wall,
// straight down through the laundry court to the septic tank behind it. The pits, tanks and the biogas plant: P.FARM.
const F = P.FARM, STACK = [14.5, -0.6], CHAMBER = [14.5, -1.8], SEPTIC = F.septic, SOAK = F.soak;
const SUMP = F.sump, PUMP = F.pump, RECHARGE = F.recharge;
const SOIL_LINE = [[14.5, -1.8], [14.5, SEPTIC.y + SEPTIC.d / 2]];
export const STACK_LIST = [{ id: 'S1', name: 'Soil stack with vent, outside the west wall behind the baths', x: STACK[0], y: STACK[1] }];

function buildPlumbing() {
  const T = A.tank;
  node('tank', 'cold', T.x, T.y, T.base, `${T.litres} L tank on the service room roof, float switch, stop valve at the outlet`);
  node('valve', 'cold', T.x + 2, T.y, T.base + 0.3, 'Stop valve: shut it when the house is locked up');
  // header: tank → the service room's north edge → down to the terrace → along the terrace to the two downtakes
  const out = [T.x + 2, T.y, T.base + 0.3], edge = [12.6, T.y];
  const h1 = ROOF + 0.3;
  run('cold', [out, [edge[0], edge[1], out[2]], [edge[0], edge[1], h1], [12.6, 6, h1]], A.coldMain, 'Tank to the bath downtake');
  run('cold', [[12.6, 6, h1], [12.6, 27, h1], [5.5, 27, h1], [5.5, 33.2, h1]], A.cold, 'Terrace line to the kitchen downtake');
  // service room sink, straight off the tank, inside the room
  const ss = FIXTURES.find(f => f.level === 1);
  if (ss) run('cold', [[T.x + 2, T.y, T.base + 0.3], [T.x + 2, T.y, CEIL1 - 0.4], [ss.x, T.y, CEIL1 - 0.4], [ss.x, ss.y, CEIL1 - 0.4], [ss.x, ss.y, ss.floor + ss.tap]], A.cold, 'Service room sink');
  // downtakes
  const bathDown = [12.6, 6], kitDown = [5.5, 33.2], BH = FFL + A.branchH;
  run('cold', [[...bathDown, h1], [...bathDown, BH]], A.cold, 'Bath downtake');
  run('cold', [[...kitDown, h1], [...kitDown, BH]], A.cold, 'Kitchen downtake');
  for (const f of FIXTURES.filter(f => f.level === 0)) {
    const from = f.room === 'kitchen' || f.room === 'kitchen_yard' ? kitDown : bathDown;
    const tapH = f.floor + f.tap;
    // the kitchen yard's taps: out of the kitchen wall, buried under the side veranda, then up in the yard
    if (f.room === 'kitchen_yard') run('cold', [[...from, BH], [-0.6, from[1], BH], [-0.6, from[1], A.buried], [-6, from[1], A.buried], [-6, f.y, A.buried], [f.x, f.y, A.buried], [f.x, f.y, tapH]], A.cold, `Kitchen yard: ${f.t}`);
    else if (f.room === 'laundry_court') run('cold', [[...from, BH], [from[0], -0.6, BH], [f.x, -0.6, BH], [f.x, f.y, BH], [f.x, f.y, tapH]], A.cold, 'Laundry court: washing stone tap');
    else run('cold', [[...from, BH], ...ortho(from, [f.x, f.y], BH).slice(1), [f.x, f.y, tapH]], A.cold, `${f.t} cold`);
    node('tap', 'cold', f.x, f.y, tapH, `${f.t} (${f.room})`);
    if (f.hot) {   // a geyser point on the shared wall, high up, in each bath
      const gz = [f.room === 'master_bath' ? 12.4 : 12.4, f.room === 'master_bath' ? 5.4 : 6.6, FFL + 6.6];
      run('hot', [gz, [gz[0], gz[1], BH - 0.3], ...ortho([gz[0], gz[1]], [f.x, f.y], BH - 0.3).slice(1), [f.x, f.y, tapH - 0.2]], A.hot, `${f.t} hot`);
    }
    // drains under the floor to the chamber outside the west wall (soil by the stack, waste through a gully)
    if (f.room === 'kitchen_yard') { run('waste', [[f.x, f.y, 0.1], [f.x, f.y, A.buried], [-12.45, f.y, A.buried], [-12.45, 34.6, A.buried], [F.grease.x, 34.6, A.buried]], A.waste, `${f.t} to the grey drain`); node('gully', 'waste', f.x, f.y, 0, `Gully trap, ${f.t}`); continue; }
    if (f.room === 'laundry_court') { run('waste', [[f.x, f.y - 1, 0], [10, -4.4, A.buried], [4, -4.4, A.buried], [4, F.trench.y + F.trench.d / 2, A.buried]], A.waste, 'Washing stone to the soak trench'); node('gully', 'waste', 10, -4.4, 0, 'Gully trap at the washing stone'); continue; }
    const sys = f.drain, size = sys === 'soil' ? A.soil : f.trap ? A.trap : A.waste;
    if (f.room === 'kitchen') { run('waste', [[f.x, f.y, f.floor + 1.5], [f.x, f.y, A.under], [f.x, 34.6, A.under], [f.x, 34.6, A.buried]], A.waste, 'Kitchen sink to the grey drain'); continue; }
    run(sys, [[f.x, f.y, f.floor + (sys === 'soil' ? 0.3 : 0.1)], [f.x, f.y, A.under], [f.x, STACK[1] + 0.6, A.under], [STACK[0], STACK[1] + 0.6, A.under], [STACK[0], STACK[1], A.under]], size, `${f.t} (${f.room}) ${sys}`);
  }
  for (const g of [['master_bath', 12.6, 2.6], ['common_bath', 12.6, 8.2]]) node('trap', 'waste', g[1], g[2], FFL, `Floor trap, ${g[0]}`);
  // stack, vent and the run to the septic tank
  run('soil', [[STACK[0], STACK[1], A.under], [STACK[0], STACK[1], A.buried], ...SOIL_LINE.map(([x, y]) => [x, y, A.buried])], A.soil, 'Chamber, then the soil line along the back to the septic tank');
  run('vent', [[STACK[0], STACK[1], A.under], [STACK[0], STACK[1], ROOF + 6.5]], A.vent, 'Vent stack, 2 m over the terrace');
  node('cowl', 'vent', STACK[0], STACK[1], ROOF + 6.5, 'Vent cowl');
  node('chamber', 'soil', CHAMBER[0], CHAMBER[1], 0, 'Inspection chamber');
  node('septic', 'soil', SEPTIC.x, SEPTIC.y, 0, 'Septic tank behind the laundry court (two chambers, for 5 people)', { w: SEPTIC.w, d: SEPTIC.d });
  run('soil', [[SEPTIC.x + SEPTIC.w / 2, SEPTIC.y, A.buried], [SOAK.x - SOAK.d / 2, SOAK.y, A.buried]], A.soil, 'Septic tank to the soak pit');
  node('soak', 'soil', SOAK.x, SOAK.y, 0, 'Soak pit', { d: SOAK.d });
  // kitchen and yard grey water: out the front under the veranda, to the grease trap and on to the banana circle (SITE.drains)
  run('waste', [[5.5, 34.6, A.buried], [F.grease.x, 34.6, A.buried], [F.grease.x, F.grease.y, A.buried]], A.waste, 'Grey drain: kitchen sink to the grease trap');
  run('waste', [[F.grease.x, F.grease.y, A.buried], [F.banana.x, F.banana.y, A.buried]], A.waste, 'Grease trap to the banana circle');
  node('grease', 'waste', F.grease.x, F.grease.y, 0, 'Grease trap', { d: 2 });
  node('pit', 'waste', F.banana.x, F.banana.y, 0, 'Banana circle: a mulched pit that soaks up the kitchen water', { d: 3 });
  node('soak', 'waste', F.trench.x, F.trench.y, 0, 'Soak trench for the laundry water (the washing stone only; no soap into the banana circle)', { d: F.trench.d });
  // borewell, sump, pump and rising main to the house tank
  node('bore', 'rising', F.borewell.x, F.borewell.y, 0, 'Borewell with a 1.5 HP submersible pump, filling the sump', { d: 1 });
  run('rising', [[F.borewell.x, F.borewell.y, 0.3], [F.borewell.x, F.borewell.y, A.buried], [F.borewell.x, SUMP.y, A.buried], [SUMP.x + SUMP.w / 2, SUMP.y, A.buried], [SUMP.x + SUMP.w / 2, SUMP.y, 0]], 32, 'Borewell to the sump');
  node('sump', 'rising', SUMP.x, SUMP.y, 0, '10,000 L sump by the gate, filled by the borewell (and the corporation line where there is one)', { w: SUMP.w, d: SUMP.d });
  node('pump', 'rising', PUMP[0], PUMP[1], 0.2, 'Pump in the pump room, with float switches in the house tank and the shed tank');
  const R = [[...PUMP, 0.2], [...PUMP, A.buried], [PUMP[0], 99.4, A.buried], [56.5, 99.4, A.buried], [56.5, 42, A.buried], [29.2, 42, A.buried], [29.2, 14, A.buried],
    [28.6, 14, A.buried], [28.6, 14, ROOF + 0.3], [12.9, 14, ROOF + 0.3], [12.9, T.y, ROOF + 0.3], [12.9, T.y, T.base + T.height], [T.x, T.y, T.base + T.height]];
  run('rising', R, A.rising, 'Rising main, pump room to the house tank, buried along the drive and the north lawn');
  run('city', [[61, 110.5, A.buried], [61, SUMP.y + SUMP.d / 2, A.buried], [SUMP.x, SUMP.y + SUMP.d / 2, 0]], A.city, 'Capped corporation line from the street to the sump, for when the village supply comes');
  // the farm: a branch off the rising main along the track to the shed tank on the feed store, then by gravity to the
  // troughs and a tap in each shed; the worker's home and the shop off the main along the street side
  const FT = A.farmTank, WT = A.workerTank;
  run('farm', [[56.5, 42, A.buried], [56.5, -14, A.buried], [70.4, -14, A.buried], [70.4, -14, FT.base - 1], [FT.x, -14, FT.base - 1], [FT.x, FT.y, FT.base - 1], [FT.x, FT.y, FT.base + A.tank.height]], A.rising, 'Rising main branch to the shed tank on the feed store');
  node('tank', 'farm', FT.x, FT.y, FT.base, `${FT.litres} L shed tank on the feed store roof, float switch`);
  const troughs = FURNITURE.filter(f => f.t === 'trough');
  for (const t of troughs) {
    run('farm', [[FT.x - 1.8, FT.y, FT.base + 0.3], [70.8, FT.y, FT.base + 0.3], [70.8, FT.y, A.buried], [70.8, t.y, A.buried], [t.x, t.y, A.buried], [t.x, t.y, 1.2]], A.cold, 'Shed tank to a trough (float valve)');
    node('tap', 'farm', t.x, t.y, 1.2, 'Trough float valve');
  }
  for (const [x, y, what] of [[84.4, -24, 'Cow shed: tap and hose for washing the floor'], [84.4, -5, 'Goat shed tap']]) {
    run('farm', [[FT.x, FT.y + 1.8, FT.base + 0.3], [84.4, FT.y + 1.8, FT.base + 0.3], [84.4, FT.y + 1.8, 3], [84.4, y, 3], [x, y, 3]], A.cold, what);
    node('tap', 'farm', x, y, 3, what);
  }
  run('farm', [[PUMP[0], 99.4, A.buried], [-9, 99.4, A.buried], [-9, 99.4, WT.base - 1], [WT.x, WT.y, WT.base - 1], [WT.x, WT.y, WT.base + A.tank.height]], A.cold, 'Main to the worker\'s tank');
  node('tank', 'farm', WT.x, WT.y, WT.base, `${WT.litres} L tank on the worker's home`);
  run('farm', [[58.5, 99.4, A.buried], [58.5, 108, A.buried], [58.5, 108, FFL + 3.4]], A.cold, 'Shop tap (for the milk cans)');
  node('tap', 'farm', 58.5, 108, FFL + 3.4, 'Shop tap');
  // the worker's home: down from its tank to each fitting; soil and waste to its own septic tank by the street
  const WS = F.wSeptic, WK = F.wSoak;
  for (const f of FARM_FIXTURES) {
    const tapH = f.floor + f.tap;
    run('farm', [[WT.x, WT.y, WT.base + 0.3], [WT.x, WT.y, FFL + A.branchH], [WT.x, f.y, FFL + A.branchH], [f.x, f.y, FFL + A.branchH], [f.x, f.y, tapH]], A.cold, `Worker's ${f.t}`);
    node('tap', 'farm', f.x, f.y, tapH, `${f.t} (${f.room})`);
    run(f.drain, [[f.x, f.y, f.floor + 0.2], [f.x, f.y, A.under], [f.x, 103.4, A.under], [-9, 103.4, A.under], [-9, 103.4, A.buried], [-9, WS.y - WS.d / 2, A.buried]], f.drain === 'soil' ? A.soil : A.waste, `Worker's ${f.t} to the septic tank`);
  }
  node('septic', 'soil', WS.x, WS.y, 0, 'Worker\'s septic tank by the street (small, for 2 people)', { w: WS.w, d: WS.d });
  run('soil', [[WS.x + WS.w / 2, WS.y, A.buried], [WK.x - WK.d / 2, WK.y, A.buried]], A.soil, 'Worker\'s septic tank to its soak pit');
  node('soak', 'soil', WK.x, WK.y, 0, 'Worker\'s soak pit', { d: WK.d });
  // biogas: the plant behind the sheds takes the cow's dung and the kitchen waste; its gas runs buried along the back and up the kitchen wall
  // to a second hob on the kitchen counter (the LPG stays as the back-up)
  const B = F.biogas;
  node('pit', 'gas', B.x, B.y, 0, '1 m³ fixed-dome biogas plant on the cow\'s dung and the kitchen waste: about 40 to 60 minutes of cooking a day (estimate)', { d: B.r * 2 });
  run('gas', [[B.x, B.y, 0.5], [B.x, B.y, A.buried], [B.x, -13.2, A.buried], [-6, -13.2, A.buried], [-6, 29, A.buried], [-0.6, 29, A.buried], [-0.6, 29, FFL + 3], [0.6, 29, FFL + 3], [0.6, 33.4, FFL + 3], [8.8, 33.4, FFL + 3.1]], A.gas, 'Biogas line to the kitchen hob, with a water trap at the low point, sleeved under the veranda');
  node('valve', 'gas', -6, 29, 1, 'Water trap and gas valve in the kitchen yard, by the veranda');
  // rain: four outlets on the terrace, downpipes outside the walls, buried to the recharge pit
  for (const [x, y] of P.DOWNPIPES) {
    const outside = y < 1 ? [x, -0.6] : [28.6, y];
    run('rain', [[x, y, ROOF + 0.1], [...outside, ROOF + 0.1], [...outside, A.buried], ...ortho(outside, [30.4, outside[1]], A.buried).slice(1), [30.4, RECHARGE.y, A.buried], [RECHARGE.x, RECHARGE.y, A.buried]], A.rain, 'Downpipe to the recharge pit');
    node('outlet', 'rain', x, y, ROOF + 0.05, 'Rain-water outlet with a grating');
  }
  node('recharge', 'rain', RECHARGE.x, RECHARGE.y, 0, 'Recharge pit, 3\' across, 6\' deep, with a silt trap', { d: RECHARGE.d });
}

/* ============================================================== WIRING === */
export const BOARDS = {
  MB: { id: 'MB', name: 'Meter board on the gate pillar (energy meter, 63 A main switch, a feed to the house and one to the farm)', x: 35.2, y: 109.4, h: 4.5, level: 0 },
  DB: { id: 'DB', name: 'House DB in the living room, on the kitchen wall (40 A RCCB, the AWAY isolator, 9 MCBs)', x: 11.25, y: 23.2, h: FFL + 5, level: 0 },
  FB: { id: 'FB', name: 'Farm board in the pump room (40 A RCCB, 7 MCBs, never cut by AWAY)', x: 68.6, y: 104, h: FFL + 5, level: 0 },
};
export const FITTINGS = {
  downlight: { name: 'LED surface downlight, 15 W', w: 15, shape: 'disc' },
  batten: { name: 'LED batten, 4 ft, 20 W', w: 20, shape: 'batten' },
  bath: { name: 'LED ceiling light, IP44, 12 W', w: 12, shape: 'disc' },
  porch: { name: 'LED ceiling light, IP54, 12 W', w: 12, shape: 'disc' },
  pillar: { name: 'LED gate pillar light with a dusk sensor, 9 W', w: 9, shape: 'pillar' },
};
export const CIRCUITS = [], POINTS = [];
const centre = q => [(q[0] + q[2]) / 2, (q[1] + q[3]) / 2];
const ceilOf = r => r.level ? CEIL1 : CEIL0;
const fitting = r => r.outdoor ? 'porch' : r.floor === 'wet' && r.level === 0 ? 'bath' : /kitchen|service/.test(r.id) ? 'batten' : 'downlight';

function buildWiring() {
  const DB = BOARDS.DB, MB = BOARDS.MB;
  node('meter', 'mains', MB.x, MB.y, MB.h, MB.name); node('db', 'mains', DB.x, DB.y, DB.h, DB.name);
  run('mains', [[MB.x, MB.y, MB.h], [MB.x, MB.y, A.buried], [MB.x, 36.2, A.buried], [11.25, 36.2, A.buried], [11.25, 34.6, A.buried], [11.25, 34.6, FFL - 0.5], [11.25, 23.2, FFL - 0.5], [DB.x, DB.y, DB.h]], 10, 'Service cable to the house, 10 mm² armoured, buried from the gate');
  const FB = BOARDS.FB;
  node('db', 'mains', FB.x, FB.y, FB.h, FB.name);
  run('mains', [[MB.x, MB.y, MB.h], [MB.x, 108.6, A.buried], [53.2, 108.6, A.buried], [53.2, FB.y, A.buried], [FB.x, FB.y, A.buried], [FB.x, FB.y, FB.h]], 6, 'Feed to the farm board, 6 mm² armoured, buried along the street wall');
  const circuit = (id, kind, sys, name, pts, extra = {}) => {
    const load = pts.reduce((s, p) => s + (A.design[p.kind] ?? 0), 0), db = extra.db ?? 'DB', B0 = BOARDS[db];
    CIRCUITS.push({ id, db, kind, name, points: pts.length, load, cable: A.cable[kind], mcb: A.mcb[kind], ...extra });
    for (const p of pts) {
      POINTS.push({ ...p, circuit: id });
      const hc = (p.level ? CEIL1 : CEIL0) - 0.35, outside = p.ground;
      if (db === 'FB') {   // the farm board's cables run buried: along the street side, then up the track to the sheds
        const shed = p.x > 30 && p.y < 99, mid = shed ? [[56.5, 99, A.buried], [56.5, p.y, A.buried]] : [[p.x, 99, A.buried]];
        run(sys, [[B0.x, B0.y, B0.h], [B0.x, B0.y, A.buried], [B0.x, 99, A.buried], ...mid, [p.x, p.y, A.buried], [p.x, p.y, p.h]], A.cable[kind], `${id} ${p.kind} ${p.room ?? ''}`);
        continue;
      }
      const path = outside ? [[DB.x, DB.y, DB.h], [DB.x, DB.y, A.buried], ...ortho([DB.x, DB.y], [p.x, p.y], A.buried).slice(1), [p.x, p.y, p.h]]
        : p.level ? [[DB.x, DB.y, DB.h], [DB.x, DB.y, CEIL0 - 0.35], [6, DB.y, CEIL0 - 0.35], [6, 14, CEIL0 - 0.35], [6, 14, hc], ...ortho([6, 14], [p.x, p.y], hc).slice(1), [p.x, p.y, p.h]]
        : [[DB.x, DB.y, DB.h], [DB.x, DB.y, hc], ...ortho([DB.x, DB.y], [p.x, p.y], hc).slice(1), [p.x, p.y, p.h]];
      run(sys, path, A.cable[kind], `${id} ${p.kind} ${p.room ?? ''}`);
    }
  };
  const lightsIn = ids => ids.flatMap(id => {
    const r = roomById[id], pts = [];
    r.rects.forEach(q => {
      const a = (q[2] - q[0]) * (q[3] - q[1]); if (a < 20) return;
      const [cx, cy] = centre(q), n = Math.max(1, Math.round(a / (r.outdoor ? 150 : 110)));
      for (let i = 0; i < n; i++) {
        const long = q[2] - q[0] > q[3] - q[1], t = (i + 0.5) / n;
        const x = long ? q[0] + t * (q[2] - q[0]) : cx, y = long ? cy : q[1] + t * (q[3] - q[1]);
        pts.push({ kind: 'light', fitting: fitting(r), room: id, level: r.level, x, y, h: ceilOf(r) - 0.05 });
      }
      if (!r.outdoor && r.floor !== 'wet' && !/stair|pooja|kitchen/.test(id) && a > 60) pts.push({ kind: 'fan', room: id, level: r.level, x: cx, y: cy, h: ceilOf(r) - 1.2 });
    });
    return pts;
  });
  const sock = (id, kind, list) => list.map(([x, y, h = FFL + A.s6H]) => ({ kind, room: id, level: roomById[id].level, x, y, h }));
  circuit('L1', 'light', 'light', 'Lights and fans: living, pooja, dining, kitchen, stair, sit-out, portico, side veranda', lightsIn(['living', 'pooja', 'dining', 'kitchen', 'stairs', 'sitout', 'portico', 'veranda']));
  circuit('L2', 'light', 'light', 'Lights and fans: both bedrooms and baths, the bath exhaust fan',
    [...lightsIn(['master_bed', 'bed2', 'master_bath', 'common_bath']), { kind: 'exhaust', room: 'common_bath', level: 0, x: 12.6, y: 9.2, h: CEIL0 - 0.6 }]);
  circuit('L3', 'light', 'light', 'Kept on when away: a night lamp in the dining, the terrace, stair cabin and service room, the yard and laundry lights',
    [...lightsIn(['stair_roof', 'service_room']), { kind: 'light', fitting: 'porch', room: 'terrace', level: 1, x: 18, y: 22, h: ROOF + 7 },
      { kind: 'light', fitting: 'downlight', room: 'dining', level: 0, x: 26.8, y: 14, h: FFL + 7 },
      { kind: 'light', fitting: 'porch', room: 'kitchen_yard', level: 0, x: -11.35, y: 27.5, h: 8.6 },
      { kind: 'light', fitting: 'porch', room: 'laundry_court', level: 0, x: 13, y: -2.6, h: 9.4 }], { always: true });
  circuit('S1', 's6', 's6', '6 A sockets: living, pooja, dining, bedrooms (two by each bed, a TV point)',
    [...sock('living', 's6', [[11.4, 28], [11.4, 31], [27.6, 23]]), ...sock('pooja', 's6', [[24.4, 30.5, FFL + 4]]), ...sock('dining', 's6', [[27.6, 13.5]]),
      ...sock('master_bed', 's6', [[0.5, 3], [0.5, 9], [11.6, 6, FFL + 4]]), ...sock('bed2', 's6', [[27.6, 3], [27.6, 10], [18.9, 6, FFL + 4]])]);
  circuit('S2', 's16', 'power', 'Kitchen: 16 A for the fridge, mixie and an oven later, 6 A by the counter', sock('kitchen', 's16', [[0.6, 27.2, FFL + 1], [10.5, 33.4, FFL + 3.9], [3, 33.4, FFL + 3.9]]));
  circuit('S3', 's16', 'power', 'Service room: 16 A for the washing machine, 6 A by the sink', sock('service_room', 's16', [[11.6, 6, ROOF + 3.5], [0.6, 9, ROOF + 1]]));
  circuit('S4', 's6', 's6', 'Yard sockets: the wet grinder in the kitchen yard, a weatherproof one in the laundry court',
    [{ kind: 's6', room: 'kitchen_yard', level: 0, x: -5.6, y: 22.2, h: 3.5, ground: true }, { kind: 's6', room: 'laundry_court', level: 0, x: 7.5, y: -1, h: 3.5, ground: true }]);
  circuit('H1', 'geyser', 'heavy', 'Geyser point, master bath (no geyser fitted)', [{ kind: 'geyser', room: 'master_bath', level: 0, x: 12.4, y: 5.4, h: FFL + 6.9 }]);
  circuit('H2', 'geyser', 'heavy', 'Geyser point, common bath (no geyser fitted)', [{ kind: 'geyser', room: 'common_bath', level: 0, x: 12.4, y: 6.6, h: FFL + 6.9 }]);
  circuit('A1', 'ac', 'ac', 'AC points, both bedrooms (for later; piped sleeve through the wall)', [
    { kind: 'ac', room: 'master_bed', level: 0, x: 0.5, y: 6, h: FFL + 7.2 }, { kind: 'ac', room: 'bed2', level: 0, x: 27.5, y: 6, h: FFL + 7.2 }]);
  // the farm board: never cut by AWAY
  const fb = (id, kind, sys, name, pts) => circuit(id, kind, sys, name, pts, { db: 'FB', always: true });
  const lightAt = (room, x, y, h = 9, fitting = 'porch') => ({ kind: 'light', fitting, room, level: 0, x, y, h });
  fb('F1', 'light', 'light', 'Shed lights: cow shed, goat shed, the hen coop, the compost shed', [lightAt('cow_shed', 78, -24, 10),
    lightAt('goat_shed', 78, -5, 9), lightAt('hen_run', 79, 3, 7), lightAt('compost_shed', 37, -26, 8)]);
  fb('F2', 's16', 'power', 'Feed store: 16 A for the chaff cutter, a light, a 6 A socket', [lightAt('feed_store', 78, -14, FFL + 9.6, 'batten'),
    { kind: 's16', room: 'feed_store', level: 0, x: 71.6, y: -17.4, h: FFL + 3.5 }, { kind: 's6', room: 'feed_store', level: 0, x: 84.4, y: -11, h: FFL + 1 }]);
  fb('F3', 'bore', 'heavy', 'Borewell submersible pump, 1.5 HP, with a starter and a dry-run cut-out', [{ kind: 'bore', room: null, level: 0, x: F.borewell.x, y: F.borewell.y, h: 1.2, ground: true }]);
  fb('F4', 'pump', 'heavy', 'Sump pump to the house and shed tanks, with their float switches', [{ kind: 'pump', room: 'pump_room', level: 0, x: PUMP[0], y: PUMP[1], h: FFL + 1.2 }]);
  fb('F5', 'light', 'light', 'Gate pillar light (dusk sensor), drive lights, the car and bike shed with a socket, the kennel and the pump room', [lightAt(null, 35.2, 110.6, 7, 'pillar'),
    lightAt(null, 52.4, 80, 9, 'pillar'), lightAt(null, 52.4, 50, 9, 'pillar'), lightAt('parking', 36.5, 56.5, 7.6, 'batten'), lightAt('dog_kennel', 30, 106.5, FFL + 7), lightAt('pump_room', 66, 105, FFL + 9.6, 'batten')].map(p => p.room ? p : { ...p, ground: true })
    .concat([{ kind: 's6', room: 'parking', level: 0, x: 28.9, y: 47.6, h: 3.5, ground: true }]));
  fb('F6', 'light', 'light', 'Worker\'s home: lights, a fan, two sockets', [...lightsIn(['worker_room', 'worker_kitchen', 'worker_bath']),
    { kind: 's6', room: 'worker_room', level: 0, x: -17.4, y: 88, h: FFL + 1 }, { kind: 's6', room: 'worker_kitchen', level: 0, x: -17.4, y: 99, h: FFL + 4 }]);
  fb('F7', 's16', 'power', 'Farm shop: a light, 16 A for a fridge (milk, curd and eggs), a socket by the counter', [...lightsIn(['shop']),
    { kind: 's16', room: 'shop', level: 0, x: 62.4, y: 102, h: FFL + 1 }, { kind: 's6', room: 'shop', level: 0, x: 55.5, y: 109.4, h: FFL + 3.5 }]);
  // earthing: one pit for the house DB, one for the farm board
  for (const [x, y, what, b] of [[-7, 6, 'Main earth pit (house DB)', DB], [71, 107, 'Farm earth pit (farm board, borewell and pump)', FB]]) {
    node('earthPit', 'earth', x, y, 0, what);
    run('earth', [[x, y, 0], [x, y, A.buried], ...ortho([x, y], [b.x, b.y], A.buried).slice(1), [b.x, b.y, b.h]], 0, `${what}, 8 SWG GI wire`);
  }
  // empty conduits for later: a camera over the sit-out, Wi-Fi in the dining, the TV wall
  for (const [x, y, h, what] of [[18, 38.5, CEIL0 - 0.3, 'Camera point over the sit-out'], [18, 17, CEIL0 - 0.3, 'Wi-Fi point, dining ceiling'], [11.4, 29.5, FFL + 4, 'TV point, living']]) {
    node('hub', 'data', x, y, h, what);
    run('data', [[DB.x, DB.y, DB.h + 0.6], [DB.x, DB.y, CEIL0 - 0.3], ...ortho([DB.x, DB.y], [x, y], CEIL0 - 0.3).slice(1), [x, y, h]], 20, `${what} (empty 20 mm conduit)`);
  }
}

buildPlumbing();
buildWiring();

/* ------------------------------------------------------------- output --- */
const CUT = LEVELS[1].ffl, levelAt = h => (h < CUT ? 0 : 1);
export const SEGMENTS = (() => {
  const out = [];
  for (const r of runs) for (let i = 1; i < r.pts.length; i++) {
    const a = r.pts[i - 1], b = r.pts[i];
    if (Math.abs(a[0] - b[0]) < EPS && Math.abs(a[1] - b[1]) < EPS) {
      const lo = Math.min(a[2], b[2]), hi = Math.max(a[2], b[2]), cuts = [lo, ...(CUT > lo && CUT < hi ? [CUT] : []), hi];
      for (let k = 1; k < cuts.length; k++) out.push({ sys: r.sys, size: r.size, a: [a[0], a[1], cuts[k - 1]], b: [a[0], a[1], cuts[k]], level: levelAt((cuts[k - 1] + cuts[k]) / 2), label: r.label });
    } else out.push({ sys: r.sys, size: r.size, a, b, level: levelAt(Math.max(a[2], b[2]) - 0.01), label: r.label });
  }
  return out;
})();
for (const n of nodes) n.level = levelAt(n.h);
export const RUNS = runs, NODES = nodes;

export function schedule() {
  const m = {};
  for (const s of SEGMENTS) { const k = `${s.sys}|${s.size}`; m[k] = (m[k] || 0) + len3(s.a, s.b) * 0.3048; }
  return Object.entries(m).map(([k, v]) => { const [sys, size] = k.split('|'); return { sys, size: +size, m: Math.round(v) }; })
    .sort((a, b) => Object.keys(SYS).indexOf(a.sys) - Object.keys(SYS).indexOf(b.sys) || b.size - a.size);
}
export const dbLoad = db => {
  const cs = CIRCUITS.filter(c => c.db === db), con = cs.reduce((s, c) => s + c.load, 0);
  return { connected: con, demand: Math.round(con * A.diversity), circuits: cs.length };
};

export function servicesMarkdown() {
  const H = dbLoad('DB'), Fm = dbLoad('FB'), sch = schedule(), byGroup = g => sch.filter(s => SYS[s.sys].group === g);
  const away = CIRCUITS.filter(c => c.always && c.db === 'DB').map(c => c.id).join(' and ');
  const table = db => ['| Circuit | What it feeds | Points | Load | Cable | MCB |', '| --- | --- | --- | --- | --- | --- |',
    ...CIRCUITS.filter(c => c.db === db).map(c => `| ${c.id} | ${c.name} | ${c.points} | ${(c.load / 1000).toFixed(2)} kW | ${c.cable} mm² | ${c.mcb} A |`)];
  const lines = [
    '# First Home farmhouse: plumbing, wiring and the biogas line', '',
    'Generated from [services.js](services.js) by `npm run services:first-home`. Do not edit by hand: the checks fail if it is stale.', '',
    'A coordinated layout for planning and costing, not a stamped drawing: the electrician and the plumber fix the final routes on site.', '',
    '## Supply and the away switch', '',
    `- **Supply:** ${A.supply}.`, `- **Away switch:** ${A.away}. So ${away} stay on in the house while you are away.`,
    `- **Water:** a stop valve at the house tank's outlet; shut it when the house is locked up. The farm's tank and the troughs stay on.`, '',
    '## House circuits (house DB)', '', ...table('DB'), '',
    `House: connected about ${(H.connected / 1000).toFixed(1)} kW (the AC and geyser points counted as if fitted), about ${(H.demand / 1000).toFixed(1)} kW after diversity.`, '',
    '## Farm circuits (farm board in the pump room)', '', ...table('FB'), '',
    `Farm: connected about ${(Fm.connected / 1000).toFixed(1)} kW, about ${(Fm.demand / 1000).toFixed(1)} kW after diversity.`,
    `In all ${POINTS.filter(p => p.kind === 'light').length} light points, ${POINTS.filter(p => p.kind === 'fan').length} fan points, ${POINTS.filter(p => p.kind === 's6').length} 6 A and ${POINTS.filter(p => p.kind === 's16').length} 16 A sockets, two earth pits.`, '',
    '## Wet fittings', '', '| Fitting | Where | Cold | Hot | Drain |', '| --- | --- | --- | --- | --- |',
    ...[...FIXTURES, ...FARM_FIXTURES].map(f => `| ${f.t} | ${f.room} | yes | ${f.hot ? 'yes, from the geyser point' : '—'} | ${f.drain ?? '—'} |`), '',
    '## How the water goes round', '',
    '- **In:** the borewell in the north-east corner fills the 10,000 L sump by the gate. The pump in the pump room lifts it to the house tank on the service room roof and to the 1,000 L shed tank on the feed store; the worker\'s home has its own 500 L tank. A capped corporation line waits at the street for a village supply.',
    '- **House out:** both baths drain to one soil stack outside the west wall, straight through the laundry court to the septic tank behind it and on to its soak pit. The kitchen sink, the dish sink and the cleaning trough drain to the grease trap and on to the banana circle. The washing stone drains to its own soak trench, so no soap reaches the bananas.',
    '- **Worker out:** the worker\'s WC, shower, basin and sink drain to a small septic tank of its own by the street.',
    '- **Farm:** the shed tank feeds the troughs (float valves) and a tap in each shed by gravity. Cow-shed wash water and dung go to the biogas plant; its slurry goes to the vermicompost beds and the fodder plot.',
    '- **Gas:** the 1 m³ biogas plant runs a buried line to a second hob in the kitchen, with a water trap in the kitchen yard, sleeved under the side veranda. The LPG stays as the back-up.',
    '- **Rain:** four downpipes take the terrace\'s rain to a recharge pit on the north lawn.', '',
    '## Pipe and cable lengths', '', '| System | Size | Metres |', '| --- | --- | --- |',
    ...[...byGroup('plumbing'), ...byGroup('wiring')].map(s => `| ${SYS[s.sys].name} | ${s.size ? (SYS[s.sys].group === 'plumbing' ? `${s.size} mm` : s.sys === 'data' ? `${s.size} mm conduit` : `${s.size} mm²`) : '—'} | ${s.m} |`), '',
    '## Assumptions', '',
    `- **Pipes:** ${A.pipe}; the biogas line is ${A.gas} mm HDPE.`, `- **Tanks:** ${A.tank.litres} L on the service room, ${A.farmTank.litres} L on the feed store, ${A.workerTank.litres} L on the worker's home, all filled from the 10,000 L sump.`,
    '- **Borewell:** depth and yield are not known until it is drilled; the 1.5 HP pump is a common size for a village borewell, not a design.',
    '- **Geysers and ACs:** only their points, cables and pipe sleeves are laid; nothing is fitted.',
    '- **Drip lines** for the fodder plot and the kitchen garden are in the budget but not drawn.', '',
  ];
  return lines.join('\n');
}
