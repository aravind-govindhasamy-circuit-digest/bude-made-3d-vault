// =============================================================================
// FIRST HOME — LAYOUT DATA (single source of truth)
// A small, bare first home: one storey with two bedrooms, and on the terrace only the stair cabin and a closed service
// room. It is often locked with nobody in, so it is built to look after itself: two outside doors, grills on every
// window, no furniture or gadgets. See PLAN.md for the brief and the defaults.
// The outer space is the Compact Duplex Lite's, kept as it is: the same 103' × 140' plot, compound wall and gate, the
// garden and its trees, the forecourt and car shed, the outbuildings, the play area, the sump corner, the septic tank.
// It is read straight from ../compact-duplex-lite/plan.js (OUTER below), so the two plans stay the same outside; only
// the house in the middle is new. Where the big house stood and the small one does not, there is now lawn.
//   level 0 = Ground floor — sit-out, living, pooja, dining, kitchen, master bedroom + bath, bedroom 2, common bath,
//             the inside stair, the wash yard
//   level 1 = Terrace      — stair cabin, service room (water tanks on its roof), open terrace
// Read by viewer/app.js (the shared 3D viewer), services.js and check-plan.mjs.
//
// Units: feet. Plan coords: X runs south→north, Y runs west→east. The main door faces EAST. Room rects are wall
// CENTRE-LINES; clear sizes, walls, columns and areas are derived.
// =============================================================================
import * as L from '../compact-duplex-lite/plan.js';

export const T_EXT = 0.75;   // 9" outer wall
export const T_INT = 0.5;    // 6" partition
export const FFL = 2;        // plinth height above ground
export const WALL_H = 10;
export const SLAB = 1;       // RCC slab + finish
export const DOOR_H = 7;
export const ARCH_H = 8;
export const RAIL_H = 3.5;
export const PARAPET_H = 3.5;
export const COLUMN = 1;     // 12" × 12" RCC column
export const FACING = 'East';

export const PLOT = L.PLOT;                 // the Compact Duplex Lite's plot: 103' (N–S) × 140' (E–W), ≈ 33 cents
export const GATE = L.GATE;                 // and its main gate on the east wall
export const BLOCK = [0, 0, 28, 34];       // the house, wall centre-lines
export const LEVELS = [
  { id: 0, name: 'Ground floor', short: 'Ground', key: 'g', ffl: FFL, block: PLOT },
  { id: 1, name: 'Terrace', short: 'Terrace', key: 't', ffl: FFL + WALL_H + SLAB, block: BLOCK },
];
export const ROOF_LEVEL = 1;               // the viewer roofs the indoor rooms from this level up (stair cabin, service room)
export const COURTS = {};

// +X = North, -X = South, +Y = East, -Y = West (east-facing plan)
export const DIR = { '+x': 'North', '-x': 'South', '+y': 'East', '-y': 'West' };

export const GROUPS = ['Arrival', 'Living', 'Kitchen', 'Bedrooms', 'Circulation', 'Terrace', 'Outbuilding', 'Sump Corner'];

// Lime-white walls with a Chettinad-blue band, blue doors and window frames, red-oxide floors.
const BLUE = 0x1f4f9c;
export const THEME = {
  colors: {
    wallSide: 0xf6f3ea, ceiling: 0xf6f3ea, door: BLUE, plinth: BLUE,
    woodDark: 0x5b3a1f, woodMid: 0x8a5a2b, woodLight: 0xc49a6c, cabinet: 0xf3efe6, brass: 0xc9a14a, brassIn: 0xc9a14a,
    leaf: 0x4e7d3c, palmLeaf: 0x6a9a48, trunk: 0x6b4c31, pot: 0xa5532e, soil: 0x6b4a32, tile: 0xb4552f,
  },
  floors: { oxide: 0xb5453a, wet: 0xe4effc, tile: 0xf3efe6, stone: 0xfff1dc, paver: 0xf5c79a, roof: 0xf0a58a, pebble: 0xe8dcc4, lawn: 0x9fd47a },
  dado: { h: 3, color: BLUE },
};

// Dog-legged stair inside the house on the south side (see stairPlan): 20 risers of 6.6", 9 treads of 10" a flight.
export const STAIR = { rooms: ['stairs'], riser: 0.55, treads: 9, tread: 10 / 12 };

export const ROOMS = [
  // ═══════════════════════════ GROUND FLOOR ═══════════════════════════════
  { id: 'sitout', name: 'Sit-out', local: 'முகப்பு', level: 0, group: 'Arrival', outdoor: true, floor: 'athangudi',
    rects: [[12, 34, 24, 39]], label: [18, 37.4], labelW: 5,
    notes: ['Under a flat RCC canopy, in front of the living room: footwear stays here', 'Athangudi tiles, three steps down to the path',
      'The main door has a grill safety door outside it, so the house can be aired with the grill locked'] },
  { id: 'living', name: 'Living', local: 'வரவேற்பறை', level: 0, group: 'Living', floor: 'oxide',
    rects: [[11, 22, 24, 34], [24, 22, 28, 29.5]], label: [17.5, 27.5],
    notes: ['The room you enter from the sit-out; open to the dining behind it, so the two read as one hall',
      'Windows east and north for the morning light; empty by design, a mat and a TV point on the south wall for later'] },
  { id: 'pooja', name: 'Pooja', local: 'பூஜை', level: 0, group: 'Living', floor: 'athangudi',
    rects: [[24, 29.5, 28, 34]], label: [26, 31.8], labelScale: 0.6,
    notes: ['North-east corner (Ishanya), off the living room; a granite shelf on the east wall, facing west',
      'A small east window high up for the morning sun'] },
  { id: 'dining', name: 'Dining', local: 'சாப்பாட்டு அறை', level: 0, group: 'Living', floor: 'oxide',
    rects: [[8, 12, 28, 22], [8, 22, 11, 26]], label: [18, 17],
    notes: ['The middle of the house: both bedrooms, the common bath and the stair open off it',
      'The nook by the stair leads to the kitchen; a north window over where the table will go'] },
  { id: 'kitchen', name: 'Kitchen', local: 'சமையலறை', level: 0, group: 'Kitchen', floor: 'tile',
    rects: [[0, 26, 11, 34]], label: [5.5, 30.4],
    notes: ['South-east corner (Agni, Vastu): a granite counter along the east wall with a short return on the south, the steel sink under the east window',
      'Service door south onto the wash yard; no appliances drawn, only their points'] },
  { id: 'yard', name: 'Wash Yard', local: 'துவைக்கும் இடம்', level: 0, group: 'Kitchen', outdoor: true, grade: true, floor: 'paver',
    rects: [[-5.4, 24, 0, 34]], label: [-2.7, 30.5], labelRot: 90,
    notes: ['Paved strip outside the kitchen: washing stone, a tap and a gully, the gas cylinder in a locked cage',
      'Beside the kitchen garden, out of sight of the road'] },
  { id: 'stairs', name: 'Staircase', local: 'மாடிப்படி', level: 0, group: 'Circulation', floor: 'oxide',
    rects: [[0, 12, 8, 26]], label: [2.2, 19], labelRot: 90, labelScale: 0.45, labelW: 5,
    notes: ['Inside the house on the south side (Yama zone, where Vastu wants the stair)',
      'Dog-legged: up east from the dining, a landing on the kitchen wall, back west to the terrace',
      'A shelf under the top flight for the gas spare and the tool box'] },
  { id: 'master_bed', name: 'Master Bedroom', local: 'படுக்கை அறை', level: 0, group: 'Bedrooms', floor: 'oxide',
    rects: [[0, 0, 12, 12]], label: [6, 6.6],
    notes: ['South-west (Nairutya, Vastu): head to the south wall', 'Windows west and south behind grills and mesh; empty, with an AC point and a conduit for later'] },
  { id: 'master_bath', name: 'Master Bath', level: 0, group: 'Bedrooms', floor: 'wet',
    rects: [[12, 0, 18.5, 6]], label: [14.6, 4.2], labelScale: 0.5,
    notes: ['Shower, WC and basin; high west window', 'Back to back with the common bath: one wet wall, one soil stack'] },
  { id: 'common_bath', name: 'Common Bath', level: 0, group: 'Bedrooms', floor: 'wet',
    rects: [[12, 6, 18.5, 12]], label: [14.6, 8.6], labelScale: 0.5,
    notes: ['Off the dining, for guests', 'No outer wall: an exhaust fan ducted up through the roof slab to a cowl on the terrace'] },
  { id: 'bed2', name: 'Bedroom 2', local: 'படுக்கை அறை', level: 0, group: 'Bedrooms', floor: 'oxide',
    rects: [[18.5, 0, 28, 12]], label: [23.2, 6.6],
    notes: ['North-west (Vayavya): for parents or guests', 'Windows west and north; empty, with an AC point for later'] },

  // ═══════════════════════════ TERRACE ═══════════════════════════════
  { id: 'stair_roof', name: 'Stair Cabin', level: 1, group: 'Terrace', floor: 'oxide',
    rects: [[0, 12, 8, 26]], floorRects: [[0, 12, 8, 15.25]], label: [2.2, 19], labelRot: 90, labelScale: 0.42, labelW: 5,
    notes: ['Head-room over the stair (mumty); the stair arrives on a landing over its foot',
      'Doors into the service room and out onto the terrace, both lockable'] },
  { id: 'service_room', name: 'Service Room', level: 1, group: 'Terrace', floor: 'wet',
    rects: [[0, 0, 12, 12]], label: [6, 6.6],
    notes: ['Closed room over the master bedroom: washing machine point, a sink, drying lines for rainy days, storage shelves',
      'Its roof carries the 1,500 L water tank and the space for a solar heater later (south-west, Vastu); steel ladder up from the terrace',
      'Jali windows south and west, so wet clothes dry with the door locked'] },
  { id: 'terrace', name: 'Open Terrace', level: 1, group: 'Terrace', outdoor: true, floor: 'roof',
    rects: [[12, 0, 28, 12], [8, 12, 28, 34], [0, 26, 8, 34]], label: [18, 22],
    notes: ['Weathering tiles on the roof slab, falling to four rain-water outlets', 'Drying lines in the sun; 3\'-6" parapet all round'] },
];

// ═══════════════════════════ THE OUTER SPACE, AS IN THE COMPACT DUPLEX LITE ═══════════════════════════
// Its outdoor rooms and outbuildings, their doors and windows, the garden, the play area and the site covers, read from
// that plan. Two things are left behind with the big house: its kitchen yard by the thinnai (this house has its own wash
// yard at the kitchen door) and the loose things it kept (cars, the workshop's machines, the worker's furniture, the dog's
// bed, the boiler and the smart-home kit), because this house is bare. The maker workshop is an empty store room here.
export const OUTER = new Set(['garage', 'annex_store', 'worker_room', 'worker_kitchen', 'worker_bath', 'out_bath', 'gate_store', 'motor_room',
  'wash_store', 'dog_shelter', 'yard', 'play_area', 'kitchen_garden', 'laundry_court']);
const RENAME = { annex_store: { name: 'Store Room', notes: ['The Lite\'s workshop, left as an empty lockable store off the garage'] } };
const outerId = id => (id === 'yard' ? 'open_yard' : id);
const OUTER_ROOMS = L.ROOMS.filter(r => OUTER.has(r.id)).map(r => ({ ...r, id: outerId(r.id), outer: true, ...RENAME[r.id] }));
ROOMS.push(...OUTER_ROOMS);
const inOldHouse = (x, y) => x > -5.5 && x < 58 && y > -0.5 && y < 46.6;   // where the Lite's house, thinnai and portico stood
const BARE = new Set(['car', 'sacks', 'racks', 'bikeStand', 'cycle', 'gardenTools', 'workbench', 'toolWall', 'printer3d', 'dustExtractor', 'exhaustFan',
  'fireExtinguisher', 'bed', 'shelves', 'armchair', 'dogBed', 'bowl', 'boiler', 'greyPump', 'tankController', 'motionLight', 'gateMotor', 'downpipe',
  'elephant', 'tulsi', 'plant', 'shoeCabinet']);
const lv0 = o => (o.level ?? 0) === 0;
const OUTER_DOORS = L.DOORS.filter(d => lv0(d) && L.doorRooms(d).some(id => OUTER.has(id))).map(d => ({ ...d, ...(d.into ? { into: outerId(d.into) } : {}) }));
const OUTER_WINDOWS = L.WINDOWS.filter(w => { const sp = lv0(w) && L.openingSpan(w); return sp && [sp.iv.plus, sp.iv.minus].some(id => OUTER.has(id)); });
const roomAtL = (x, y) => L.ROOMS.find(r => r.level === 0 && r.rects.some(([a, b, c, d]) => x >= a && x <= c && y >= b && y <= d));
const OUTER_FURNITURE = L.FURNITURE.filter(f => {
  if (!lv0(f) || f.lived || f.aged || BARE.has(f.t) || inOldHouse(f.x, f.y)) return false;
  const r = roomAtL(f.x, f.y);
  return !r || OUTER.has(r.id);
}).filter(f => !(f.t === 'bench' && f.y > 40 && f.y < 50))              // the bench at the Lite's kitchen porch
  .map(f => (f.room ? { ...f, room: outerId(f.room) } : f));
export const PLANTING = L.PLANTING, PALMS = L.PALMS, HEDGES = L.HEDGES, CLEARANCE = L.CLEARANCE;

export const BEAMS = [];
export const OPEN = [['living', 'dining']];   // one hall: no wall between the living and the dining
export const GLASS = [];
export const LINKS = [['stairs', 'stair_roof']];
export const RAILS = [];
export const EXTRA_COLUMNS = [];

// Doors sit on a wall centre-line. type: single | double | slide | shutter | grille | arch | opening.
export const DOORS = [
  { level: 0, x: 16.5, y: 34, w: 3.5, type: 'double', into: 'living', name: 'Main door' },
  { level: 0, x: 26, y: 29.5, w: 2.5, type: 'double', into: 'pooja' },
  { level: 0, x: 9.5, y: 26, w: 2.5, type: 'arch' },                                    // dining nook → kitchen
  { level: 0, x: 0, y: 27.75, w: 2.75, type: 'single', into: 'kitchen', hinge: 'a', name: 'Service door' },
  { level: 0, x: 8, y: 13.75, w: 2.75, type: 'arch' },                                  // dining → stair foot
  { level: 0, x: 10, y: 12, w: 3, type: 'single', into: 'master_bed', hinge: 'a' },
  { level: 0, x: 12, y: 4.45, w: 2.5, type: 'single', into: 'master_bed', hinge: 'a' },     // bath doors open outward
  { level: 0, x: 14.5, y: 12, w: 2.5, type: 'single', into: 'dining', hinge: 'a' },
  { level: 0, x: 22, y: 12, w: 3, type: 'single', into: 'bed2', hinge: 'b' },
  { level: 1, x: 4, y: 12, w: 3, type: 'single', into: 'service_room', hinge: 'a', name: 'Service room door' },
  { level: 1, x: 8, y: 13.75, w: 2.75, type: 'single', into: 'stair_roof', hinge: 'a', name: 'Terrace door' },
  ...OUTER_DOORS,
];

// Windows on outer walls. sill / head: height above that level's floor.
export const WINDOWS = [
  { level: 0, x: 6, y: 0, w: 4, sill: 3, head: 7 },          // master, west
  { level: 0, x: 0, y: 6, w: 3, sill: 3, head: 7 },          // master, south
  { level: 0, x: 14.5, y: 0, w: 2, sill: 5, head: 7 },       // master bath, west, high
  { level: 0, x: 22.5, y: 0, w: 4, sill: 3, head: 7 },       // bedroom 2, west
  { level: 0, x: 28, y: 6, w: 3, sill: 3, head: 7 },         // bedroom 2, north
  { level: 0, x: 0, y: 24.2, w: 2.5, sill: 4.5, head: 7.5 }, // stair, south, at the landing
  { level: 0, x: 28, y: 17, w: 4, sill: 3, head: 7 },        // dining, north
  { level: 0, x: 28, y: 25.75, w: 4, sill: 2.5, head: 7 },   // living, north
  { level: 0, x: 21.5, y: 34, w: 4, sill: 2.5, head: 7 },    // living, east
  { level: 0, x: 26, y: 34, w: 1.5, sill: 4.5, head: 7 },    // pooja, east, high
  { level: 0, x: 5.5, y: 34, w: 4, sill: 3.5, head: 7 },     // kitchen, east, over the counter
  { level: 0, x: 0, y: 31.5, w: 3, sill: 3.5, head: 7 },     // kitchen, south, over the sink
  { level: 1, x: 0, y: 6, w: 4, sill: 3, head: 7, jali: true },   // service room, south
  { level: 1, x: 6, y: 0, w: 4, sill: 3, head: 7, jali: true },   // service room, west
  { level: 1, x: 0, y: 20.5, w: 2.5, sill: 4, head: 7 },     // stair cabin, south
  ...OUTER_WINDOWS,
];

export const TAGS = [
  { level: 0, room: 'stairs', text: 'UP', x: 6, y: 14 },
  { level: 1, room: 'stair_roof', text: 'DN', x: 6, y: 13.6 },
  // the Lite's site labels, but for the boiler that stayed with the big house
  ...L.TAGS.filter(t => t.ground && t.text !== 'BOILER'),
  { level: 0, text: 'RECHARGE PIT', x: 34, y: 28, small: true, ground: true },
];

// Only what is built in: no furniture, appliances or decoration. (rot 0: back to -y, 90: back to -x, 180: back to +y,
// 270: back to +x.)
export const FURNITURE = [
  // kitchen: granite counter on the east wall (sink under the window, hob space at the north end), a short return south
  { level: 0, t: 'counter', x: 5.56, y: 32.625, len: 10.375, sink: [-0.1], hob: [3.2], rot: 180 },
  { level: 0, t: 'counter', x: 1.375, y: 30.44, len: 2.375, rot: 90 },
  // pooja shelf
  { level: 0, t: 'altar', x: 25.94, y: 32.5, w: 3.2, rot: 180 },
  // master bath: shower in the west corner, WC on the north wall, basin on the east wall
  { level: 0, t: 'shower', x: 16.95, y: 1.875, w: 2.6, d: 3, glass: ['front'], rot: 0 },
  { level: 0, t: 'wc', x: 17.075, y: 4.6, rot: 270 },
  { level: 0, t: 'basinCounter', x: 13.15, y: 1.225, w: 1.8, rot: 0 },
  // common bath: the same against the shared wall
  { level: 0, t: 'shower', x: 16.95, y: 7.5, w: 2.6, d: 2.5, glass: ['front'], rot: 0 },
  { level: 0, t: 'wc', x: 17.075, y: 10.0, rot: 270 },
  { level: 0, t: 'basinCounter', x: 13.1, y: 9.5, w: 1.8, rot: 90 },
  // wash yard: washing stone with a tap and a gully
  { level: 0, t: 'washArea', x: -3.0, y: 32, rot: 90, lift: -FFL },
  // terrace: the tank stand on the service room's roof is drawn by the services model; a sink in the service room
  { level: 1, t: 'counter', x: 10.625, y: 2.6, len: 3, sink: [0], rot: 270 },
  // the rain-water recharge pit for this house's terrace, and a doormat
  { level: 0, t: 'cover', x: 31, y: 28, w: 3, d: 3, round: true, lift: -FFL },
  { level: 0, t: 'doormat', x: 16.5, y: 34.9 },
  // the outer space: sump, borewell, septic tank, soak pit, garden, play area and the outbuildings' fittings (OUTER above),
  // and the letter box inside the gate
  ...OUTER_FURNITURE,
  { level: 0, t: 'letterBox', x: 35.0, y: 108.9, rot: 180, lift: -FFL },
];

// =============================================================================
// DERIVED GEOMETRY (per level)
// =============================================================================
const EPS = 1e-6;
export const roomById = Object.fromEntries(ROOMS.map(r => [r.id, r]));
const pairKey = (a, b) => [a, b].sort().join('|');
const openSet = new Set(OPEN.map(([a, b]) => pairKey(a, b)));
export const glassSet = new Set(GLASS.map(([a, b]) => pairKey(a, b)));
export const isGlass = v => glassSet.has(pairKey(v.plus, v.minus));
const lvl = o => o.level ?? 0;

// Elementary wall intervals on one level, with the room on each side. t = 0 means no masonry wall.
const _iv = {};
export function wallIntervals(level = 0) {
  if (_iv[level]) return _iv[level];
  const lines = new Map();
  const add = (axis, c, a, b, room, side) => {
    const k = axis + c;
    if (!lines.has(k)) lines.set(k, { axis, c, edges: [] });
    lines.get(k).edges.push({ a, b, room, side });
  };
  for (const r of ROOMS.filter(r => lvl(r) === level)) for (const [x0, y0, x1, y1] of r.rects) {
    add('h', y0, x0, x1, r.id, +1);
    add('h', y1, x0, x1, r.id, -1);
    add('v', x0, y0, y1, r.id, +1);
    add('v', x1, y0, y1, r.id, -1);
  }
  const out = [];
  for (const { axis, c, edges } of lines.values()) {
    const pts = [...new Set(edges.flatMap(e => [e.a, e.b]))].sort((p, q) => p - q);
    for (let i = 0; i < pts.length - 1; i++) {
      const a = pts[i], b = pts[i + 1], m = (a + b) / 2;
      const at = side => edges.find(e => e.side === side && e.a <= m && m <= e.b)?.room ?? null;
      const plus = at(+1), minus = at(-1);
      const P = plus && roomById[plus], M = minus && roomById[minus];
      const pIn = P && !P.outdoor, mIn = M && !M.outdoor;
      let t = 0;
      if (plus !== minus && !openSet.has(pairKey(plus, minus))) {
        if (pIn && mIn) t = T_INT;
        else if (pIn || mIn) t = T_EXT;
        else if (P?.walled || M?.walled) t = T_EXT;   // a walled courtyard keeps its wall on every side that isn't open
      }
      out.push({ axis, c, a, b, t, plus, minus, level });
    }
  }
  return (_iv[level] = out);
}

// Consecutive intervals of equal thickness merged into runs.
const _runs = {};
export function wallRuns(level = 0) {
  if (_runs[level]) return _runs[level];
  const iv = wallIntervals(level).filter(v => v.t > 0)
    .sort((p, q) => (p.axis + p.c).localeCompare(q.axis + q.c) || p.c - q.c || p.a - q.a);
  const runs = [];
  for (const v of iv) {
    const last = runs[runs.length - 1];
    if (last && last.axis === v.axis && last.c === v.c && Math.abs(last.b - v.a) < EPS && last.t === v.t) last.b = v.b;
    else runs.push({ axis: v.axis, c: v.c, a: v.a, b: v.b, t: v.t });
  }
  return (_runs[level] = runs);
}

// Which wall line an opening sits on (on its own level), and its span along it.
export function openingSpan(o) {
  const iv = wallIntervals(lvl(o));
  const h = iv.find(v => v.axis === 'h' && Math.abs(v.c - o.y) < EPS && v.a - EPS <= o.x && o.x <= v.b + EPS);
  if (h) return { axis: 'h', c: o.y, s: o.x - o.w / 2, e: o.x + o.w / 2, iv: h };
  const v = iv.find(v => v.axis === 'v' && Math.abs(v.c - o.x) < EPS && v.a - EPS <= o.y && o.y <= v.b + EPS);
  if (v) return { axis: 'v', c: o.x, s: o.y - o.w / 2, e: o.y + o.w / 2, iv: v };
  return null;
}

// Solid wall pieces with door / window cut-outs, sills and lintels.
// y0 / y1 are heights above that level's floor. Run ends are extended into L-corners.
export function wallPieces(level = 0) {
  const runs = wallRuns(level);
  const ops = [
    ...DOORS.filter(d => lvl(d) === level).map(d => ({ ...openingSpan(d), kind: 'door', head: d.type === 'arch' || d.type === 'opening' ? ARCH_H : DOOR_H, ref: d })),
    ...WINDOWS.filter(w => lvl(w) === level).map(w => ({ ...openingSpan(w), kind: 'window', ref: w })),
  ];
  const ext = (run, p) => Math.max(0, ...runs
    .filter(r => r.axis !== run.axis && Math.abs(r.c - p) < EPS && r.a - EPS <= run.c && run.c <= r.b + EPS)
    .map(r => r.t / 2));
  const pieces = [];
  for (const run of runs) {
    const on = ops.filter(o => o.axis === run.axis && Math.abs(o.c - run.c) < EPS && o.s > run.a - EPS && o.e < run.b + EPS)
      .sort((p, q) => p.s - q.s);
    const push = (a, b, y0, y1, kind, ref) => { if (b - a > 0.01 && y1 - y0 > 0.01) pieces.push({ axis: run.axis, c: run.c, t: run.t, a, b, y0, y1, kind, ref }); };
    let cur = run.a - ext(run, run.a);
    for (const o of on) {
      push(cur, o.s, -0.02, WALL_H, 'wall');
      if (o.kind === 'window') {
        push(o.s, o.e, -0.02, o.ref.sill, 'sill', o.ref);
        push(o.s, o.e, o.ref.head, WALL_H, 'lintel');
      } else push(o.s, o.e, o.head, WALL_H, 'lintel');
      cur = o.e;
    }
    push(cur, run.b + ext(run, run.b), -0.02, WALL_H, 'wall');
  }
  return pieces;
}

// Outdoor edges of an upper level that face open air (terraces, roof) get a parapet.
export function parapets(level) {
  if (!level) return [];
  return wallIntervals(level).filter(v => v.t === 0 && !v.plus !== !v.minus && roomById[v.plus || v.minus].outdoor
    && !roomById[v.plus || v.minus].stair);   // stair landings get the stair's own railings
}

// RCC columns: every node where ground-floor wall runs meet or end, plus EXTRA_COLUMNS.
// Upper floors reuse the same grid: a column shows wherever that floor has a wall through it.
let _cols;
export function columns() {
  if (_cols) return _cols;
  const pts = new Map(), put = p => pts.set(p.map(v => v.toFixed(3)).join(), p);
  for (const r of wallRuns(0)) for (const p of r.axis === 'h' ? [[r.a, r.c], [r.b, r.c]] : [[r.c, r.a], [r.c, r.b]]) put(p);
  EXTRA_COLUMNS.forEach(put);
  return (_cols = [...pts.values()]);
}
const onRun = ([x, y], r) => r.axis === 'h'
  ? Math.abs(y - r.c) < EPS && x > r.a - EPS && x < r.b + EPS
  : Math.abs(x - r.c) < EPS && y > r.a - EPS && y < r.b + EPS;
export const columnsOn = level => level === 0 ? columns() : columns().filter(p => wallRuns(level).some(r => onRun(p, r)));

// Compound wall along the plot edge, minus the gate and wherever a building's own outer wall stands on the line.
export function compoundWalls() {
  const [X0, Y0, X1, Y1] = PLOT, runs = wallRuns(0);
  return [['h', Y0, X0, X1], ['v', X0, Y0, Y1], ['v', X1, Y0, Y1], ['h', Y1, X0, X1]].flatMap(([axis, c, a, b]) => {
    const cuts = runs.filter(r => r.axis === axis && Math.abs(r.c - c) < EPS).map(r => [r.a, r.b]);
    if (axis === 'h' && c === Y1) cuts.push([GATE.a, GATE.b]);
    const out = [];
    let cur = a;
    for (const [s, e] of cuts.sort((p, q) => p[0] - q[0])) { if (s > cur + EPS) out.push({ axis, c, a: cur, b: s }); cur = Math.max(cur, e); }
    if (b > cur + EPS) out.push({ axis, c, a: cur, b });
    return out;
  });
}

// Clear (inside-the-walls) rect of one of a room's rects.
export function clearRect(room, i = 0) {
  const [x0, y0, x1, y1] = room.rects[i];
  const iv = wallIntervals(lvl(room));
  const tOn = (axis, c, a, b) => Math.max(0, ...iv
    .filter(v => v.axis === axis && Math.abs(v.c - c) < EPS && v.a < b - EPS && v.b > a + EPS)
    .map(v => v.t));
  return [x0 + tOn('v', x0, y0, y1) / 2, y0 + tOn('h', y0, x0, x1) / 2,
    x1 - tOn('v', x1, y0, y1) / 2, y1 - tOn('h', y1, x0, x1) / 2];
}

// Dog-legged stair on the south side, flights along y: the foot by the dining (west end, an arch from the dining),
// flight 1 climbs east in the north half to a full-width landing on the kitchen wall, flight 2 climbs back west in the
// south half to the terrace landing over the foot. A mid wall runs between the flights.
export function stairPlan(storey = 0) {
  if (!STAIR.rooms[storey]) return { flights: [], landings: [], rails: [] };   // no stair up from the terrace
  const [x0, y0, x1, y1] = clearRect(roomById.stairs), { riser: r, treads: n, tread } = STAIR, mid = (n + 1) * r;
  const yf = y0 + 3, yl = yf + n * tread, xm = (x0 + x1) / 2, w0 = xm - 0.225, w1 = xm + 0.225;
  return {
    flights: [{ rect: [w1, yf, x1, yl], dir: [0, 1], h0: 0 }, { rect: [x0, yf, w0, yl], dir: [0, -1], h0: mid }],
    landings: [{ rect: [x0, yl, x1, y1], h: mid }],
    foot: [w1, y0, x1, yf],
    walls: [{ rect: [w0, yf, w1, yl], h: WALL_H + SLAB }],
    rails: [], rise: 2 * mid, box: roomById.stairs.rects[0],
  };
}

export function roomArea(room) {
  return room.rects.reduce((s, _, i) => { const [a, b, c, d] = clearRect(room, i); return s + (c - a) * (d - b); }, 0);
}
// Carpet area of the house on a level: indoor rooms with a floor (voids, terraces and the outbuilding excluded).
export const carpet = level => ROOMS.filter(r => r.level === level && !r.outdoor && !r.void && !r.annex).reduce((s, r) => s + roomArea(r), 0);
export const annexArea = () => ROOMS.filter(r => r.annex && !r.outdoor).reduce((s, r) => s + roomArea(r), 0);

export function roomCentroid(room) {
  let ax = 0, ay = 0, A = 0;
  for (const [x0, y0, x1, y1] of room.rects) {
    const a = (x1 - x0) * (y1 - y0);
    ax += a * (x0 + x1) / 2; ay += a * (y0 + y1) / 2; A += a;
  }
  return [ax / A, ay / A];
}

// Rooms on the same level sharing any boundary (walled or open) with the room.
export function neighbours(id) {
  const s = new Set();
  for (const v of wallIntervals(lvl(roomById[id]))) {
    if (v.plus === id && v.minus && v.minus !== id) s.add(v.minus);
    if (v.minus === id && v.plus && v.plus !== id) s.add(v.plus);
  }
  return [...s];
}

// Rooms on the level directly below / above whose footprint overlaps this room's.
const ov = ([a, b, c, d], [e, f, g, h]) => Math.min(c, g) - Math.max(a, e) > EPS && Math.min(d, h) - Math.max(b, f) > EPS;
const stacked = (id, dL) => {
  const r = roomById[id], L = lvl(r) + dL;
  return ROOMS.filter(o => lvl(o) === L && o.rects.some(q => r.rects.some(p => ov(p, q)))).map(o => o.id);
};
export const roomsBelow = id => stacked(id, -1);
export const roomsAbove = id => stacked(id, +1);

export function doorRooms(d) {
  const sp = openingSpan(d);
  return sp ? [sp.iv.plus, sp.iv.minus].filter(Boolean) : [];
}

// Rooms reachable from `id` through doors, arches, open-plan edges and the stair.
export function access(id) {
  const out = new Set();
  for (const d of DOORS) { const rs = doorRooms(d); if (rs.includes(id)) rs.forEach(r => r !== id && out.add(r)); }
  for (const v of wallIntervals(lvl(roomById[id]))) {
    if (v.t > 0 || !v.plus || !v.minus || v.plus === v.minus) continue;
    if (v.plus === id) out.add(v.minus);
    if (v.minus === id) out.add(v.plus);
  }
  for (const [a, b] of LINKS) { if (a === id) out.add(b); if (b === id) out.add(a); }
  return [...out];
}

// Outer-wall windows of a room with the compass direction they face.
export function roomWindows(id) {
  return WINDOWS.filter(w => lvl(w) === lvl(roomById[id])).map(w => ({ w, sp: openingSpan(w) }))
    .filter(({ sp }) => sp && (sp.iv.plus === id || sp.iv.minus === id))
    .map(({ w, sp }) => ({ ...w, faces: DIR[(sp.iv.plus === id ? '-' : '+') + (sp.axis === 'h' ? 'y' : 'x')] }));
}

// Vastu 3×3 mandala over the house footprint: rows west→east, columns south→north.
export const VASTU = [
  [['SW', 'Nairutya'], ['W', 'Varuna'], ['NW', 'Vayavya']],
  [['S', 'Yama'], ['C', 'Brahmasthan'], ['N', 'Kubera']],
  [['SE', 'Agni'], ['E', 'Indra'], ['NE', 'Ishanya']],
];
export function vastuZone(x, y, block = BLOCK) {
  const [X0, Y0, X1, Y1] = block;
  const col = Math.min(2, Math.max(0, Math.floor((x - X0) / ((X1 - X0) / 3))));
  const row = Math.min(2, Math.max(0, Math.floor((y - Y0) / ((Y1 - Y0) / 3))));
  return VASTU[row][col];
}

// ---- formatting -------------------------------------------------------------
export function ftIn(ft) {
  const halfInches = Math.round(ft * 24);
  const f = Math.floor(halfInches / 24), rem = halfInches - f * 24;
  return `${f}'-${Math.floor(rem / 2)}${rem % 2 ? '½' : ''}"`;
}
export const metres = ft => (ft * 0.3048).toFixed(2);
export const sqft = a => Math.round(a).toLocaleString('en-IN');
export const sqm = a => (a * 0.09290304).toFixed(1);
export function roomSize(room) {
  const [a, b, c, d] = clearRect(room, 0);
  return { w: c - a, d: d - b };
}

// =============================================================================
// SITE — what the shared viewer (viewer/app.js) draws around the house, in plan feet
// =============================================================================
export const SITE = (() => {
  const S = L.SITE, [X0, Y0, X1, Y1] = PLOT;
  const offHouse = ([x0, y0, x1, y1]) => !(x0 > -7 && x1 < 58.5 && y0 > -2 && y1 < 47.5);   // pieces that belonged to the big house
  const lite = {                         // the Lite's outer site, kept: outbuilding plinths and steps, the garage ramp, paving and lawn
    plinths: S.plinths.filter(offHouse),
    steps: S.steps.filter(offHouse),
    paving: S.paving.filter(p => offHouse(p) || p[4] === 'lawn').filter(p => p[4] !== 'pebble'),
  };
  return {
    center: [14, 19],                        // plan point at the world origin
    plinths: [[-0.375, -0.375, 28.375, 34.375], [12, 34.375, 24, 39], ...lite.plinths],   // the house, the sit-out, the outbuildings
    // steps down [x0, y0, x1, y1, dx, dy]: sit-out to the path, kitchen service door to the wash yard, then the Lite's
    steps: [[15, 39, 21, 40, 0, 1], [-1.375, 26.4, -0.375, 29.1, -1, 0], ...lite.steps],
    ramps: S.ramps,
    // lawn where the big house stood, a stone path from the sit-out to the forecourt, a paved link from the forecourt to
    // the kitchen side, a pebble strip round the plinth so rain does not splash the walls; the rest is the Lite's
    paving: [[-5.4, -0.4, 58.3, 46.4, 'lawn'], ...lite.paving,
      [15, 40, 21, 46.4, 'stone', 0.03], [0.4, 39.4, 12, 46.4, 'paver', 0.025],
      ...[[-1.6, -1.6, 29.6, -0.4], [28.4, -0.4, 29.6, 35.6], [-1.6, -0.4, -0.4, 24], [24, 34.4, 29.6, 35.6], [-0.4, 34.4, 12, 35.6]]
        .map(r => [...r, 'pebble', 0.04])],
    palms: S.palms,
    shrubs: S.shrubs.filter(([x, y]) => !(x > -6 && x < 58.5 && y > -1 && y < 47.5)),
    floors: {},
    // drains: the baths' soil joins the Lite's soil line along the back to its septic tank; the kitchen and the wash yard
    // join its grey line to the grease trap and the banana pit in the kitchen garden; the outside bath keeps its own
    drains: [
      { kind: 'soil', pts: [[14.5, -0.8], [14.5, -1.8], [58.5, -1.8], [58.5, -1], [70.2, -1], [70.2, -10.5], [71, -11.5]] },
      { kind: 'soil', pts: [[67.6, -4.35], [70.2, -4.35]] },
      { kind: 'grey', pts: [[5.5, 34.6], [-9.4, 34.6], [-9.4, 32.4]] }, { kind: 'grey', pts: [[-3, 32], [-3, 34.6]] },
      { kind: 'grey', pts: [[-9.4, 30.4], [-9.4, 26], [-11.8, 21.5]] },
      { kind: 'grey', pts: [[50.6, -3.6], [50.6, -1.8]] },
    ],
    canopy: [12, 34.375, 24, 39],            // flat RCC canopy over the sit-out
    dims: [[-0.375, -6, 28.375, -6, 28.75, 5.6], [33, -0.375, 33, 34.375, 34.75, 3.1]],   // [ax, ay, bx, by, length, extension]
    north: [44, 20],
    frame: { whole: [-6, -4, 34, 42], plan: [-12, -10, 40, 50] },     // camera framing: street view, plan views
    lamps: ['living', 'dining', 'kitchen', 'master_bed', 'bed2', 'sitout', 'pooja'],
  };
})();

export const SIM = false;                       // no simulations for this plan
export const FITOUT = { insectMesh: true, windowGrills: true, grillGap: 1 / 3 };   // grills and mesh on every window
export const SERVICES = true;                   // the viewer loads ./services.js and shows the Services panel
// Rain-water outlets on the terrace [x, y]: two on the west parapet, two on the north; down to the recharge pit.
export const DOWNPIPES = [[13, 0.4], [27.6, 0.4], [27.6, 22], [27.6, 33.6]];
