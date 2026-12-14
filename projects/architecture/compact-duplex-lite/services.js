// =============================================================================
// COMPACT DUPLEX LITE — SERVICES: PLUMBING AND WIRING AS THEIR OWN 3D MODELS
// The pipes and cables a builder would lay, generated from plan.js so they follow every room, fixture and appliance:
//   plumbing — cold supply (gravity and boosted), hot water from the solar heater with its return loop, soil and waste
//              (a two-pipe system above ground, one sewer below), vent stacks, the borewell, sump and rising main, the
//              rain-water lines to the harvesting filter, and the LPG line from the cage to the hob;
//   wiring   — the meter board at the gate, the main, first-floor and annex boards (DBs) with every circuit, its points,
//              load, breaker and cable, the cable runs in the slab and wall chases, switch boards, sockets, light and fan
//              points, earth pits, the solar inverter and its backup, and the low-voltage lines (data, TV, CCTV).
// It follows common Indian residential practice (NBC 2016 Part 9, IS 732 wiring, IS 1172/IS 2065 plumbing, IS 3043
// earthing, IS 6044 LPG). It is a coordinated layout for planning and costing, not a stamped drawing: an electrical
// contractor and a plumber fix the final routes and sizes on site. Every assumption sits in ASSUME, with its reason.
// Pure JS with no viewer code: the viewer draws it (Services panel), check-plan.mjs checks it, services-report.mjs
// writes SERVICES.md from it.
// Plan +x = North, +y = East. Points are [x, y, h] with h in feet above the ground outside.
// =============================================================================
import * as P from './plan.js';

const { LEVELS, ROOMS, FURNITURE, DOORS, WALL_H, FFL, T_EXT, T_INT, BLOCK, roomById } = P;
const ROOF2 = LEVELS[2].ffl, TOPS = ROOF2 + 10.6;          // the roof terrace floor; the service room's roof (plan.js)

export const ASSUME = {
  // ── plumbing ──
  pipe: 'CPVC (SDR 11) for cold and hot supply, uPVC SWR for soil, waste and vents, uPVC for rain, HDPE for the buried rising main',
  coldBranch: 15, coldDowntake: 32, coldHeader: 32, hotHeader: 25, hotBranch: 15, hotReturn: 15, risingMain: 32, boreLine: 32,
  soil: 110, waste: { floorTrap: 75, basin: 40, sink: 40, washer: 40, urinal: 50 }, vent: 75, rain: 110, gas: 12,
  branchH: 7,                // supply branches run in the wall chase at lintel level, 7' above the floor, then drop to each tap
  drainUnder: { 0: 1.0, 1: 12.4, 2: 23.5 },   // ground floor: in the plinth fill; upper floors: in the sunken bath slab
  buried: { cold: -1.0, soil: -1.8, rain: -1.2, power: -1.5, earth: -1.6, data: -1.3, gas: 0 },
  ventAbove: { terrace: 6.5, roof: 3.3 },     // a vent ends 2 m over a roof people use, 1 m over one they don't (NBC)
  tank: { x: 5.6, y: 4.2, base: TOPS + 1.5, height: 5.2 },  // the two 2,000 L tanks on the service room roof (plan.js)
  annexSeptic: { x: -12, y: 72, w: 6, d: 4 },  // the plan shows no septic for the worker block: assumed here, in the lawn
  annexSoak: { x: -12, y: 62, d: 4 },
  treatment: 'pressure sand filter, iron-removal filter and a water softener on the rising main, after the pump (sizes after a water test); the RO at the kitchen sink stays for drinking',
  city: { x: 48, size: 20 },  // corporation water: a 20 mm line from the street at the gate to the sump, capped until it comes
  acHeights: { ref: 7.3, drain: 6.7, groundUnit: 2.0, bracketUnit: 2.2 },   // above each floor; outdoor units' service valves
  lpsMast: { x: 18, y: 19.5, h: 6.6 },  // an ESE air terminal on a 2 m mast on the service room roof (IS/IEC 62305, NBC Part 8)

  // ── electrical ──
  supply: '3-phase 415 V, 4-wire from the street pole at the gate (TNEB); sanctioned load to be applied for from the demand below',
  // design load per point (NBC 2016 Part 8 / IS 732 practice): what sizes the circuit, not what the LEDs actually draw
  design: { gate: 550, light: 60, fan: 60, exhaust: 60, s6: 100, s16: 1000, ac: 1800, geyser: 2000, pump: 1100, booster: 550, loopPump: 120, borewell: 1500, ev: 7200, lv: 0, greyPump: 370 },
  real: { light: 12, fan: 32, exhaust: 25, s6: 40 },   // what LED lights, BLDC fans and small plugs really draw, for the backup
  maxLightPts: 10, maxLightW: 800, maxS6: 8, maxS16: 2, kitchenS16: 3,
  cable: { light: 1.5, s6: 2.5, s16: 2.5, kitchen: 4, ac: 4, geyser: 2.5, pump: 2.5, ev: 10 },   // mm² copper, FR-LSH PVC
  mcb: { light: 10, s6: 16, s16: 16, kitchen: 20, ac: 20, geyser: 16, pump: 16, ev: 32 },
  cableA: { 1.5: 14, 2.5: 18, 4: 24, 6: 31, 10: 42, 16: 57, 25: 75 },   // A for PVC copper in conduit (maker tables, approx.)
  diversity: 0.6,             // after-diversity maximum demand for a house (everything is never on at once)
  boardH: 4.25, s6H: 1, ceilingIn: 0.35,      // switch boards 4'-3" up, beside the door; cables 4" into the slab soffit
  smart: 'smart switch modules (Zigbee, with a manual fallback) behind every switch board; Home Assistant on a Jetson home server in the store, working without the internet',
  inverterVA: 10000,          // assumed: a 10 kVA 3-phase hybrid inverter for both arrays (item 4; was 5 kVA for the roof array alone)
  solar: { roofKw: 4.0, canopyPanels: 8, panelW: 550, batteryKWh: 10, yieldPerKw: 4.5, usable: 0.9 },   // assumed: yield in kWh per kWp a day, a Tamil Nadu average
  earthSpacing: 19.7,         // ft (6 m): pits at least twice a 3 m electrode's length apart (IS 3043)
};
const A = ASSUME;

// ── systems: what the viewer colours and the legend names ──
export const SYS = {
  cold:    { group: 'plumbing', name: 'Cold water (CPVC)', color: 0x1f6fe0 },
  boosted: { group: 'plumbing', name: 'Cold water, boosted 1.5 bar', color: 0x00a0c8 },
  hot:     { group: 'plumbing', name: 'Hot water (CPVC, insulated)', color: 0xe02020 },
  hotRet:  { group: 'plumbing', name: 'Hot-water return loop', color: 0xf28c8c },
  rising:  { group: 'plumbing', name: 'Borewell, sump and rising main', color: 0x0b2f7a },
  soil:    { group: 'plumbing', name: 'Soil, WC and urinal (uPVC SWR)', color: 0x6b3a1e },
  waste:   { group: 'plumbing', name: 'Waste, floor traps, basins, sinks', color: 0xb08a4a },
  vent:    { group: 'plumbing', name: 'Vent stacks', color: 0x8c8c8c },
  rain:    { group: 'plumbing', name: 'Rain water to harvesting', color: 0x14a38f },
  gas:     { group: 'plumbing', name: 'LPG line (copper, exposed)', color: 0xf0b400 },
  city:    { group: 'plumbing', name: 'Corporation water line (capped until connected)', color: 0x6f9be8 },
  acRef:   { group: 'plumbing', name: 'AC refrigerant lines (insulated copper pair)', color: 0xb87333 },
  acDrain: { group: 'plumbing', name: 'AC condensate drains, 20 mm PVC', color: 0x7fd3ff },
  duct:    { group: 'plumbing', name: 'Kitchen chimney duct, 150 mm', color: 0x9e9e9e },
  drip:    { group: 'plumbing', name: 'Drip irrigation, 16 mm LDPE on smart tap timers', color: 0x43a047 },
  reuse:   { group: 'plumbing', name: 'Greywater reuse: washing machines to the trees', color: 0x9c7c38 },
  mains:   { group: 'wiring', name: 'Mains and sub-mains (armoured)', color: 0x111111 },
  light:   { group: 'wiring', name: 'Lighting and fans, 1.5 mm²', color: 0xff8a00 },
  s6:      { group: 'wiring', name: '6 A sockets, 2.5 mm²', color: 0x2a9d5c },
  power:   { group: 'wiring', name: '16 A power, kitchen, washers', color: 0x7b2cbf },
  ac:      { group: 'wiring', name: 'Air conditioners, 4 mm²', color: 0x0aa5e8 },
  heavy:   { group: 'wiring', name: 'Geysers, pumps, EV charger', color: 0xd81b60 },
  dc:      { group: 'wiring', name: 'Solar DC and inverter backup', color: 0xc9a800 },
  earth:   { group: 'wiring', name: 'Earthing', color: 0x2e7d32 },
  lps:     { group: 'wiring', name: 'Lightning protection, 25 × 3 mm copper tape', color: 0x8d6e63 },
  data:    { group: 'wiring', name: 'Data, TV, CCTV (low voltage)', color: 0x5c6bc0 },
};

/* ------------------------------------------------------------- helpers --- */
const EPS = 1e-6;
const inRect = (x, y, [x0, y0, x1, y1], m = 0) => x >= x0 - m && x <= x1 + m && y >= y0 - m && y <= y1 + m;
export function roomAt(level, x, y) {
  return ROOMS.find(r => r.level === level && !r.void && r.rects.some(q => inRect(x, y, q))) || null;
}
const floorOf = r => !r ? FFL : r.level > 0 ? LEVELS[r.level].ffl : (r.outdoor && !['thinnai', 'sitout', 'courtyard'].includes(r.id) ? 0 : FFL);
const ceilOf = r => LEVELS[r.level].ffl + (r.id === 'service_room' || r.id === 'stair_roof' ? 10 : WALL_H);
const covered = r => !r.outdoor || r.id === 'thinnai' || ROOMS.some(o => o.level === r.level + 1 && !o.void && o.rects.some(q => {
  const [cx, cy] = P.roomCentroid(r); return inRect(cx, cy, q);
}));
const len3 = (a, b) => Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]);
const round = (v, d = 2) => Math.round(v * 10 ** d) / 10 ** d;
// The wall a fitting stands against, from its rotation (r0 faces +y, r90 +x, r180 −y, r270 −x): its back is opposite.
const backDir = rot => ({ 0: [0, -1], 90: [-1, 0], 180: [0, 1], 270: [1, 0] })[((rot || 0) % 360 + 360) % 360] || [0, -1];

const runs = [], nodes = [];
let curTag = '';
// a polyline; consecutive duplicate points are dropped
function run(sys, pts, size, label = curTag, extra = {}) {
  const p = pts.filter((q, i) => i === 0 || len3(q, pts[i - 1]) > 1e-4).map(q => q.map(v => round(v, 3)));
  if (p.length > 1) runs.push({ sys, size, label, pts: p, ...extra });
  return p;
}
const node = (kind, sys, x, y, h, label, extra = {}) => { const n = { kind, sys, x: round(x, 3), y: round(y, 3), h: round(h, 3), label, ...extra }; nodes.push(n); return n; };
// orthogonal path at height h: along x first, then y (or y first)
const ortho = (a, b, h, yFirst = false) => yFirst ? [[a[0], a[1], h], [a[0], b[1], h], [b[0], b[1], h]] : [[a[0], a[1], h], [b[0], a[1], h], [b[0], b[1], h]];

/* ============================================================= PLUMBING === */
// What each wet fitting needs. back: how far its tap or outlet sits behind the fitting's centre, toward its wall.
const WET = {
  wc:           { cold: true, drain: 'soil', dsize: A.soil, tap: 1.3, back: 1.0 },
  urinal:       { cold: true, drain: 'soil', dsize: A.waste.urinal, tap: 4.0, back: 0.4 },
  shower:       { cold: true, hot: true, drain: 'waste', dsize: A.waste.floorTrap, tap: 3.6, back: 'd', trap: true },
  tub:          { cold: true, hot: true, drain: 'waste', dsize: A.waste.basin, tap: 2.2, back: 1.0 },
  basinCounter: { cold: true, hot: true, drain: 'waste', dsize: A.waste.basin, tap: 2.9, back: 0.8 },
  vanity:       { cold: true, hot: true, drain: 'waste', dsize: A.waste.basin, tap: 2.9, back: 0.6, when: f => f.basins },
  counter:      { cold: true, drain: 'waste', dsize: A.waste.sink, tap: 3.4, back: 0.9, when: f => f.sink?.length },
  washer:       { cold: true, drain: 'waste', dsize: A.waste.washer, tap: 3.4, back: 1.0 },
  dishwasher:   { cold: true, drain: 'waste', dsize: A.waste.sink, tap: 1.0, back: 0.9 },
  roPurifier:   { cold: true, tap: 4.8, back: 0.25 },
  dishSink:     { cold: true, drain: 'waste', dsize: 50, tap: 3.0, back: 0.8 },
  cleanTrough:  { cold: true, drain: 'waste', dsize: 50, tap: 3.0, back: 0.8 },
  washArea:     { cold: true, drain: 'waste', dsize: A.waste.floorTrap, tap: 2.0, back: 1.0, trap: true },
  geyser:       { cold: true, heater: true, tap: 6.6, back: 0.3 },
};
export const WET_TYPES = Object.keys(WET);

// Every wet fitting in the plan, one entry per tap (a counter with two sinks gives two).
export const FIXTURES = (() => {
  const out = [];
  for (const f of FURNITURE) {
    const w = WET[f.t];
    if (!w || (w.when && !w.when(f)) || f.aged) continue;
    const offs = f.t === 'counter' ? f.sink : [0];
    for (const u of offs) {
      const r = ((f.rot || 0) % 360 + 360) % 360;
      const cx = f.x + (r === 180 ? -u : r === 0 ? u : 0), cy = f.y + (r === 90 ? -u : r === 270 ? u : 0);
      const room = roomAt(f.level, cx, cy);
      const [bx, by] = backDir(f.rot), back = w.back === 'd' ? (f.d || 3) / 2 - 0.2 : w.back;
      const fl = (f.lift ?? 0) < -1 ? 0 : floorOf(room);
      out.push({ t: f.t, level: f.level, room: room?.id || null, x: cx, y: cy, tx: cx + bx * back, ty: cy + by * back, floor: fl, ...w });
    }
  }
  return out;
})();

// Plumbing zones: the bath and kitchen groups, each with its supply entry, its stacks on the outer wall and the way to
// the sewer. stack/waste: the soil and waste stacks' plan positions on the outer face; out: way from the stack's foot
// to a chamber on the drain main (or a trap); feed: where the supply comes from (G gravity, B boosted, X outdoor main).
const ZONES = [
  { id: 'A0', name: 'Suite 2 bath', rooms: ['bed2_bath'], level: 0, feed: 'G', entry: [0.7, 13.0], hot: [1.2, 13.0], geyserFed: 'solar',
    soil: [-0.6, 19.9], waste: [-0.6, 20.8], out: [[-6, 19.9], [-6, -1.8], [2, -1.8]], wout: [[-6, 20.8], [-6, 19.9]] },
  { id: 'A1', name: 'Master bath', rooms: ['master_bath'], level: 1, feed: 'B', entry: [1.7, 13.4], hot: [1.2, 13.0], geyserFed: 'solar',
    soil: [-0.6, 19.9], waste: [-0.6, 20.8], stackOf: 'A0' },
  { id: 'B0', name: 'Bedroom 3 bath and basin', rooms: ['bed3_bath', 'bed3_bed'], level: 0, feed: 'G', entry: [35, 0.7], hot: [35, 1.2], geyserFed: 'solar',
    soil: [33, -0.6], waste: [31.6, -0.6], out: [[33, -1.8]] },
  { id: 'U0', name: 'Wash area and utility', rooms: ['wash', 'utility'], level: 0, feed: 'G', entry: [35, 0.7],
    waste: [38.4, -0.6], out: [[38.4, -1.8]] },
  { id: 'B1', name: "Ladies' and men's baths", rooms: ['ladies_bath', 'mens_bath'], level: 1, feed: 'B', entry: [35, 1.7], hot: [35, 1.2], geyserFed: 'solar',
    soil: [39.6, -0.6], waste: [38.4, -0.6], out: [[39.6, -1.8]], wasteOf: 'U0' },
  { id: 'C0', name: 'Common bath', rooms: ['common_bath'], level: 0, feed: 'G', via: [[41, 0.7, 13.4], [51.5, 0.7, 13.4]], entry: [51.5, 0.7],
    hot: [51.5, 1.2], hotVia: [[41, 1.2, 13.7], [51.5, 1.2, 13.7]], geyserFed: 'solar', soil: [55.9, -0.6], waste: [54.4, -0.6], out: [[55.9, -1.8]] },
  { id: 'T1', name: 'Studio terrace laundry and basin', rooms: ['terrace_rear'], level: 1, feed: 'B', entry: [41.6, 1.7], branchH: 16,
    waste: [44, -0.6], out: [[44, -1.8]] },
  { id: 'S2', name: 'Service room wash area', rooms: ['service_room'], level: 2, feed: 'B', entry: [9.75, 1.7], branchH: 24.8,
    waste: [10, -0.6], out: [[12, -1.2], [12, -1.8]] },
  { id: 'K0', name: 'Kitchen and dining basin', rooms: ['kitchen', 'dining'], level: 0, feed: 'G', via: [[0.7, 28.6, 24.3], [0.7, 28.6, 9]], entry: [0.7, 37.0],
    waste: [-0.6, 38.5], grey: true, out: [[-9.4, 38.5], [-9.4, 32.4]] },
  { id: 'OW', name: 'Kitchen yard', rooms: ['out_wash'], level: 0, feed: 'X', grey: true },
  { id: 'LC', name: 'Laundry court', rooms: ['laundry_court'], level: 0, feed: 'X' },
  { id: 'OB', name: 'Outside bath', rooms: ['out_bath'], level: 0, feed: 'X', entry: [60.4, -4.6], geyserFed: 'cold',
    soil: [67.6, -4.35], out: [[70.2, -4.35]], ventAt: [69.4, -4.35], inDir: [0, 0] },
  { id: 'WB', name: 'Worker bath and kitchen', rooms: ['worker_bath', 'worker_kitchen'], level: 0, feed: 'X', entry: [-6, 82.6],
    soil: [-14.9, 81.4], waste: [-12.9, 81.4], ventAt: [-15.9, 81.4], inDir: [0, 1.2],
    out: [[-14.9, 77], [-12.9, 77], [-12, 77]], wout: [[-12.9, 77]], septicEnd: true },
];
export const ZONE_OF = Object.fromEntries(ZONES.flatMap(z => z.rooms.map(r => [`${z.level}:${r}`, z.id])));
// the outdoor rooms at ground level are fed straight from the buried outdoor main
for (const f of FIXTURES) f.zone = ZONE_OF[`${f.level}:${f.room}`] || null;
// a fitting gets hot water only where its zone has a water heater; the rest are cold only (as most Indian homes do it)
export const COLD_ONLY = [];
for (const f of FIXTURES) if (f.hot && !f.heater && !FIXTURES.some(g => g.heater && g.zone === f.zone)) { f.hot = false; COLD_ONLY.push(f); }

// existing and added chambers on the drain main (plan.js draws the main and its chambers; joins get a chamber too)
const MAIN_CHAMBERS = FURNITURE.filter(f => f.t === 'cover' && f.chamber).map(f => [f.x, f.y]);
const SEPTIC = FURNITURE.find(f => f.t === 'cover' && f.septic), GREASE = FURNITURE.find(f => f.t === 'cover' && f.grease), PIT = FURNITURE.find(f => f.t === 'cover' && f.pit);
const SOAK = FURNITURE.find(f => f.t === 'cover' && f.round && !f.pit && f.x > 60 && f.y < -20);
const SUMP = FURNITURE.find(f => f.t === 'cover' && f.w === 6 && f.d === 5), BORE = FURNITURE.find(f => f.t === 'cover' && f.pipe);
const PUMPSET = FURNITURE.find(f => f.t === 'pumpSet'), HEATER = FURNITURE.find(f => f.t === 'solarHeater');
const BOOSTER = FURNITURE.find(f => f.t === 'pump' && f.vessel), LOOP = FURNITURE.find(f => f.t === 'pump' && !f.vessel);
const GASCAGE = FURNITURE.find(f => f.t === 'gasCage');

function buildPlumbing() {
  const T = A.tank, tankOut = [T.x, T.y, T.base + 0.2], tankTop = T.base + T.height - 0.4;
  const hb = (z) => z.branchH ?? LEVELS[z.level].ffl + A.branchH;

  /* ── water source: borewell → sump → pump → rising main → roof tanks ── */
  curTag = 'Borewell to sump';
  node('bore', 'rising', BORE.x, BORE.y, -1, 'Borewell, submersible pump (assumed 1.5 HP)');
  run('rising', [[BORE.x, BORE.y, -1], [BORE.x, SUMP.y + SUMP.d / 2 - 0.5, -1], [BORE.x, SUMP.y + SUMP.d / 2 - 0.5, -0.4]], A.boreLine);
  curTag = 'Sump to pump (suction)';
  node('sump', 'rising', SUMP.x, SUMP.y, -3, '10,000 L sump (plan.js)', { w: SUMP.w, d: SUMP.d });
  run('rising', [[SUMP.x - 1.5, SUMP.y - 1, -4], [SUMP.x - 1.5, SUMP.y - 1, -1.2], [PUMPSET.x + 0.6, PUMPSET.y, -1.2], [PUMPSET.x + 0.6, PUMPSET.y, 2.6]], 40);
  curTag = 'Pump to the water treatment skid';
  const TR = { x: PUMPSET.x - 4, y: PUMPSET.y };
  run('rising', [[PUMPSET.x - 0.6, PUMPSET.y, 2.6], [PUMPSET.x - 0.6, PUMPSET.y, 4.5], [TR.x + 1.2, TR.y, 4.5], [TR.x + 1.2, TR.y, 1.0]], A.risingMain);
  node('treat', 'rising', TR.x, TR.y, 0, 'Water treatment skid: pressure sand filter, iron-removal filter and softener (size after a water test)');
  curTag = 'Rising main to the roof tanks';
  const rm = run('rising', [[TR.x - 1.2, TR.y, 1.0], [TR.x - 1.2, TR.y, -1.5], [62, PUMPSET.y, -1.5], [62, 49, -1.5], [-3.5, 49, -1.5],
    [-3.5, 4.2, -1.5], [-0.6, 4.2, -1.5], [-0.6, 4.2, tankTop], [T.x, T.y, tankTop]], A.risingMain);
  node('valve', 'rising', -0.6, 4.2, 3, 'Non-return valve and gate valve at the foot of the rising main');
  node('tank', 'cold', T.x, T.y, T.base, 'Two 2,000 L roof tanks with float switch (plan.js)');
  curTag = 'Corporation water line';
  const cx = A.city.x, inlet = SUMP.y + SUMP.d / 2 - 0.5;
  run('city', [[cx, 110, -1.0], [cx, 101, -1.0], [SUMP.x - 1.5, 101, -1.0], [SUMP.x - 1.5, inlet, -1.0], [SUMP.x - 1.5, inlet, -0.4]], A.city.size, 'Corporation water, street to the sump (capped at the boundary until connected)');
  node('valve', 'city', cx, 109.4, -0.4, 'Corporation water meter and stop valve at the boundary, in a meter box');

  /* ── gravity header on the roof terrace, boosted header, hot header ── */
  curTag = 'Gravity header (roof)';
  run('cold', [tankOut, [T.x, 0.7, tankOut[2]], [T.x, 0.7, 24.3], [0.7, 0.7, 24.3], [0.7, 28.6, 24.3]], A.coldHeader);
  run('cold', [[T.x, 0.7, 24.3], [41, 0.7, 24.3]], A.coldHeader);
  run('cold', [[0.7, 13.0, 24.3], [0.7, 13.0, LEVELS[0].ffl + A.branchH]], A.coldDowntake, 'Down-take A (Suite 2 bath)');
  run('cold', [[35, 0.7, 24.3], [35, 0.7, LEVELS[0].ffl + A.branchH]], A.coldDowntake, 'Down-take B (bedroom 3 bath, wash, utility)');
  run('cold', [[41, 0.7, 24.3], [41, 0.7, 13.4]], 25, 'Down-take C (common bath, along the studio terrace)');
  curTag = 'Booster pump';
  node('pump', 'boosted', BOOSTER.x, BOOSTER.y, ROOF2 + 0.5, 'Booster pump with pressure vessel, 1.5 bar (plan.js)');
  run('boosted', [[BOOSTER.x, 0.7, 24.3], [BOOSTER.x, BOOSTER.y, 24.3], [BOOSTER.x, BOOSTER.y, 24.8], [BOOSTER.x, 1.7, 24.8]], 25);
  curTag = 'Boosted header (roof)';
  run('boosted', [[1.7, 13.4, 24.8], [1.7, 1.7, 24.8], [41.6, 1.7, 24.8]], 25);
  run('boosted', [[1.7, 13.4, 24.8], [1.7, 13.4, LEVELS[1].ffl + A.branchH]], 25, 'Boosted down-take A (master bath)');
  run('boosted', [[35, 1.7, 24.8], [35, 1.7, LEVELS[1].ffl + A.branchH]], 25, "Boosted down-take B (ladies' and men's baths)");
  run('boosted', [[41.6, 1.7, 24.8], [41.6, 1.7, 16]], 20, 'Boosted down-take T (studio terrace)');
  curTag = 'Hot header from the solar heater';
  node('heater', 'hot', HEATER.x, HEATER.y, TOPS + 0.4, 'Solar water heater, about 250 L a day (plan.js)');
  run('hot', [[HEATER.x, HEATER.y, TOPS + 0.6], [HEATER.x, 1.2, TOPS + 0.6], [HEATER.x, 1.2, 25.3], [1.2, 1.2, 25.3], [1.2, 13.0, 25.3]], A.hotHeader);
  run('hot', [[HEATER.x, 1.2, 25.3], [41, 1.2, 25.3]], A.hotHeader);
  run('hot', [[1.2, 13.0, 25.3], [1.2, 13.0, LEVELS[0].ffl + A.branchH]], 20, 'Hot down-take A');
  run('hot', [[35, 1.2, 25.3], [35, 1.2, LEVELS[0].ffl + A.branchH]], 20, 'Hot down-take B');
  run('hot', [[41, 1.2, 25.3], ...ZONES.find(z => z.id === 'C0').hotVia, [51.5, 1.2, LEVELS[0].ffl + A.branchH]], 20, 'Hot down-take C');
  curTag = 'Hot-water return loop';
  node('pump', 'hotRet', LOOP.x, LOOP.y, TOPS + 0.4, 'Hot-loop pump on a timer (plan.js)');
  const rH = 25.7, rTop = TOPS + 0.9;
  run('hotRet', [[1.5, 13.4, LEVELS[0].ffl + A.branchH], [1.5, 13.4, rH], [1.5, 1.5, rH], [HEATER.x + 0.4, 1.5, rH], [HEATER.x + 0.4, 1.5, rTop], [HEATER.x + 0.4, LOOP.y, rTop], [LOOP.x, LOOP.y, rTop]], A.hotReturn);
  run('hotRet', [[35.4, 1.5, LEVELS[0].ffl + A.branchH], [35.4, 1.5, rH], [HEATER.x + 0.4, 1.5, rH]], A.hotReturn);
  run('hotRet', [[51.9, 1.5, LEVELS[0].ffl + A.branchH], [51.9, 1.5, 14], [41.4, 1.5, 14], [41.4, 1.5, rH], [35.4, 1.5, rH]], A.hotReturn);

  /* ── outdoor main: buried, from the kitchen down-take to the yard, the laundry court, the outside bath, the annex ── */
  curTag = 'Outdoor main (buried)';
  const ob = A.buried.cold;
  run('cold', [[0.7, 36.6, LEVELS[0].ffl + A.branchH], [0.7, 36.6, ob], [-2.5, 36.6, ob], [-2.5, 82.6, ob], [-6, 82.6, ob]], 25);
  run('cold', [[-2.5, 36.6, ob], [-2.5, -4.6, ob], [60.4, -4.6, ob]], 25);
  node('valve', 'cold', 0.7, 36.6, 3, 'Stop valve for the outdoor main');
  for (const [x, y, label] of [[-8, 17, 'Garden tap, kitchen garden'], [-2.5, 60, 'Garden tap, front lawn'], [20, 82.6, 'Car-wash tap by the garage']]) {
    if (x === 20) run('cold', [[-2.5, 82.6, ob], [20, 82.6, ob], [20, 82.6, 2.2]], 15, label);
    else if (y === 60) run('cold', [[-2.5, 60, ob], [-2.5, 60, 2.2]], 15, label);
    else run('cold', [[-2.5, y, ob], [x, y, ob], [x, y, 2.2]], 15, label);
    node('tap', 'cold', x, y, 2.2, label);
  }

  /* ── each zone: supply branches to every fitting, drains to the stacks, stacks down to the sewer, vents up ── */
  const stackTop = {};
  for (const z of ZONES) {
    const fx = FIXTURES.filter(f => f.zone === z.id);
    const sup = z.feed === 'B' ? 'boosted' : 'cold', h = hb(z);
    curTag = z.name;
    if (z.via) run(sup, [[...z.via[0].slice(0, 2), z.feed === 'G' ? 24.3 : 24.8], ...z.via], z.id === 'K0' ? A.coldDowntake : 25, `${z.name}: down-take`);
    if (z.id === 'C0') run('cold', [[51.5, 0.7, 13.4], [51.5, 0.7, h]], 25, `${z.name}: down-take`);
    const geyser = fx.find(f => f.heater);
    for (const f of fx) {
      // supply: from the zone's entry (or the outdoor main) along the wall chase, then down to the tap
      const tap = [f.tx, f.ty, f.floor + f.tap];
      if (f.cold && !(f.heater && z.geyserFed === 'solar')) {
        if (z.feed === 'X' && !z.entry) run('cold', [[-2.5, f.ty, ob], [f.tx, f.ty, ob], tap], A.coldBranch, `${z.name}: ${f.t}`);
        else if (z.feed === 'X') run('cold', [[...z.entry, ob], [...z.entry, h], ...ortho(z.entry, [f.tx, f.ty], h).slice(1), tap], A.coldBranch, `${z.name}: ${f.t}`);
        else run(sup, [[...z.entry, h], ...ortho(z.entry, [f.tx, f.ty], h).slice(1), tap], A.coldBranch, `${z.name}: ${f.t}`);
      }
      // hot: the solar line feeds the geyser (in series, as backup); the geyser feeds the shower, tub and basins
      if (f.heater && z.geyserFed === 'solar') run('hot', [[...z.hot, h], ...ortho(z.hot, [f.tx, f.ty], h).slice(1), tap], A.hotBranch, `${z.name}: solar line to the geyser`);
      if (f.hot && geyser) run('hot', [[geyser.tx, geyser.ty, geyser.floor + geyser.tap - 0.6], [geyser.tx, geyser.ty, h - 0.4], ...ortho([geyser.tx, geyser.ty], [f.tx, f.ty], h - 0.4).slice(1), [f.tx, f.ty, f.floor + f.tap]], A.hotBranch, `${z.name}: hot to the ${f.t}`);
      // drain: under the floor (or in the sunken slab) to its stack
      if (!f.drain) continue;
      const dh = z.feed === 'X' && !z.entry ? -0.6 : f.floor === 0 ? -0.6 : A.drainUnder[f.level];
      const at = [f.x + (f.tx - f.x) * 0.5, f.y + (f.ty - f.y) * 0.5];
      if (f.trap) node('trap', 'waste', at[0], at[1], f.floor, `Floor trap, ${f.t === 'shower' ? 'shower' : 'wash area'}`);
      const stackXY = f.drain === 'soil' ? (z.soil || ZONES.find(o => o.id === z.stackOf)?.soil) : (z.waste || z.soil);
      if (z.id === 'OW') {    // the yard's sinks run straight into the grey line to the grease trap (plan.js drains)
        run('waste', [[at[0], at[1], f.floor + 1.5], [at[0], at[1], dh], [-9.4, at[1], dh], [-9.4, 32.4, dh]], f.dsize, `${z.name}: ${f.t} to the grease trap`);
        continue;
      }
      if (z.id === 'LC') continue;   // the laundry court's wash floor: a gully to the main, below
      if (z.id === 'K0' && f.room === 'dining') {   // the dining basin has no grease: straight to the garden line below the trap
        run('waste', [[at[0], at[1], f.floor + 2], [at[0], at[1], dh], [0.6, at[1], dh], [-0.6, at[1], dh], [-0.6, at[1], -0.6], [-9.4, at[1], -0.6], [-9.4, 28.6, -0.6]], f.dsize, `${z.name}: dining basin`);
        continue;
      }
      const yFirst = Math.abs(stackXY[0] - (f.x)) > Math.abs(stackXY[1] - f.y) ? false : true;
      const inner = z.inDir ? [stackXY[0] + z.inDir[0], stackXY[1] + z.inDir[1]]
        : [stackXY[0] + (stackXY[0] < 0 ? 1.2 : stackXY[0] > 57 ? -1.2 : 0), stackXY[1] + (stackXY[1] < 0 ? 1.2 : stackXY[1] > 46 ? -1.2 : 0)];
      run(f.drain, [[at[0], at[1], f.floor + (f.drain === 'soil' ? 0.6 : 0.2)], [at[0], at[1], dh], ...ortho(at, inner, dh, yFirst).slice(1), [stackXY[0], stackXY[1], dh]], f.dsize, `${z.name}: ${f.t}`);
      const key = `${f.drain}:${stackXY.join(',')}`;
      stackTop[key] = Math.max(stackTop[key] ?? -9, dh);
    }
  }

  /* ── stacks: down the outer wall to a gully trap or an inspection chamber, then to the main; vents up ── */
  const roofOver = (x, y) => {           // the roof right over a stack: a terrace people use, or a roof they don't
    const ix = x < 0 ? 1 : x > BLOCK[2] ? BLOCK[2] - 1 : x, iy = y < 0 ? 1 : y > BLOCK[3] ? BLOCK[3] - 1 : y;
    for (const l of [2, 1]) {
      const r = roomAt(l, ix, iy);
      if (r && !r.outdoor) return { h: ceilOf(r) + (l === 2 ? 0.6 : P.SLAB), use: 'roof' };
      if (r && r.outdoor) return { h: LEVELS[l].ffl, use: 'terrace' };
    }
    return { h: FFL + WALL_H + P.SLAB, use: 'roof' };
  };
  const stacks = [];
  // chambers: the plan's own, plus one at every bend and join of a stack's way to the main
  const chambers = MAIN_CHAMBERS.map(([x, y]) => ({ x, y, existing: true }));
  const chamberAt = (x, y, note) => {
    if (chambers.some(c => Math.hypot(c.x - x, c.y - y) < 2)) return;
    chambers.push({ x, y, note });
  };
  for (const kind of ['soil', 'waste']) for (const z of ZONES) {   // soil first: its chambers are where the waste joins
    if (z.stackOf || z.id === 'OW' || z.id === 'LC' || (kind === 'waste' && z.wasteOf)) continue;
    const sharers = ZONES.filter(o => o === z || o.stackOf === z.id || o.wasteOf === z.id);
    {
      const xy = z[kind];
      if (!xy) continue;
      if (z.id === 'K0') {   // the kitchen's waste leaves under the floor to the grease trap (plan.js grey line)
        run('waste', [[xy[0], xy[1], -0.6], [...z.out[0], -0.6], [...z.out[1], -0.6]], 75, `${z.name}: to the grease trap`);
        continue;
      }
      const top = Math.max(...sharers.map(o => stackTop[`${kind}:${(o[kind] || [0, 0]).join(',')}`] ?? -9));
      if (top < -5) continue;
      curTag = `${z.name}: ${kind} stack`;
      const B = A.buried.soil;
      if (kind === 'soil') {
        const outPts = z.out.map(p => [p[0], p[1], B]);
        run('soil', [[xy[0], xy[1], top], [xy[0], xy[1], 0.4], [xy[0], xy[1], B], ...outPts], A.soil);
        z.out.forEach((p, i) => { if (!(z.septicEnd && i === z.out.length - 1)) chamberAt(p[0], p[1], `Inspection chamber, ${z.name}`); });
        // vent: the stack runs on, open, above the roof
        const rf = z.ventAt ? { h: FFL + WALL_H + P.SLAB, use: 'roof' } : roofOver(xy[0], xy[1]);
        const vtop = rf.h + A.ventAbove[rf.use], vxy = z.ventAt || xy;
        run('vent', [[xy[0], xy[1], top + 0.2], [vxy[0], vxy[1], top + 0.2], [vxy[0], vxy[1], vtop]], A.vent, `${z.name}: vent`);
        node('cowl', 'vent', vxy[0], vxy[1], vtop, 'Vent cowl');
        stacks.push({ zone: z.id, kind, x: xy[0], y: xy[1], top, ventTop: vtop, roof: rf, out: z.out.at(-1) });
      } else {
        run('waste', [[xy[0], xy[1], top], [xy[0], xy[1], 0.6]], A.waste.floorTrap);
        const g = xy[1] < 0 || z.id === 'WB' ? [xy[0], xy[1] - 0.6] : [xy[0] - 0.6, xy[1]];
        node('gully', 'waste', g[0], g[1], 0, `Gully trap, ${z.name}`);
        let way = z.wout;
        if (!way) {          // to the nearest chamber on the main within 3 ft, or a new one
          const c = chambers.filter(c => Math.abs(c.y + 1.8) < 0.9 && Math.abs(c.x - xy[0]) <= 3).sort((a, b) => Math.abs(a.x - xy[0]) - Math.abs(b.x - xy[0]))[0];
          way = c ? [[c.x, g[1]], [c.x, c.y]] : [[xy[0], -1.8]];
          if (!c) chamberAt(xy[0], -1.8, `Inspection chamber, ${z.name}`);
        }
        run('waste', [[g[0], g[1], 0.3], [g[0], g[1], B], ...way.map(p => [p[0], p[1], B])], A.waste.floorTrap);
        stacks.push({ zone: z.id, kind, x: xy[0], y: xy[1], top, out: way.at(-1) });
      }
    }
  }
  STACK_LIST.push(...stacks.filter(s => s.kind === 'soil'));
  for (const s of STACK_LIST) node('cleanout', 'soil', s.x, s.y, 1.2, `Cleaning eye at the foot of the ${ZONES.find(z => z.id === s.zone).name} soil stack`, { zone: s.zone });
  // the laundry court's wash floor: a gully to the nearest chamber
  {
    const lc = FIXTURES.find(f => f.zone === 'LC' && f.drain);
    const c = chambers.filter(c => Math.abs(c.y + 1.8) < 0.9).sort((a, b) => Math.abs(a.x - lc.x) - Math.abs(b.x - lc.x))[0];
    node('gully', 'waste', lc.x, -2.6, 0, 'Gully trap, laundry court');
    run('waste', [[lc.x, lc.y, -0.6], [lc.x, -2.6, -0.6], [lc.x, -2.6, A.buried.soil], [c.x, -2.6, A.buried.soil], [c.x, c.y, A.buried.soil]], 75, 'Laundry court wash floor to the main');
  }

  /* ── the drain main (plan.js SITE.drains) to the septic tank and on to the soak pit ── */
  curTag = 'Drain main to the septic tank';
  for (const d of P.SITE.drains) run(d.kind === 'grey' ? 'waste' : 'soil', d.pts.map(([x, y]) => [x, y, d.kind === 'grey' ? -0.6 : A.buried.soil]), d.kind === 'grey' ? 75 : 150, d.kind === 'grey' ? 'Kitchen grey line to the grease trap and banana pit' : 'Drain main (plan.js)');
  run('soil', [[SEPTIC.x, SEPTIC.y - SEPTIC.d / 2, A.buried.soil], [SEPTIC.x, SOAK.y, A.buried.soil], [SOAK.x, SOAK.y, A.buried.soil]], 110, 'Septic tank overflow to the soak pit');
  node('septic', 'soil', SEPTIC.x, SEPTIC.y, -1, 'Septic tank (plan.js)', { w: SEPTIC.w, d: SEPTIC.d });
  node('soak', 'soil', SOAK.x, SOAK.y, -1, 'Soak pit (plan.js)', { d: SOAK.w });
  node('grease', 'waste', GREASE.x, GREASE.y, -0.5, 'Grease trap (plan.js)');
  node('pit', 'waste', PIT.x, PIT.y, -0.5, 'Banana pit (plan.js)');
  for (const c of chambers) node('chamber', 'soil', c.x, c.y, 0, c.existing ? 'Inspection chamber (plan.js)' : `${c.note} (added in this model)`, c.existing ? { existing: true } : { added: true });
  // the worker block: an assumed small septic tank and soak pit in the lawn
  curTag = 'Worker block septic (assumed)';
  const AS = A.annexSeptic, AK = A.annexSoak;
  node('septic', 'soil', AS.x, AS.y, -1, 'Small septic tank for the worker block (assumed, not in the plan)', { w: AS.w, d: AS.d, assumed: true });
  node('soak', 'soil', AK.x, AK.y, -1, 'Soak pit for the worker block (assumed)', { d: AK.d, assumed: true });
  run('soil', [[AS.x, 77, A.buried.soil], [AS.x, AS.y + AS.d / 2, A.buried.soil]], 110);
  run('soil', [[AS.x, AS.y - AS.d / 2, A.buried.soil], [AK.x, AK.y + AK.d / 2, A.buried.soil]], 110, 'Septic overflow to the soak pit');
  /* ── rain water: every downpipe to the harvesting filter, the sump and the recharge well (plan.js DOWNPIPES, RWH) ── */
  curTag = 'Rain water';
  const rb = A.buried.rain;
  for (const d of P.DOWNPIPES) {
    const out = d.y < 0 ? [d.x, -3.2] : d.x > 57 ? [d.x + 3, d.y] : d.x < 0 ? [-2.6 - 2.4, d.y] : [d.x, 47.5];
    run('rain', [[d.x, d.y, d.top], [d.x, d.y, 0.3], [d.x, d.y, rb], [out[0], out[1], rb]], A.rain, `${d.id}: ${d.note}`);
    node('outlet', 'rain', d.x, d.y, d.top, `${d.id} roof outlet`);
  }
  run('rain', [[-5, 37, rb], [-5, -3.2, rb], [80.5, -3.2, rb], [80.5, P.RWH.filter.y, rb]], 160, 'Rain-water main to the harvesting filter');
  run('rain', [[61.125, 22, rb], [61.125, 36, rb]], 110, 'North downpipes');
  run('rain', [[61.125, 22, rb], [80.5, 22, rb]], 110, 'North downpipes');
  run('rain', [[40.9, 47.5, rb], [80.5, 47.5, rb]], 110, 'Balcony downpipe');
  node('filter', 'rain', P.RWH.filter.x, P.RWH.filter.y, -0.5, 'First-flush valve and filter chamber (plan.js)');
  run('rain', [[P.RWH.filter.x, P.RWH.filter.y, rb], [P.RWH.filter.x, SUMP.y - SUMP.d / 2, rb]], 110, 'Filtered rain water into the sump');
  run('rain', [[P.RWH.filter.x, P.RWH.filter.y, rb], [P.RWH.filter.x, P.RWH.recharge[0].y, rb], [P.RWH.recharge[0].x, P.RWH.recharge[0].y, rb]], 110, 'First flush and overflow to the recharge well');
  node('recharge', 'rain', P.RWH.recharge[0].x, P.RWH.recharge[0].y, -1, 'Recharge well, 4\' across, 10\' deep (plan.js)', { d: P.RWH.recharge[0].d });

  /* ── LPG: cage in the kitchen yard, exposed copper along the wall, through a sleeve, to the hob ── */
  curTag = 'LPG line';
  const hob = FURNITURE.find(f => f.t === 'counter' && f.hob);
  const hx = hob.x - hob.hob[0], gh = FFL + 3.5;
  run('gas', [[GASCAGE.x, GASCAGE.y, 1.2], [GASCAGE.x, GASCAGE.y, 3.0], [GASCAGE.x, 45.3, 3.0], [-0.4, 45.3, 3.0], [-0.4, 45.3, gh], [hx, 45.3, gh], [hx, 45.3, FFL + 3.1]], A.gas);
  node('valve', 'gas', hx, 45.3, gh, 'LPG appliance valve above the counter (IS 6044: exposed, never concealed)');
  node('valve', 'gas', GASCAGE.x, GASCAGE.y, 3.0, 'Cylinder regulator and isolation valve in the gas cage');

  /* ── kitchen chimney: the hood over the hob (plan.js), its 150 mm duct up under the slab and out through the front wall ── */
  curTag = 'Kitchen chimney duct';
  const ch = FURNITURE.find(f => f.t === 'chimney');
  if (ch) {
    const [bx, by] = backDir(ch.rot), dx = ch.x - bx * 0.4, dy = ch.y - by * 0.4, top = FFL + WALL_H - 0.8;
    run('duct', [[dx, dy, FFL + 6.8], [dx, dy, top], [dx, dy + by * 1.25, top]], 150, 'Chimney duct, hood to the outside wall');
    node('cowl', 'duct', dx, dy + by * 1.25, top, 'Chimney outlet: cowl with a back-draught flap, through the front wall');
  }

  /* ── air conditioners: each indoor unit's copper pair and condensate drain, out through the nearest outside wall ── */
  curTag = 'AC lines';
  const ins = FURNITURE.filter(f => f.t === 'acIndoor' && !f.aged), outs = FURNITURE.filter(f => f.t === 'acOutdoor' && !f.aged);
  const free = (l, x, y) => { const r = roomAt(l, x, y); return !r || r.outdoor; };
  const exitsOf = (f) => {        // points 0.6' outside each outer side of the indoor unit's room part, nearest the unit
    const r = roomAt(f.level, f.x, f.y), q = r.rects.find(q => inRect(f.x, f.y, q, 0.01)), [x0, y0, x1, y1] = q, out = [];
    const cy = Math.min(Math.max(f.y, y0 + 0.5), y1 - 0.5), cx = Math.min(Math.max(f.x, x0 + 0.5), x1 - 0.5);
    for (const [x, y, ox, oy] of [[x0, cy, -1, 0], [x1, cy, 1, 0], [cx, y0, 0, -1], [cx, y1, 0, 1]])
      if (free(f.level, x + ox * 1.0, y + oy * 1.0)) out.push({ x: x + ox * 0.6, y: y + oy * 0.6, ox, oy, r });
    return out;
  };
  const faceOf = (u) => {         // where the outdoor unit's lines meet the wall behind it, 0.6' off the wall
    const [dx, dy] = backDir(u.rot), l = u.bracket ? u.level : 0;
    for (let t = 0.1; t < 4; t += 0.05) {
      const x = u.x + dx * t, y = u.y + dy * t, r = roomAt(l, x, y);
      if (r && !r.outdoor) {
        const q = r.rects.find(q => inRect(x, y, q, 0.06));
        const edge = dx > 0 ? q[0] : dx < 0 ? q[2] : dy > 0 ? q[1] : q[3];
        return dx ? { x: edge - dx * 0.6, y: u.y } : { x: u.x, y: edge - dy * 0.6 };
      }
    }
    return { x: u.x, y: u.y };
  };
  const man = (a, b) => Math.abs(a.x - b.x) + Math.abs(a.y - b.y);
  const pairs = [];
  for (const f of ins) for (const u of outs) {
    if ((u.bracket ? u.level : 0) !== f.level) continue;
    const w = faceOf(u);
    for (const e of exitsOf(f)) pairs.push({ f, u, e, w, cost: man(f, e) + man(e, w) });
  }
  pairs.sort((a, b) => a.cost - b.cost);
  const usedI = new Set(), usedU = new Set();
  for (const p of pairs) {
    if (usedI.has(p.f) || usedU.has(p.u)) continue;
    usedI.add(p.f); usedU.add(p.u);
    const { f, u, e, w } = p, fl = LEVELS[f.level].ffl + (f.level === 0 ? FFL : 0), hR = fl + A.acHeights.ref, hD = fl + A.acHeights.drain;
    const hU = u.bracket ? LEVELS[u.level].ffl + A.acHeights.bracketUnit : A.acHeights.groundUnit;
    const inside = (h) => ortho([f.x, f.y], [e.x, e.y], h, e.ox !== 0);          // along the wall to the exit, then through it
    const corner = free(f.level, w.x, e.y) ? [w.x, e.y] : [e.x, w.y];            // round the outside of the house, never through it
    const outside = (h) => [[e.x, e.y, h], [corner[0], corner[1], h], [w.x, w.y, h]];
    const name = roomById[e.r.id]?.name || e.r.id;
    const ref = run('acRef', [...inside(hR), ...outside(hR).slice(1), [w.x, w.y, hU], [u.x, u.y, hU]], 12, `${name} AC: refrigerant pair to the outdoor unit`);
    // condensate: through the same sleeve, then down the outside wall to the garden, or to the terrace's floor drain
    const r0 = roomAt(f.level, e.x, e.y), onTerrace = f.level > 0 && r0 && r0.outdoor;
    const end = onTerrace ? LEVELS[f.level].ffl + 0.2 : 0.3;
    const drn = run('acDrain', [...inside(hD), [e.x, e.y, end]], 20, `${name} AC: condensate drain`);
    node('trap', 'acDrain', e.x, e.y, end, `${name} AC condensate ${onTerrace ? 'to the terrace floor drain' : 'to the garden bed'}`);
    AC_LINES.push({ room: name, level: f.level, indoor: [f.x, f.y], outdoor: [u.x, u.y], bracket: !!u.bracket, refM: Math.round(runLen(ref) * 0.3048 * 10) / 10, drainM: Math.round(runLen(drn) * 0.3048 * 10) / 10, to: onTerrace ? 'terrace floor drain' : 'garden bed' });
  }
}
const runLen = p => p.slice(1).reduce((s, b, i) => s + len3(p[i], b), 0);

/* ============================================================ WIRING === */
const DB = {
  MB:  { id: 'MB',  name: 'Meter board at the gate (energy meter, net meter, 4-pole 63 A main switch, surge protector)', x: 33.4, y: 109.3, h: 4.5, level: 0 },
  MDB: { id: 'MDB', name: 'Main DB, ground floor (family hall, on the stair wall)', x: 15.85, y: 23.0, h: FFL + 5, level: 0, incomer: '4-pole 63 A isolator + 4-pole 63 A 30 mA RCCB' },
  SDB: { id: 'SDB', name: 'First-floor DB (upper lounge, above the main DB)', x: 15.85, y: 23.0, h: LEVELS[1].ffl + 5, level: 1, incomer: '4-pole 40 A MCB + 4-pole 40 A 30 mA RCCB' },
  ADB: { id: 'ADB', name: 'Annex DB (garage)', x: 11.6, y: 100, h: FFL + 5, level: 0, incomer: '4-pole 40 A MCB + 4-pole 40 A 30 mA RCCB' },
};
export const BOARDS = DB;
const LANDSCAPE = new Set(['kitchen_garden', 'yard', 'play_area']);
const GARAGE_BLOCK = new Set(['garage', 'annex_store', 'worker_room', 'worker_kitchen', 'worker_bath']);   // one roof with the annex DB
const isAnnexSide = r => r && r.id !== 'out_bath' && (r.annex || LANDSCAPE.has(r.id) && r.id !== 'kitchen_garden');
const dbFor = (r, level) => isAnnexSide(r) ? 'ADB' : level >= 1 ? 'SDB' : 'MDB';

// a cable's route from a board to a point: up to the ceiling slab (or down under the floor for ground outside), across,
// then down the wall chase to the point
function route(db, p, r) {
  const B = DB[db];
  const ground = p.level === 0 && (!r || (r.outdoor && !covered(r) && r.id !== 'courtyard') || (db !== 'ADB' && r.annex) || (db === 'ADB' && !GARAGE_BLOCK.has(r.id)));
  if (ground || p.under) {
    const hb = A.buried.power;
    return [[B.x, B.y, B.h], [B.x, B.y, hb], ...ortho([B.x, B.y], [p.x, p.y], hb).slice(1), [p.x, p.y, p.h]];
  }
  const roofTerr = p.level === 2 && r?.outdoor;
  const hc = roofTerr ? ROOF2 + 0.3 : (r ? ceilOf(r) : LEVELS[p.level].ffl + WALL_H) - A.ceilingIn;
  return [[B.x, B.y, B.h], [B.x, B.y, hc], ...ortho([B.x, B.y], [p.x, p.y], hc).slice(1), [p.x, p.y, p.h]];
}

// the light fitting each point gets: surface-mounted LED (no false ceiling needed), IP-rated in baths and outside
export const FITTINGS = {
  downlight: { name: 'LED surface downlight, 15 W, warm white', w: 15, shape: 'disc' },
  panel:     { name: 'LED surface panel, 1 × 1 ft, 18 W, cool white', w: 18, shape: 'panel' },
  batten:    { name: 'LED batten, 4 ft, 20 W', w: 20, shape: 'batten' },
  bath:      { name: 'LED ceiling light, IP44, 12 W', w: 12, shape: 'disc' },
  porch:     { name: 'LED ceiling light, IP54, 12 W', w: 12, shape: 'disc' },
  stair:     { name: 'LED surface light, 12 W', w: 12, shape: 'disc' },
  bollard:   { name: 'LED garden bollard, 7 W, IP65', w: 7, shape: 'bollard' },
  pillar:    { name: 'LED gate pillar light, 9 W, IP65', w: 9, shape: 'pillar' },
  motion:    { name: 'LED wall light with a PIR motion sensor, 10 W, IP65', w: 10, shape: 'disc' },
  night:     { name: 'Amber LED step light with a PIR sensor, 1.5 W, 1\' above the floor', w: 1.5, shape: 'disc' },
};
const fittingFor = (r, cov) => !r ? 'pillar' : !cov ? 'bollard' : r.outdoor ? 'porch'
  : r.floor === 'wet' || /bath|wc|toilet/.test(r.id) ? 'bath'
  : /kitchen|studio|study/.test(r.id) ? 'panel'
  : /store|utility|garage|wash|linen|laundry|pantry|motor|service/.test(r.id) ? 'batten'
  : r.stair || /stair|lobby|passage|corridor/.test(r.id) ? 'stair' : 'downlight';

// light points over a room: one per ~100 sq ft indoors (one per ~200 outdoors, as bollards), along each part's long axis
function lightPoints(r) {
  const out = [], cov = covered(r), dens = cov ? 100 : 200;
  const big = r.rects.map(q => (q[2] - q[0]) * (q[3] - q[1]));
  r.rects.forEach((q, i) => {
    if (big[i] < 24 && r.rects.length > 1) return;
    const n = Math.max(1, Math.round(big[i] / dens)), [x0, y0, x1, y1] = q, alongX = x1 - x0 >= y1 - y0;
    for (let k = 0; k < n; k++) {
      const t = (k + 0.5) / n;
      out.push(alongX ? [x0 + (x1 - x0) * t, (y0 + y1) / 2] : [(x0 + x1) / 2, y0 + (y1 - y0) * t]);
    }
  });
  return out.map(([x, y]) => ({ x, y, h: cov ? ceilOf(r) - 0.15 : floorOf(r) + 3, bollard: !cov, fitting: fittingFor(r, cov) }));
}

// the switch board beside a room's main door, on the room's side of the wall
function boardFor(r) {
  const ds = DOORS.filter(d => d.level === r.level && P.doorRooms(d).includes(r.id));
  const rank = d => (d.into === r.id ? 0 : 1) + (['single', 'double', 'shutter', 'grille'].includes(d.type) ? 0 : 2);
  for (const d of ds.sort((a, b) => rank(a) - rank(b))) {
    const sp = P.openingSpan(d);
    if (!sp) continue;
    const side = sp.iv.plus === r.id ? 1 : -1, t = sp.iv.plus && sp.iv.minus ? T_INT : T_EXT;
    for (const u of [sp.s - 0.7, sp.e + 0.7]) {
      const x = sp.axis === 'h' ? u : sp.c + side * (t / 2 + 0.06), y = sp.axis === 'h' ? sp.c + side * (t / 2 + 0.06) : u;
      if (r.rects.some(q => inRect(x, y, q, -0.01))) return { x, y, door: d };
    }
  }
  return null;
}

// sockets and dedicated points that the appliances in the plan need
const APPL = {
  tvUnit: [{ k: 's6', n: 3, h: 1.5 }], fridge: [{ k: 'fridge', h: 1 }], washer: [{ k: 'washer', h: 3.5 }], dishwasher: [{ k: 'dish', h: 1 }],
  microwave: [{ k: 'kitchen', h: 4.5 }], induction: [{ k: 'kitchen', h: 4 }], kettle: [{ k: 'kitchen', h: 4 }], airFryer: [{ k: 'kitchen', h: 4 }],
  wetGrinder: [{ k: 'kitchen', h: 4 }], mixie: [{ k: 'kitchen', h: 4 }], coffeeMaker: [{ k: 's6', h: 4 }], toaster: [{ k: 's6', h: 4 }], riceCooker: [{ k: 's6', h: 4 }],
  chestFreezer: [{ k: 's16', h: 1 }], roPurifier: [{ k: 's6', h: 5 }], desk: [{ k: 's6', n: 2, h: 1.5 }], bedsideTable: [{ k: 's6', h: 1.5 }],
  acIndoor: [{ k: 'ac', h: 7.6 }], geyser: [{ k: 'geyser', h: 6.6 }], exhaustFan: [{ k: 'exhaust', h: 8 }], wifiAP: [{ k: 'ups', h: null }], router: [{ k: 'ups', h: 1.5 }],
  printer: [{ k: 's6', h: 1.5 }], airPurifier: [{ k: 's6', h: 1 }], smartSpeaker: [{ k: 'ups', h: 3.5 }], doorPhone: [{ k: 'ups', h: 4.5 }],
  evCharger: [{ k: 'ev', h: 4 }], pumpSet: [{ k: 'pump', h: 2.5 }], speakerTower: [], gameConsole: [], robotVacuum: [{ k: 's6', h: 1, when: f => f.dock }],
  ironBoard: [{ k: 's6', h: 3.5 }], inverter: [], pump: [{ k: 'pumpSmall', h: 1.5 }],
  // item 1: the workshop bench gets a 16 A point and a twin 6 A board over it; the 3D printer rides on the inverter
  tankController: [{ k: 's6', h: 4.3, back: 0 }], teaCart: [{ k: 's6', h: 1.5 }], greyPump: [{ k: 'pumpSmall', h: 1.5 }],
  workbench: [{ k: 's16', h: 3.6 }, { k: 's6', n: 2, h: 3.6 }], printer3d: [{ k: 'ups', h: 1.5 }], dustExtractor: [{ k: 's16', h: 1.5 }],
  // item 2: the home server on the inverter; the sliding-gate motor on its own 16 A circuit from the annex DB
  homeServer: [{ k: 'ups', h: 3.6 }], gateMotor: [{ k: 'gate', h: 1.2 }],
};

export const CIRCUITS = [], POINTS = [], ROOM_BOARDS = [];
export let PHASES = {};

function buildWiring() {
  const P_ = [];
  const pt = (o) => { const p = { id: `${o.kind}${P_.length}`, ...o }; P_.push(p); return p; };
  /* ── room by room: light and fan points, the switch board, exhaust fans in baths and the kitchen ── */
  for (const r of ROOMS) {
    if (r.void || r.id === 'ots') continue;
    const db = dbFor(r, r.level);
    const lights = lightPoints(r);
    const brd = !r.outdoor || r.id === 'sitout' || r.id === 'thinnai' || r.id === 'balcony' ? boardFor(r) : null;
    let board = null;
    if (brd) {
      board = pt({ kind: 'board', level: r.level, room: r.id, x: brd.x, y: brd.y, h: floorOf(r) + A.boardH, db, sockets: !r.outdoor && P.roomArea(r) > 60 ? 2 : r.outdoor ? 0 : 1 });
      ROOM_BOARDS.push(board);
    }
    for (const l of lights) pt({ kind: 'light', level: r.level, room: r.id, ...l, db, board: board?.id });
    for (const f of FURNITURE.filter(f => f.t === 'ceilingFan' && f.level === r.level && roomAt(f.level, f.x, f.y)?.id === r.id))
      pt({ kind: 'fan', level: r.level, room: r.id, x: f.x, y: f.y, h: ceilOf(r) - 0.15, db, board: board?.id });
    // exhaust fan on an outside wall of every bath and the kitchen (the utility has one in the plan already)
    const wet = FIXTURES.some(f => f.room === r.id && f.level === r.level && (f.t === 'wc' || f.t === 'shower')) || r.id === 'kitchen';
    if (wet && !r.outdoor) {
      const q = r.rects[0], [x0, y0, x1, y1] = q, mids = [[x0, (y0 + y1) / 2, -1, 0], [x1, (y0 + y1) / 2, 1, 0], [(x0 + x1) / 2, y0, 0, -1], [(x0 + x1) / 2, y1, 0, 1]];
      const ext = mids.find(([x, y, dx, dy]) => { const o = roomAt(r.level, x + dx * 1.2, y + dy * 1.2); return !o || o.outdoor; });
      if (ext) pt({ kind: 'exhaust', level: r.level, room: r.id, x: ext[0] - ext[2] * 0.5, y: ext[1] - ext[3] * 0.5, h: floorOf(r) + 8, db, board: board?.id });
    }
    if (r.id === 'kitchen') {   // the chimney over the hob, ducted out through the front wall (not in the plan: added)
      const hob = FURNITURE.find(f => f.t === 'counter' && f.hob);
      pt({ kind: 's6', level: 0, room: 'kitchen', x: hob.x - hob.hob[0], y: 45.55, h: FFL + 6.8, db, label: 'Kitchen chimney' });
    }
  }
  /* ── appliances ── */
  for (const f of FURNITURE) {
    const spec = APPL[f.t];
    if (!spec || f.aged) continue;
    const r = roomAt(f.level, f.x, f.y), fl = (f.lift ?? 0) < -1 ? 0 : floorOf(r);
    const [bx, by] = backDir(f.rot);
    for (const s of spec) {
      if (s.when && !s.when(f)) continue;
      const h = s.h == null ? (r ? ceilOf(r) - 0.6 : 9) : fl + s.h + (f.t === 'pump' ? Math.max(0, f.lift || 0) : 0);
      const k = s.k, db = f.t === 'evCharger' || f.t === 'pumpSet' || f.t === 'gateMotor' ? 'ADB' : dbFor(r, f.level);
      const back = s.back ?? (k === 'ac' || k === 'geyser' || k === 'exhaust' ? 0 : 0.7);
      pt({ kind: k, level: f.level, room: r?.id || null, x: f.x + bx * back, y: f.y + by * back, h, db, n: s.n || 1, label: f.instant ? 'instant geyser' : f.t, under: !r && f.level === 0, kw: f.kw });
    }
  }
  // the borewell's submersible pump and the gate lights, from the annex board
  pt({ kind: 'pump', level: 0, room: null, x: BORE.x, y: BORE.y, h: 1, db: 'ADB', label: 'borewell', under: true });
  for (const x of [35.4, 52.6]) pt({ kind: 'light', level: 0, room: null, x, y: 109.6, h: 6.2, db: 'ADB', gate: true, under: true, fitting: 'pillar' });
  // item 2: motion lights on the outer walls, on one circuit with the house's board or the annex board by where they are
  for (const f of FURNITURE.filter(f => f.t === 'motionLight')) {
    const annexSide = f.y > 75;
    pt({ kind: 'light', level: 0, room: null, x: f.x, y: f.y, h: 8.2, db: annexSide ? 'ADB' : 'MDB', motion: true, under: true, fitting: 'motion' });
  }
  // item 5: amber night lights on the parents' path to their toilet, on their rooms' own lighting circuits (inverter-backed)
  for (const f of FURNITURE.filter(f => f.t === 'nightLight')) {
    const r = roomAt(f.level, f.x, f.y);
    pt({ kind: 'light', level: f.level, room: r?.id || null, x: f.x, y: f.y, h: floorOf(r) + 0.9, db: dbFor(r, f.level), night: true, fitting: 'night' });
  }

  /* ── group the points into circuits, board by board ── */
  const rate = (kind) => ({ gate: 's16', light: 'light', fan: 'light', exhaust: 'light', s6: 's6', ups: 's6', kitchen: 'kitchen', fridge: 's16', dish: 's16', washer: 's16', s16: 's16', ac: 'ac', geyser: 'geyser', pump: 'pump', pumpSmall: 'pump', ev: 'ev' })[kind];
  const wattOf = (p) => {
    if (p.kind === 'board') return p.sockets * A.design.s6;
    if (p.kw) return p.kw * 1000;
    if (p.kind === 'pump') return p.label === 'borewell' ? A.design.borewell : A.design.pump;
    if (p.kind === 'pumpSmall' && p.label === 'greyPump') return A.design.greyPump;
    if (p.kind === 'pumpSmall') return p.label === 'pump' && p.h > 30 ? A.design.loopPump : A.design.booster;
    const d = { gate: A.design.gate, light: A.design.light, fan: A.design.fan, exhaust: A.design.exhaust, s6: A.design.s6, ups: A.design.s6, kitchen: A.design.s16, fridge: A.design.s16, dish: A.design.s16, washer: A.design.s16, s16: A.design.s16, ac: A.design.ac, geyser: A.design.geyser, ev: A.design.ev }[p.kind];
    return d * (p.n || 1);
  };
  const realOf = p => p.kind === 'light' ? FITTINGS[p.fitting]?.w ?? A.real.light : p.kind === 'fan' ? A.real.fan : p.kind === 'exhaust' ? A.real.exhaust : p.kind === 'board' ? p.sockets * A.real.s6 : A.real.s6 * (p.n || 1);
  for (const p of P_) { p.w = wattOf(p); POINTS.push(p); }
  const roomName = id => roomById[id]?.name || (id === 'motion' ? 'outdoor motion lights' : id ? id : 'outside');
  const add = (db, kind, pts, desc, extra = {}) => {
    const k = rate(kind) || kind, load = pts.reduce((s, p) => s + p.w, 0);
    const c = { id: '', db, kind: k, sys: { light: 'light', s6: 's6', s16: 'power', kitchen: 'power', ac: 'ac', geyser: 'heavy', pump: 'heavy', ev: 'heavy' }[k],
      desc, points: pts.map(p => p.id), n: pts.reduce((s, p) => s + (p.kind === 'board' ? p.sockets : p.n || 1), 0), load, amps: round(load / 230, 1),
      mcb: A.mcb[k], cable: A.cable[k], backup: k === 'light' || !!extra.backup, real: pts.reduce((s, p) => s + realOf(p), 0), ...extra };
    if (k === 'ev') Object.assign(c, { device: 'RCBO 32 A, 30 mA, type A' });
    if (k === 'pump') Object.assign(c, { device: 'C-curve MCB with a motor starter' });
    CIRCUITS.push(c); for (const p of pts) p.circuit = c; return c;
  };
  for (const db of ['MDB', 'SDB', 'ADB']) {
    const mine = P_.filter(p => p.db === db);
    // lighting: rooms kept whole where they fit, at most 10 points and 800 W a circuit
    let cur = [], rooms = [];
    const flush = () => { if (cur.length) add(db, 'light', cur, `Lights and fans: ${[...new Set(rooms)].map(id => id ? roomName(id) : 'gate pillars').join(', ')}`); cur = []; rooms = []; };
    const byRoom = new Map();
    for (const p of mine.filter(p => ['light', 'fan', 'exhaust'].includes(p.kind))) { const k = p.room || (p.gate ? 'gate' : p.motion ? 'motion' : '?'); byRoom.set(k, [...(byRoom.get(k) || []), p]); }
    for (const [room, ps] of byRoom) {
      for (const p of ps) {
        const w = cur.reduce((s, q) => s + q.w, 0);
        if (cur.length >= A.maxLightPts || w + p.w > A.maxLightW || (p === ps[0] && cur.length + ps.length > A.maxLightPts && cur.length)) flush();
        cur.push(p); rooms.push(room === 'gate' ? null : room);
      }
    }
    flush();
    // 6 A sockets: the switch-board sockets and the small plugs, at most 8 a circuit; the router, Wi-Fi and door phone
    // get their own circuit on the inverter
    const ups = mine.filter(p => p.kind === 'ups');
    if (ups.length) add(db, 's6', ups, `Inverter-backed sockets: ${[...new Set(ups.map(p => p.label))].join(', ')}`, { backup: true });
    const s6 = mine.filter(p => p.kind === 's6' || (p.kind === 'board' && p.sockets));
    cur = []; rooms = [];
    let n = 0;
    for (const p of s6) {
      const k = p.kind === 'board' ? p.sockets : p.n || 1;
      if (n + k > A.maxS6) { add(db, 's6', cur, `6 A sockets: ${[...new Set(rooms)].map(roomName).join(', ')}`); cur = []; rooms = []; n = 0; }
      cur.push(p); rooms.push(p.room); n += k;
    }
    if (cur.length) add(db, 's6', cur, `6 A sockets: ${[...new Set(rooms)].map(roomName).join(', ')}`);
    // kitchen counter: 16 A sockets three to a 20 A, 4 mm² circuit; fridge, dishwasher and each washer on their own
    const kit = mine.filter(p => p.kind === 'kitchen');
    for (let i = 0; i < kit.length; i += A.kitchenS16) add(db, 'kitchen', kit.slice(i, i + A.kitchenS16), `Kitchen counter 16 A: ${kit.slice(i, i + A.kitchenS16).map(p => p.label).join(', ')}`);
    for (const p of mine.filter(p => ['fridge', 'dish', 'washer'].includes(p.kind))) add(db, p.kind, [p], `${p.label === 'washer' ? 'Washing machine' : p.label === 'fridge' ? 'Fridge' : 'Dishwasher'}, ${roomName(p.room)}`);
    const s16 = mine.filter(p => p.kind === 's16');
    for (let i = 0; i < s16.length; i += A.maxS16) add(db, 's16', s16.slice(i, i + A.maxS16), `16 A sockets: ${s16.slice(i, i + A.maxS16).map(p => `${p.label}, ${roomName(p.room)}`).join('; ')}`);
    for (const p of mine.filter(p => p.kind === 'ac')) add(db, 'ac', [p], `AC, ${roomName(p.room)}`);
    for (const p of mine.filter(p => p.kind === 'geyser')) add(db, 'geyser', [p], `Geyser, ${roomName(p.room)}`);
    for (const p of mine.filter(p => p.kind === 'pump' || p.kind === 'pumpSmall')) add(db, 'pump', [p], p.label === 'borewell' ? 'Borewell submersible pump (via starter in the motor room)' : p.label === 'pumpSet' ? 'Sump pump to the roof tanks (started by the tank controller)' : p.label === 'greyPump' ? 'Greywater pump, laundry court (float switch)' : p.h > 30 ? 'Hot-loop pump (timer)' : 'Booster pump, roof');
    for (const p of mine.filter(p => p.kind === 'ev')) add(db, 'ev', [p], 'EV charger, 7.2 kW');
    for (const p of mine.filter(p => p.kind === 'gate')) add(db, 's16', [p], 'Sliding-gate motor (with a battery backup board)');
  }
  // numbers, and phases balanced board by board (largest loads first onto the lightest phase)
  PHASES = {};
  for (const db of ['MDB', 'SDB', 'ADB']) {
    const cs = CIRCUITS.filter(c => c.db === db);
    cs.forEach((c, i) => { c.id = `${db === 'MDB' ? 'G' : db === 'SDB' ? 'F' : 'A'}${String(i + 1).padStart(2, '0')}`; });
    const ph = { R: 0, Y: 0, B: 0 };
    for (const c of [...cs].sort((a, b) => b.load - a.load)) { const k = Object.keys(ph).sort((a, b) => ph[a] - ph[b])[0]; c.phase = k; ph[k] += c.load; }
    PHASES[db] = ph;
  }

  /* ── cable runs ── */
  for (const c of CIRCUITS) {
    curTag = `${c.id} ${c.desc}`;
    for (const id of c.points) {
      const p = P_.find(q => q.id === id), r = roomById[p.room];
      if (p.board) {             // switched points loop through the room's switch board
        const b = P_.find(q => q.id === p.board), rr = roomById[b.room];
        if (!b.fed) { run(c.sys, route(c.db, b, rr), c.cable, `${c.id} to the ${rr.name} switch board`); b.fed = c.id; }
        const hc = ceilOf(rr) - A.ceilingIn;
        run(c.sys, [[b.x, b.y, b.h], [b.x, b.y, hc], ...ortho([b.x, b.y], [p.x, p.y], hc).slice(1), [p.x, p.y, p.h]], c.cable, `${c.id} ${p.kind}`);
      } else run(c.sys, route(c.db, p, r), c.cable, `${c.id} ${p.kind}${p.label ? ` (${p.label})` : ''}`);
    }
  }

  /* ── supply: meter board → main DB → first-floor DB; meter board → annex DB ── */
  const hb = A.buried.power;
  curTag = 'Mains';
  run('mains', [[DB.MB.x, DB.MB.y, DB.MB.h], [DB.MB.x, DB.MB.y, hb], [DB.MB.x, 104, hb], [DB.MDB.x, 104, hb], [DB.MDB.x, DB.MDB.y, hb], [DB.MDB.x, DB.MDB.y, DB.MDB.h]], 16, 'Incomer, 4-core 16 mm² Cu armoured, buried, meter board to the main DB');
  run('mains', [[DB.MDB.x + 0.3, DB.MDB.y, DB.MDB.h], [DB.MDB.x + 0.3, DB.MDB.y, DB.SDB.h]], 10, 'Sub-main, 4-core 10 mm², main DB up to the first-floor DB');
  run('mains', [[DB.MB.x, DB.MB.y - 0.3, hb], [DB.MB.x, 100, hb], [DB.ADB.x, 100, hb], [DB.ADB.x, DB.ADB.y, DB.ADB.h]], 10, 'Sub-main, 4-core 10 mm² armoured, buried, meter board to the annex DB');
  node('meter', 'mains', DB.MB.x, DB.MB.y, DB.MB.h, DB.MB.name);
  for (const d of [DB.MDB, DB.SDB, DB.ADB]) node('db', 'mains', d.x, d.y, d.h, d.name, { db: d.id });
  node('pole', 'mains', 37, 112, 0, 'Street pole and service cable (TNEB), outside the gate');

  /* ── solar: the roof array → DC isolator → hybrid inverter in the utility → backup to the main DB's inverter bus ── */
  const inv = FURNITURE.find(f => f.t === 'inverter');
  curTag = 'Solar and backup';
  run('dc', [[9.4, 14.1, TOPS + 1.2], [9.4, 2.4, TOPS + 1.2], [9.4, 2.4, ROOF2 + 0.6], [41.0, 2.4, ROOF2 + 0.6], [41.0, 2.4, FFL + 7], [41.0, inv.y, FFL + 7], [41.0, inv.y, FFL + 3], [inv.x + 0.4, inv.y, FFL + 3]], 6, 'PV DC, 2 × 6 mm² solar cable, array to the inverter (DC isolator and SPD at both ends)');
  run('dc', [[inv.x + 0.4, inv.y + 0.4, FFL + 3.5], [inv.x + 0.4, inv.y + 0.4, LEVELS[0].ffl + WALL_H - A.ceilingIn], [inv.x + 0.4, DB.MDB.y, LEVELS[0].ffl + WALL_H - A.ceilingIn], [DB.MDB.x + 0.6, DB.MDB.y, LEVELS[0].ffl + WALL_H - A.ceilingIn], [DB.MDB.x + 0.6, DB.MDB.y, DB.MDB.h]], 6, 'Inverter in and out, 6 mm²: grid feed and the backed-up (essential) bus');
  node('inverter', 'dc', inv.x, inv.y, FFL + 3, `Hybrid solar inverter with battery (assumed ${A.inverterVA / 1000} kVA; plan.js shows the unit)`);
  node('pv', 'dc', 9.4, 14.1, TOPS + 1.2, 'PV array, 8 panels ≈ 4 kW (plan.js), DC junction box');
  // item 4: the terrace canopy's 8 panels, a second string to the same inverter, and the battery beside it
  const cnp = FURNITURE.find(f => f.t === 'solarCanopy'), bat = FURNITURE.find(f => f.t === 'batteryBank'), ch = ROOF2 + (cnp.h || 8.5) + 0.1, py = cnp.y;
  const px = cnp.x + cnp.w / 2 - 0.3;
  run('dc', [[cnp.x, py, ch], [px, py, ch], [px, py, ROOF2 + 0.6], [px, 2.8, ROOF2 + 0.6], [40.6, 2.8, ROOF2 + 0.6], [40.6, 2.8, FFL + 7], [40.6, inv.y, FFL + 7], [40.6, inv.y, FFL + 3.6], [inv.x + 0.4, inv.y, FFL + 3.6]], 6, 'PV DC string 2, 2 × 6 mm² solar cable, canopy to the inverter (DC isolator and SPD at both ends)');
  node('pv', 'dc', cnp.x, py, ch, `PV canopy over the open terrace, ${A.solar.canopyPanels} × ${A.solar.panelW} W ≈ ${round(A.solar.canopyPanels * A.solar.panelW / 1000, 1)} kW, DC junction box`);
  run('dc', [[inv.x + 0.4, inv.y - 0.4, FFL + 2.5], [inv.x + 0.4, bat.y, FFL + 2.5], [bat.x, bat.y, FFL + 2.5]], 35, 'Battery cable, 35 mm², inverter to the battery (fused)');
  node('battery', 'dc', bat.x, bat.y, FFL + 0.1, `Lithium (LFP) battery, ${A.solar.batteryKWh} kWh, wall-mounted beside the inverter (assumed)`);

  /* ── earthing: two pits for the main DB, one for the solar and surge protection, one for the annex ── */
  curTag = 'Earthing';
  const eb = A.buried.earth;
  const pits = [{ id: 'E1', x: -8, y: 8, for: 'MDB' }, { id: 'E2', x: -8, y: 28, for: 'MDB' }, { id: 'E3', x: 14, y: -6, for: 'PV' }, { id: 'E4', x: 14, y: 90, for: 'ADB' }];
  for (const e of pits) node('earthPit', 'earth', e.x, e.y, 0, `${e.id}: chemical earth pit, 3 m electrode${e.for === 'PV' ? ', for the solar array, inverter and surge protectors' : e.for === 'ADB' ? ', for the annex DB' : ', for the main DB'}`, { pit: e.id, for: e.for });
  for (const e of pits.filter(e => e.for === 'MDB')) run('earth', [[e.x, e.y, 0.3], [e.x, e.y, eb], [e.x, DB.MDB.y, eb], [DB.MDB.x - 0.3, DB.MDB.y, eb], [DB.MDB.x - 0.3, DB.MDB.y, DB.MDB.h]], 8, `${e.id} to the main DB earth bar (8 SWG copper)`);
  const e3 = pits[2], e4 = pits[3];
  run('earth', [[e3.x, e3.y, 0.3], [e3.x, e3.y, eb], [e3.x, -0.6, eb], [e3.x, -0.6, TOPS + 1.2], [9.4, -0.6, TOPS + 1.2], [9.4, 13, TOPS + 1.2]], 8, 'E3 to the PV frame (8 SWG copper)');
  { const c = FURNITURE.find(f => f.t === 'solarCanopy'), x = c.x - c.w / 2 + 0.3;
    run('earth', [[x, 0.7, ROOF2 + 0.3], [x, -0.6, ROOF2 + 0.3], [x, -0.6, FFL + 3]], 8, 'Solar canopy frame bonded to E3'); }
  run('earth', [[e3.x, -0.6, FFL + 3], [41.6, -0.6, FFL + 3], [41.6, inv.y, FFL + 3], [inv.x + 0.5, inv.y, FFL + 3]], 8, 'E3 to the inverter and its surge protector');
  run('earth', [[e4.x, e4.y, 0.3], [e4.x, e4.y, eb], [e4.x, DB.ADB.y, eb], [DB.ADB.x + 0.3, DB.ADB.y, eb], [DB.ADB.x + 0.3, DB.ADB.y, DB.ADB.h]], 8, 'E4 to the annex DB earth bar');
  run('earth', [[DB.MB.x + 0.3, DB.MB.y, DB.MB.h], [DB.MB.x + 0.3, DB.MB.y, eb], [DB.MB.x + 0.3, 104.3, eb], [e4.x, 104.3, eb], [e4.x, DB.ADB.y, eb]], 8, 'Meter board earth, bonded to E4');
  EARTH.push(...pits);

  /* ── lightning protection: an ESE air terminal on the service room roof, two down conductors to their own pits ── */
  curTag = 'Lightning protection';
  const M = A.lpsMast, R = ROOF2 + 0.3, T = TOPS + 0.2;
  node('lpsMast', 'lps', M.x, M.y, TOPS, 'ESE air terminal on a 2 m mast, covering the house and the roof tanks and panels', { mast: M.h });
  const lps = [{ id: 'E5', x: -6, y: M.y, for: 'LPS' }, { id: 'E6', x: 64, y: 30, for: 'LPS' }];
  run('lps', [[M.x, M.y, T], [-0.6, M.y, T], [-0.6, M.y, 0.3], [-0.6, M.y, eb], [lps[0].x, M.y, eb], [lps[0].x, M.y, 0.3]], 25, 'Down conductor 1: service room roof, down the south face to E5');
  run('lps', [[M.x, M.y, T], [M.x, 28.5, T], [19.8, 28.5, T], [19.8, 28.5, R], [19.8, 30, R], [58.1, 30, R], [58.1, 30, 0.3], [58.1, 30, eb], [lps[1].x, 30, eb], [lps[1].x, 30, 0.3]], 25, 'Down conductor 2: across the roof terrace, down the north face to E6');
  for (const [x, y] of [[-0.6, M.y], [58.1, 30]]) node('testJoint', 'lps', x, y, 4.5, 'Test joint on the down conductor, 1.5 m up');
  for (const e of lps) node('earthPit', 'lps', e.x, e.y, 0, `${e.id}: lightning earth pit, 3 m electrode`, { pit: e.id, for: e.for });
  run('lps', [[lps[0].x, M.y, eb], [lps[0].x, 8, eb], [pits[0].x, 8, eb]], 25, 'E5 bonded to the main earth, E1 (IS/IEC 62305: one earthing system)');
  EARTH.push(...lps);

  /* ── low voltage: fibre in from the gate, Cat6 to Wi-Fi, desks, TVs and cameras, coax from the dish ── */
  curTag = 'Low voltage';
  const hub = { x: 32.7, y: 34.9, h: FFL + 1.8, level: 0 };
  node('hub', 'data', hub.x, hub.y, hub.h, 'Network hub at the family TV: fibre modem, router, NVR for the cameras');
  run('data', [[37.5, 110, A.buried.data], [37.5, 104, A.buried.data], [hub.x, 104, A.buried.data], [hub.x, hub.y, A.buried.data], [hub.x, hub.y, hub.h]], 0, 'Fibre from the street at the gate (in a duct)');
  const lvTo = (x, y, h, level, label, sys = 'data') => {
    const r = roomAt(level, x, y);
    const under = level === 0 && (!r || r.outdoor && !covered(r));
    if (under) run(sys, [[hub.x, hub.y, hub.h], [hub.x, hub.y, A.buried.data], ...ortho([hub.x, hub.y], [x, y], A.buried.data).slice(1), [x, y, h]], 0, label);
    else {
      const hc = (r ? ceilOf(r) : LEVELS[level].ffl + WALL_H) - A.ceilingIn - 0.15;
      if (level === 0) run(sys, [[hub.x, hub.y, hub.h], [hub.x, hub.y, hc], ...ortho([hub.x, hub.y], [x, y], hc).slice(1), [x, y, h]], 0, label);
      else run(sys, [[hub.x, hub.y, hub.h], [hub.x, hub.y, LEVELS[0].ffl + WALL_H - 0.5], [DB.MDB.x + 0.9, hub.y, LEVELS[0].ffl + WALL_H - 0.5], [DB.MDB.x + 0.9, DB.MDB.y, LEVELS[0].ffl + WALL_H - 0.5], [DB.MDB.x + 0.9, DB.MDB.y, hc], ...ortho([DB.MDB.x + 0.9, DB.MDB.y], [x, y], hc).slice(1), [x, y, h]], 0, label);
    }
  };
  for (const f of FURNITURE) {
    if (f.aged) continue;
    const r = roomAt(f.level, f.x, f.y), fl = (f.lift ?? 0) < -1 ? 0 : floorOf(r);
    if (f.t === 'wifiAP') lvTo(f.x, f.y, (r ? ceilOf(r) : 12) - 0.6, f.level, `Cat6 to the Wi-Fi point, ${r?.name}`);
    if (f.t === 'desk') lvTo(f.x, f.y, fl + 1.5, f.level, `Cat6 to the desk, ${r?.name}`);
    if (f.t === 'tvUnit' && !(f.x === 31.95 && f.y === 33.5)) lvTo(f.x, f.y, fl + 1.5, f.level, `Cat6 to the TV, ${r?.name}`);
    if (f.t === 'cctv') lvTo(f.x, f.y, (f.level === 0 ? FFL + WALL_H - 0.5 : fl + 8), f.level, 'Cat6 (PoE) to a CCTV camera');
    if (f.t === 'videoDoorbell') lvTo(f.x, f.y, fl + 4.5, f.level, 'Cat6 to the video doorbell');
    if (f.t === 'homeServer') lvTo(f.x, f.y, fl + 4.5, f.level, 'Cat6 to the home server (Home Assistant)');
    if (f.t === 'callButton') lvTo(f.x, f.y, fl + 2.6, f.level, `Alarm cable to the call button, ${r?.name}`);
    if (f.t === 'chime') lvTo(f.x, f.y, fl + 7, f.level, `Alarm cable to the call chime, ${r?.name}`);
    if (f.t === 'tvUnit' || f.t === 'dthDish') LV_TV.push({ x: f.x, y: f.y, level: f.level, h: f.t === 'dthDish' ? TOPS + 1 : fl + 1.5, room: r?.name, dish: f.t === 'dthDish' });
  }
  const dish = LV_TV.find(t => t.dish);
  for (const t of LV_TV.filter(t => !t.dish)) {
    const hc = (t.level === 0 ? LEVELS[0].ffl + WALL_H : LEVELS[1].ffl + WALL_H) - A.ceilingIn - 0.3;
    run('data', [[dish.x, dish.y, dish.h], [dish.x, dish.y, ROOF2 + 0.4], [DB.MDB.x + 1.2, dish.y, ROOF2 + 0.4], [DB.MDB.x + 1.2, DB.MDB.y, ROOF2 + 0.4], [DB.MDB.x + 1.2, DB.MDB.y, hc],
      ...ortho([DB.MDB.x + 1.2, DB.MDB.y], [t.x, t.y], hc).slice(1), [t.x, t.y, t.h]], 0, `TV coax from the dish to the ${t.room} TV`);
  }
  node('dish', 'data', dish.x, dish.y, dish.h, 'DTH dish (plan.js)');
}
/* ======================================================= WATER SMARTS === */
// Item 3: tank levels run the pump, leak sensors shut the roof supply, drip lines water the garden on timers, and the
// washing machines' water goes to the west trees instead of the sewer.
function buildWater() {
  const T = A.tank;
  curTag = 'Tank controller';
  node('sensor', 'cold', T.x, T.y, T.base + T.height + 0.2, 'Roof tank level sensor: ultrasonic, on an ESP32 with a small solar cell, Wi-Fi to the tank controller');
  node('sensor', 'rising', 78.4, 97, 0.3, 'Sump level probe: stops the pump before it runs dry');
  run('data', [[78.4, 97, 0.3], [78.4, 97, -0.6], [76.6, 97, -0.6], [76.6, 97, 4.6], [76.6, 100.8, 4.6], [75.5, 100.8, 4.6]], 0, 'Sump level probe to the tank controller');
  run('data', [[75.5, 100.8, 4.6], [75.5, 96, 4.6], [75, 96, 4.6], [75, 96, 3.2]], 0, 'Tank controller to the sump pump starter');
  node('mvalve', 'cold', T.x, 2.5, T.base + 0.2, 'Motorised ball valve on the roof tank outlet: a leak alarm shuts the house supply');
  curTag = 'Leak sensors';
  for (const f of FIXTURES.filter(f => (f.t === 'counter' || ['washer', 'dishwasher', 'roPurifier', 'geyser'].includes(f.t)) && !f.zone?.startsWith('W')))
    node('leak', 'cold', f.x, f.y, f.floor + 0.05, `Leak sensor under the ${f.t === 'counter' ? 'sink' : f.t}, ${f.room.replace(/_/g, ' ')}`, { room: f.room, level: f.level });
  // drip zone 1: the kitchen garden beds, from the kitchen-garden tap
  const dh = 0.05;
  curTag = 'Drip zone 1, kitchen garden';
  node('timer', 'drip', -8, 17, 2.0, 'Smart tap timer, zone 1 (battery, Wi-Fi): kitchen garden at dawn');
  run('drip', [[-8, 17, 2.0], [-8, 17, dh], [-8, 6, dh], [-15.5, 6, dh], [-15.5, 4, dh]], 16, 'Drip header, kitchen garden');
  for (const x of [-10.5, -13, -15.5]) run('drip', [[x, 6, dh], [x, 28, dh]], 16, 'Drip lateral, herb and vegetable bed');
  // drip zone 2: the front path hedge, pomegranates and night jasmine, from the car-wash tap
  curTag = 'Drip zone 2, front garden';
  node('timer', 'drip', 20, 82.6, 2.0, 'Smart tap timer, zone 2 (battery, Wi-Fi): front hedge and shrubs in the evening');
  run('drip', [[20, 82.6, 2.0], [20, 82.6, dh], [38.4, 82.6, dh]], 16, 'Drip header, front garden');
  run('drip', [[38.4, 57, dh], [38.4, 94, dh]], 16, 'Drip lateral along the ixora hedge');
  for (const t of P.PLANTING.filter(t => t.x > 38 && t.x < 60 && t.y > 55 && t.y < 95)) run('drip', [[38.4, t.y, dh], [t.x, t.y, dh]], 16, `Drip to the ${t.name.toLowerCase()}`);
  // drip zone 3: the terrace grow bags, off the boosted header on the terrace floor
  curTag = 'Drip zone 3, terrace grow bags';
  const tb = ROOF2 + 0.15, bags = FURNITURE.filter(f => f.t === 'growBag' && f.level === 2);
  node('timer', 'drip', 20.2, 1.7, ROOF2 + 1.5, 'Smart tap timer, zone 3 (battery, Wi-Fi, with a pressure reducer): terrace grow bags morning and evening');
  run('drip', [[20.2, 1.7, 24.8], [20.2, 1.7, tb], [20.2, bags[0].y + 0.1, tb], [Math.max(...bags.map(b => b.x)), bags[0].y + 0.1, tb]], 16, 'Drip line to the terrace grow bags (a dripper in each bag)');
  // greywater: a three-way valve on the washers' drain sends wash water to a small tank, and a pump drips it under the west trees
  curTag = 'Greywater reuse';
  node('diverter', 'reuse', 37.5, -0.6, 1, 'Three-way diverter valve on the washers\' drain: garden or sewer (sewer when bleach or nappies are washed)');
  run('reuse', [[37.5, 0.6, 1], [37.5, -0.6, 1], [37.5, -0.6, -0.8], [37.5, -7.5, -0.8]], 40, 'Washing machines to the greywater tank');
  node('greyTank', 'reuse', 37.5, -9, -0.5, '200 L greywater tank with a lint filter: pumped out after each wash, never stored', { d: 3 });
  node('pump', 'reuse', 39.6, -9, 0.3, 'Greywater pump with a float switch (plan.js)');
  const lc = FIXTURES.find(f => f.zone === 'LC' && f.drain);
  run('waste', [[38.6, -7.5, -0.6], [38.6, -2.6, -0.6], [lc.x, -2.6, -0.6]], 75, 'Greywater tank overflow to the laundry court gully');
  run('reuse', [[37.5, -10.5, -0.4], [37.5, -16, -0.4], [-10, -16, -0.4]], 25, 'Greywater main, subsurface');
  run('reuse', [[37.5, -16, -0.4], [52, -16, -0.4]], 25, 'Greywater main, subsurface');
  const trees = P.PLANTING.filter(t => t.form !== 'bush' && t.y < -15 && t.x > -12 && t.x < 54);
  for (const t of trees) if (t.y < -18) run('reuse', [[t.x, -16, -0.4], [t.x, t.y + 3, -0.4]], 16, `Subsurface drip ring, ${t.name.toLowerCase()}`);
  return trees;
}
export const GREY_TREES = [];

/* ======================================================= REPAIR ACCESS === */
// Item 8: an access panel over each wet zone's stop valve, where its supply comes into the room, and a cleaning eye at
// the foot of each soil stack. The boards' labels and the service shaft are in plan.js and the report.
function buildAccess() {
  curTag = 'Repair access';
  for (const z of ZONES.filter(z => z.entry)) {
    const r = z.rooms.map(id => P.roomById[id]).find(r => r && !r.outdoor);
    if (!r) continue;
    const q = r.rects.map(([x0, y0, x1, y1]) => [Math.min(Math.max(z.entry[0], x0 + 0.3), x1 - 0.3), Math.min(Math.max(z.entry[1], y0 + 0.3), y1 - 0.3)])
      .sort((a, b) => Math.hypot(a[0] - z.entry[0], a[1] - z.entry[1]) - Math.hypot(b[0] - z.entry[0], b[1] - z.entry[1]))[0];
    node('access', 'cold', q[0], q[1], floorOf(r) + A.branchH - 0.5, `Access panel and stop valve, ${r.name} (${z.name})`, { zone: z.id, room: r.id });
  }
}
const solarKw = () => round(A.solar.roofKw + A.solar.canopyPanels * A.solar.panelW / 1000, 1);
export const EARTH = [], LV_TV = [], STACK_LIST = [], AC_LINES = [];

buildPlumbing();
GREY_TREES.push(...buildWater());
buildAccess();
buildWiring();

/* ------------------------------------------------------------- output --- */
// Split every run into straight segments, each tagged with the storey it shows on (a riser is cut at each floor, so
// the stacked view and the floor switch show each storey's own length).
const CUTS_AT = LEVELS.slice(1).map(L => L.ffl);
const levelAt = h => h < CUTS_AT[0] ? 0 : h < CUTS_AT[1] ? 1 : 2;
export const SEGMENTS = (() => {
  const out = [];
  for (const r of runs) for (let i = 1; i < r.pts.length; i++) {
    const a = r.pts[i - 1], b = r.pts[i];
    if (Math.abs(a[0] - b[0]) < EPS && Math.abs(a[1] - b[1]) < EPS) {
      const lo = Math.min(a[2], b[2]), hi = Math.max(a[2], b[2]), cuts = [lo, ...CUTS_AT.filter(c => c > lo && c < hi), hi];
      for (let k = 1; k < cuts.length; k++) out.push({ sys: r.sys, size: r.size, a: [a[0], a[1], cuts[k - 1]], b: [a[0], a[1], cuts[k]], level: levelAt((cuts[k - 1] + cuts[k]) / 2), label: r.label });
    } else out.push({ sys: r.sys, size: r.size, a, b, level: levelAt(Math.max(a[2], b[2]) - 0.01), label: r.label });
  }
  return out;
})();
for (const n of nodes) n.level = levelAt(n.h);
export const RUNS = runs, NODES = nodes;

// lengths in metres by system and size
export function schedule() {
  const m = {};
  for (const s of SEGMENTS) {
    const k = `${s.sys}|${s.size}`;
    m[k] = (m[k] || 0) + len3(s.a, s.b) * 0.3048;
  }
  return Object.entries(m).map(([k, v]) => { const [sys, size] = k.split('|'); return { sys, size: +size, m: Math.round(v) }; })
    .sort((a, b) => Object.keys(SYS).indexOf(a.sys) - Object.keys(SYS).indexOf(b.sys) || b.size - a.size);
}

export const dbLoad = db => {
  const cs = CIRCUITS.filter(c => c.db === db), con = cs.reduce((s, c) => s + c.load, 0);
  return { connected: con, demand: Math.round(con * A.diversity), circuits: cs.length };
};

// What a family still needs to live in the house, beyond what the plan draws. Each line says whether this model now
// covers it.
export const MISSING = [
  { what: 'Plumbing: supply, hot water, drains, vents', status: 'modelled', note: 'every fitting has its pipes in this model (cold, boosted, hot, soil, waste, vents)' },
  { what: 'Wiring: boards, circuits, cables, switches, sockets, lights', status: 'modelled', note: 'every room and appliance, with loads and breakers' },
  { what: 'Earthing', status: 'modelled', note: 'four chemical earth pits for the boards and the solar; test each below 1 ohm for the main DB' },
  { what: 'LPG line from the cage to the hob', status: 'modelled', note: 'exposed copper with valves at the cage and above the counter' },
  { what: 'Data, TV and CCTV cabling', status: 'modelled', note: 'fibre in, Cat6 to Wi-Fi, desks, TVs and cameras, coax from the dish' },
  { what: 'Inverter and solar backup wiring', status: 'modelled', note: `assumed ${A.inverterVA / 1000} kVA 3-phase hybrid inverter with a ${A.solar.batteryKWh} kWh battery; lights, fans, router and Wi-Fi stay on in a power cut` },
  { what: 'Rain-water lines to the harvesting filter', status: 'modelled', note: 'every downpipe to the filter, sump and recharge well' },
  { what: 'Borewell water treatment', status: 'modelled', note: 'a treatment skid after the pump: sand filter, iron filter and softener; size it after a water test' },
  { what: 'Corporation water connection', status: 'modelled', note: 'a 20 mm line from the street to the sump with a meter box at the boundary, capped until the supply comes' },
  { what: 'AC drain pipes and copper refrigerant lines', status: 'modelled', note: 'every indoor unit piped to its outdoor unit, with a 20 mm drain to the garden' },
  { what: 'Mosquito mesh and window grills', status: 'modelled', note: 'every glazed window: stainless insect mesh outside the glass, an MS grill inside it' },
  { what: 'Stair safety', status: 'modelled', note: 'the stair already has grille railings; lockable child gates added at its foot and its head' },
  { what: "Hot water at the worker's bath", status: 'modelled', note: 'a 3 L instant geyser over the shower, on its own circuit' },
  { what: 'Light fittings', status: 'modelled', note: 'a surface-mounted LED fitting at every light point, so no false ceiling is needed' },
  { what: 'Kitchen chimney and its duct', status: 'modelled', note: 'a hood over the hob and a 150 mm duct out through the front wall with a cowl' },
  { what: 'Lightning protection', status: 'modelled', note: 'an ESE air terminal on the service room roof, two down conductors and two earth pits bonded to the main earth' },
  { what: 'Fire safety', status: 'modelled', note: 'smoke detectors in every bedroom, the kitchen and the halls, a fire blanket and extinguishers' },
  { what: 'Septic for the worker block', status: 'assumed', note: 'the plan had none; a small septic tank and soak pit are assumed in the lawn south of the block' },
  { what: 'False ceilings', status: 'optional', note: 'not needed with surface fittings; add gypsum in the formal living or the family hall only if wanted' },
  { what: 'Approvals and connections', status: 'checklist', note: 'not drawings: see the checklist below' },
];

// Approvals and connections the family needs before moving in: none of these can be drawn. Rules differ by town, so
// check each with the local body.
export const APPROVALS = [
  'Building plan approval from the local body (corporation, municipality or panchayat, or DTCP) before work starts',
  'Structural stability certificate from the structural engineer',
  'Temporary construction power, then the permanent 3-phase service connection from TNEB, with the wiring test report signed by a licensed electrical contractor',
  `Net-metering approval from TNEB for the ${solarKw()} kWp rooftop solar (both arrays), and a bi-directional meter`,
  'Septic tank and soak pit to IS 2470, with the local body\'s sanitation clearance (or a sewer connection where one runs past)',
  'Corporation water connection when available, and any borewell registration the local body asks for',
  'Completion or occupancy certificate from the local body after the final inspection',
  'Property tax assessment, door number and address change for the electricity and water bills',
];


const fmt = n => n.toLocaleString('en-IN');
export function servicesMarkdown() {
  const L = [];
  L.push('# Compact Duplex Lite — services (plumbing and wiring)', '');
  L.push('Generated from `services.js` by `npm run services`. Do not edit by hand: change `plan.js` or `services.js` and run it again. `check-plan.mjs` fails if this file is out of date.', '');
  L.push('Open the viewer and pick **Services → Plumbing, Wiring or Both** (add **Alone** to hide the house), or add `&services=plumbing`, `&services=wiring` or `&services=both` and `&alone=1` to the viewer link.', '');
  L.push('A coordinated layout for planning and costing, following common Indian practice (NBC 2016, IS 732, IS 1172, IS 3043, IS 6044). An electrician and a plumber fix the final routes and sizes on site.', '');
  L.push('## Plumbing', '');
  L.push('| System | Size | Length |', '|---|---|---|');
  for (const s of schedule().filter(s => SYS[s.sys].group === 'plumbing')) L.push(`| ${SYS[s.sys].name} | ${s.size} mm | ${s.m} m |`);
  L.push('', '### Fittings and what feeds them', '');
  L.push('| Zone | Fitting | Room | Supply | Hot | Drain |', '|---|---|---|---|---|---|');
  for (const f of FIXTURES) {
    const z = ZONES.find(z => z.id === f.zone);
    L.push(`| ${z?.name ?? '—'} | ${f.t} | ${roomById[f.room]?.name ?? '—'} | ${f.cold ? (z?.feed === 'B' ? '15 mm boosted' : z?.feed === 'X' ? '15 mm outdoor main' : '15 mm gravity') : '—'} | ${f.heater ? (z?.geyserFed === 'solar' ? 'solar line in' : 'cold in, electric') : f.hot && FIXTURES.some(g => g.heater && g.zone === f.zone) ? '15 mm from the geyser' : '—'} | ${f.drain ? `${f.dsize} mm ${f.drain}${f.trap ? ' (floor trap)' : ''}` : '—'} |`);
  }
  L.push('', '### Stacks and vents', '');
  L.push('| Zone | Stack | Vent top | Over |', '|---|---|---|---|');
  for (const s of STACK_LIST.filter(s => s.kind === 'soil')) L.push(`| ${ZONES.find(z => z.id === s.zone).name} | soil 110 mm at (${s.x}, ${s.y}) | ${P.ftIn(s.ventTop)} above ground | ${s.roof.use === 'terrace' ? 'a terrace people use (2 m)' : 'a roof (1 m)'} |`);
  L.push('', '## Wiring', '');
  for (const id of ['MDB', 'SDB', 'ADB']) {
    const d = DB[id], ld = dbLoad(id), ph = PHASES[id];
    L.push(`### ${d.name}`, '');
    L.push(`Incomer: ${d.incomer}. Connected load ${fmt(ld.connected)} W, after diversity about ${fmt(ld.demand)} W. Phases: R ${fmt(ph.R)} W, Y ${fmt(ph.Y)} W, B ${fmt(ph.B)} W.`, '');
    L.push('| Circuit | Phase | What it feeds | Points | Load | Breaker | Cable | Backup |', '|---|---|---|---|---|---|---|---|');
    for (const c of CIRCUITS.filter(c => c.db === id)) L.push(`| ${c.id} | ${c.phase} | ${c.desc} | ${c.n} | ${fmt(c.load)} W (${c.amps} A) | ${c.device || `${c.mcb} A MCB`} | ${c.cable} mm² | ${c.backup ? 'inverter' : '—'} |`);
    L.push('');
  }
  const all = ['MDB', 'SDB', 'ADB'].map(dbLoad).reduce((s, x) => s + x.connected, 0);
  const backup = CIRCUITS.filter(c => c.backup).reduce((s, c) => s + c.real, 0);
  L.push(`Whole house: connected ${fmt(all)} W, maximum demand about ${fmt(Math.round(all * A.diversity))} W after diversity. Apply to TNEB for a 3-phase service of about ${Math.ceil(all * A.diversity / 1000)} kW.`, '');
  L.push(`Inverter-backed circuits draw about ${fmt(backup)} W with LED lights and BLDC fans all on, inside an assumed ${A.inverterVA / 1000} kVA hybrid inverter.`, '');
  { const S = A.solar, kw = solarKw(), day = round(kw * S.yieldPerKw, 0), hrs = round(S.batteryKWh * S.usable / (backup / 1000), 1);
    L.push(`Solar: ${kw} kWp in two strings (${S.roofKw} kW on the service room roof and ${round(S.canopyPanels * S.panelW / 1000, 1)} kW on the terrace canopy), net-metered. It makes about ${day} kWh on an average day (assumed ${S.yieldPerKw} kWh per kWp), about ${fmt(day * 30)} kWh a month; daytime use comes from the panels first and the surplus is exported. The sanctioned load above stays the same. The ${S.batteryKWh} kWh battery runs the backed-up circuits for about ${hrs} hours with all of them on at once, much longer at night with only lights, fans and Wi-Fi.`, ''); }
  L.push('### Earthing', '');
  for (const e of EARTH) L.push(`- **${e.id}** at (${e.x}, ${e.y}): ${e.for === 'MDB' ? 'main DB' : e.for === 'PV' ? 'solar array, inverter and surge protectors' : e.for === 'LPS' ? 'lightning protection, bonded to E1' : 'annex DB'}`);
  L.push('', '### Cable lengths', '', '| System | Size | Length |', '|---|---|---|');
  for (const s of schedule().filter(s => SYS[s.sys].group === 'wiring')) L.push(`| ${SYS[s.sys].name} | ${s.size ? `${s.size} mm²${s.sys === 'earth' ? ' (8 SWG)' : ''}` : '—'} | ${s.m} m |`.replace('8 mm² (8 SWG)', '8 SWG'));
  L.push('', '## Fit-out', '');
  L.push('### Water treatment and corporation water', '');
  L.push(`- Treatment: ${A.treatment}.`);
  L.push(`- Corporation water: a ${A.city.size} mm line from the street at the gate to the sump, with a meter box at the boundary, capped until the supply comes.`, '');
  L.push('### Air conditioners', '');
  L.push('| Room | Outdoor unit | Refrigerant pair | Drain | Drains to |', '|---|---|---|---|---|');
  for (const a of AC_LINES) L.push(`| ${a.room} | ${a.bracket ? 'wall bracket' : 'ground stand'} at (${a.outdoor.join(', ')}) | ${a.refM} m${a.refM > 15 ? ' (over 15 m: extra gas charge, or move the outdoor unit closer)' : ''} | ${a.drainM} m, 20 mm | ${a.to} |`);
  L.push('', 'Copper pairs are insulated and run in a PVC sleeve through the wall, sloping out; each drain falls all the way to its outlet.', '');
  L.push('### Light fittings', '');
  const fc = {};
  for (const p of POINTS.filter(p => p.kind === 'light')) fc[p.fitting] = (fc[p.fitting] || 0) + 1;
  L.push('| Fitting | Count | Each | Total |', '|---|---|---|---|');
  let fw = 0;
  for (const [k, n] of Object.entries(fc).sort((a, b) => b[1] - a[1])) { fw += n * FITTINGS[k].w; L.push(`| ${FITTINGS[k].name} | ${n} | ${FITTINGS[k].w} W | ${fmt(n * FITTINGS[k].w)} W |`); }
  L.push('', `All ${Object.values(fc).reduce((a, b) => a + b, 0)} fittings together draw about ${fmt(fw)} W. Circuits are still sized at ${A.design.light} W a point, so any fitting can be swapped later.`, '');
  const glazed = P.WINDOWS.filter(w => !w.grille && !w.hatch && (() => { const sp = P.openingSpan(w); return sp && [sp.iv.plus, sp.iv.minus].some(id => id && roomById[id] && !roomById[id].outdoor && !roomById[id].void); })());
  const area = glazed.reduce((s, w) => s + w.w * (w.head - w.sill), 0);
  L.push('### Windows, stair and safety', '');
  L.push(`- **Windows:** all ${glazed.length} glazed windows (${fmt(Math.round(area))} sq ft) get a stainless steel insect-mesh shutter outside the glass and an MS safety grill inside it, 12 mm square bars at 4" centres.`);
  L.push('- **Stair:** grille railings on every flight (plan.js), with lockable child gates at the foot and at the first-floor head.');
  const smoke = FURNITURE.filter(f => f.t === 'smokeDetector').map(f => roomById[f.room]?.name || f.room);
  L.push(`- **Fire:** smoke detectors in ${smoke.join(', ')}; an LPG detector in the kitchen; a fire blanket and an extinguisher by the kitchen door, another extinguisher at the upstairs landing.`);
  L.push("- **Kitchen chimney:** a hood over the hob, its 150 mm duct up under the slab and out through the front wall with a cowl and a back-draught flap.");
  const geo = FURNITURE.find(f => f.t === 'geyser' && f.instant);
  if (geo) L.push(`- **Worker's bath:** a ${geo.kw} kW, 3 L instant geyser over the shower, fed cold from the outdoor main, hot to the shower and the basin.`);
  L.push('', '### Lightning protection', '');
  L.push(`- An ESE air terminal on a ${Math.round(A.lpsMast.h * 0.3048)} m mast on the service room roof, above the tanks, the solar heater and the panels.`);
  L.push('- Two down conductors of 25 × 3 mm copper tape, one down the south face and one across the roof terrace and down the north face, each with a test joint 1.5 m up.');
  L.push('- Two earth pits of their own (E5, E6), bonded to the main earth so the house has one earthing system (IS/IEC 62305).');
  L.push('', '## Living additions', '');
  { const ws = CIRCUITS.filter(c => c.points.some(id => POINTS.find(p => p.id === id)?.room === 'annex_store'));
    L.push(`- **Maker workshop** (the old store room, off the garage): ${ws.map(c => `${c.id} ${c.desc.replace(/: .*/, '')}`).join(', ')}, all on the annex DB. The bench has a 16 A point for the soldering station and tools and a twin 6 A board; the 3D printer is on the inverter so a print survives a power cut; the dust extractor has its own 16 A point; an exhaust fan by the high window.`); }
  { const sw = ROOM_BOARDS.length, ml = POINTS.filter(p => p.motion), mc = [...new Set(ml.map(p => p.circuit.id))];
    L.push(`- **Smart home:** ${A.smart}. Smart modules behind all ${sw} switch boards; scenes: "Good night" (everything off but the night lights, gate shut, doors locked), "Leaving" (lights, ACs and geysers off, cameras armed), "Movie" (family hall dimmed), "Wake up" (geysers on 30 minutes before the alarm). A smart lock with a keypad and fingerprint on the main door, ${ml.length} motion lights on the outer walls (${mc.join(', ')}), an automatic sliding gate on its own circuit, and the video doorbell and cameras on the same server. The server, router and Wi-Fi are on the inverter. Small ESP32 nodes do the jobs below (tank levels, leak alarms, garden watering) and report to it over Wi-Fi.`); }
  { const lk = NODES.filter(n => n.kind === 'leak'), m = sys => schedule().filter(s => s.sys === sys).reduce((a, s) => a + s.m, 0);
    const gp = CIRCUITS.find(c => /Greywater pump/.test(c.desc)), tc = CIRCUITS.find(c => c.points.some(id => POINTS.find(p => p.id === id)?.label === 'tankController'));
    L.push(`- **Water smarts:** a tank controller in the motor room (${tc?.id}) starts the sump pump when the roof tanks fall to 30% and stops it at 95%; a wired probe in the sump stops it before it runs dry, and the roof tanks report by Wi-Fi. ${lk.length} leak sensors sit under the sinks, washers, dishwasher, RO unit and geysers; any of them shuts a motorised valve on the roof tank outlet and sends an alert. Three smart tap timers run ${round(m('drip'), 0)} m of drip line: the kitchen garden at dawn, the front hedge and shrubs in the evening, and the terrace grow bags twice a day, skipped when it has rained. A three-way valve on the washers' drain sends wash water to a 200 L tank in the laundry court, and a small pump (${gp?.id}) drips it under ${GREY_TREES.map(t => t.name.toLowerCase()).join(', ')} through ${round(m('reuse'), 0)} m of buried line. Set the valve to the sewer for a bleach or nappy wash; the tank overflows to the laundry court gully.`); }
  { const S = A.solar;
    L.push(`- **Rooftop solar:** a raised steel canopy over the open terrace carries ${S.canopyPanels} more panels (${S.panelW} W each), tilted about 10° south, and shades the terrace below it. With the roof array that makes ${solarKw()} kWp on a ${A.inverterVA / 1000} kVA 3-phase hybrid inverter, a ${S.batteryKWh} kWh LFP battery beside it in the utility, and a net meter at the gate. The canopy frame is bonded to E3.`); }
  { const nl = POINTS.filter(p => p.night), cb = FURNITURE.filter(f => f.t === 'callButton');
    L.push(`- **Parents' comfort:** ${nl.length} amber night lights 1' above the floor, each with its own motion sensor, light the way from the parents' bed through the dressing room to their toilet (on ${[...new Set(nl.map(p => p.circuit.id))].join(' and ')}, on the inverter). ${cb.length} call buttons, by the bed and by the WC, are cabled to the home server; a press rings chimes in the family hall and the upper lounge and sends a phone alert. A bench under the mango in the west garden, reached by steps off the thinnai's back end and a stepping-stone path, sits in the house's shadow in the morning and under the mango in the afternoon.`); }
  { const tc = POINTS.find(p => p.label === 'teaCart');
    L.push(`- **Terrace:** a tea corner in the solar canopy's shade with a weatherproof 6 A socket for the kettle (${tc?.circuit?.id}), ${FURNITURE.filter(f => f.t === 'growBag').length} grow bags along the east parapet on drip zone 3, and the pergola seating on the terrace garden as before.`); }
  L.push('', '## Assumptions', '');
  L.push(`- Pipes: ${A.pipe}.`);
  L.push('- Supply branches run in wall chases 7\' above each floor and drop to each tap; drains run in the plinth fill on the ground floor and in a sunken slab upstairs.');
  L.push('- Two-pipe drainage: soil and waste stacks are separate on the outer wall; waste enters the sewer through a gully trap, soil through an inspection chamber.');
  L.push('- Every bath geyser sits in series on the solar line as backup; the outside bath and the worker\'s bath have electric geysers only.');
  L.push(`- Electrical design loads per point (NBC/IS 732): light ${A.design.light} W, fan ${A.design.fan} W, 6 A socket ${A.design.s6} W, 16 A socket ${A.design.s16} W, AC ${A.design.ac} W, geyser ${A.design.geyser} W.`);
  L.push(`- Lighting circuits: at most ${A.maxLightPts} points and ${A.maxLightW} W; 6 A sockets at most ${A.maxS6}; 16 A sockets at most ${A.maxS16} (kitchen ${A.kitchenS16} on a 20 A, 4 mm² circuit); every AC and geyser on its own circuit.`);
  L.push(`- ${A.supply}.`);
  L.push(`- Hybrid inverter assumed ${A.inverterVA / 1000} kVA: the plan draws the unit but not its size.`);
  L.push('- Light points: one per ~100 sq ft indoors, along each room\'s long side; bollards outdoors. Switch boards sit beside each room\'s main door.', '');
  L.push('## Repair access', '');
  { const ac = NODES.filter(n => n.kind === 'access'), co = NODES.filter(n => n.kind === 'cleanout');
    L.push(`- **Service shaft:** a plastered riser around the main DB on the ground floor and the first-floor DB above it, with a lockable door on each floor. The sub-main and the Cat6 and TV risers run up inside it, so a new circuit or cable upstairs needs no chasing of a finished wall.`);
    L.push(`- **Access panels:** ${ac.length}, one over each wet zone's stop valve where its supply enters: ${ac.map(n => n.label.replace(/^Access panel and stop valve, /, '').replace(/ \(.*/, '')).join(', ')}. Each is a 1' square tiled or painted hatch.`);
    L.push(`- **Cleaning eyes:** ${co.length}, one at the foot of each soil stack, and the inspection chambers below them.`, '');
    L.push('### Board labels', '', 'Print each card and fix it inside the board\'s door. Circuit, phase, breaker, then what it feeds.', '');
    for (const id of ['MDB', 'SDB', 'ADB']) {
      L.push('```', `${id}  ${DB[id].name}`);
      for (const c of CIRCUITS.filter(c => c.db === id)) { const d = c.desc.replace(/\s+/g, ' '); L.push(`${c.id.padEnd(4)} ${c.phase}  ${(c.device || `${c.mcb} A`).replace(/ MCB$/, '').padEnd(6)}  ${d}${c.backup ? '  [inverter]' : ''}`); }
      L.push('```', '');
    }
  }
  L.push('## What was missing to live there', '');
  const tag = { modelled: 'now in this model', assumed: 'assumed here', optional: 'optional', checklist: 'checklist', open: 'still open' };
  for (const m of MISSING) L.push(`- **${m.what}** — ${tag[m.status]}${m.note ? `: ${m.note}` : ''}.`);
  L.push('', '## Approvals and connections checklist', '', 'None of these can be drawn. Rules differ by town, so check each with the local body.', '');
  for (const a of APPROVALS) L.push(`- [ ] ${a}`);
  L.push('');
  return L.join('\n');
}
export { ZONES };
