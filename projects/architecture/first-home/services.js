// =============================================================================
// FIRST HOME — SERVICES: PLUMBING AND WIRING BASICS AS THEIR OWN 3D MODELS
// The pipes and cables of a fitted G+1 farmhouse that is often empty:
//   plumbing — the borewell and the sump by the gate, the rising main to the tank on the roof of the stair room and service room, cold supply
//              to every tap (the kitchen yard and the laundry court included), hot water from the solar heater and a geyser in
//              each bath, soil to the septic tank behind the laundry court, kitchen and yard water to a grease trap and the
//              banana circle, laundry water to a soak trench, a vent stack, rain to a recharge pit; the farm's own branch
//              to a tank on the feed store for the troughs and the shed taps, the worker's home with its tank and its own
//              septic tank, and the biogas line from the plant behind the sheds to the kitchen hob;
//   wiring   — the meter at the gate, a DB in the house with an "away" isolator that cuts everything but the gate light,
//              a night lamp and the terrace; a farm board in the gate building's utility room for the borewell, the sump pump, the sheds,
//              the feed store, the worker's home and the shop, which stays on when the family is away (the animals need
//              it); the ACs, the kitchen, the first-floor suite, 5 kW of solar on the stair room and service room's roof, earth pits, and data cables for the
//              cameras, the Wi-Fi and the TVs.
// Common Indian practice (NBC 2016, IS 732 wiring, IS 1172 / IS 2065 plumbing, IS 3043 earthing). A coordinated layout
// for planning and costing, not a stamped drawing. Every assumption sits in ASSUME.
// Plan +x = North, +y = East. Points are [x, y, h] with h in feet above the ground outside.
// =============================================================================
import * as P from './plan.js';

const { LEVELS, ROOMS, FURNITURE, WALL_H, FFL, roomById } = P;
const L1F = LEVELS[1].ffl, ROOF = LEVELS[2].ffl;                                    // first floor; terrace floor
const CEIL0 = FFL + WALL_H, CEIL1 = L1F + WALL_H, CEIL2 = ROOF + WALL_H, TOP = CEIL2 + 0.6, CEILS = [CEIL0, CEIL1, CEIL2];   // ceilings; service room roof
const INV_AT = [4.2, 38.45, FFL + 4.2];                                               // the hybrid inverter in the UPS room under the stair

export const ASSUME = {
  pipe: 'CPVC for cold and hot supply, uPVC SWR for soil, waste and vents, uPVC for rain, HDPE for the buried rising main',
  cold: 20, coldMain: 25, hot: 15, soil: 110, waste: 50, trap: 75, vent: 75, rain: 110, rising: 25, city: 20,
  branchH: 7,                                 // supply branches in the wall chase at 7' above the floor
  under: FFL - 1.0, buried: -1.5,             // drains in the plinth fill; buried runs outside
  tank: { x: 25.5, y: 40, base: TOP + 1.0, height: 4.6, litres: 1500 },   // one 1,500 L tank on a 1' stand at the north end of the front block's roof (stair room + service room), north of the panels so it never shades them
  farmTank: { x: 80, y: -14, base: FFL + WALL_H + 0.6 + 1.0, litres: 500 },   // on the feed store's roof: troughs and shed taps by gravity
  workerTank: { x: 0, y: 101, base: FFL + WALL_H + 0.6 + 1.0, litres: 500 },   // on the worker's home
  heater: { x: 2.5, y: 4.5, base: ROOF, litres: 200 },            // evacuated-tube solar water heater on the open terrace, back corner, below the tank
  supply: 'three-phase 415 V from the street pole at the gate (TNEB); about 12 kW sanctioned for six ACs, two geysers, the borewell and the farm (my estimate), with the rooftop solar on net metering',
  solar: '5 kW: nine 550 W panels (about 2.28 m × 1.13 m each, three to a row) in three rows on the roof of the stair room and service room, tilted to the south, which is all that roof holds beside the tank; a 5 kW hybrid inverter and a 5 kWh lithium battery in the RCC UPS room under the stair keep the lights, fans, fridge and Wi-Fi on in a power cut (sizes are my estimate)',
  design: { light: 60, fan: 60, exhaust: 60, s6: 100, s16: 1000, ac: 1500, geyser: 2000, pump: 750, bore: 1100 },
  cable: { light: 1.5, s6: 2.5, s16: 4, ac: 4, geyser: 2.5, pump: 2.5, bore: 4 }, mcb: { light: 10, s6: 16, s16: 20, ac: 20, geyser: 16, pump: 16, bore: 20 },
  diversity: 0.6, boardH: 4.25, s6H: 1, gas: 15,
  away: 'a 4-pole 63 A isolator on the house DB marked AWAY: it cuts every house circuit but L3 (gate light, night lamp, terrace). The farm board is fed separately from the meter and is never cut, because the animals need water and light every day. The solar inverter sits before the DB, so it keeps exporting to the grid while the house is shut',
};
const A = ASSUME;

export const SYS = {
  cold:   { group: 'plumbing', name: 'Cold water (CPVC)', color: 0x1f6fe0 },
  hot:    { group: 'plumbing', name: 'Hot water: the solar heater and the geysers (CPVC)', color: 0xe02020 },
  rising: { group: 'plumbing', name: 'Sump and rising main', color: 0x0b2f7a },
  city:   { group: 'plumbing', name: 'Corporation water line', color: 0x6f9be8 },
  soil:   { group: 'plumbing', name: 'Soil, WC (uPVC SWR)', color: 0x6b3a1e },
  waste:  { group: 'plumbing', name: 'Waste: floor traps, basins, sinks', color: 0xb08a4a },
  vent:   { group: 'plumbing', name: 'Vent stack', color: 0x8c8c8c },
  rain:   { group: 'plumbing', name: 'Rain water to the 10,000 L rain tank, its overflow to the recharge pit', color: 0x14a38f },
  farm:   { group: 'plumbing', name: 'Farm water: shed tank, troughs, worker\'s home, shop', color: 0x00897b },
  gas:    { group: 'plumbing', name: 'Biogas line to the kitchen hob', color: 0xf2b705 },
  mains:  { group: 'wiring', name: 'Service cable, meter to DB (armoured)', color: 0x111111 },
  light:  { group: 'wiring', name: 'Lights and fans, 1.5 mm²', color: 0xff8a00 },
  s6:     { group: 'wiring', name: '6 A sockets, 2.5 mm²', color: 0x2a9d5c },
  power:  { group: 'wiring', name: '16 A power, kitchen and washer, 4 mm²', color: 0x7b2cbf },
  ac:     { group: 'wiring', name: 'AC circuits, 4 mm²', color: 0x0aa5e8 },
  solar:  { group: 'wiring', name: 'Solar: the panels to the inverter, the inverter to the DB', color: 0xc9a800 },
  heavy:  { group: 'wiring', name: 'Geysers and the pump, 2.5 mm²', color: 0xd81b60 },
  earth:  { group: 'wiring', name: 'Earthing', color: 0x2e7d32 },
  lightning: { group: 'wiring', name: 'Lightning protection: air terminals, roof and down conductors, earth pits', color: 0xb87333 },
  data:   { group: 'wiring', name: 'Data: cameras, Wi-Fi, TVs', color: 0x5c6bc0 },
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
  vanity:       { cold: true, hot: true, drain: 'waste', tap: 2.9, back: 0.8 },
  tub:          { cold: true, hot: true, drain: 'waste', tap: 2.2, back: 1.2, trap: true },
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
  node('tank', 'cold', T.x, T.y, T.base, `${T.litres} L tank on the roof of the stair room and service room, float switch, stop valve at the outlet`);
  node('valve', 'cold', T.x, T.y - 2, T.base + 0.3, 'Stop valve: shut it when the house is locked up');
  // header: tank → over the block's terrace-side edge → down its wall to the terrace → along the terrace to the two downtakes
  const out = [T.x, T.y - 2, T.base + 0.3], h1 = ROOF + 0.3, LINE = 33.3;
  run('cold', [out, [T.x, LINE, out[2]], [T.x, LINE, h1], [12.6, LINE, h1], [12.6, 6, h1]], A.coldMain, 'Tank to the bath downtake');
  run('cold', [[12.6, LINE, h1], [2.5, LINE, h1], [2.5, 33.2, h1]], A.cold, 'Terrace line to the kitchen downtake');
  // service room sink, straight down from the tank through the roof; its waste out through the terrace wall and along the
  // terrace in the weathering course to the soil stack, like the old service room's
  const ss = FIXTURES.find(f => f.room === 'service_room');
  if (ss) {
    run('cold', [[T.x, T.y - 2, T.base + 0.3], [T.x, T.y - 2, CEIL2 - 0.4], [ss.x, T.y - 2, CEIL2 - 0.4], [ss.x, ss.y + 0.6, CEIL2 - 0.4], [ss.x, ss.y + 0.6, ss.floor + ss.tap]], A.cold, 'Service room sink');
    run('waste', [[ss.x, ss.y, ss.floor + 1.5], [ss.x, ss.y, ss.floor + 0.3], [ss.x, ss.y - 0.6, ss.floor + 0.3], [ss.x, ss.y - 0.6, ROOF - 0.2], [ss.x, 1.0, ROOF - 0.2], [STACK[0], 1.0, ROOF - 0.2], [STACK[0], STACK[1], ROOF - 0.2]], A.waste, 'Service room sink and washing machine to the stack, under the terrace tiles');
  }
  // the family terrace's barbecue and tea sink on the stair room's wall: off the terrace line beside it; its waste along the
  // weathering course to a pipe down the kitchen's west corner to the grey drain
  for (const f of FIXTURES.filter(f => f.room === 'terrace')) {
    run('cold', [[f.x, LINE, h1], [f.x, f.y, h1], [f.x, f.y, f.floor + f.tap]], A.cold, 'Terrace barbecue sink');
    node('tap', 'cold', f.x, f.y, f.floor + f.tap, 'counter (terrace)');
    run('waste', [[f.x, f.y, f.floor + 1.5], [f.x, f.y, ROOF - 0.2], [-2.7, f.y, ROOF - 0.2], [-2.7, f.y, A.under], [-2.7, 34.6, A.under], [-2.7, 34.6, A.buried]], A.waste, 'Terrace sink to the grey drain');
  }
  // downtakes
  const bathDown = [12.6, 6], kitDown = [2.5, 33.2], BH = FFL + A.branchH;
  run('cold', [[...bathDown, h1], [...bathDown, BH]], A.cold, 'Bath downtake');
  run('cold', [[...kitDown, h1], [...kitDown, BH]], A.cold, 'Kitchen downtake');
  // the first floor: the master bath off the bath downtake, the lounge's tea sink off the kitchen downtake; hot water from
  // the geyser on the bath's east wall (fed by the solar heater); waste and soil in the sunken bath floor to the stack
  const BH1 = L1F + A.branchH, GZ1 = [18.1, 4.8, L1F + 6.6];
  for (const f of FIXTURES.filter(f => f.level === 1)) {
    const from = f.room === 'lounge' ? kitDown : bathDown, tapH = f.floor + f.tap;
    run('cold', [[...from, BH1], ...ortho(from, [f.x, f.y], BH1).slice(1), [f.x, f.y, tapH]], A.cold, `${f.t} cold (${f.room})`);
    node('tap', 'cold', f.x, f.y, tapH, `${f.t} (${f.room})`);
    if (f.hot) run('hot', [GZ1, [GZ1[0], GZ1[1], BH1 - 0.3], ...ortho([GZ1[0], GZ1[1]], [f.x, f.y], BH1 - 0.3).slice(1), [f.x, f.y, tapH - 0.2]], A.hot, `${f.t} hot (${f.room})`);
    if (f.room === 'lounge') {   // down a chase in the kitchen's west wall, under the floor to the grey drain
      run('waste', [[f.x, f.y, f.floor + 1.5], [f.x, f.y, L1F - 0.6], [-2.7, f.y, L1F - 0.6], [-2.7, f.y, A.under], [-2.7, 34.6, A.under], [-2.7, 34.6, A.buried]], A.waste, 'Tea sink to the grey drain');
      continue;
    }
    const sys = f.drain, size = sys === 'soil' ? A.soil : f.trap ? A.trap : A.waste, lo = L1F - 0.6;
    run(sys, [[f.x, f.y, f.floor + (sys === 'soil' ? 0.3 : 0.1)], [f.x, f.y, lo], [f.x, STACK[1] + 0.6, lo], [STACK[0], STACK[1] + 0.6, lo], [STACK[0], STACK[1], lo]], size, `${f.t} (${f.room}) ${sys}`);
  }
  node('trap', 'waste', 15.25, 5.35, L1F, 'Linear drain along the glass screen, master bath (first floor)');
  // the solar water heater on the terrace, below the tank: fed from the main; its hot line to the suite's geyser and to both
  // ground-floor geysers, so the geysers only top up on cloudy days
  const SH = A.heater;
  node('solarHeater', 'hot', SH.x, SH.y, SH.base, `${SH.litres} L evacuated-tube solar water heater`);
  const SHT = SH.x + 2;   // its storage cylinder, along the high back edge: cold in at one end, hot out at the other
  run('cold', [[12.6, 6, h1], [12.6, SH.y - 3.1, h1], [SHT, SH.y - 3.1, h1], [SHT, SH.y - 3.1, SH.base + 4.0]], A.cold, 'Tank to the solar heater');
  run('hot', [[SHT, SH.y + 3.1, SH.base + 4.0], [SHT, SH.y + 3.1, ROOF + 0.5], [SHT, 11.4, ROOF + 0.5], [12.4, 11.4, ROOF + 0.5], [18.1, 11.4, ROOF + 0.5], [18.1, GZ1[1], ROOF + 0.5], [18.1, GZ1[1], GZ1[2] + 1.4]], A.hot, 'Solar hot water to the suite geyser');
  run('hot', [[12.4, 11.4, ROOF + 0.5], [12.4, 6.0, ROOF + 0.5], [12.4, 6.0, FFL + 8.2], [12.4, 5.0, FFL + 8.2], [12.4, 5.0, FFL + 8.0]], A.hot, 'Solar hot water down to the ground-floor geysers');
  run('hot', [[12.4, 6.0, FFL + 8.2], [12.4, 7.0, FFL + 8.2], [12.4, 7.0, FFL + 8.0]], A.hot, 'Solar hot water to the common bath geyser');
  for (const f of FIXTURES.filter(f => f.level === 0)) {
    const from = f.room === 'kitchen' || f.room === 'kitchen_yard' ? kitDown : bathDown;
    const tapH = f.floor + f.tap;
    // the kitchen yard's taps: out of the kitchen wall, buried under the side veranda, then up in the yard
    if (f.room === 'kitchen_yard') run('cold', [[...from, BH], [-3.6, from[1], BH], [-3.6, from[1], A.buried], [-9, from[1], A.buried], [-9, f.y, A.buried], [f.x, f.y, A.buried], [f.x, f.y, tapH]], A.cold, `Kitchen yard: ${f.t}`);
    else if (f.room === 'laundry_court') run('cold', [[...from, BH], [from[0], -0.6, BH], [f.x, -0.6, BH], [f.x, f.y, BH], [f.x, f.y, tapH]], A.cold, 'Laundry court: washing stone tap');
    else run('cold', [[...from, BH], ...ortho(from, [f.x, f.y], BH).slice(1), [f.x, f.y, tapH]], A.cold, `${f.t} cold`);
    node('tap', 'cold', f.x, f.y, tapH, `${f.t} (${f.room})`);
    if (f.hot) {   // the geyser on the west wall, high up, in each bath
      const gz = [12.4, 5.0, FFL + 6.6];
      run('hot', [gz, [gz[0], gz[1], BH - 0.3], ...ortho([gz[0], gz[1]], [f.x, f.y], BH - 0.3).slice(1), [f.x, f.y, tapH - 0.2]], A.hot, `${f.t} hot`);
    }
    // drains under the floor to the chamber outside the west wall (soil by the stack, waste through a gully)
    if (f.room === 'kitchen_yard') { run('waste', [[f.x, f.y, 0.1], [f.x, f.y, A.buried], [-13.45, f.y, A.buried], [-13.45, 34.6, A.buried], [F.grease.x, 34.6, A.buried]], A.waste, `${f.t} to the grey drain`); node('gully', 'waste', f.x, f.y, 0, `Gully trap, ${f.t}`); continue; }
    if (f.room === 'laundry_court') { run('waste', [[f.x, f.y - 1, 0], [10, -4.4, A.buried], [4, -4.4, A.buried], [4, F.trench.y + F.trench.d / 2, A.buried]], A.waste, 'Washing stone to the soak trench'); node('gully', 'waste', 10, -4.4, 0, 'Gully trap at the washing stone'); continue; }
    const sys = f.drain, size = sys === 'soil' ? A.soil : f.trap ? A.trap : A.waste;
    if (f.room === 'kitchen') { run('waste', [[f.x, f.y, f.floor + 1.5], [f.x, f.y, A.under], [f.x, 34.6, A.under], [f.x, 34.6, A.buried]], A.waste, 'Kitchen sink to the grey drain'); continue; }
    run(sys, [[f.x, f.y, f.floor + (sys === 'soil' ? 0.3 : 0.1)], [f.x, f.y, A.under], [f.x, STACK[1] + 0.6, A.under], [STACK[0], STACK[1] + 0.6, A.under], [STACK[0], STACK[1], A.under]], size, `${f.t} (${f.room}) ${sys}`);
  }
  node('trap', 'waste', 15.25, 0.8, FFL, 'Linear drain across the level shower, common bath'); node('trap', 'waste', 16.0, 7.6, FFL, 'Floor trap in the dry end, common bath');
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
  node('pump', 'rising', PUMP[0], PUMP[1], -3, 'Submersible pump in the sump (no pump room needed), with float switches in the house tank and the shed tank');
  const R = [[...PUMP, -3], [...PUMP, A.buried], [56.5, PUMP[1], A.buried], [56.5, 42, A.buried], [29.2, 42, A.buried], [29.2, 14, A.buried],
    [28.6, 14, A.buried], [28.6, 14, ROOF + 0.3], [12.9, 14, ROOF + 0.3], [12.9, T.y, ROOF + 0.3], [12.9, T.y, T.base + T.height], [T.x, T.y, T.base + T.height]];
  run('rising', R, A.rising, 'Rising main, sump to the house tank, buried along the drive and the north lawn');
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
  run('farm', [[PUMP[0], 96.8, A.buried], [WT.x, 96.8, A.buried], [WT.x, 96.8, WT.base - 1], [WT.x, WT.y, WT.base - 1], [WT.x, WT.y, WT.base + A.tank.height]], A.cold, 'Main to the worker\'s tank on the gate building');
  node('tank', 'farm', WT.x, WT.y, WT.base, `${WT.litres} L tank on the gate building (the worker's home and the common bathroom)`);
  run('farm', [[34.8, 96.8, A.buried], [34.8, 99, A.buried], [34.8, 99, FFL + 3.4]], A.cold, 'Shop tap (for the milk cans)');
  node('tap', 'farm', 34.8, 99, FFL + 3.4, 'Shop tap');
  // the worker's home and the common bathroom: down from the tank to each fitting; soil and waste to the worker's septic tank by the street
  const WS = F.wSeptic, WK = F.wSoak;
  for (const f of FARM_FIXTURES) {
    const tapH = f.floor + f.tap;
    run('farm', [[WT.x, WT.y, WT.base + 0.3], [WT.x, WT.y, FFL + A.branchH], [WT.x, f.y, FFL + A.branchH], [f.x, f.y, FFL + A.branchH], [f.x, f.y, tapH]], A.cold, `${f.room === 'gate_bath' ? 'Common bathroom' : 'Worker\'s'} ${f.t}`);
    node('tap', 'farm', f.x, f.y, tapH, `${f.t} (${f.room})`);
    run(f.drain, [[f.x, f.y, f.floor + 0.2], [f.x, f.y, A.under], [f.x, 103.4, A.under], [-9, 103.4, A.under], [-9, 103.4, A.buried], [-9, WS.y - WS.d / 2, A.buried]], f.drain === 'soil' ? A.soil : A.waste, `${f.room === 'gate_bath' ? 'Common bathroom' : 'Worker\'s'} ${f.t} to the septic tank`);
  }
  node('septic', 'soil', WS.x, WS.y, 0, 'Worker\'s septic tank by the street (small: the worker\'s home and the common bathroom)', { w: WS.w, d: WS.d });
  run('soil', [[WS.x + WS.w / 2, WS.y, A.buried], [WK.x - WK.d / 2, WK.y, A.buried]], A.soil, 'Worker\'s septic tank to its soak pit');
  node('soak', 'soil', WK.x, WK.y, 0, 'Worker\'s soak pit', { d: WK.d });
  // biogas: the plant behind the sheds takes the cow's dung and the kitchen waste; its gas runs buried along the back and up the kitchen wall
  // to a second hob on the kitchen counter (the LPG stays as the back-up)
  const B = F.biogas;
  node('pit', 'gas', B.x, B.y, 0, '1 m³ fixed-dome biogas plant on the cow\'s dung and the kitchen waste: about 40 to 60 minutes of cooking a day (estimate)', { d: B.r * 2 });
  run('gas', [[B.x, B.y, 0.5], [B.x, B.y, A.buried], [B.x, -13.2, A.buried], [-9, -13.2, A.buried], [-9, 29, A.buried], [-3.6, 29, A.buried], [-3.6, 29, FFL + 3], [-2.4, 29, FFL + 3], [-2.4, 33.4, FFL + 3], [5.8, 33.4, FFL + 3.1]], A.gas, 'Biogas line to the kitchen hob, with a water trap at the low point, sleeved under the veranda');
  node('valve', 'gas', -9, 29, 1, 'Water trap and gas valve in the kitchen yard, by the veranda');
  // rain: four outlets on the terrace and one on the balcony, downpipes outside the walls, buried along the north lawn to a
  // first-flush diverter and a filter, then the 10,000 L underground rain tank; its overflow goes to the recharge pit
  const RT = F.rainTank, RIN = [RT.x - RT.w / 2 - 1.2, RT.y];
  for (const [x, y] of P.DOWNPIPES) {
    const outside = y < 1 ? [x, -0.6] : x > 30 ? [31.6, y] : [28.6, y];
    run('rain', [[x, y, ROOF + 0.1], [...outside, ROOF + 0.1], [...outside, A.buried], ...ortho(outside, [30.4, outside[1]], A.buried).slice(1), [30.4, RIN[1], A.buried], [...RIN, A.buried]], A.rain, 'Downpipe to the rain tank');
    node('outlet', 'rain', x, y, ROOF + 0.05, 'Rain-water outlet with a grating');
  }
  // the balcony over the portico: an outlet in its north-east corner, the pipe down the north face beside the portico pillar
  run('rain', [[27.5, 44.2, L1F + 0.05], [28.6, 44.2, L1F + 0.05], [28.6, 44.2, A.buried], [30.4, 44.2, A.buried], [30.4, RIN[1], A.buried], [...RIN, A.buried]], A.rain, 'Balcony outlet to the rain tank');
  node('outlet', 'rain', 27.5, 44.2, L1F + 0.03, 'Balcony rain-water outlet');
  node('filter', 'rain', ...RIN, 0, 'First-flush diverter (throws away the first few minutes of each rain) and a mesh filter, ahead of the rain tank', { d: 2 });
  run('rain', [[...RIN, A.buried], [RT.x - RT.w / 2, RT.y, A.buried]], A.rain, 'Filter to the rain tank');
  node('tank', 'rain', RT.x, RT.y, -RT.depth, `${RT.litres.toLocaleString('en-IN')} L underground rain tank (${RT.w}' × ${RT.d}' × ${RT.depth}' deep), manhole, vent, an ESP32 level sensor`);
  run('rain', [[RT.x - RT.w / 2 + 0.5, RT.y + RT.d / 2, -0.8], [RT.x - RT.w / 2 + 0.5, RECHARGE.y, -0.8], [RECHARGE.x, RECHARGE.y, -0.8]], A.rain, 'Rain tank overflow to the recharge pit');
  // a small pump in the tank lifts rain water into the farm branch for the drip lines and the shed tank (a valve keeps
  // the borewell main out of the tank)
  node('pump', 'farm', RT.x + RT.w / 2 - 1, RT.y, 0, '0.5 hp submersible pump in the rain tank, on the farm controller');
  run('farm', [[RT.x + RT.w / 2 - 1, RT.y, -RT.depth + 0.5], [RT.x + RT.w / 2 - 1, RT.y, A.buried], [56.5, RT.y, A.buried]], A.cold, 'Rain tank pump to the farm branch (drip lines and the shed tank)');
  node('valve', 'farm', 56.5, RT.y, A.buried, 'Non-return valve where the rain line joins the farm branch');
  node('recharge', 'rain', RECHARGE.x, RECHARGE.y, 0, 'Recharge pit, 3\' across, 6\' deep, with a silt trap', { d: RECHARGE.d });
}

/* ============================================================== WIRING === */
export const BOARDS = {
  MB: { id: 'MB', name: 'Meter board on the gate pillar (energy meter, 63 A main switch, a feed to the house and one to the farm)', x: 35.2, y: 109.4, h: 4.5, level: 0 },
  DB: { id: 'DB', name: 'House DB in the living room, on the kitchen wall (40 A RCCB, the AWAY isolator, an MCB for each circuit)', x: 12.25, y: 23.2, h: FFL + 5, level: 0 },
  FB: { id: 'FB', name: 'Farm board in the utility room of the gate building (40 A RCCB, 8 MCBs, never cut by AWAY)', x: 14.75, y: 107, h: FFL + 5, level: 0 },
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
const ceilOf = r => CEILS[r.level];
const fitting = r => r.outdoor ? 'porch' : r.floor === 'wet' && r.level === 0 ? 'bath' : /kitchen|service/.test(r.id) ? 'batten' : 'downlight';

function buildWiring() {
  const DB = BOARDS.DB, MB = BOARDS.MB;
  node('meter', 'mains', MB.x, MB.y, MB.h, MB.name); node('db', 'mains', DB.x, DB.y, DB.h, DB.name);
  run('mains', [[MB.x, MB.y, MB.h], [MB.x, MB.y, A.buried], [MB.x, 36.2, A.buried], [12.25, 36.2, A.buried], [12.25, 34.6, A.buried], [12.25, 34.6, FFL - 0.5], [12.25, 23.2, FFL - 0.5], [DB.x, DB.y, DB.h]], 10, 'Service cable to the house, 10 mm² armoured, buried from the gate');
  const FB = BOARDS.FB;
  node('db', 'mains', FB.x, FB.y, FB.h, FB.name);
  run('mains', [[MB.x, MB.y, MB.h], [MB.x, MB.y, A.buried], [MB.x, 96.6, A.buried], [FB.x, 96.6, A.buried], [FB.x, FB.y, A.buried], [FB.x, FB.y, FB.h]], 6, 'Feed to the farm board, 6 mm² armoured, buried in front of the gate building');
  const circuit = (id, kind, sys, name, pts, extra = {}) => {
    const load = pts.reduce((s, p) => s + (A.design[p.kind] ?? 0), 0), db = extra.db ?? 'DB', B0 = BOARDS[db];
    CIRCUITS.push({ id, db, kind, name, points: pts.length, load, cable: A.cable[kind], mcb: A.mcb[kind], ...extra });
    for (const p of pts) {
      POINTS.push({ ...p, circuit: id });
      const hc = p.level === 2 ? CEIL1 - 0.35 : CEILS[p.level] - 0.35, outside = p.ground;
      if (db === 'FB') {   // the farm board's cables run buried: along the street side, then up the track to the sheds
        const shed = p.x > 30 && p.y < 99, mid = shed ? [[56.5, 99, A.buried], [56.5, p.y, A.buried]] : [[p.x, 99, A.buried]];
        run(sys, [[B0.x, B0.y, B0.h], [B0.x, B0.y, A.buried], [B0.x, 99, A.buried], ...mid, [p.x, p.y, A.buried], [p.x, p.y, p.h]], A.cable[kind], `${id} ${p.kind} ${p.room ?? ''}`);
        continue;
      }
      const path = outside ? [[DB.x, DB.y, DB.h], [DB.x, DB.y, A.buried], ...ortho([DB.x, DB.y], [p.x, p.y], A.buried).slice(1), [p.x, p.y, p.h]]
        : p.level ? [[DB.x, DB.y, DB.h], [DB.x, DB.y, CEIL0 - 0.35], [7.6, DB.y, CEIL0 - 0.35], [7.6, 12, CEIL0 - 0.35], [7.6, 12, hc], ...ortho([7.6, 12], [p.x, p.y], hc).slice(1), [p.x, p.y, p.h]]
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
      if (!r.outdoor && r.floor !== 'wet' && !/stair|pooja|kitchen|walkin|bay|landing|store|pantry/.test(id) && a > 60) pts.push({ kind: 'fan', room: id, level: r.level, x: cx, y: cy, h: ceilOf(r) - 1.2 });
    });
    return pts;
  });
  const sock = (id, kind, list) => list.map(([x, y, h = FFL + A.s6H]) => ({ kind, room: id, level: roomById[id].level, x, y, h }));
  // the stair hall: a light at its foot and at every landing, on the always-on circuit so it is never dark (L3); the
  // stair room's own light (on the terrace) covers its top
  const stairLights = [[0, 'stairs', 10.7, 43.9, FFL + 9], [0, 'stairs', -0.9, 43.9, FFL + 4.5 + 7], [0, 'stairs', -0.9, 36.2, FFL + 7 + 7],
    [1, 'stair_upper', 10.7, 41, L1F + 7], [1, 'stair_upper', -0.9, 43.9, L1F + 4.5 + 7], [1, 'stair_upper', -0.9, 36.2, L1F + 7 + 7]]
    .map(([level, room, x, y, h]) => ({ kind: 'light', fitting: 'porch', room, level, x, y, h }));
  circuit('L1', 'light', 'light', 'Lights and fans: living, pooja, dining, kitchen, store room, pantry, sit-out, portico, side veranda',
    [...lightsIn(['living', 'pooja', 'dining', 'kitchen', 'store', 'pantry', 'sitout', 'portico', 'veranda'])]);
  circuit('L2', 'light', 'light', 'Lights and fans: both bedrooms, the bedroom lobby and the common bath, its exhaust fan and night light',
    [...lightsIn(['master_bed', 'bed2', 'bed_lobby', 'common_bath']), { kind: 'exhaust', room: 'common_bath', level: 0, x: 16.5, y: 0.5, h: CEIL0 - 0.6 },
      { kind: 'light', fitting: 'downlight', room: 'common_bath', level: 0, x: 18.2, y: 7.6, h: FFL + 0.9 }]);   // the night light; the call bell is a wireless push with its chime plugged in the living hall
  circuit('L3', 'light', 'light', 'Kept on when away: a night lamp in the dining, the stair hall (its foot and every landing), the terrace, the stair room and service room, the yard and laundry lights',
    [...lightsIn(['stair_roof', 'service_room']), ...stairLights, { kind: 'light', fitting: 'porch', room: 'terrace', level: 2, x: 18, y: 22, h: ROOF + 7 },
      { kind: 'light', fitting: 'downlight', room: 'dining', level: 0, x: 26.8, y: 14, h: FFL + 7 },
      { kind: 'light', fitting: 'porch', room: 'kitchen_yard', level: 0, x: -12.35, y: 27.5, h: 8.6 },
      { kind: 'light', fitting: 'porch', room: 'laundry_court', level: 0, x: 13, y: -2.6, h: 9.4 }], { always: true });
  circuit('L4', 'light', 'light', 'Lights and fans, first floor: the master suite, window seat, walk-in, master bath (with its exhaust fan), work space, lobby, the bedroom entry, the projector room on a dimmer, balcony',
    [...lightsIn(['master_suite', 'bay', 'walkin', 'suite_bath', 'study', 'suite_lobby', 'suite_foyer', 'lounge', 'balcony']), { kind: 'exhaust', room: 'suite_bath', level: 1, x: 16, y: 0.5, h: CEIL1 - 0.6 }]);
  circuit('S1', 's6', 's6', '6 A sockets: living, pooja, dining, bedrooms (two by each bed, a TV point)',
    [...sock('living', 's6', [[12.4, 28], [12.4, 31], [27.6, 23]]), ...sock('pooja', 's6', [[24.4, 30.5, FFL + 4]]), ...sock('dining', 's6', [[27.6, 13.5]]),
      ...sock('master_bed', 's6', [[-2.5, 3], [-2.5, 9], [11.6, 6, FFL + 4]]), ...sock('bed2', 's6', [[27.6, 3], [27.6, 10], [18.9, 6, FFL + 4]])]);
  const sock1 = (id, kind, list) => list.map(([x, y, h = A.s6H]) => ({ kind, room: id, level: 1, x, y, h: L1F + h }));
  circuit('S5', 's6', 's6', '6 A sockets, first floor: both sides of the bed, the TV wall, both desks (the computers, the monitors, the PS5), the walk-in mirror, the projector and the screen console, the balcony',
    [...sock1('master_suite', 's6', [[12.4, 13.6], [12.4, 21.4], [27.6, 17.75, 4]]), ...sock1('study', 's6', [[4.5, 0.4, 2.6], [7.5, 0.4, 2.6], [10.6, 0.4, 2.6], [11.6, 3.4, 2.6], [11.6, 7.0, 2.6]]),
      ...sock1('walkin', 's6', [[21.2, 11.6, 3.5]]), ...sock1('lounge', 's6', [[2.5, 12.6, 1.2], [5.1, 12.6, 1.2], [2.5, 21.4, 9.6]]), ...sock1('balcony', 's6', [[16, 34.4, 1.5]])]);
  circuit('S6', 's16', 'power', 'Projector room tea counter (kettle, coffee maker) and the master bath\'s hair-dryer socket', [...sock1('lounge', 's16', [[-2.6, 29.8, 3.9]]), ...sock1('suite_bath', 's16', [[14.6, 11.6, 4.2]])]);
  circuit('S7', 's16', 'power', 'Kitchen appliances: the dishwasher and the microwave', [...sock('kitchen', 's16', [[4.2, 34.1, FFL + 1], [7, 34.1, FFL + 4.8]])]);
  circuit('S2', 's16', 'power', 'Kitchen: 16 A for the fridge, mixie and RO, 6 A by the counter', sock('kitchen', 's16', [[11.5, 26.6, FFL + 1], [8.0, 33.4, FFL + 3.9], [0, 33.4, FFL + 3.9]]));
  circuit('S3', 's16', 'power', 'Service room: 16 A for the washing machine, 6 A by the sink', sock('service_room', 's16', [[24.0, 34.5, ROOF + 3.5], [17.8, 34.5, ROOF + 3.9]]));
  circuit('S4', 's6', 's6', 'Yard sockets: the wet grinder in the kitchen yard, a weatherproof one in the laundry court',
    [{ kind: 's6', room: 'kitchen_yard', level: 0, x: -8.6, y: 22.2, h: 3.5, ground: true }, { kind: 's6', room: 'laundry_court', level: 0, x: 7.5, y: -1, h: 3.5, ground: true }]);
  circuit('H1', 'geyser', 'heavy', '15 L geyser, common bath', [{ kind: 'geyser', room: 'common_bath', level: 0, x: 12.4, y: 5.0, h: FFL + 6.9 }]);
  circuit('H2', 'geyser', 'heavy', '25 L geyser, master bath (first floor)', [{ kind: 'geyser', room: 'suite_bath', level: 1, x: 18.1, y: 4.8, h: L1F + 6.9 }]);
  circuit('A1', 'ac', 'ac', '1.5 t inverter split ACs, both ground-floor bedrooms', [
    { kind: 'ac', room: 'master_bed', level: 0, x: 3.5, y: 0.5, h: FFL + 7.2 }, { kind: 'ac', room: 'bed2', level: 0, x: 27.5, y: 6, h: FFL + 7.2 }]);
  circuit('A2', 'ac', 'ac', '2 t inverter split AC, the living room', [{ kind: 'ac', room: 'living', level: 0, x: 27.5, y: 24, h: FFL + 7.2 }]);
  circuit('A3', 'ac', 'ac', '1.5 t inverter split ACs, the master suite and the work space', [
    { kind: 'ac', room: 'master_suite', level: 1, x: 27.5, y: 15.1, h: L1F + 7.2 }, { kind: 'ac', room: 'study', level: 1, x: 0.5, y: 6, h: L1F + 7.2 }]);
  circuit('A4', 'ac', 'ac', '1.5 t inverter split AC, the projector room (the lounge and the library in one)', [{ kind: 'ac', room: 'lounge', level: 1, x: -2.5, y: 29, h: L1F + 7.2 }]);
  // the farm board: never cut by AWAY
  const fb = (id, kind, sys, name, pts) => circuit(id, kind, sys, name, pts, { db: 'FB', always: true });
  const lightAt = (room, x, y, h = 9, fitting = 'porch') => ({ kind: 'light', fitting, room, level: 0, x, y, h });
  fb('F1', 'light', 'light', 'Shed lights: cow shed, goat shed, the hen coop, the compost shed', [lightAt('cow_shed', 78, -24, 10),
    lightAt('goat_shed', 78, -5, 9), lightAt('hen_run', 79, 3, 7), lightAt('compost_shed', 37, -26, 8)]);
  fb('F2', 's16', 'power', 'Feed store: 16 A for the chaff cutter, a light, a 6 A socket', [lightAt('feed_store', 78, -14, FFL + 9.6, 'batten'),
    { kind: 's16', room: 'feed_store', level: 0, x: 71.6, y: -17.4, h: FFL + 3.5 }, { kind: 's6', room: 'feed_store', level: 0, x: 84.4, y: -11, h: FFL + 1 }]);
  fb('F3', 'bore', 'heavy', 'Borewell submersible pump, 1.5 HP, with a starter and a dry-run cut-out', [{ kind: 'bore', room: null, level: 0, x: F.borewell.x, y: F.borewell.y, h: 1.2, ground: true }]);
  fb('F4', 'pump', 'heavy', 'Submersible sump pump to the house and shed tanks, with their float switches (its starter in the utility room)', [{ kind: 'pump', room: null, level: 0, x: PUMP[0], y: PUMP[1], h: 1.2, ground: true }]);
  fb('F5', 'light', 'light', 'Gate pillar light (dusk sensor), drive lights, the car and bike shed with a socket, the dog\'s kennel and the utility room', [lightAt(null, 35.2, 110.6, 7, 'pillar'),
    lightAt(null, 52.4, 80, 9, 'pillar'), lightAt(null, 52.4, 50, 9, 'pillar'), lightAt('parking', 36.5, 56.5, 7.6, 'batten'), lightAt('kennel', 31.5, 78.4, 6.2, 'batten'), lightAt('utility_room', 18, 104, FFL + 9.6, 'batten')].map(p => p.room ? p : { ...p, ground: true })
    .concat([{ kind: 's6', room: 'parking', level: 0, x: 28.9, y: 47.6, h: 3.5, ground: true }]));
  fb('F6', 'light', 'light', 'Worker\'s home and the common bathroom: lights, a fan, two sockets', [...lightsIn(['worker_room', 'worker_kitchen', 'worker_bath', 'gate_bath']),
    { kind: 's6', room: 'worker_room', level: 0, x: 14.1, y: 104, h: FFL + 1 }, { kind: 's6', room: 'worker_kitchen', level: 0, x: 3.1, y: 102.5, h: FFL + 4 }]);
  fb('F7', 's16', 'power', 'Farm shop: a light, 16 A for a fridge (milk, curd and eggs), a socket by the counter', [...lightsIn(['shop']),
    { kind: 's16', room: 'shop', level: 0, x: 35.1, y: 102, h: FFL + 1 }, { kind: 's6', room: 'shop', level: 0, x: 27.5, y: 109.4, h: FFL + 3.5 }]);
  // the farm controller: an ESP32 in the feed store with a small UPS, a relay node in the utility room for the sump pump and
  // the borewell starters, the coop door, the cow shed's fan and misting pump, the drip valve box and two Wi-Fi shed cameras.
  // The level and soil sensors are battery and small-solar nodes that report over Wi-Fi, so no new cable is buried.
  fb('F8', 's6', 'power', 'Farm controller: the ESP32 box and its UPS, the utility-room relay node, the coop door, the cow shed fan and misting pump, the drip valve box, two shed cameras', [
    { kind: 's6', room: 'feed_store', level: 0, x: 73.2, y: -17.6, h: FFL + 4.3 }, { kind: 's6', room: 'utility_room', level: 0, x: 15.2, y: 104, h: FFL + 4.5 },
    { kind: 's6', room: 'hen_run', level: 0, x: 79.2, y: 4.6, h: 5.2, ground: true }, { kind: 's6', room: 'cow_shed', level: 0, x: 78, y: -18.4, h: 8.6, ground: true },
    { kind: 's6', room: 'cow_shed', level: 0, x: 76.5, y: -19, h: 3, ground: true }, { kind: 's6', room: null, level: 0, x: 70.6, y: -12, h: 3, ground: true },
    { kind: 's6', room: null, level: 0, x: 70.7, y: -17.4, h: 8, ground: true }, { kind: 's6', room: null, level: 0, x: 70.7, y: -10.6, h: 8, ground: true }]);
  node('hub', 'data', 73.2, -17.6, FFL + 4.3, 'Farm controller (ESP32): tank levels, pumps, drip valves, soil sensors, coop door, shed fan and mister; phone alerts over Wi-Fi');
  node('hub', 'data', 15.2, 104, FFL + 4.5, 'Relay node: switches the sump pump and the borewell starter from the tank levels (the dry-run cut-out stays)');
  for (const [x, y, h, what] of [[SUMP.x, SUMP.y, 0.4, 'Level sensor, sump'], [A.tank.x, A.tank.y, A.tank.base + A.tank.height, 'Level sensor, house tank'], [A.farmTank.x, A.farmTank.y, A.farmTank.base + A.tank.height, 'Level sensor, shed tank']])
    node('sensor', 'farm', x, y, h, `${what} (ultrasonic, Wi-Fi)`);
  ['fodder beds', 'kitchen garden', 'fruit trees', 'north lawn beds'].forEach((z, i) => node('mvalve', 'farm', 70.6, -13.2 + i * 0.8, 1.5, `Drip valve: ${z} (in the valve box on the feed store wall)`));
  for (const [x, y, z] of [[70, 30, 'fodder beds'], [-11, 8, 'kitchen garden'], [6, 86, 'orchard'], [37, 40, 'north lawn beds']])
    node('sensor', 'farm', x, y, 0.5, `Soil-moisture sensor, ${z} (capacitive, Wi-Fi)`);
  // lightning protection (IS/IEC 62305): air terminals on the front block's roof corners and the back corners of the
  // terrace, a roof conductor joining them, two down conductors on the front corners to two earth pits, bonded to the
  // house earth; the panel frames and the tank stand bonded to the roof conductor; surge arresters at the DB, the
  // inverter and the farm board
  const LP = P.LIGHTNING;
  for (const t of LP.terminals) node('airTerminal', 'lightning', t[0], t[1], t[2], 'Air terminal, copper rod');
  run('lightning', [...LP.roof.map(([x, y, h]) => [x, y, h])], 0, 'Roof conductor, 25 × 3 mm copper tape, round the block and the terrace parapet');
  for (const d of LP.down) {
    run('lightning', [[d.x, d.y, d.top], [d.x, d.y, 0], [d.pit[0], d.pit[1], 0], [d.pit[0], d.pit[1], A.buried]], 0, 'Down conductor, 25 × 3 mm copper tape, with a test joint at 1.5 m');
    node('earthPit', 'lightning', d.pit[0], d.pit[1], 0, 'Lightning earth pit, bonded to the house earth');
  }
  for (const [x, y, h, what] of [[DB.x, DB.y, DB.h, 'house DB'], [...INV_AT, 'solar inverter'], [FB.x, FB.y, FB.h, 'farm board']]) node('valve', 'lightning', x, y, h, `Surge arrester (SPD, type 2) at the ${what}`);
  // earthing: one pit for the house DB, one for the farm board
  for (const [x, y, what, b] of [[-10.2, -2, 'Main earth pit (house DB)', DB], [13, 95.5, 'Farm earth pit (farm board, borewell and pump)', FB]]) {
    node('earthPit', 'earth', x, y, 0, what);
    run('earth', [[x, y, 0], [x, y, A.buried], ...ortho([x, y], [b.x, b.y], A.buried).slice(1), [b.x, b.y, b.h]], 0, `${what}, 8 SWG GI wire`);
  }
  // solar: the three panel rows on the front block's roof, down a riser in the stair hall's front wall and under its floor
  // to the hybrid inverter in the UPS room under the stair (DC); the inverter under the floor to the DB (AC), ahead of the
  // AWAY isolator
  const INV = INV_AT;
  node('inverter', 'solar', ...INV, '5 kW hybrid inverter with a 5 kWh lithium battery, in the RCC UPS room under the stair');
  for (const x of P.FURNITURE.filter(f => f.t === 'solarRow' && f.level === 2).map(f => f.x)) run('solar', [[x, 42, TOP + 1.2], [x, 42, TOP + 0.3], [x, 45.6, TOP + 0.3], [INV[0], 45.6, TOP + 0.3], [INV[0], 45.6, FFL - 0.3], [INV[0], INV[1], FFL - 0.3], [INV[0], INV[1], INV[2]]], 6, `Solar row at ${x}, 40 to the inverter (4 mm² DC cable in conduit)`);
  run('solar', [[INV[0], INV[1], INV[2]], [INV[0], INV[1], FFL - 0.5], [12.25, INV[1], FFL - 0.5], [12.25, DB.y, FFL - 0.5], [DB.x, DB.y, DB.h]], 6, 'Inverter to the house DB, 6 mm², under the floor');
  // data: Cat6 from a network box by the DB to the cameras, the Wi-Fi points, the TVs and the door phone
  const DATA = [[-3.6, -0.6, CEIL0 - 0.3, 'Camera, south-west corner'], [28.6, -0.6, CEIL0 - 0.3, 'Camera, north-west corner'], [12.6, 34.6, CEIL0 - 0.3, 'Camera by the stair hall, over the sit-out and the portico'],
    [28.6, 34.6, CEIL0 - 0.3, 'Camera, north-east corner over the sit-out'], [15.5, 18.5, CEIL0 - 0.3, 'Wi-Fi point, dining ceiling'], [12.4, 27.4, FFL + 4, 'TV point, living'],
    [19, 34.2, FFL + 4.5, 'Video door phone by the main door'], [5, 26.5, CEIL1 - 0.3, 'Wi-Fi point, projector room ceiling'], [27.6, 17.75, L1F + 4, 'TV point, master suite'],
    [2.5, 21.4, CEIL1 - 0.3, 'Projector on the projector room ceiling: data and an HDMI cable down to the screen console'], [2.5, 12.6, L1F + 1.2, 'Screen console, projector room'],
    [4.5, 0.4, L1F + 1.2, 'Desk by the window, work space'], [11.6, 5.2, L1F + 1.2, 'Second desk (computer and PS5), work space']];
  for (const [x, y, h, what] of DATA) {
    node('hub', 'data', x, y, h, what);
    const up = h > CEIL0 ? [[7.6, DB.y, CEIL0 - 0.3], [7.6, 12, CEIL0 - 0.3], [7.6, 12, CEIL1 - 0.3], ...ortho([7.6, 12], [x, y], CEIL1 - 0.3).slice(1)] : ortho([DB.x, DB.y], [x, y], CEIL0 - 0.3).slice(1);
    run('data', [[DB.x, DB.y, DB.h + 0.6], [DB.x, DB.y, CEIL0 - 0.3], ...up, [x, y, h]], 20, `${what} (Cat6 in 20 mm conduit)`);
  }
}

buildPlumbing();
buildWiring();

/* ------------------------------------------------------------- output --- */
const CUTS = [LEVELS[1].ffl, LEVELS[2].ffl], levelAt = h => CUTS.filter(c => h >= c).length;
export const SEGMENTS = (() => {
  const out = [];
  for (const r of runs) for (let i = 1; i < r.pts.length; i++) {
    const a = r.pts[i - 1], b = r.pts[i];
    if (Math.abs(a[0] - b[0]) < EPS && Math.abs(a[1] - b[1]) < EPS) {
      const lo = Math.min(a[2], b[2]), hi = Math.max(a[2], b[2]), cuts = [lo, ...CUTS.filter(c => c > lo && c < hi), hi];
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
    `- **Supply:** ${A.supply}.`, `- **Solar:** ${A.solar}.`, `- **Away switch:** ${A.away}. So ${away} stay on in the house while you are away.`,
    `- **Water:** a stop valve at the house tank's outlet; shut it when the house is locked up. The farm's tank and the troughs stay on.`, '',
    '## House circuits (house DB)', '', ...table('DB'), '',
    `House: connected about ${(H.connected / 1000).toFixed(1)} kW (the six ACs and two geysers fitted), about ${(H.demand / 1000).toFixed(1)} kW after diversity.`, '',
    '## Farm circuits (farm board in the gate building\'s utility room)', '', ...table('FB'), '',
    `Farm: connected about ${(Fm.connected / 1000).toFixed(1)} kW, about ${(Fm.demand / 1000).toFixed(1)} kW after diversity.`,
    `In all ${POINTS.filter(p => p.kind === 'light').length} light points, ${POINTS.filter(p => p.kind === 'fan').length} fan points, ${POINTS.filter(p => p.kind === 's6').length} 6 A and ${POINTS.filter(p => p.kind === 's16').length} 16 A sockets, two earth pits.`, '',
    '## Wet fittings', '', '| Fitting | Where | Cold | Hot | Drain |', '| --- | --- | --- | --- | --- |',
    ...[...FIXTURES, ...FARM_FIXTURES].map(f => `| ${f.t} | ${f.room} | yes | ${f.hot ? 'yes, solar heater and geyser' : '—'} | ${f.drain ?? '—'} |`), '',
    '## How the water goes round', '',
    '- **In:** the borewell in the north-east corner fills the 10,000 L sump by the gate. A submersible pump in the sump lifts it to the house tank on the roof of the stair room and service room at the front and to the 1,000 L shed tank on the feed store; the gate building (the worker\'s home and the common bathroom) has its own 500 L tank. A capped corporation line waits at the street for a village supply.',
    '- **House out:** all three baths drain to one soil stack outside the west wall, straight through the laundry court to the septic tank behind it and on to its soak pit. The kitchen sink, the dish sink and the cleaning trough drain to the grease trap and on to the banana circle. The washing stone drains to its own soak trench, so no soap reaches the bananas.',
    '- **Gate building out:** the worker\'s WC, shower, basin and sink and the common bathroom\'s WC and basin drain to a small septic tank of their own by the street.',
    '- **Farm:** the shed tank feeds the troughs (float valves) and a tap in each shed by gravity. Cow-shed wash water and dung go to the biogas plant; its slurry goes to the vermicompost beds and the fodder plot.',
    '- **Gas:** the 1 m³ biogas plant runs a buried line to a second hob in the kitchen, with a water trap in the kitchen yard, sleeved under the side veranda. The LPG stays as the back-up.',
    '- **Hot water:** a 200 L solar water heater on the terrace, fed from the tank above it on the front block, feeds the two geysers, which only top up on cloudy days.',
    '- **Rain:** four downpipes take the terrace\'s rain, and a fifth the balcony\'s, to a recharge pit on the north lawn.', '',
    '## Pipe and cable lengths', '', '| System | Size | Metres |', '| --- | --- | --- |',
    ...[...byGroup('plumbing'), ...byGroup('wiring')].map(s => `| ${SYS[s.sys].name} | ${s.size ? (SYS[s.sys].group === 'plumbing' ? `${s.size} mm` : s.sys === 'data' ? `${s.size} mm conduit` : s.sys === 'solar' ? `${s.size} mm²` : `${s.size} mm²`) : '—'} | ${s.m} |`), '',
    '## Assumptions', '',
    `- **Pipes:** ${A.pipe}; the biogas line is ${A.gas} mm HDPE.`, `- **Tanks:** ${A.tank.litres} L on the stair room and service room, ${A.farmTank.litres} L on the feed store, ${A.workerTank.litres} L on the gate building, all filled from the 10,000 L sump.`,
    '- **Borewell:** depth and yield are not known until it is drilled; the 1.5 HP pump is a common size for a village borewell, not a design.',
    '- **Geysers and ACs:** fitted: six inverter split ACs (both bedrooms, the living, the master suite, the work space, the projector room) and two geysers. Each AC outdoor unit sits on the RCC sunshade over a window of its own room, none on the terrace or on the ground.',
    '- **Solar:** the 5 kW size, the battery and the three-phase supply are my estimates; a local installer sizes them from the TNEB bill and the roof survey.',
    '- **Drip lines** for the fodder plot and the kitchen garden are in the budget but not drawn. Four valves in a box on the feed store wall water them when the soil sensors say the beds are dry.',
    '- **Farm controller:** an ESP32 in the feed store runs the tank levels and the pumps (through a relay node in the gate building\'s utility room), the drip valves, the coop door and the cow shed fan and mister, and sends phone alerts: a tank low or overflowing, the borewell dry, the coop door stuck, the shed too hot. Its sensors report over Wi-Fi.', '',
  ];
  return lines.join('\n');
}
