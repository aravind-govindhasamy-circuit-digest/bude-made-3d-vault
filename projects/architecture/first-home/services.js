// =============================================================================
// FIRST HOME — SERVICES: PLUMBING AND WIRING BASICS AS THEIR OWN 3D MODELS
// The pipes and cables a builder lays in a small, bare house that is often empty:
//   plumbing — the tank on the service room's roof, cold supply to every tap, hot-water lines from a geyser point in
//              each bath, soil and waste to the septic tank, a vent stack, the sump and its rising main, the corporation
//              line, the four rain-water downpipes to a recharge pit;
//   the outer space is the Compact Duplex Lite's, so this house joins its services there: the sump, borewell and motor
//   room in the sump corner, the soil line along the back to its septic tank and soak pit, the grey line to its grease
//   trap and banana pit. The outbuildings keep their own services as the Lite's services.js draws them; this model is
//   the house and its links to those.
//   wiring   — the meter at the gate, one DB inside, ten circuits with their points, an "away" isolator that cuts
//              everything but the gate light, a night lamp and the tank pump, two earth pits, and empty conduits for a
//              camera, Wi-Fi, a TV and an AC in each bedroom later.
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
  supply: 'single-phase 230 V from the street pole at the gate (TNEB); a 5 kW sanctioned load is plenty for this house',
  design: { light: 60, fan: 60, exhaust: 60, s6: 100, s16: 1000, ac: 1500, geyser: 2000, pump: 750 },
  cable: { light: 1.5, s6: 2.5, s16: 4, ac: 4, geyser: 2.5, pump: 2.5 }, mcb: { light: 10, s6: 16, s16: 20, ac: 20, geyser: 16, pump: 16 },
  diversity: 0.6, boardH: 4.25, s6H: 1,
  away: 'a 2-pole 40 A isolator on the DB marked AWAY: it cuts every circuit but L3 (gate light, night lamp, terrace) and P1 (tank pump with its float switch)',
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
};
const HOUSE = r => r && !r.outer;                 // the house's own rooms, not the Lite's outer rooms
export const FIXTURES = FURNITURE.filter(f => WET[f.t] && (!WET[f.t].when || WET[f.t].when(f))).map(f => {
  const w = WET[f.t], [bx, by] = backDir(f.rot), back = w.back === 'd' ? f.d / 2 - 0.3 : w.back;
  const along = f.sink?.length ? f.sink[0] : 0, [ax, ay] = [by !== 0 ? 1 : 0, bx !== 0 ? 1 : 0].map(v => v * along * (f.rot === 180 || f.rot === 270 ? -1 : 1));
  const level = f.level, floor = f.lift ? 0 : LEVELS[level].ffl, room = ROOMS.find(r => r.level === level && r.rects.some(([x0, y0, x1, y1]) => f.x >= x0 && f.x <= x1 && f.y >= y0 && f.y <= y1));
  return { t: f.t, level, room: room?.id, house: HOUSE(room), x: f.x + bx * back + ax, y: f.y + by * back + ay, floor, ...w };
}).filter(f => f.house);

// the wet wall: both baths share the wall at x 12–17, y 6; one downtake above it, one soil stack outside the west wall
// the outer space's own: the septic tank and soak pit at the north-west, the sump and pump in the sump corner (the Lite's)
const STACK = [14.5, -0.6], CHAMBER = [14.5, -1.8], SEPTIC = { x: 76, y: -13, w: 10, d: 6 }, SOAK = { x: 64, y: -25, d: 4 };
const SUMP = { x: 80.5, y: 97, w: 6, d: 5 }, PUMP = [75, 96], RECHARGE = { x: 31, y: 28, d: 3 };
const SOIL_LINE = [[14.5, -1.8], [58.5, -1.8], [58.5, -1], [70.2, -1], [70.2, -10.5], [71, -11.5]];   // the Lite's, along the back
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
    const from = f.room === 'kitchen' || f.outside ? kitDown : bathDown;
    const tapH = f.floor + f.tap;
    if (f.outside) run('cold', [[...from, BH], [from[0], f.y, BH], [-0.6, f.y, BH], [-0.6, f.y, f.floor + f.tap], [f.x, f.y, f.floor + f.tap]], A.cold, 'Wash yard tap');
    else run('cold', [[...from, BH], ...ortho(from, [f.x, f.y], BH).slice(1), [f.x, f.y, tapH]], A.cold, `${f.t} cold`);
    node('tap', 'cold', f.x, f.y, tapH, `${f.t} (${f.room})`);
    if (f.hot) {   // a geyser point on the shared wall, high up, in each bath
      const gz = [f.room === 'master_bath' ? 12.4 : 12.4, f.room === 'master_bath' ? 5.4 : 6.6, FFL + 6.6];
      run('hot', [gz, [gz[0], gz[1], BH - 0.3], ...ortho([gz[0], gz[1]], [f.x, f.y], BH - 0.3).slice(1), [f.x, f.y, tapH - 0.2]], A.hot, `${f.t} hot`);
    }
    // drains under the floor to the chamber outside the west wall (soil by the stack, waste through a gully)
    if (f.outside) continue;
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
  node('septic', 'soil', SEPTIC.x, SEPTIC.y, 0, 'Septic tank and soak pit at the north-west (the outer space\'s, shared with the outside bath)', { w: SEPTIC.w, d: SEPTIC.d });
  node('soak', 'soil', SOAK.x, SOAK.y, 0, 'Soak pit', { d: SOAK.d });
  // kitchen and wash-yard grey water: out the front, along to the kitchen garden's grease trap and banana pit (SITE.drains)
  run('waste', [[5.5, 34.6, A.buried], [-9.4, 34.6, A.buried], [-9.4, 32.4, A.buried]], A.waste, 'Grey drain: kitchen sink to the grease trap');
  run('waste', [[-3, 32, 0], [-3, 32, A.buried], [-3, 34.6, A.buried]], A.waste, 'Washing stone to the grey drain');
  run('waste', [[-9.4, 30.4, A.buried], [-9.4, 26, A.buried], [-11.8, 21.5, A.buried]], A.waste, 'Grease trap to the banana pit');
  node('gully', 'waste', -3, 32, 0, 'Gully trap at the washing stone');
  node('chamber', 'waste', -9.4, 31.4, 0, 'Grease trap (the kitchen garden\'s)');
  // sump, pump and rising main to the tank
  node('sump', 'rising', SUMP.x, SUMP.y, 0, 'The outer space\'s 10,000 L sump in the sump corner, filled by the borewell and the corporation line', { w: SUMP.w, d: SUMP.d });
  node('pump', 'rising', PUMP[0], PUMP[1], 0.2, 'Pump in the motor room, with an auto-cut float switch in this house\'s tank');
  const R = [[...PUMP, 0.2], [...PUMP, A.buried], [80, PUMP[1], A.buried], [80, 14, A.buried], [28.6, 14, A.buried], [28.6, 14, ROOF + 0.3],
    [12.9, 14, ROOF + 0.3], [12.9, T.y, ROOF + 0.3], [12.9, T.y, T.base + T.height], [T.x, T.y, T.base + T.height]];
  run('rising', R, A.rising, 'Rising main, motor room to the tank, buried along the north lawn');
  run('city', [[82.5, 110.5, A.buried], [82.5, SUMP.y + 2.5, A.buried], [SUMP.x, SUMP.y + 2.5, 0]], A.city, 'Corporation line from the street to the sump');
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
  MB: { id: 'MB', name: 'Meter board on the gate pillar (energy meter, 63 A main switch)', x: 35.2, y: 109.4, h: 4.5, level: 0 },
  DB: { id: 'DB', name: 'DB in the living room, on the kitchen wall (40 A RCCB, the AWAY isolator, 10 MCBs)', x: 11.25, y: 23.2, h: FFL + 5, level: 0 },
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
  run('mains', [[MB.x, MB.y, MB.h], [MB.x, MB.y, A.buried], [MB.x, 40, A.buried], [11.25, 40, A.buried], [11.25, 34.6, A.buried], [11.25, 34.6, FFL - 0.5], [11.25, 23.2, FFL - 0.5], [DB.x, DB.y, DB.h]], 10, 'Service cable, 10 mm² armoured, buried from the gate');
  const circuit = (id, kind, sys, name, pts, extra = {}) => {
    const load = pts.reduce((s, p) => s + (A.design[p.kind] ?? 0), 0);
    CIRCUITS.push({ id, db: 'DB', kind, name, points: pts.length, load, cable: A.cable[kind], mcb: A.mcb[kind], ...extra });
    for (const p of pts) {
      POINTS.push({ ...p, circuit: id });
      const hc = (p.level ? CEIL1 : CEIL0) - 0.35, outside = p.ground;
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
  circuit('L1', 'light', 'light', 'Lights and fans: living, pooja, dining, kitchen, stair, sit-out', lightsIn(['living', 'pooja', 'dining', 'kitchen', 'stairs', 'sitout']));
  circuit('L2', 'light', 'light', 'Lights and fans: both bedrooms and baths, the bath exhaust fan',
    [...lightsIn(['master_bed', 'bed2', 'master_bath', 'common_bath']), { kind: 'exhaust', room: 'common_bath', level: 0, x: 12.6, y: 9.2, h: CEIL0 - 0.6 }]);
  circuit('L3', 'light', 'light', 'Kept on when away: gate light, a night lamp in the dining, the terrace, stair cabin and service room',
    [...lightsIn(['stair_roof', 'service_room']), { kind: 'light', fitting: 'porch', room: 'terrace', level: 1, x: 18, y: 22, h: ROOF + 7 },
      { kind: 'light', fitting: 'pillar', room: null, level: 0, x: 35.2, y: 110.6, h: 7, ground: true },
      { kind: 'light', fitting: 'downlight', room: 'dining', level: 0, x: 26.8, y: 14, h: FFL + 7 }], { always: true });
  circuit('S1', 's6', 's6', '6 A sockets: living, pooja, dining, bedrooms (two by each bed, a TV point)',
    [...sock('living', 's6', [[11.4, 28], [11.4, 31], [27.6, 23]]), ...sock('pooja', 's6', [[24.4, 30.5, FFL + 4]]), ...sock('dining', 's6', [[27.6, 13.5]]),
      ...sock('master_bed', 's6', [[0.5, 3], [0.5, 9], [11.6, 6, FFL + 4]]), ...sock('bed2', 's6', [[27.6, 3], [27.6, 10], [18.9, 6, FFL + 4]])]);
  circuit('S2', 's16', 'power', 'Kitchen: 16 A for the fridge, mixie and an oven later, 6 A by the counter', sock('kitchen', 's16', [[0.6, 27.2, FFL + 1], [10.5, 33.4, FFL + 3.9], [3, 33.4, FFL + 3.9]]));
  circuit('S3', 's16', 'power', 'Service room: 16 A for the washing machine, 6 A by the sink', sock('service_room', 's16', [[11.6, 6, ROOF + 3.5], [0.6, 9, ROOF + 1]]));
  circuit('H1', 'geyser', 'heavy', 'Geyser point, master bath (no geyser fitted)', [{ kind: 'geyser', room: 'master_bath', level: 0, x: 12.4, y: 5.4, h: FFL + 6.9 }]);
  circuit('H2', 'geyser', 'heavy', 'Geyser point, common bath (no geyser fitted)', [{ kind: 'geyser', room: 'common_bath', level: 0, x: 12.4, y: 6.6, h: FFL + 6.9 }]);
  circuit('A1', 'ac', 'ac', 'AC points, both bedrooms (for later; piped sleeve through the wall)', [
    { kind: 'ac', room: 'master_bed', level: 0, x: 0.5, y: 6, h: FFL + 7.2 }, { kind: 'ac', room: 'bed2', level: 0, x: 27.5, y: 6, h: FFL + 7.2 }]);
  circuit('P1', 'pump', 'heavy', 'Sump pump with the tank float switch (kept on when away)', [{ kind: 'pump', room: null, level: 0, x: PUMP[0], y: PUMP[1], h: 1.2, ground: true }], { always: true });
  // earthing: two pits, one by the DB side, one by the pump
  for (const [x, y, what] of [[-3, 18, 'Main earth pit (DB and the house)'], [66.5, 99, 'Pump earth pit, in the open yard by the motor room']]) {
    node('earthPit', 'earth', x, y, 0, what);
    run('earth', [[x, y, 0], [x, y, A.buried], ...ortho([x, y], [DB.x, DB.y], A.buried).slice(1), [DB.x, DB.y, DB.h]], 0, `${what}, 8 SWG GI wire`);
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
  const L = dbLoad('DB'), sch = schedule(), byGroup = g => sch.filter(s => SYS[s.sys].group === g);
  const away = CIRCUITS.filter(c => c.always).map(c => c.id).join(' and ');
  const lines = [
    '# First Home: plumbing and wiring basics', '',
    'Generated from [services.js](services.js) by `npm run services:first-home`. Do not edit by hand: the checks fail if it is stale.', '',
    'A coordinated layout for planning and costing, not a stamped drawing: the electrician and the plumber fix the final routes on site.', '',
    '## Supply and the away switch', '',
    `- **Supply:** ${A.supply}.`, `- **Away switch:** ${A.away}. So ${away} stay on while you are away.`,
    `- **Water:** a stop valve at the tank's outlet; shut it when the house is locked up. The pump's float switch keeps the tank full without anyone there.`, '',
    '## Circuits', '', '| Circuit | What it feeds | Points | Load | Cable | MCB |', '| --- | --- | --- | --- | --- | --- |',
    ...CIRCUITS.map(c => `| ${c.id} | ${c.name} | ${c.points} | ${(c.load / 1000).toFixed(2)} kW | ${c.cable} mm² | ${c.mcb} A |`), '',
    `Connected about ${(L.connected / 1000).toFixed(1)} kW (the AC and geyser points counted as if fitted), about ${(L.demand / 1000).toFixed(1)} kW after diversity.`,
    `${POINTS.filter(p => p.kind === 'light').length} light points, ${POINTS.filter(p => p.kind === 'fan').length} fan points, ${POINTS.filter(p => p.kind === 's6').length} 6 A and ${POINTS.filter(p => p.kind === 's16').length} 16 A sockets, two earth pits.`, '',
    '## Wet fittings', '', '| Fitting | Room | Cold | Hot | Drain |', '| --- | --- | --- | --- | --- |',
    ...FIXTURES.map(f => `| ${f.t} | ${f.room ?? 'wash yard'} | yes | ${f.hot ? 'yes, from the geyser point' : '—'} | ${f.drain ?? '—'} |`), '',
    `One soil stack with its vent outside the west wall behind the baths; both baths drain to it, then into the soil line along the back of the plot to the septic tank and soak pit at the north-west, the ones the outer space already has. The kitchen and the wash yard drain to the kitchen garden's grease trap and banana pit. Water comes from the sump corner: the motor room pumps from the 10,000 L sump to this house's tank. Four downpipes take the terrace's rain to a recharge pit on the north lawn.`, '',
    'The outbuildings (garage block, outside bath, sump corner) keep their own plumbing and wiring as the Compact Duplex Lite\'s services draw them; they are not counted here.', '',
    '## Pipe and cable lengths', '', '| System | Size | Metres |', '| --- | --- | --- |',
    ...[...byGroup('plumbing'), ...byGroup('wiring')].map(s => `| ${SYS[s.sys].name} | ${s.size ? (SYS[s.sys].group === 'plumbing' ? `${s.size} mm` : s.sys === 'data' ? `${s.size} mm conduit` : `${s.size} mm²`) : '—'} | ${s.m} |`), '',
    '## Assumptions', '',
    `- **Pipes:** ${A.pipe}.`, `- **Tank:** one ${A.tank.litres} L tank on the service room roof, filled from the 10,000 L sump.`,
    '- **Geysers and ACs:** only their points, cables and pipe sleeves are laid; nothing is fitted.',
    '- **Septic tank, soak pit, sump and borewell** are the outer space\'s, sized for the big house; this house uses less of each.', '',
  ];
  return lines.join('\n');
}
