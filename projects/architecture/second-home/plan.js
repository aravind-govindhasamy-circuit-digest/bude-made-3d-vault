// =============================================================================
// SECOND HOME — LAYOUT DATA (single source of truth)
// The owner's words (22 Dec 2026): "just use the same first home, just we are adding the more live stocks places and food
// forests. More cows, goat and ducks and chickens, bees. Use all old please. Just enhance, duplicate the first home and
// extend." So this file is the First Home's plan.js copied as it stands (the house, its fit-out, its farm and its
// outbuildings on the same coordinates), on a 2-acre plot: the First Home sits in the plot's south-west corner (Vastu),
// its old plot line is now the home compound's fence, and the rest is the business farm (the SECOND HOME section below
// ROOMS, the extension's trees after PLANTING, its fittings after OUTSIDE, its roads in SITE). See PLAN.md.
// Below, the First Home's own header, unchanged:
// FIRST HOME — LAYOUT DATA
// A first home: two bedrooms on the ground floor, one grand master suite on the first floor (bedroom with a window seat
// inside the wall line, a walk-in wardrobe between it and the bath, a work space, a lounge with a tea counter, a balcony
// on the portico roof), and on the terrace one closed block at the front, the stair room and the service room side by side,
// with the tank and the rooftop solar on its roof. The
// stair is outside at the front, open, the way Indian houses build it beside the portico: the compact U that was inside
// the house (three short flights, two flat landings, low steps an older person can climb), set in front of the kitchen
// within the house's own south wall line, so the house, the stair and the portico make one rectangle. It is often locked with nobody in, so it still looks after itself: one outside door, grills on every window, an
// AWAY switch. Fully fitted and furnished, with an RCC loft in every room for storage and every AC outdoor unit on the sunshade
// over a window; the inverter and battery in a small RCC room under the stair, built like a bunker; a family terrace.
// See PLAN.md for the first brief and FIRST-FLOOR-PLAN.md for the first floor, the solar and the fit-out.
// Around it the whole plot is a small village farm for a family with children (FARM-PLAN.md): a portico with full-width
// steps and two thinnais in front, the closed stair hall beside it, a side veranda down the south side to the kitchen utility yard and round to the
// laundry court straight behind; a car and bike shed on the forecourt; a kitchen garden, fruit trees and a play
// area; in the north-west the cow shed and paddock, the goat shed and run, the hens' coop and run and a feed store; a
// fodder plot, a biogas plant and compost beds; one gate building on the street (shop, common bathroom, utility room with the
// meter, the farm board and the pump starters, worker's home); the dog's own kennel beside the drive.
//   level 0 = Ground floor — portico, sit-out with thinnais, side veranda, living, pooja, dining, kitchen, bedroom 1, bedroom 2,
//             common bath, store room, pantry, the stair hall beside the portico; the kitchen yard and the laundry court; the farm and its outbuildings
//   level 1 = First floor  — the master suite: bedroom, window seat, walk-in wardrobe, master bath, work space, projector room (lounge and library in one), balcony, the stair's landings
//   level 2 = Terrace      — one block at the front: the stair room over the stair and the service room over the balcony, a door between,
//             the tank and the solar panels on its roof; the open terrace with the solar water heater
// Read by viewer/app.js (the shared 3D viewer), services.js and check-plan.mjs.
//
// Units: feet. Plan coords: X runs south→north, Y runs west→east. The main door faces EAST. Room rects are wall
// CENTRE-LINES; clear sizes, walls, columns and areas are derived.
// =============================================================================
export const T_EXT = 0.75;   // 9" outer wall
export const T_INT = 0.5;    // 6" partition
export const FFL = 2;        // plinth height above ground
export const WALL_H = 10;
export const SLAB = 1;       // RCC slab + finish
export const DOOR_H = 7;
export const ARCH_H = 8;
export const RAIL_H = 3.5;
export const PARAPET_H = 4;    // 4' safety parapets on the terrace and the balcony (children on the terrace)
export const COLUMN = 1;     // 12" × 12" RCC column
export const FACING = 'East';
export const COMPOUND_H = 7;  // the compound wall, raised to 7' (the viewer's default is 5'-6")

export const PLOT = [-18, -30, 246, 300];   // Second Home: 264' (N–S) × 330' (E–W) = 2 acres, roads on the north and the east
export const GATE = { a: 136, b: 152 };     // the main gate on the east wall (Mahendra pada, 4th of 9 from the north), 16' wide
export const BLOCK = [-3, 0, 28, 37];      // the house, wall centre-lines (31' × 37'; the front moved 3' east on Dec 17 so the living and kitchen grew)
export const LEVELS = [
  { id: 0, name: 'Ground floor', short: 'Ground', key: 'g', ffl: FFL, block: PLOT },
  { id: 1, name: 'First floor', short: 'First', key: 'f', ffl: FFL + WALL_H + SLAB, block: [-3, 0, 28, 49] },   // with the balcony and the stair hall
  { id: 2, name: 'Terrace', short: 'Terrace', key: 't', ffl: FFL + 2 * (WALL_H + SLAB), block: [-3, 0, 28, 49] },   // with the stair room over the stair hall
];
export const ROOF_LEVEL = 2;               // the viewer roofs the indoor rooms from this level up (stair cabin, service room)
export const COURTS = {};

// +X = North, -X = South, +Y = East, -Y = West (east-facing plan)
export const DIR = { '+x': 'North', '-x': 'South', '+y': 'East', '-y': 'West' };

export const GROUPS = ['Arrival', 'Living', 'Kitchen', 'Bedrooms', 'Master Suite', 'Circulation', 'Terrace', 'Garden', 'Farm', 'Food Forest', 'Outbuildings'];

// Lime-white walls (the Chettinad-blue band on outside faces only), blue doors and window frames. Floors mixed by room, all light
// (Dec 17, their words "mixed please, use them all as per need in the rooms"): light vitrified in the living, dining, lobby and
// bedrooms; light granite in the kitchen, pantry, portico and stair; cream oxide in the store; red oxide on the thinnais, the
// veranda and the terrace's stair room; Athangudi at the sit-out and the pooja; anti-skid ceramic in the baths, yard and service room.
const BLUE = 0x1f4f9c;
export const THEME = {
  colors: {
    wallSide: 0xf6f3ea, ceiling: 0xf6f3ea, door: BLUE, plinth: BLUE, stepTop: 0x3a3836,   // black granite treads on the outside steps
    woodDark: 0x5b3a1f, woodMid: 0x8a5a2b, woodLight: 0xc49a6c, cabinet: 0xf3efe6, brass: 0xc9a14a, brassIn: 0xc9a14a,
    leaf: 0x4e7d3c, palmLeaf: 0x6a9a48, trunk: 0x6b4c31, pot: 0xa5532e, soil: 0x6b4a32, tile: 0xb4552f,
    sheet: 0xa8502f,   // the veranda and kitchen-yard roofs in terracotta tile-profile sheets, so they read as Kerala tiles
  },
  floors: { oxide: 0xb5453a, oxideLight: 0xf1e6cf, wet: 0xe4effc, tile: 0xf3efe6, stone: 0xfff1dc, paver: 0xf5c79a, roof: 0xf0a58a, pebble: 0xe8dcc4, lawn: 0x9fd47a, wood: 0xc8935a, deck: 0xb07a4f },
  dado: { h: 3, color: BLUE, outside: true },   // the blue band on outside faces only; plain warm white plaster inside (his ask, Dec 17)
};

// The stair at the front, in front of the kitchen beside the portico (see stairPlan): the compact U that was inside the
// house, moved out, now in its own closed stair hall with a steel main gate off the portico. Made for an older person: 21 risers of 6¼" and treads of 12" a floor, in three short straight
// flights (7, 4 and 7 steps) with a flat landing at each turn, no winders, 3'-6" wide, handrails on both sides. Each floor's
// arrival is a 3'-9" wide flat landing along the whole portico wall, so the walk to the next flight up is as wide as the flights.
export const STAIR = { rooms: ['stairs', 'stair_upper'], riser: 11 / 21, treads: 7, tread: 1 };
// The stair's outline: the block [x0, y0, x1, y1] inside the stair hall's walls, from the kitchen wall's face (x0, y0) to
// the hall's portico wall (x1) and its front wall (y1); the front lane from ya to y1, the lane on the kitchen wall from y0 to yc, the landings and
// the middle flight between x0 and xl, the middle flight from ya down to ya2.
export const OUT = { x0: -2.625, xl: 0.875, x1: 11.625, y0: 37.25, yc: 40.75, ya2: 41.125, ya: 45.125, y1: 48.625, nA: 7, nB: 4, nC: 7 };

export const ROOMS = [
  // ═══════════════════════════ GROUND FLOOR ═══════════════════════════════
  { id: 'sitout', name: 'Sit-out', local: 'முகப்பு', level: 0, group: 'Arrival', outdoor: true, floor: 'athangudi',
    rects: [[12, 37, 28, 42]], label: [19, 40.4], labelW: 5,
    notes: ['Under a flat RCC canopy, in front of the living room: footwear stays here. It runs from the stair hall to the north corner, under the balcony, on one plinth with the stair hall and the portico', 'Athangudi tiles; it opens onto the portico',
      'The main door has a grill safety door outside it, so the house can be aired with the grill locked',
      'Two thinnais, one each side of the main door: red-oxide platforms 1\'-6" high and 3\' deep with a sloped backrest on the house wall'] },
  { id: 'portico', name: 'Portico', local: 'போர்டிகோ', level: 0, group: 'Arrival', outdoor: true, floor: 'stone',
    rects: [[12, 42, 28, 49]], label: [20, 45.6], labelW: 5,
    notes: ['16\' × 7\' at plinth level in front of the sit-out, from the stair hall\'s gate to the north corner of the house, under the balcony: one granite-based pillar at the north corner and a deep beam across the front carry it, no filler pillars in between',
      'Its front lines up with the stair hall\'s front; the beam spans from the stair hall\'s wall to the corner pillar, so the stair hall, the portico and the house make one rectangle with an open front',
      'Outside it, in front, three steps down to the forecourt across its full 16\' width: 6" risers, 15" black granite treads, a steel handrail at each end, a granite apron at the foot',
      'The car and the bikes park in the shed on the forecourt, a few steps north'] },
  { id: 'veranda', name: 'Side Veranda', local: 'தாழ்வாரம்', level: 0, group: 'Arrival', outdoor: true, floor: 'oxide',
    rects: [[-8, 0, -3, 37]], label: [-5.5, 9], labelRot: 90, labelScale: 0.5, labelW: 5,
    notes: ['5\' wide at plinth level down the whole south side, from steps at its front end by the stair (the front stretch across the kitchen is gone: the stair stands there now)',
      'Under a steel-sheet roof on slim steel pipe posts, no RCC canopy or pillars, red-oxide floor: shade for the south wall and a dry way to the kitchen yard and the laundry court',
      'The same steel roof runs on over the kitchen utility yard beside it, so the veranda and the yard are one covered strip',
      'Steps down to the kitchen yard halfway along and to the laundry court path at the back, so the house needs no second door'] },
  { id: 'living', name: 'Living', local: 'வரவேற்பறை', level: 0, group: 'Living', floor: 'tile',
    rects: [[12, 22, 24, 37], [24, 22, 28, 32.5]], label: [18, 29],
    notes: ['The room you enter from the sit-out; open to the dining behind it, so the two read as one hall',
      'About 15\'-6" × 14\'-6" inside with the pooja in its front corner, 3\' deeper since the sit-out, portico and stair hall moved east (their ask, Dec 17)',
      'Windows east and north for the morning light; a sofa facing the TV on the kitchen wall, a rug and a coffee table',
      'The AC over the north window, its outdoor unit on the window\'s sunshade outside; an RCC loft over the TV wall'] },
  { id: 'pooja', name: 'Pooja', local: 'பூஜை', level: 0, group: 'Living', floor: 'athangudi',
    rects: [[24, 32.5, 28, 37]], label: [26, 34.8], labelScale: 0.6,
    notes: ['North-east corner (Ishanya), off the living room; a granite shelf on the east wall, facing west',
      'A small east window high up for the morning sun'] },
  { id: 'dining', name: 'Dining', local: 'சாப்பாட்டு அறை', level: 0, group: 'Living', floor: 'tile',
    rects: [[6.5, 16, 28, 22]], label: [24.5, 17.2],
    notes: ['The middle of the house, open to the living: no bedroom opens off it any more, they open off a lobby behind a door',
      'Its south-west corner opens into the kitchen through a 3\'-9" wide arch, and the bedroom lobby\'s door is beside it, out of sight of the main door',
      'A six-seat table across the dining and the living under the hall beam, a sideboard; an RCC loft on the lobby wall'] },
  { id: 'bed_lobby', name: 'Bedroom Lobby', level: 0, group: 'Bedrooms', floor: 'tile',
    rects: [[6.5, 12, 22, 16]], label: [17, 14], labelScale: 0.5, labelW: 5,
    notes: ['A 3\'-6" clear lobby behind its own door, so the bedrooms and the bath never open onto the living or the dining: Bedroom 1, the common bath and the store room open off its sides, and it runs straight on to Bedroom 2\'s door at its far end',
      'Its door is in the dining\'s quiet corner by the kitchen arch, out of sight of the main door; a low night light along the floor for the walk to the bath',
      'An RCC loft along the bedroom wall over the doors'] },
  { id: 'kitchen', name: 'Kitchen', local: 'சமையலறை', level: 0, group: 'Kitchen', floor: 'stone',
    rects: [[-3, 22, 12, 37]], label: [5.5, 28.9],
    notes: ['South-east corner (Agni, Vastu): 15\' × 15\' since the front moved 3\' east (Dec 17), joined with the old pantry space so it is a big kitchen with a walk-in pantry opening off it',
      'A modular kitchen: granite counter along the east wall and a long return on the south wall, the steel sink under the east window, a tall unit and the fridge on the living wall',
      'The LPG hob under a chimney and the biogas hob, wall cabinets, a fridge, a microwave, a dishwasher under the counter, an RO purifier, mixie and wet grinder',
      'One wide arch (3\'-9") from the dining, no door to swing; the kitchen yard is reached by the side veranda',
      'An RCC loft over the fridge and the tall unit on the living wall'] },
  { id: 'kitchen_yard', name: 'Kitchen Utility Yard', local: 'பாத்திரம் கழுவும் இடம்', level: 0, group: 'Kitchen', outdoor: true, grade: true, floor: 'wet',
    rects: [[-14.6, 18, -8, 34]], label: [-11.3, 22.5], labelRot: 90, labelScale: 0.6,
    notes: ['The Compact Duplex Lite\'s kitchen yard, beside the side veranda: three steps down from the veranda, no door into the kitchen',
      'Dish sink and cleaning trough under the side veranda\'s steel-sheet roof, which runs on over the whole yard; grinding stone, vessel rack',
      'A terracotta jali and a planter close the street side; the gas cylinders in a locked cage against the veranda, piped under it to the hob',
      'Its water goes through the grease trap to the banana pit in the kitchen garden'] },
  { id: 'laundry_court', name: 'Laundry Court', local: 'துணி துவைக்கும் இடம்', level: 0, group: 'Kitchen', outdoor: true, grade: true, floor: 'paver',
    rects: [[1.7, -12, 26.3, -0.375]], label: [22, -10.6], labelScale: 0.6,
    notes: ['The Lite\'s laundry court, straight behind the house: the washing stone and its tank under a lean-to on the back wall behind the baths',
      'A bucket rack, clothes lines in the afternoon sun, low walls on the garden side with a gap for the path',
      'Reached by the side veranda\'s back steps and a short paved path (the house keeps one outside door)',
      'Washing water goes to a soak trench by the neem and the palms, not the septic tank'] },
  { id: 'stairs', name: 'Stair Hall', local: 'மாடிப்படி', level: 0, group: 'Arrival', stair: true, floor: 'stone',
    rects: [[-3, 37, 12, 49]], label: [4.6, 43.2], labelScale: 0.5, labelW: 5,
    notes: ['A closed stair hall in front of the kitchen beside the portico, the way Indian houses build the stair at the front, but walled on all sides: inside the house\'s south wall line and level with the portico\'s front, on the same plinth, so the house, the stair hall and the portico make one rectangle',
      'Its own main gate: a 3\' steel door with a lock off the portico; inside, the compact U: 7 steps south along the front, a flat landing, 4 steps west, a flat landing, 7 steps north along the kitchen wall to the first-floor landing',
      'Every step a full 12" granite tread with a 6¼" riser, no winders, 3\'-6" wide, steel rails on both sides, a light at the foot and every landing',
      'Jali windows with grills on the south wall on both floors for air; on the front, one tall glass window up all three floors (12 mm toughened laminated solar-control glass, a top-hung vent and a steel guard bar on each floor); the kitchen\'s east window borrows light from the hall',
      'A cupboard for garden tools under the first landing',
      'UPS room in the middle of the U, under the stair\'s well: a closed 6\' × 4\' RCC room built like a bunker (6" RCC walls and roof, a steel fire door off the stair foot, no window, a vent to the hall, a smoke detector), for the solar inverter, its battery and the main changeover: cool, dry, locked and safe from fire and theft'] },
  { id: 'store', name: 'Store Room', level: 0, group: 'Kitchen', floor: 'oxideLight',
    rects: [[-3, 12, 6.5, 17]], label: [1.75, 14.6], labelScale: 0.5,
    notes: ['A lockable store for valuables, luggage, the gas spare and the tool box while the house is shut',
      'Steel shelves on two walls and an RCC loft over the door; its door off the bedroom lobby (9\'-6" × 5\', smaller than before so the kitchen could grow)'] },
  { id: 'pantry', name: 'Pantry', level: 0, group: 'Kitchen', floor: 'stone',
    rects: [[-3, 17, 6.5, 22]], label: [1.75, 19.4], labelScale: 0.5,
    notes: ['A walk-in pantry opening off the kitchen through a 3\' arch, no door: rice, dal, oil and pickles, the spare appliances, a deep freezer later',
      'A small high window on the south wall; an RCC loft along the store room wall'] },
  { id: 'master_bed', name: 'Bedroom 1', local: 'படுக்கை அறை', level: 0, group: 'Bedrooms', floor: 'tile',
    rects: [[-3, 0, 12, 12]], label: [4.5, 6.6],
    notes: ['South-west (Nairutya, Vastu): head to the south wall; the master suite is upstairs now, so this is the ground-floor bedroom',
      'Windows west and south behind grills and mesh; a queen bed, a 6\' wardrobe on the bath wall, an RCC loft over the door wall',
      'The AC on the west wall, its outdoor unit on the sunshade over the west window'] },
  { id: 'common_bath', name: 'Common Bath', level: 0, group: 'Bedrooms', floor: 'wet',
    rects: [[12, 0, 18.5, 12]], label: [15.25, 8.2], labelScale: 0.55,
    notes: ['The one bathroom on the ground floor, off the bedroom lobby, for everyone: 6\' × 11\'-4" inside, with care for elders built in',
      'Laid out in one line on the wet wall, dry to wet: the basin by the door, then the WC, then the level shower under the window, so wet feet never cross the dry floor; the WC and the basin sit exactly under the master bath\'s, so every pipe drops straight down to one stack',
      'A 3\' door that opens out into the lobby with no step at the threshold, so a fallen person never blocks it; a walk-in shower with a linear drain, no curb and no glass, a curtain on a track, a fold-down seat; grab bars in the shower, beside the WC and at the basin',
      'Anti-skid tiles, a comfort-height WC, lever taps, a low night light and a call bell that rings in the living hall; the geyser high on the wet wall; a towel rail opposite the shower',
      'High west window over the shower; exhaust fan ducted up to the terrace; a shallow RCC loft over the door for buckets and spares'] },
  { id: 'bed2', name: 'Bedroom 2', local: 'படுக்கை அறை', level: 0, group: 'Bedrooms', floor: 'tile',
    rects: [[18.5, 0, 28, 12], [22, 12, 28, 16]], label: [23.2, 6.6],
    notes: ['North-west (Vayavya): for parents or guests', 'Bigger now: it takes the dining\'s old corner as a 6\' × 4\' dressing bay, entered from the end of the bedroom lobby; a 5\'-6" wardrobe on the north wall in the bay, a queen bed, an RCC loft over the wardrobe',
      'Windows west and north',
      'The AC over the north window, its outdoor unit on the window\'s sunshade'] },

  // ═══════════════════════════ FIRST FLOOR: THE MASTER SUITE ═══════════════════════════════
  { id: 'master_suite', name: 'Master Bedroom', local: 'படுக்கை அறை', level: 1, group: 'Master Suite', floor: 'tile',
    rects: [[12, 12, 25, 37], [25, 12, 28, 27.5]], label: [20, 30.1],
    notes: ['16\' × 22\' over the dining and the living, its door at the far end of the projector room beside the work space door, away from the stair: a king bed with its head to the south wall (Vastu), the TV unit with storage on the north wall',
      'A window seat inside the north wall, not built out; a window east over the balcony (the balcony\'s one door is from the stair hall)',
      'The AC over the north window, its outdoor unit on that window\'s sunshade; an RCC loft on the walk-in wall',
      'The walk-in wardrobe is the only way to the bath, so the wardrobe sits between the bedroom and the bathroom'] },
  { id: 'bay', name: 'Window Seat', level: 1, group: 'Master Suite', floor: 'tile',
    rects: [[25, 27.5, 28, 37]], label: [26.4, 29.6], labelRot: 90, labelScale: 0.4, labelW: 5,
    notes: ['Inside the bedroom, within the wall line (nothing sticks out of the house): a 7\' wide low window on the north wall over a cushioned seat',
      'For reading in the soft north light; drawers under the seat'] },
  { id: 'walkin', name: 'Walk-in Wardrobe', level: 1, group: 'Master Suite', floor: 'tile',
    rects: [[18.5, 0, 28, 12]], label: [23.5, 6.2], labelScale: 0.55,
    notes: ['Between the bedroom and the bath: full-height wardrobes on two walls, a full-length mirror and a dressing console',
      'A high west window for light; RCC lofts over the wardrobes; over bedroom 2'] },
  { id: 'suite_bath', name: 'Master Bath', level: 1, group: 'Master Suite', floor: 'wet',
    rects: [[12, 0, 18.5, 12]], label: [15.25, 6.6], labelScale: 0.55,
    notes: ['6\' × 11\'-3" inside, entered at its dry end from the walk-in wardrobe: everything in one line on the wet wall, dry to wet, the double vanity with mirrors by the door, then the WC, then behind a frameless glass screen a rain shower and the bathtub under the window',
      'Over the ground floor\'s common bath and lined up with it, WC over WC and basin over basin, on the same soil stack; its walls stand right on the common bath\'s walls below',
      'A linear drain at the glass screen keeps the dry end dry; solar hot water with a geyser over the wet zone for cloudy days; a towel rail at the screen\'s opening; a high window and an exhaust fan; a shallow loft over the door'] },
  { id: 'study', name: 'Work Space', level: 1, group: 'Master Suite', floor: 'tile',
    rects: [[-3, 0, 12, 12]], label: [4.5, 7.6],
    notes: ['Over bedroom 1, its own door off the projector room: two desks, each with a computer, for two people working at once',
      'The desk under the west window; the second desk on the bath wall with a two-monitor setup and the PS5, a gaming chair at it',
      'A bookshelf, a printer, a reading chair by the south window, an RCC loft over the door wall; data and UPS sockets at both desks',
      'The AC over the south window, its outdoor unit on that window\'s sunshade'] },
  { id: 'stair_upper', name: 'Stair Hall', local: 'மாடிப்படி', level: 1, group: 'Circulation', stair: true, floor: 'stone',
    rects: [[-3, 37, 12, 49]], floorRects: [], label: [4.6, 43.2], labelScale: 0.5, labelW: 5,
    notes: ['The stair arrives on a 3\'-9" wide flat landing that runs the whole length of the portico wall: a door into the projector room, a door out onto the balcony (the balcony\'s only door), and at its far end the foot of the flight up; both doors lock',
      'The same easy U goes on up to the terrace over the first one, inside the same walls: 7, 4 and 7 steps of 6¼" by 12", two flat landings, 3\'-6" wide, rails on both sides, so nobody squeezes past the well to get up'] },
  { id: 'lounge', name: 'Projector Room', level: 1, group: 'Master Suite', floor: 'tile',
    rects: [[-3, 12, 12, 37]], label: [2.6, 28.9], labelScale: 0.6,
    notes: ['The lounge and the library as one open room over the kitchen, the store, the pantry and the dining\'s corner: no wall between them, entered straight from the stair hall\'s landing; at its far end, side by side, the doors to the work space and the master bedroom',
      'A 100" screen on the work space wall with a low console, a soundbar and two tower speakers under it: no TV standing in the room; the projector on the ceiling about 8\' back, over a three-seat sofa facing the screen',
      'The library end past the sofa: bookshelves along the stair-hall wall, a reading chair and a lamp, the tea and coffee counter with a sink under the south window',
      'Blackout curtains on both south windows and dimmable lights, so it can be dark at noon; one 1.5 t AC over the tea-counter window, its outdoor unit on that window\'s sunshade (no ceiling fan across the projector\'s beam); an RCC loft over the stair-hall wall'] },
  { id: 'balcony', name: 'Balcony', local: 'மாடம்', level: 1, group: 'Master Suite', outdoor: true, floor: 'deck',
    rects: [[12, 37, 28, 49]], label: [20, 47.2], labelW: 5,
    notes: ['16\' × 12\' on the portico\'s roof, facing east for the morning sun; its one door is from the stair hall\'s landing at its south end (the master bedroom has a window onto it, no door)', 'Roofed by the service room above, on a pillar at its north front corner over the portico\'s: shade and rain cover; two chairs and a small table, plants; 4\' parapet'] },

  // ═══════════════════════════ TERRACE ═══════════════════════════════
  { id: 'stair_roof', name: 'Stair Room', level: 2, group: 'Terrace', floor: 'oxide', floorRects: [],
    rects: [[-3, 37, 12, 49]], label: [4.6, 43.2], labelScale: 0.5, labelW: 5,
    notes: ['The top of the stair hall where it arrives on the terrace, with a lockable door out onto the terrace and two windows',
      'One block with the service room beside it, a door between; its roof covers the whole stair below it and carries solar panels'] },
  { id: 'service_room', name: 'Service Room', level: 2, group: 'Terrace', floor: 'wet',
    rects: [[12, 37, 28, 49]], label: [20, 44.6],
    notes: ['16\' × 12\' over the balcony, joined to the stair room on its south side as one 31\' × 12\' block across the front of the terrace; a door from the stair room\'s landing and a door off the terrace',
      'The washing machine and a sink on the terrace wall, drying lines for rainy days, storage shelves and an RCC loft; the solar inverter and its battery are down in the UPS room under the stair',
      'The block\'s roof carries the 1,500 L water tank at its north end and three rows of solar panels south of it; a steel ladder up from the terrace and a 3\'-6" steel railing all round the roof, so panel cleaning is safe (a solid wall there would shade the panels)',
      'Jali windows north and east, so wet clothes dry with the doors locked'] },
  { id: 'terrace', name: 'Open Terrace', level: 2, group: 'Terrace', outdoor: true, floor: 'roof',
    rects: [[-3, 0, 28, 37]], label: [18, 16],
    notes: ['The family terrace: a solid 4\' safety parapet all round (raised from 3\'-6"), no gaps, nothing to climb on beside it; weathering tiles falling to four rain-water outlets',
      'A 14\' × 12\' pergola in the north half with an oonjal swing and a six-seat table: tea in the evening, dinners under the moon, festivals with the family',
      'A barbecue and tea counter with a sink against the service room wall (water and a socket are right there), raised planters along the west parapet for herbs and flowers on drip',
      'An open deck in the south half for the children to play, yoga at sunrise and stargazing at night; the 200 L solar water heater in the back corner; no AC units up here any more'] },
];

// ═══════════════════════════ THE FARM AND ITS OUTBUILDINGS (FARM-PLAN.md) ═══════════════════════════
// Every room below is outside the house (outer: true): the services, the budget and the checks keep them apart.
// Sheds are open-fronted under tiled lean-to roofs (outdoor rooms with their fittings below); only the feed store and the
// gate building (the shop, a common bathroom, the utility room and the worker's home) are closed rooms, each building
// under its own flat roof. The dog has its own kennel beside the drive, apart from the worker's home.
const FARM_ROOMS = [
  // garden
  { id: 'kitchen_garden', name: 'Kitchen Garden', local: 'வீட்டுத் தோட்டம்', group: 'Garden', outdoor: true, grade: true, floor: 'lawn',
    rects: [[-17.6, -12, -14.6, 46], [-14.6, -12, -8, 18], [-8, -12, -3, 0], [-14.6, 34, -8, 46]], label: [-13.5, 1], labelRot: 90, labelScale: 0.7,
    notes: ['The kitchen side of the plot (south, Agni): vegetable beds, curry leaf, lemon and drumstick, bananas on the kitchen\'s grey water',
      'Drying platform for chillies, vadam and grain; a firewood adupu for big vessels; a compost bin',
      'A paved path from the side veranda\'s back steps round to the laundry court'] },
  { id: 'parking', name: 'Car & Bike Shed', local: 'வாகன நிறுத்தம்', group: 'Arrival', outdoor: true, grade: true, floor: 'paver',
    rects: [[28.5, 50, 44.5, 69]], label: [31.6, 51.8], labelScale: 0.5,
    notes: ['16\' × 19\' on the forecourt, open on all sides under a clay-tile roof on steel posts, beside the portico steps',
      'Room for one car (nose to the gate, so it drives straight out) and, beside it, two scooters and the children\'s cycles',
      'A light and a weatherproof socket on the farm board, so it stays lit when the house is locked up'] },
  { id: 'play_area', name: "Children's Play Area", local: 'விளையாட்டு இடம்', group: 'Garden', outdoor: true, grade: true, floor: 'soft',
    rects: [[-8, 54, 8, 74]], label: [0, 65.5], labelScale: 0.7,
    notes: ['South-east of the portico, in sight of the kitchen window and the portico, far from the animals and off the drive',
      'Sandpit, swing, slide and see-saw on rubber tiles; a hedge on the forecourt side'] },
  // the animal yard in the north-west (Vayavya), behind the fodder plot
  { id: 'cow_shed', name: 'Cow Shed', local: 'மாட்டுக் கொட்டகை', group: 'Farm', outdoor: true, grade: true, floor: 'stone',
    rects: [[71, -30, 85, -18]], label: [74, -24], labelScale: 0.6,
    notes: ['One native cow (a local breed) and her calf: 14\' × 12\' under a tiled lean-to, open to the paddock on the south, the compound wall at the back',
      'Long side east–west to keep the sun out; a concrete manger along the north wall, the floor falling to a dung channel, a calf corner by the feed store',
      'Dung goes by barrow to the biogas plant\'s inlet at the paddock fence; the wash water to the paddock\'s soak',
      'Automatic drinking bowls for the cow and the calf off the shed tank; a fan and a misting line that the farm controller switches on above 32°C; a camera on the feed store wall'] },
  { id: 'paddock', name: 'Paddock', local: 'மாட்டுத் தொழுவம்', group: 'Farm', outdoor: true, grade: true, floor: 'pebble',
    rects: [[57, -30, 71, -18]], label: [64, -21], labelScale: 0.55,
    notes: ['The cow\'s open yard, 14\' × 12\', fenced, with a water trough and a gate to the passage', 'The biogas plant stands just outside its south fence'] },
  { id: 'feed_store', name: 'Feed Store', local: 'தீவன அறை', group: 'Farm', annex: 'farm', outer: true, floor: 'oxide',
    rects: [[71, -18, 85, -10]], label: [78, -14.4], labelScale: 0.55,
    notes: ['Between the cow shed and the goat shed: concentrate and bran in bins, baled straw, the chaff cutter, milk cans',
      'The 500 L shed tank stands on its roof and feeds the troughs and the wash tap',
      'The farm controller (an ESP32 in a box on the wall): the tank levels and the pumps, the four drip valves and their soil sensors, the coop door, the shed fan and mister; phone alerts over Wi-Fi'] },
  { id: 'goat_shed', name: 'Goat Shed', local: 'ஆட்டுக் கொட்டகை', group: 'Farm', outdoor: true, grade: true, floor: 'stone',
    rects: [[71, -10, 85, 0]], label: [73.4, -5], labelScale: 0.55,
    notes: ['Three does and their kids on a slatted deck 3\' off the ground (dry feet, droppings fall through), a ramp down to the run, an automatic drinking bowl on the deck',
      'Under a tiled lean-to, the compound wall at the back'] },
  { id: 'goat_run', name: 'Goat Run', group: 'Farm', outdoor: true, grade: true, floor: 'pebble',
    rects: [[57, -10, 71, 0]], label: [62.5, -8.6], labelScale: 0.5,
    notes: ['14\' × 10\' fenced run in front of the goat shed with a trough; the goats browse the fodder trees\' cuttings here'] },
  { id: 'hen_run', name: 'Hen Run', local: 'கோழிப் பண்ணை', group: 'Farm', outdoor: true, grade: true, floor: 'pebble',
    rects: [[57, 0, 85, 6]], label: [66, 5.2], labelScale: 0.45,
    notes: ['Ten country hens and a rooster: a raised coop with nest boxes at the north end, the run fenced along the fodder plot',
      'Let out into the fodder plot and the orchard in the evening under watch',
      'An automatic coop door opens at first light and shuts at dusk; a hanging feeder and nipple drinkers hold a few days\' feed and water'] },
  { id: 'fodder_plot', name: 'Fodder Plot', local: 'தீவனப் புல்', group: 'Farm', outdoor: true, grade: true, floor: 'lawn',
    rects: [[57, 6, 85, 84], [57, 84, 63, 90], [69, 84, 85, 90]], label: [70, 48], labelRot: 90, labelScale: 0.8,
    notes: ['Four beds of CO-5 Napier grass on drip, about 1,400 sq.ft (the two west beds stop short of the kinaru), and two more on the north lawn: about half the animals\' green fodder (FARM-PLAN.md section 4)',
      'Fodder trees along the north wall (agathi, subabul, gliricidia), cut back for leaf; two bee boxes in the corner'] },
  { id: 'kinaru_pumpset', name: 'Pumpset Room', local: 'மோட்டார் அறை', group: 'Farm', annex: 'kinaru', outer: true, floor: 'oxide',
    rects: [[63, 84, 69, 90]], label: [66, 87.6], labelScale: 0.35,
    notes: ['A small closed room beside the kinaru: the 1 HP pumpset on its plinth, its starter with a dry-run cut-out, a light; a steel door facing the thanni thotti',
      'Its pipe goes over the well\'s parapet into the water; it fills the sump just behind the room and the thanni thotti beside it'] },
  { id: 'kennel', name: 'Dog Kennel', local: 'நாய் கூண்டு', group: 'Farm', outdoor: true, grade: true, floor: 'stone',
    rects: [[28.5, 76, 34.5, 84]], label: [31.5, 80.6], labelScale: 0.4,
    notes: ['The dog\'s own kennel beside the drive, between the car shed and the gate, well apart from the worker\'s home: 6\' × 8\' under a tiled lean-to, open to the drive',
      'A raised bed and a water bowl; it sees the gate and the portico by day and is let loose in the compound at night'] },
  { id: 'compost_shed', name: 'Compost Shed', local: 'மண்புழு உரம்', group: 'Farm', outdoor: true, grade: true, floor: 'stone',
    rects: [[31, -29, 43, -20]], label: [37, -21.2], labelScale: 0.5,
    notes: ['Two vermicompost beds under a lean-to on the west wall, fed with the biogas slurry, the goat and hen droppings and the garden waste',
      'The compost goes to the fodder beds, the kitchen garden and the trees; the surplus is sold'] },
  // outbuildings, kept modest
  // one gate building on the street south of the gate (from the gate: the shop, a common bathroom, the utility room, the
  // worker's home), its outer wall on the compound wall line under one flat roof. No separate pump room: both pumps are
  // submersible (one in the borewell, one in the sump), so only their starters need a room, and they share this one.
  { id: 'shop', name: 'Farm Shop', local: 'கடை', group: 'Outbuildings', annex: 'gatehouse', outer: true, floor: 'tile',
    rects: [[26.5, 98, 35.5, 110], [21.5, 105, 26.5, 110]], label: [31, 104.4], labelScale: 0.55,
    notes: ['First in the gate building, beside the gate: a street window sells the farm\'s milk, curd, eggs, vegetables and compost', 'Stocked from the compound side; a fridge point for the milk and eggs, a small store behind the common bathroom'] },
  { id: 'gate_bath', name: 'Common Bathroom', group: 'Outbuildings', annex: 'gatehouse', outer: true, floor: 'wet',
    rects: [[21.5, 98, 26.5, 105]], label: [24, 101.4], labelScale: 0.4,
    notes: ['5\' × 7\' for visitors, the milk buyers and anyone working on the farm: WC, basin, a grab bar, a 3\' door that opens out', 'Its door on the compound side with a short ramp, never on the street; water from the worker\'s tank, to the worker\'s septic tank'] },
  { id: 'utility_room', name: 'Utility Room', local: 'மின் அறை', group: 'Outbuildings', annex: 'gatehouse', outer: true, floor: 'tile',
    rects: [[14.5, 98, 21.5, 110]], label: [18, 104.6], labelScale: 0.45,
    notes: ['In the gate building, where the dog shed was: the farm board, the borewell and sump pump starters with their dry-run cut-outs, the farm controller\'s relay node, the farm earth', 'A lockable door to the compound, a high jali to the street for air; shelves for the shop\'s spare stock and the farm\'s tools'] },
  { id: 'worker_room', name: 'Worker\'s Room', group: 'Outbuildings', annex: 'gatehouse', outer: true, floor: 'tile',
    rects: [[3.5, 98, 14.5, 110]], label: [9, 104.6], labelScale: 0.6,
    notes: ['The worker\'s home at the end of the gate building: an 11\' × 12\' room, a kitchen and a bath, a 500 L tank on the roof', 'Near the gate and the street, its own septic tank by the street where a desludging truck can reach it'] },
  { id: 'worker_kitchen', name: 'Kitchen', group: 'Outbuildings', annex: 'gatehouse', outer: true, floor: 'tile',
    rects: [[-3.5, 98, 3.5, 104]], label: [0, 101.6], labelScale: 0.45 },
  { id: 'worker_bath', name: 'Bath', group: 'Outbuildings', annex: 'gatehouse', outer: true, floor: 'wet',
    rects: [[-3.5, 104, 3.5, 110]], label: [0.6, 106.4], labelScale: 0.45 },
].map(r => ({ level: 0, outer: true, ...r }));
ROOMS.push(...FARM_ROOMS);

// =============================================================================
// SECOND HOME — THE 2-ACRE EXTENSION (Dec 22; their words: "just use the same first home, just we are adding the more
// live stocks places and food forests. More cows, goat and ducks and chickens, bees. Use all old please. Just enhance,
// duplicate the first home and extend.")
// Everything above is the First Home as it stands, on the same coordinates, now the south-west corner (Nairutya) of a
// 264' (N–S) × 330' (E–W) plot with roads on the north and east. Its old 33-cent plot line is a farm fence now (FENCE
// below), with its old gate as the home gate. Below: the business farm on the rest of the land. Animal numbers, yields
// and prices are planning estimates (PLAN.md), not sourced figures.
// =============================================================================
export const HOME = [-18, -30, 85, 110];          // the First Home's own plot, kept as the home compound inside a fence
export const HOME_GATE = { a: 36, b: 52 };        // its old main gate, now the gate from the farm drive into the home compound
export const EXTRA_GATES = [
  { axis: 'v', c: 246, a: 90, b: 106, name: 'Farm gate', why: 'north wall, Bhallata pada (4th of 9 from the west): tractors, fodder, feed and milk pick-up never pass the house' },
];
// whole-plot vastu padas: 9 per wall, the east wall counted from its north end, the north wall from its west end
export const padaOf = (axis, t) => axis === 'h' ? Math.floor((PLOT[2] - t) / ((PLOT[2] - PLOT[0]) / 9)) + 1 : Math.floor((t - PLOT[1]) / ((PLOT[3] - PLOT[1]) / 9)) + 1;

// Internal roads [x0, y0, x1, y1, finish]: the main drive from the main gate, the home approach past the home gate, the
// farm road from the farm gate, the lane through the fodder, the animal yard's service path and the poultry path.
export const ROADS = [
  { id: 'drive', name: 'Main drive', rect: [137, 126, 151, 299.6], finish: 'paver', w: 14 },
  { id: 'approach', name: 'Home approach', rect: [-10, 112, 151, 126], finish: 'paver', w: 14 },
  { id: 'junction', name: 'Junction', rect: [137, 91, 151, 112], finish: 'paver', w: 14 },
  { id: 'farm_road', name: 'Farm road', rect: [151, 91, 245.6, 105], finish: 'sand', w: 14 },
  { id: 'fodder_lane', name: 'Fodder lane', rect: [137, 20, 151, 91], finish: 'sand', w: 14 },
  { id: 'yard_path', name: 'Animal yard path', rect: [194, -26, 204, 91], finish: 'sand', w: 10 },
  { id: 'poultry_path', name: 'Poultry path', rect: [118, 14, 194, 20], finish: 'sand', w: 6 },
  { id: 'home_link', name: 'Home gate apron', rect: [36, 109.6, 52, 112], finish: 'paver', w: 16 },
];

// What the farm keeps (my planning numbers): the First Home's home animals stay as they were in the home compound
// (1 cow and her calf, 3 does, 10 hens, the dog, 2 bee boxes); the business herd below is extra.
export const HERD = {
  cows: { n: 4, young: 3, shed: 'dairy_shed', perHead: 40, why: 'native or native-cross milking cows; 3 in milk at a time' },
  goats: { n: 13, young: 15, shed: 'goat_shed2', perHead: 12, why: '12 does and a buck on a slatted deck; kids sold at 6–9 months' },
  chickens: { n: 50, shed: 'chicken_house', perHead: 3, run: 'chicken_run', runPerHead: 20, why: 'country chickens (nattu kozhi) for eggs and birds' },
  ducks: { n: 25, shed: 'duck_house', perHead: 4, why: 'egg ducks with the pond to swim in' },
  bees: { indian: 30, stingless: 10, why: 'Indian bee boxes in the apiary, stingless bee boxes on posts by the food forest edge' },
};

const FARM2_ROOMS = [
  // the dairy in the north-west (Vayavya): shed on the north wall, paddock in front, the dairy store, the hay shed
  { id: 'dairy_shed', name: 'Dairy Cow Shed', local: 'மாட்டுக் கொட்டகை', group: 'Farm', outdoor: true, grade: true, floor: 'stone',
    rects: [[232, -26, 246, 22]], label: [236, -2], labelScale: 0.9,
    notes: ['The business herd: 4 cows and their young stock, 14\' × 48\' under a tiled lean-to on the north wall, open to the paddock on the south (about 45 sq.ft a head with the calves)',
      'Long side east–west to keep the sun out; a concrete manger along the north wall, the floor falling to a dung channel that runs to the biogas plant',
      'Drinking bowls along the manger, two fans and a misting line on the farm controller, a camera'] },
  { id: 'dairy_paddock', name: 'Cow Paddock', local: 'மாட்டுத் தொழுவம்', group: 'Farm', outdoor: true, grade: true, floor: 'pebble',
    rects: [[204, -26, 232, 22]], label: [216, -2], labelScale: 0.9,
    notes: ['28\' × 48\' fenced yard in front of the shed, a water trough, a gate to the animal yard path', 'Two neem trees for shade, in tree guards'] },
  { id: 'dairy_store', name: 'Dairy Store', local: 'பால் அறை', group: 'Farm', annex: 'dairy', outer: true, floor: 'oxide',
    rects: [[232, 22, 246, 38]], label: [239, 30], labelScale: 0.6,
    notes: ['Feed bins, the chaff cutter, a milk-can rack and a sink for washing the cans; a 2,000 L tank on a stand beside it for the troughs, filled from the rain tank first and the farm borewell second',
      'A two-burner biogas stove for hot water to wash the cans and the udders',
      'A second farm controller node for the dairy and goat sheds'] },
  { id: 'hay_shed', name: 'Hay, Straw & Silage Shed', local: 'வைக்கோல் கொட்டகை', group: 'Farm', outdoor: true, grade: true, floor: 'stone',
    rects: [[206, 26, 226, 42]], label: [216, 34], labelScale: 0.6,
    notes: ['Bought paddy straw for the dry season (the plot grows about a quarter to two-fifths of the green fodder; the rest is bought, PLAN.md)',
      'Silage bags beside the straw: about 3 t a season of Napier or maize, cut or bought cheap in the monsoon, chopped on the chaff cutter, packed and sealed, fed in the dry months (my planning figure: 10 kg a cow a day for about two months)'] },
  { id: 'biogas_yard', name: 'Biogas & Compost Yard', local: 'எரிவாயு', group: 'Farm', outdoor: true, grade: true, floor: 'pebble',
    rects: [[176, -26, 194, 14]], label: [185, 11], labelScale: 0.6,
    notes: ['A 3 m³ fixed-dome (Deenbandhu) biogas plant on the dairy\'s dung: about 50–75 kg a day, and the usual figure is 50 kg a day for a 2 m³ plant, 75 kg for a 3 m³ one; the gas to the dairy store\'s stove',
      'Its slurry to three vermicompost beds under a lean-to; compost for the fodder and the food forest, the surplus sold'] },
  { id: 'azolla_beds', name: 'Azolla Beds', local: 'அசோலா', group: 'Farm', outdoor: true, grade: true, floor: 'pebble',
    rects: [[177, 22, 193, 56]], label: [185, 38], labelRot: 90, labelScale: 0.5,
    notes: ['Eight shallow beds, 2 m × 2 m × 20 cm, lined, under a 50% shade net, beside the animal yard path; topped up from the rain tank',
      'A protein top-up for the cows, goats and poultry, not a fodder replacement: sources give 0.5–2 kg a bed a day, so about 4–8 kg a day here; 1.5–2 kg a cow a day is the usual feeding rate'] },
  // goats beside the dairy, by the farm gate
  { id: 'goat_shed2', name: 'Goat Shed', local: 'ஆட்டுக் கொட்டகை', group: 'Farm', outdoor: true, grade: true, floor: 'stone',
    rects: [[232, 42, 246, 82]], label: [235, 62], labelScale: 0.8,
    notes: ['12 does and a buck on two slatted decks 3\' up, about 12 sq.ft a head, kids alongside; a ramp down to the run', 'Under a tiled lean-to on the north wall',
      'The roof\'s rain, with the dairy shed\'s, the dairy store\'s and the hay shed\'s, goes by gutters and first-flush filters to a 20,000 L rain tank beside the goat shed; the tank feeds the dairy tank and the troughs, and its overflow runs in a buried pipe to the farm pond'] },
  { id: 'goat_run2', name: 'Goat Run', group: 'Farm', outdoor: true, grade: true, floor: 'pebble',
    rects: [[206, 46, 232, 82]], label: [219, 64], labelScale: 0.8,
    notes: ['26\' × 36\' fenced run with a trough; cut fodder-tree leaf is fed here', 'A neem tree for shade, in a tree guard'] },
  // poultry west of the yard, well away from the house, the well and the bees
  { id: 'chicken_house', name: 'Country Chicken House', local: 'நாட்டுக் கோழி', group: 'Farm', outdoor: true, grade: true, floor: 'stone',
    rects: [[152, -26, 170, -8]], label: [161, -12], labelScale: 0.55,
    notes: ['50 country chickens: three night coops with nest boxes under an 18\' × 18\' lean-to, automatic coop doors, feeders and nipple drinkers'] },
  { id: 'chicken_run', name: 'Chicken Run', group: 'Farm', outdoor: true, grade: true, floor: 'pebble',
    rects: [[120, -26, 152, 14], [152, -8, 170, 14]], label: [136, -6], labelScale: 0.8,
    notes: ['Fenced run of about 1,700 sq.ft (about 34 sq.ft a bird); let out into the west orchard under watch', 'Three mulberry trees for shade; the hens eat the fallen fruit'] },
  // ducks on the farm pond in the north-east (water in Ishanya)
  { id: 'duck_house', name: 'Duck House', local: 'வாத்து', group: 'Farm', outdoor: true, grade: true, floor: 'stone',
    rects: [[192, 216, 206, 230]], label: [199, 223], labelScale: 0.5,
    notes: ['25 egg ducks: a 14\' × 14\' lean-to with straw nests, shut in at night', 'Its roof\'s gutter spills straight into the pond'] },
  { id: 'duck_run', name: 'Duck Run', group: 'Farm', outdoor: true, grade: true, floor: 'pebble',
    rects: [[206, 216, 236, 232]], label: [221, 224], labelScale: 0.5,
    notes: ['Fenced run from the duck house down to the pond\'s edge', 'Three banana clumps along its west fence for shade (low planting: the north-east stays low)'] },
  { id: 'farm_pond', name: 'Farm Pond', local: 'பண்ணைக் குட்டை', group: 'Farm', outdoor: true, grade: true, floor: 'lawn',
    rects: [[186, 232, 240, 296]], label: [190, 264], labelRot: 90, labelScale: 0.8,
    notes: ['Lined pond about 46\' × 56\' × 8\' deep on an earth bund, filled by rain and the farm borewell in the north-east corner',
      'The ducks swim on it; fish (rohu, catla) can share it; it waters the fodder and the food forest in the dry months'] },
  // fodder
  { id: 'fodder_n', name: 'Fodder Field', local: 'தீவனப் புல்', group: 'Farm', outdoor: true, grade: true, floor: 'lawn',
    rects: [[160, 112, 244, 214]], label: [202, 163], labelScale: 1.2,
    notes: ['CO-5 Napier grass in beds on drip, with fodder trees (agathi, subabul, gliricidia) along the north wall'] },
  { id: 'fodder_w', name: 'Fodder Beds', group: 'Farm', outdoor: true, grade: true, floor: 'lawn',
    rects: [[90, 20, 137, 86], [151, 20, 176, 86]], label: [113, 53], labelScale: 0.9,
    notes: ['More Napier and fodder maize beds on drip either side of the fodder lane'] },
  // the food forest, the apiary inside it, the plot's centre kept open
  { id: 'forest_main', name: 'Food Forest', local: 'உணவுக் காடு', group: 'Food Forest', outdoor: true, grade: true, floor: 'lawn',
    rects: [[-18, 130, 0, 296], [0, 130, 40, 224], [0, 264, 40, 296], [40, 130, 102, 296], [102, 150, 132, 296]], label: [70, 214], labelScale: 1.4,
    notes: ['Layers: mango, jackfruit and tamarind as the tall layer; guava, sapota, amla, jamun, lemon and custard apple below; banana, papaya and moringa as the quick layer; turmeric and greens on the ground',
      'Teak, mahogany and melia dubia on the south wall and coconut palms inside it (tall trees on the south and west)'] },
  { id: 'apiary', name: 'Apiary', local: 'தேனீ பண்ணை', group: 'Food Forest', outdoor: true, grade: true, floor: 'lawn',
    rects: [[0, 224, 40, 264]], label: [20, 244], labelScale: 0.6,
    notes: ['30 Indian bee boxes on stands in the food forest\'s shade, 100\' or more from the house, the animal sheds and the drives',
      'A hedge on the road and south sides so the bees fly up and over; 10 stingless bee boxes on posts along the forest\'s west edge by the home approach'] },
  { id: 'brahmasthan', name: 'Brahmasthan Clearing', group: 'Food Forest', outdoor: true, grade: true, floor: 'pebble',
    rects: [[102, 126, 126, 150]], label: [114, 138], labelScale: 0.45,
    notes: ['The plot\'s centre, kept open: no tree, shed or pit, a herb circle and a seat'] },
  { id: 'forest_west', name: 'West Orchard', group: 'Food Forest', outdoor: true, grade: true, floor: 'lawn',
    rects: [[89, -26, 118, 16]], label: [103, 2], labelScale: 0.6,
    notes: ['Guava, amla, lemon, sapota and pomegranate between the home fence and the chicken run'] },
  { id: 'forage_ne', name: 'Bee Flowers & Nursery', group: 'Food Forest', outdoor: true, grade: true, floor: 'lawn',
    rects: [[154, 216, 184, 296]], label: [169, 256], labelRot: 90, labelScale: 0.6,
    notes: ['Low beds only (the north-east stays low): marigold, sunflower, sesame and drumstick for the bees, and the sapling nursery'] },
].map(r => ({ level: 0, outer: true, ...r }));
ROOMS.push(...FARM2_ROOMS);

// Trees, with the Compact Duplex Lite's root-clearance classes (feet from a building's plinth, a pit or tank, a buried
// pipe or cable): checked in check-plan.mjs.
export const CLEARANCE = { L: { plinth: 20, pit: 15, pipe: 10 }, M: { plinth: 10, pit: 10, pipe: 6 }, S: { plinth: 5, pit: 6, pipe: 3 } };
const FODDER_TREES = [['Agathi', 'அகத்தி', 'moringa'], ['Subabul', 'சுபாபுல்', 'multi'], ['Gliricidia', 'கிளைரிசிடியா', 'round']];
export const PLANTING = [
  { name: 'Neem', local: 'வேம்பு', form: 'neem', cls: 'L', x: -13, y: -27, h: 15, r: 7.5, why: 'evergreen shade on the south-west corner, behind the laundry court' },
  { name: 'Mango', local: 'மா', form: 'mango', cls: 'L', x: -11, y: 76.5, h: 9, r: 8, why: 'the orchard\'s big tree, in the corner where the worker\'s home was, beside the play area; fruit in April to June' },
  { name: 'Jamun', local: 'நாவல்', form: 'round', cls: 'L', x: 11.5, y: 70, h: 14, r: 6.5, why: 'tall shade beside the play area on its north side, clear of the house and the drive; fruit in June and July' },
  { name: 'Sapota', local: 'சப்போட்டா', form: 'round', cls: 'M', x: -12, y: 87, h: 6, r: 4.5, why: 'evergreen fruit tree in the orchard, in the old worker corner' },
  { name: 'Guava', local: 'கொய்யா', form: 'multi', cls: 'M', x: 39, y: -6, h: 5, r: 4, why: 'on the north lawn, easy to pick' },
  { name: 'Amla', local: 'நெல்லி', form: 'round', cls: 'M', x: 44, y: -1.5, h: 8, r: 4, why: 'hardy fruit tree on the north lawn' },
  { name: 'Guava', local: 'கொய்யா', form: 'multi', cls: 'M', x: 20, y: 74, h: 5, r: 4, why: 'in the orchard beside the forecourt' },
  { name: 'Drumstick', local: 'முருங்கை', form: 'moringa', cls: 'S', x: -13.2, y: 19.8, h: 12, r: 3.5, why: 'light shade on the kitchen yard; leaves and pods for the kitchen' },
  { name: 'Curry leaf', local: 'கறிவேப்பிலை', form: 'round', cls: 'S', x: -12.4, y: -4.5, h: 4, r: 1.8, why: 'in the kitchen garden' },
  { name: 'Lemon', local: 'எலுமிச்சை', form: 'round', cls: 'S', x: -14, y: -8, h: 4, r: 2, bloom: 'fruit', why: 'fruits most of the year in full sun' },
  { name: 'Lemon', local: 'எலுமிச்சை', form: 'round', cls: 'S', x: 4, y: 90, h: 4, r: 2, bloom: 'fruit', why: 'in the orchard by the worker\'s home' },
  { name: 'Pomegranate', local: 'மாதுளை', form: 'multi', cls: 'S', x: 43.5, y: 25, h: 4.5, r: 2.6, bloom: 'red', why: 'small fruit tree on the north lawn' },
  { name: 'Pomegranate', local: 'மாதுளை', form: 'multi', cls: 'S', x: 38, y: 34, h: 4.5, r: 2.6, bloom: 'red', why: 'small fruit tree on the north lawn' },
  // fodder trees on the north wall, cut back to 8' for leaf (mostly for the goats)
  ...Array.from({ length: 13 }, (_, i) => {
    const [name, local, form] = FODDER_TREES[i % 3];
    return { name, local, form, cls: 'S', x: 82.5, y: 11 + i * 6, h: 8, r: 2.4, bloom: name === 'Agathi' ? 'white' : undefined, why: 'fodder tree, pruned for leaf' };
  }),
];
// coconut palms, south and west only (Vastu: tall trees away from the north-east); kept off the pits
export const PALMS = [[-15.5, -14, 30, 0.10], [-16.5, -21, 28, -0.08], [-16, 52, 29, 0.06], [-15.5, 66, 27, 0.12], [-6, -28, 31, -0.1]];
export const HEDGES = [{ name: 'Ixora hedge', local: 'இட்லிப்பூ', x: 9, y: 61, len: 12 }];
// ---- the extension's trees (Second Home) ----
// The food forest in layers on a grid, kept out of the apiary and the plot's centre; fodder trees on the north wall; timber
// and coconut palms on the south wall (Vastu: tall trees on the south and west, none in the north-east).
const inRect = (x, y, [a, b, c, d]) => x > a && x < c && y > b && y < d;
const FOREST = [[-18, 130, 0, 296], [0, 130, 40, 224], [0, 264, 40, 296], [40, 130, 102, 296], [102, 150, 132, 296]];
const inForest = (x, y) => FOREST.some(r => inRect(x, y, r));
const TALL = [['Mango', 'மா', 'mango', 12, 8], ['Jackfruit', 'பலா', 'round', 13, 7], ['Mango', 'மா', 'mango', 12, 8], ['Tamarind', 'புளி', 'neem', 15, 8]];
const MID = [['Guava', 'கொய்யா', 'multi', 5, 4], ['Sapota', 'சப்போட்டா', 'round', 7, 4.5], ['Amla', 'நெல்லி', 'round', 8, 4], ['Jamun', 'நாவல்', 'round', 11, 5], ['Lemon', 'எலுமிச்சை', 'round', 4, 2], ['Custard apple', 'சீத்தாப்பழம்', 'multi', 5, 3]];
const FOREST_TREES = [];
[6, 30, 54, 78, 102, 126].forEach((x, i) => [142, 168, 194, 220, 246, 272].forEach((y, j) => {
  if (!inForest(x, y)) return;
  if (x >= (PLOT[0] + PLOT[2]) / 2) {            // the forest's north edge reaches the plot's north-east quarter: lower trees there
    const [name, local, form, h, r] = MID[(i + j) % MID.length];
    FOREST_TREES.push({ name, local, form, cls: 'M', x, y, h, r, why: 'food forest, lower layer (north-east quarter)' }); return;
  }
  const [name, local, form, h, r] = TALL[(i + j) % TALL.length];
  FOREST_TREES.push({ name, local, form, cls: 'L', x, y, h, r, why: 'food forest, tall layer' });
}));
[18, 42, 66, 90, 114].forEach((x, i) => [155, 181, 207, 233, 259, 285].forEach((y, j) => {
  if (!inForest(x, y)) return;
  const [name, local, form, h, r] = MID[(i * 2 + j) % MID.length];
  FOREST_TREES.push({ name, local, form, cls: 'M', x, y, h, r, why: 'food forest, lower layer' });
}));
[[18, 140], [42, 168], [66, 196], [90, 168], [114, 222], [66, 274], [42, 246]].forEach(([x, y], i) =>
  FOREST_TREES.push({ name: i % 2 ? 'Papaya' : 'Moringa', local: i % 2 ? 'பப்பாளி' : 'முருங்கை', form: 'moringa', cls: 'S', x, y, h: i % 2 ? 7 : 11, r: 2.5, why: 'food forest, quick layer' }));
// the west orchard
[['Guava', 'கொய்யா', 'multi', 95, -18, 5, 4], ['Amla', 'நெல்லி', 'round', 108, -16, 8, 4], ['Lemon', 'எலுமிச்சை', 'round', 95, -4, 4, 2],
  ['Sapota', 'சப்போட்டா', 'round', 110, 0, 7, 4.5], ['Pomegranate', 'மாதுளை', 'multi', 96, 9, 4.5, 2.6], ['Guava', 'கொய்யா', 'multi', 110, 11, 5, 4]]
  .forEach(([name, local, form, x, y, h, r]) => FOREST_TREES.push({ name, local, form, cls: 'M', x, y, h, r, why: 'west orchard' }));
// fodder trees on the north wall behind the fodder field, cut back for leaf
for (let i = 0; i < 11; i++) {
  const [name, local, form] = FODDER_TREES[i % 3];
  FOREST_TREES.push({ name, local, form, cls: 'S', x: 243, y: 116 + i * 9.5, h: 8, r: 2.4, why: 'fodder tree on the north wall, pruned for leaf' });
}
// timber on the south wall (Nairutya side heavy and tall)
const TIMBER = [['Teak', 'தேக்கு'], ['Mahogany', 'மகோகனி'], ['Melia dubia', 'மலைவேம்பு']];
for (let i = 0; i < 7; i++) {
  const [name, local] = TIMBER[i % 3];
  FOREST_TREES.push({ name, local, form: 'round', cls: 'L', x: -15.5, y: 143 + i * 24, h: 20, r: 3.5, why: 'timber on the south wall, a long-term asset' });
}
PLANTING.push(...FOREST_TREES);
// shade trees in the animals' yards (the sheds have roofs, fans and a mister; the yards had no shade). The hot-season sun
// is near overhead and the worst heat comes from the west in the afternoon, so the trees stand in the yards' west parts
// and their shadows fall across the yards. Neem where cows and goats are (bitter, so mostly left alone; evergreen);
// mulberry where the hens are (fruit for them, leaf for the goats and cows). Every one behind a steel tree guard until it
// is out of reach. Clear of the sheds' floors and the pits by its root class (checked).
const SHADE_TREES = [
  ['Neem', 'வேம்பு', 'neem', 'L', 212, -18, 15, 7.5, 'shade on the cow paddock\'s west end'],
  ['Neem', 'வேம்பு', 'neem', 'L', 212, 4, 15, 7.5, 'shade on the cow paddock\'s middle'],
  ['Neem', 'வேம்பு', 'neem', 'L', 211, 63, 15, 7.5, 'shade in the goat run'],
  ['Mulberry', 'மல்பெரி', 'round', 'M', 130, -14, 8, 4.5, 'shade in the chicken run; fruit for the hens, leaf for the goats'],
  ['Mulberry', 'மல்பெரி', 'round', 'M', 142, 6, 8, 4.5, 'shade in the chicken run; fruit for the hens, leaf for the goats'],
  ['Mulberry', 'மல்பெரி', 'round', 'M', 161, 5, 8, 4.5, 'shade in the chicken run by the chicken house'],
].map(([name, local, form, cls, x, y, h, r, why]) => ({ name, local, form, cls, x, y, h, r, why, shade: true }));
PLANTING.push(...SHADE_TREES);
PALMS.push(...[0, 1, 2, 3, 4, 5, 6].map(i => [-9, 132 + i * 24, 28 + (i % 3), [0.08, -0.06, 0.1][i % 3]]));

// Beams that carry something with no wall under it, on the column grid. level: the floor whose walls or slab sit on the
// beam (it hangs under that floor, in the room below); axis/c/a/b like a wall run; d: depth below the slab, w: width.
// Every other beam sits inside a wall on a grid line, hidden in it. Sizes are planning sizes: a structural engineer sizes the
// steel and the final depths.
export const BEAMS = [
  { level: 1, axis: 'h', c: 22, a: 12, b: 28, d: 1.75, w: 0.75, why: 'hall beam between the living and the dining, 16\' span' },
  { level: 1, axis: 'v', c: 12, a: 12, b: 22, d: 1.25, w: 0.75, why: 'under the master bedroom\'s wall, over the lobby and the dining' },
  { level: 1, axis: 'h', c: 12, a: 18.5, b: 28, d: 1.25, w: 0.75, why: 'under the walk-in wardrobe\'s wall, over Bedroom 2 and its dressing bay, 9\'-6" span' },
  { level: 1, axis: 'h', c: 49, a: 12, b: 28, d: 2, w: 0.875, outside: true, why: 'portico front beam, column to corner pillar, 15\' span' },
  { level: 1, axis: 'v', c: 28, a: 37, b: 49, d: 1.5, w: 0.875, outside: true, why: 'portico side beam, 12\' span' },
  { level: 2, axis: 'h', c: 22, a: 12, b: 28, d: 1.5, w: 0.75, why: 'roof beam across the master bedroom, over the hall beam' },
  { level: 2, axis: 'h', c: 49, a: 12, b: 28, d: 1.5, w: 0.75, outside: true, why: 'balcony front beam under the service room\'s front wall' },
  { level: 2, axis: 'v', c: 28, a: 37, b: 49, d: 1.5, w: 0.75, outside: true, why: 'balcony side beam under the service room\'s north wall' },
];
export const OPEN = [['living', 'dining'], ['master_suite', 'bay']];   // one hall; the window seat open to the bedroom
export const GLASS = [];
export const LINKS = [['stairs', 'stair_upper'], ['stair_upper', 'stair_roof']];
export const RAILS = [];
export const EXTRA_COLUMNS = [];
// The house's RCC frame: 12" square columns on five lines each way (x -3, 6.5, 12, 18.5, 28; y 0, 12, 22, 37, 49), no span
// over 16', the same columns going up through every floor; the portico's corner pillar is the sixteenth support.
export const COLUMN_GRID = [[-3, 0], [12, 0], [18.5, 0], [28, 0], [-3, 12], [6.5, 12], [12, 12], [18.5, 12], [28, 12],
  [-3, 22], [12, 22], [28, 22], [-3, 37], [12, 37], [28, 37], [-3, 49], [12, 49]];
export const PILLARS = [[27.25, 48.25]];

// Doors sit on a wall centre-line. type: single | double | slide | shutter | grille | arch | opening.
export const DOORS = [
  { level: 0, x: 16.5, y: 37, w: 3.5, type: 'double', into: 'living', name: 'Main door', finish: 'teak' },
  { level: 0, x: 26, y: 32.5, w: 2.5, type: 'double', into: 'pooja' },
  { level: 0, x: 8.75, y: 22, w: 3.75, type: 'arch', name: 'Kitchen arch' },             // dining → kitchen, wide and doorless
  { level: 0, x: 1.75, y: 22, w: 3, type: 'arch', name: 'Pantry arch' },                // kitchen → walk-in pantry
  { level: 0, x: 8.5, y: 16, w: 3, type: 'single', into: 'bed_lobby', hinge: 'a', name: 'Bedroom lobby door' },   // in the dining's corner by the kitchen arch
  { level: 0, x: 6.5, y: 14.25, w: 2.5, type: 'single', into: 'store', hinge: 'a', name: 'Store room door' },
  { level: 0, x: 10.25, y: 12, w: 3, type: 'single', into: 'master_bed', hinge: 'a' },
  { level: 0, x: 15.75, y: 12, w: 3, type: 'single', into: 'bed_lobby', hinge: 'a', name: 'Bathroom door' },   // opens outward, no threshold
  { level: 0, x: 22, y: 13.65, w: 2.5, type: 'single', into: 'bed2', hinge: 'a', name: 'Bedroom 2 door' },   // at the lobby's far end, into its dressing bay
  { level: 0, x: 12, y: 46.875, w: 3, type: 'single', into: 'portico', hinge: 'a', name: 'Stair hall gate', finish: 'steel' },   // the stair's own main gate, opens out
  // first floor: the master suite
  { level: 1, x: 10, y: 12, w: 3, type: 'single', into: 'study', hinge: 'a', name: 'Work space door' },
  { level: 1, x: 12, y: 13.6, w: 2.5, type: 'single', into: 'master_suite', hinge: 'a', name: 'Master bedroom door' },   // at the far end of the projector room, beside the work space door
  { level: 1, x: 24, y: 12, w: 3, type: 'arch' },                                       // bedroom → walk-in wardrobe
  { level: 1, x: 18.5, y: 10.25, w: 2.5, type: 'single', into: 'suite_bath', hinge: 'a', name: 'Master bath door' },    // walk-in wardrobe → the bath's dry end
  { level: 1, x: 9.875, y: 37, w: 3, type: 'single', into: 'lounge', hinge: 'b', name: 'Stair hall to projector room' },   // off the first-floor landing
  { level: 1, x: 12, y: 39, w: 3, type: 'single', into: 'balcony', hinge: 'a', name: 'Stair hall to balcony' },
  // terrace
  { level: 2, x: 15, y: 37, w: 3, type: 'single', into: 'service_room', hinge: 'a', name: 'Service room door' },   // from the terrace
  { level: 2, x: 12, y: 39, w: 2.75, type: 'single', into: 'service_room', hinge: 'a', name: 'Stair room to service room' },   // off the stair's top landing
  { level: 2, x: 9.875, y: 37, w: 3, type: 'single', into: 'stair_roof', hinge: 'b', name: 'Terrace door' },   // from the stair's top landing
  // the farm's closed rooms
  { level: 0, x: 71, y: -14, w: 3.5, type: 'single', into: 'feed_store', hinge: 'a', name: 'Feed store door' },
  { level: 0, x: 232, y: 30, w: 3.5, type: 'single', into: 'dairy_store', hinge: 'a', name: 'Dairy store door' },   // Second Home
  { level: 0, x: 9, y: 98, w: 3, type: 'single', into: 'worker_room', hinge: 'a', name: 'Worker\'s door' },
  { level: 0, x: 3.5, y: 100.6, w: 2.5, type: 'single', into: 'worker_kitchen', hinge: 'a' },
  { level: 0, x: 3.5, y: 107.5, w: 2.5, type: 'single', into: 'worker_bath', hinge: 'b' },
  { level: 0, x: 31, y: 98, w: 3, type: 'single', into: 'shop', hinge: 'a', name: 'Shop door' },
  { level: 0, x: 24, y: 98, w: 3, type: 'single', into: 'outside', hinge: 'a', name: 'Common bathroom door' },   // opens out
  { level: 0, x: 18, y: 98, w: 3, type: 'single', into: 'utility_room', hinge: 'a', name: 'Utility room door', finish: 'steel' },
  { level: 0, x: 63, y: 86.6, w: 2.5, type: 'single', into: 'kinaru_pumpset', hinge: 'a', name: 'Pumpset room door', finish: 'steel' },
];

// Windows on outer walls. sill / head: height above that level's floor.
export const WINDOWS = [
  { level: 0, x: 6, y: 0, w: 4, sill: 3, head: 7 },          // master, west
  { level: 0, x: -3, y: 6, w: 3, sill: 3, head: 7 },         // bedroom 1, south
  { level: 0, x: 14.5, y: 0, w: 2, sill: 5, head: 7 },       // master bath, west, high
  { level: 0, x: 22.5, y: 0, w: 4, sill: 3, head: 7, frame: true },       // bedroom 2, west
  { level: 0, x: 28, y: 6, w: 3, sill: 3, head: 7 },         // bedroom 2, north
  { level: 0, x: -3, y: 14.5, w: 2, sill: 5, head: 7 },      // store room, south, high
  { level: 0, x: -3, y: 19.5, w: 2, sill: 5, head: 7 },      // pantry, south, high
  { level: 0, x: -3, y: 23.6, w: 2.5, sill: 3.5, head: 7 },  // kitchen, south, over the long return
  { level: 0, x: 28, y: 19, w: 4, sill: 3, head: 7, frame: true },        // dining, north, over the sideboard
  { level: 0, x: 28, y: 25.75, w: 4, sill: 2.5, head: 7 },   // living, north
  { level: 0, x: 21.5, y: 37, w: 4, sill: 2.5, head: 7 },    // living, east
  { level: 0, x: 26, y: 37, w: 1.5, sill: 4.5, head: 7 },    // pooja, east, high
  { level: 0, x: 2.5, y: 37, w: 4, sill: 3.5, head: 7 },     // kitchen, east, over the sink
  { level: 0, x: -3, y: 30.4, w: 2.5, sill: 3.5, head: 7 },  // kitchen, south, over the return
  { level: 1, x: 6, y: 0, w: 4, sill: 3, head: 7, tileShade: true },          // work space, west, over the desk
  { level: 1, x: -3, y: 6, w: 3, sill: 3, head: 7 },         // work space, south
  { level: 1, x: 15.5, y: 0, w: 2, sill: 5, head: 7, tileShade: true },       // master bath, west, high
  { level: 1, x: 24, y: 0, w: 3, sill: 4.5, head: 7, tileShade: true },       // walk-in wardrobe, west, high
  { level: 1, x: 28, y: 13.4, w: 2, sill: 3, head: 7 },      // master bedroom, north, beside the TV (the AC's sunshade over it)
  { level: 1, x: 21, y: 37, w: 5, sill: 3, head: 7 },        // master bedroom, east, over the balcony (where its doors were)
  { level: 1, x: 28, y: 32.25, w: 7, sill: 1.5, head: 7.5, frame: true },    // window seat, north, inside the wall line
  { level: 1, x: -3, y: 29, w: 4, sill: 4, head: 7 },        // projector room, south, over the tea counter (blackout curtains)
  { level: 1, x: -3, y: 19.25, w: 4, sill: 3, head: 7, frame: 'slats' },     // projector room, south, by the screen (blackout curtains)
  { level: 2, x: 28, y: 43, w: 4, sill: 3, head: 7, jali: true, tileShade: true },   // service room, north
  { level: 2, x: 22, y: 49, w: 4, sill: 3, head: 7, jali: true, noShade: true },   // service room, east, inside the front frame
  { level: 2, x: -3, y: 43.2, w: 3, sill: 3.5, head: 7, noShade: true },   // stair room, south, in the stone cladding
  ...[0, 1].map(level => ({ level, x: -3, y: 43.2, w: 3, sill: 7, head: 9.5, jali: true })),   // stair hall, south, over flight B
  { level: 2, x: 10, y: 49, w: 3, sill: 3.5, head: 6.5, round: true, noShade: true },   // stair room, east: a round window in the stone
  // one tall glass window up the stair tower's front, ground floor to terrace: 5' wide, from 1' above the ground floor to
  // 9'-6" above the terrace floor (about 30'-6" of glass), one panel a floor in 12 mm toughened laminated solar-control glass,
  // black aluminium transoms and dark spandrel panels at the two slabs, a top-hung vent a floor, a steel guard bar inside
  ...[[0, 1, 10], [1, 0, 10], [2, 0, 9.5]].map(([level, sill, head]) => ({ level, x: 5, y: 49, w: 5, sill, head, curtain: true, vent: true, noShade: true })),
  { level: 0, x: 85, y: -14, w: 4, sill: 5, head: 8, jali: true },   // feed store, north, high
  { level: 0, x: 246, y: 30, w: 4, sill: 5, head: 8, jali: true },  // Second Home: the dairy store, north, high
  { level: 0, x: 12.4, y: 98, w: 3, sill: 3, head: 7 },      // worker's room, to the compound
  { level: 0, x: 9, y: 110, w: 3, sill: 5, head: 7 },        // worker's room, street, high
  { level: 0, x: -3.5, y: 101, w: 2.5, sill: 3.5, head: 7 }, // worker's kitchen, south
  { level: 0, x: -3.5, y: 107, w: 2, sill: 5, head: 7 },     // worker's bath, south, high
  { level: 0, x: 24, y: 110, w: 1.5, sill: 5.5, head: 7, jali: true },   // common bathroom, street, high
  { level: 0, x: 18, y: 110, w: 2.5, sill: 5, head: 7, jali: true },     // utility room, street, high
  { level: 0, x: 31, y: 110, w: 4.5, sill: 3, head: 7, name: 'Street window' },   // shop, on the street
];

export const TAGS = [
  { level: 0, room: 'stairs', text: 'UP', x: 6, y: 47.25 },
  { level: 1, room: 'stair_upper', text: 'UP', x: 6, y: 47.25 }, { level: 1, room: 'stair_upper', text: 'DN', x: 5, y: 39.1 },
  { level: 2, room: 'stair_roof', text: 'DN', x: 5, y: 39.1 },
  ...[['MAIN GATE', 44, 112.4], ['FORECOURT', 22, 59], ['ORCHARD', 6, 86], ['NORTH LAWN', 37, 40]].map(([text, x, y]) => ({ level: 0, text, x, y, ground: true })),
  ...[['FARM TRACK', 51, 30], ['RECHARGE PIT', 31, 31.4], ['RAIN TANK 10,000 L', 36, 20.6], ['GREASE TRAP', -9.5, 41.6], ['BANANA PIT', -14.5, 43.6], ['SEPTIC TANK', 12, -17.6],
    ['SOAK PIT', 22, -25.6], ['SOAK TRENCH', 2, -20.6], ['BIOGAS 1 m³', 51, -26.4], ['SUMP 10,000 L', 66, 88.8], ['BOREWELL (NE)', 77.5, 101.6],
    ['STREET WINDOW', 31, 112.4], ['WORKER SEPTIC', -12, 109.4], ['PASSAGE', 64, -14.2], ['KINARU (OPEN WELL)', 64, 70.6], ['THANNI THOTTI', 59.5, 83.4]].map(([text, x, y]) => ({ level: 0, text, x, y, small: true, ground: true })),
  // the overhead tanks, labelled on the roofs they stand on
  { level: 2, text: 'WATER TANK 1,500 L', x: 25.5, y: 39.6, small: true, lift: WALL_H + 0.62 },
  { level: 0, text: 'SHED TANK 500 L', x: 76.4, y: -14, small: true, lift: WALL_H + 0.62 },
  { level: 0, text: 'TANK 500 L', x: 0, y: 98.6, small: true, lift: WALL_H + 0.62 },
  ...[['THINNAI', 21.25, 41.4], ['THINNAI', 12.1, 41.4]].map(([text, x, y]) => ({ level: 0, room: 'sitout', text, x, y, small: true })),
];

// Where the site's pits, tanks and the biogas plant sit: shared by the fittings below, services.js and the checks.
export const FARM = {
  septic: { x: 12, y: -22, w: 10, d: 6 }, soak: { x: 22, y: -22, d: 4 },              // the house's, behind the laundry court
  wSeptic: { x: -12, y: 106.5, w: 6, d: 4 }, wSoak: { x: -12, y: 99.5, d: 4 },        // the worker's, by the street
  sump: { x: 66, y: 93.5, w: 6, d: 5 }, borewell: { x: 74, y: 104 }, pump: [66, 93.5],   // the sump pump is submersible, in the sump
  biogas: { x: 51, y: -21, r: 3.2 }, grease: { x: -9.5, y: 39.5 }, banana: { x: -14.5, y: 40 },
  trench: { x: 2, y: -18, d: 3 }, recharge: { x: 31, y: 28, d: 3 },
  rainTank: { x: 36, y: 14, w: 6, d: 10, depth: 6.5, litres: 10000 },   // underground, on the north lawn before the recharge pit: 6' × 10' × 6'-6" inside ≈ 11,000 L gross, 10,000 L usable
  // the kinaru (open well) in the fodder plot's east end, by the sump: 8' across inside, stone-lined, about 35' deep
  // until the water (a local well digger finds the real depth), a 3' parapet, a lockable steel mesh cover; a 1 HP pumpset
  // in a small room between the well and the sump fills the sump and the thanni thotti, so the farm and the house draw on
  // the well first and the borewell second
  kinaru: { x: 64, y: 77, d: 8, wall: 1.25, depth: 35, parapet: 3, pump: [66.4, 87.2] },
  // the thanni thotti: a small open cement tank beside the pumpset room, 4' × 5' outside, 2'-6" high, about 850 L
  thotti: { x: 59.5, y: 87, w: 4, d: 5, h: 2.5 },
};

// Lightning protection (IS/IEC 62305), heights in feet from the ground: air terminals, the roof conductor that joins them,
// two down conductors on the front corners of the house to their own earth pits.
const BLOCK_TOP = FFL + 2 * (WALL_H + SLAB) + WALL_H + 0.6, PARAPET_TOP = FFL + 2 * (WALL_H + SLAB) + PARAPET_H;
export const LIGHTNING = {
  terminals: [[-2.8, 37.2, BLOCK_TOP], [27.8, 37.2, BLOCK_TOP], [-2.8, 48.8, BLOCK_TOP], [27.8, 48.8, BLOCK_TOP], [-2.8, 0.2, PARAPET_TOP], [27.8, 0.2, PARAPET_TOP]],
  roof: [[-2.8, 37.2, BLOCK_TOP], [27.8, 37.2, BLOCK_TOP], [27.8, 48.8, BLOCK_TOP], [-2.8, 48.8, BLOCK_TOP], [-2.8, 37.2, BLOCK_TOP], [-2.8, 37.2, PARAPET_TOP],
    [-2.8, 0.2, PARAPET_TOP], [27.8, 0.2, PARAPET_TOP], [27.8, 37.2, PARAPET_TOP], [27.8, 37.2, BLOCK_TOP]],
  down: [{ x: 28.45, y: 48.6, top: BLOCK_TOP, rot: 90, pit: [29.9, 48.6] }, { x: -3.45, y: 48.6, top: BLOCK_TOP, rot: 270, pit: [-5.2, 48.6] }],
};

// ---- outside the house: the yards, the farm and the outbuildings (all on the ground, so lift -FFL) ----
const yard = o => ({ level: 0, lift: -FFL, ...o });
const OUTSIDE = [
  // portico: one granite-based pillar at the north corner; a deep beam from the stair hall's wall to it carries the balcony
  // (no filler pillars between)
  { level: 0, t: 'pillar', x: 27.25, y: 48.25, style: 'chettinad' },
  // the main door in a black granite surround with a brass edge; LED lights in the top riser at both ends of the steps
  { level: 0, t: 'doorSurround', x: 16.5, y: 37.4, w: 3.5 },
  ...[13.4, 26.4].map(x => ({ level: 0, t: 'stepLight', x, y: 49.4, lift: -0.4 })),
  // steel handrails at both ends of the portico steps, from the top step to the ground (for older people)
  ...[12.75, 27.65].map(x => yard({ t: 'stepRail', x, y: 49.675, len: 3.6, rise: FFL * 3 / 4 })),
  // side veranda and kitchen yard under one steel-sheet roof on steel pipe posts: the veranda's part from the house wall
  // (posts on its outer edge, clear of the steps down to the kitchen yard), the yard's part falling on from it to the yard wall
  yard({ t: 'leanTo', x: -5.6875, y: 18.5, w: 37.75, d: 4.625, h: 12.2, drop: 1.0, sheet: true, dark: true, posts: [-18.675, -12, -4.5, 3, 8.8, 18.675], rot: 270 }),
  yard({ t: 'leanTo', x: -11.3, y: 26, w: 16, d: 6.6, h: 11.2, drop: 1.4, sheet: true, dark: true, posts: [-7.8, 0, 7.8], rot: 270 }),
  // thinnais either side of the main door, backs to the house wall
  { level: 0, t: 'thinnai', x: 21.25, y: 38.875, w: 5, d: 3, top: 'athangudi' },
  { level: 0, t: 'thinnai', x: 13.55, y: 38.875, w: 2.1, d: 3, top: 'athangudi' },
  // car and bike shed on the forecourt: the car nose to the gate, two scooters and two cycles beside it
  yard({ t: 'carport', x: 36.5, y: 59.5, w: 16, d: 19, h: 8 }),
  yard({ t: 'car', x: 40.4, y: 60 }),
  yard({ t: 'twoWheeler', x: 30.4, y: 55 }), yard({ t: 'twoWheeler', x: 33.1, y: 55 }),
  yard({ t: 'cycle', x: 30.4, y: 63.6 }), yard({ t: 'cycle', x: 32.7, y: 63.6 }),
  // kitchen utility yard beside the side veranda (the Lite's, moved here): wall with a lean-to roof, dish sink, cleaning
  // trough, gas cage against the veranda, grinding stone, vessel rack, jali screen to the front, grease trap cover
  yard({ t: 'yardWall', x: -14.6, y: 26, len: 16, rot: 90 }),
  yard({ t: 'jaliWall', x: -11.3, y: 33.75, len: 6.6 }),
  yard({ t: 'dishSink', x: -13.45, y: 30.4, len: 4.6, rot: 90 }),
  yard({ t: 'cleanTrough', x: -13.25, y: 25.6, rot: 90 }),
  yard({ t: 'gasCage', x: -9.1, y: 20, rot: 270 }),
  yard({ t: 'grindStone', x: -12.9, y: 22.4 }),
  yard({ t: 'vesselRack', x: -11.2, y: 32.9, w: 3, rot: 180 }),
  yard({ t: 'cover', x: -9.5, y: 39.5, w: 2, d: 2 }),
  // laundry court straight behind the house: lean-to over the washing stone and the racks, drying lines, low side walls
  yard({ t: 'leanTo', x: 15, y: -2.6, w: 12, d: 5, h: 10.5, drop: 1.5, rot: 180 }),
  yard({ t: 'washArea', x: 10, y: -3.4, rot: 180 }),
  yard({ t: 'racks', x: 18, y: -1.4, len: 2.5, rot: 180 }),
  yard({ t: 'dryingLines', x: 19.5, y: -7.5, w: 10 }),
  yard({ t: 'dryingLines', x: 6, y: -7.5, w: 6 }),
  yard({ t: 'yardWall', x: 6.95, y: -12, len: 10.5, h: 4.5 }),
  yard({ t: 'yardWall', x: 21.25, y: -12, len: 10.1, h: 4.5 }),
  yard({ t: 'cover', x: 14.5, y: -1.8, w: 1.5, d: 1.5 }),
  // kitchen garden: two raised beds, compost bin, drying platform, banana circle on the grease-trap water, firewood stove
  yard({ t: 'planterBed', x: -15, y: 6, len: 14, d: 3, rot: 90 }),
  yard({ t: 'planterBed', x: -11, y: 6, len: 14, d: 3, rot: 90 }),
  yard({ t: 'compostBin', x: -9.9, y: 15.6, rot: 90 }),
  yard({ t: 'dryPlatform', x: -10.4, y: 42.6, w: 7, d: 4.5 }),
  ...[[-14.2, 35.4], [-12.2, 36.2], [-13.6, 38.4], [-17, 39.2]].map(([x, y], i) => yard({ t: 'banana', x, y, h: 9 + (i % 2), rot: i * 70 })),
  yard({ t: 'adupu', x: -15.6, y: 44, rot: 90 }),
  // children's play area
  yard({ t: 'sandpit', x: -3, y: 58, w: 7, d: 6 }),
  yard({ t: 'swing', x: 3.5, y: 61, w: 9, rot: 90 }),
  yard({ t: 'slide', x: -3.5, y: 68.5 }),
  yard({ t: 'seesaw', x: 3.5, y: 70.5, len: 7 }),
  yard({ t: 'bench', x: -7.2, y: 63, w: 4, rot: 90 }),
  // cow shed: lean-to over a stone floor, manger on the back wall, the cow and her calf
  yard({ t: 'leanTo', x: 78, y: -24, w: 12, d: 14, h: 11, drop: 2, rot: 270 }),
  yard({ t: 'manger', x: 83.6, y: -24, len: 10, rot: 270 }),
  yard({ t: 'cow', x: 79.6, y: -26.5, rot: 0 }),
  yard({ t: 'cow', x: 79, y: -20.5, s: 0.6, calf: true, rot: 0 }),
  yard({ t: 'trough', x: 64, y: -28, len: 3 }),
  // cow shed automation: drinking bowls at both ends of the manger, a fan and a misting line on the thermostat
  ...[-29.2, -19].map(y => yard({ t: 'bowl', x: 84.3, y, lift: -FFL + 2.5 })),
  yard({ t: 'ceilingFan', x: 78, y: -24 }),
  yard({ t: 'mister', x: 76.5, y: -24, len: 10, h: 8.6, rot: 90 }),
  // fences round the paddock, the goat run and the hen run (gaps at the passage gates)
  yard({ t: 'fence', x: 57, y: -24, len: 12, rot: 90 }),
  yard({ t: 'fence', x: 60, y: -18, len: 6 }), yard({ t: 'fence', x: 69, y: -18, len: 4 }),
  yard({ t: 'fence', x: 57, y: -5, len: 10, rot: 90 }),
  yard({ t: 'fence', x: 60, y: -10, len: 6 }), yard({ t: 'fence', x: 69, y: -10, len: 4 }),
  yard({ t: 'fence', x: 71, y: 0, len: 28 }),
  yard({ t: 'fence', x: 57, y: 3, len: 6, rot: 90 }),
  yard({ t: 'fence', x: 71, y: 6, len: 28 }),
  // goat shed: lean-to over a raised slatted deck, does and kids on the deck and in the run
  yard({ t: 'leanTo', x: 78, y: -5, w: 10, d: 14, h: 10, drop: 2, rot: 270 }),
  yard({ t: 'goatDeck', x: 80, y: -5, w: 8, d: 8, rot: 270 }),
  yard({ t: 'goat', x: 81, y: -7, rot: 180, lift: -FFL + 3 }),
  yard({ t: 'goat', x: 79.5, y: -3, rot: 20, lift: -FFL + 3 }),
  yard({ t: 'goat', x: 63, y: -5, rot: 90 }),
  yard({ t: 'goat', x: 66, y: -3, s: 0.6, rot: 200 }), yard({ t: 'goat', x: 61, y: -7.5, s: 0.6, rot: 250 }),
  yard({ t: 'trough', x: 59.4, y: -5, len: 3, rot: 90 }),
  yard({ t: 'bowl', x: 83.6, y: -8.4, lift: -FFL + 4.2 }),   // drinking bowl on the goat deck
  // hens: night coop on legs at the north end of their run, country hens and a rooster scratching about
  yard({ t: 'coop', x: 81, y: 3, w: 5, d: 4, rot: 270 }),
  ...[[60.5, 1.8], [62.5, 4.4], [64.5, 2.2], [66.8, 4.2], [68.8, 1.9], [70.8, 4.4], [72.8, 2.3], [74.8, 4.3], [76.6, 2.1], [61.6, 3.2]].map(([x, y], i) => yard({ t: 'hen', x, y, rot: i * 53 })),
  yard({ t: 'hen', x: 65.6, y: 3.3, s: 1.25, rot: 120 }),
  yard({ t: 'trough', x: 59.2, y: 4.6, len: 2 }),
  // automatic coop door on the coop's front, a hanging feeder and nipple drinkers in the run
  yard({ t: 'coopDoor', x: 78.85, y: 4.0, rot: 270, lift: -FFL + 2.2 }),
  yard({ t: 'henFeeder', x: 75.5, y: 2.0 }),
  // feed store: feed sacks and a rack; a hay stack in the passage
  { level: 0, t: 'sacks', x: 74, y: -16.6, rot: 90 }, { level: 0, t: 'sacks', x: 74, y: -13.2, rot: 90 },
  { level: 0, t: 'racks', x: 83.9, y: -14, len: 6, rot: 270 },
  { level: 0, t: 'tankController', x: 73.2, y: -17.65, rot: 0 },   // the farm controller
  // two shed cameras on the feed store's west wall, one on the cow shed and paddock, one on the goat and hen runs
  ...[[-17.6, 225], [-10.4, 315]].map(([y, rot]) => yard({ t: 'cctv', x: 70.7, y, rot, y0: 8 })),
  yard({ t: 'hayStack', x: 60, y: -14, r: 2.2, h: 5 }),
  // fodder: four long Napier beds in the fodder plot and two on the north lawn, bee boxes at the far end
  ...[60, 66].map(x => yard({ t: 'fodder', x, y: 39.25, len: 61.5, d: 5, rot: 90 })),   // the two west beds stop at the kinaru
  ...[72, 78].map(x => yard({ t: 'fodder', x, y: 48.5, len: 80, d: 5, rot: 90 })),
  yard({ t: 'fodder', x: 32, y: 8, len: 32, d: 4, rot: 90 }), yard({ t: 'fodder', x: 43.5, y: 12, len: 40, d: 4, rot: 90 }),
  yard({ t: 'beeBox', x: 82, y: 94.5 }), yard({ t: 'beeBox', x: 82, y: 98 }),
  // biogas plant on the cow dung, compost shed with two vermicompost beds
  yard({ t: 'biogas', x: 51, y: -21, r: 3.2, rot: 0 }),
  yard({ t: 'leanTo', x: 37, y: -26.5, w: 12, d: 5, h: 8.5, drop: 1.2 }),
  yard({ t: 'compostBin', x: 34, y: -27.2 }), yard({ t: 'compostBin', x: 40, y: -27.2 }),
  yard({ t: 'sacks', x: 37, y: -22.5 }),
  // pit covers: septic tanks, soak pits, the laundry soak trench, the sump, the borewell, the recharge pit
  yard({ t: 'cover', x: 12, y: -22, w: 10, d: 6 }),
  yard({ t: 'cover', x: 22, y: -22, w: 4, d: 4, round: true }),
  yard({ t: 'cover', x: -12, y: 106.5, w: 6, d: 4 }),
  yard({ t: 'cover', x: -2, y: 106, w: 4, d: 4, round: true }),
  yard({ t: 'cover', x: 2, y: -18, w: 3, d: 3, round: true }),
  yard({ t: 'cover', x: 66, y: 93.5, w: 6, d: 5 }),
  yard({ t: 'cover', x: 74, y: 104, w: 2, d: 2, pipe: true }),
  yard({ t: 'cover', x: 31, y: 28, w: 3, d: 3, round: true }),
  // the underground rain tank on the north lawn: its manhole cover, the first-flush filter drum beside it
  yard({ t: 'cover', x: 36, y: 14, w: 6, d: 10 }), yard({ t: 'rwh', x: 31.6, y: 14 }),
  // the kinaru: its parapet, the mesh cover and the pulley frame; the pumpset in its room; the thanni thotti beside it
  yard({ t: 'kinaru', x: 64, y: 77, d: 8, wall: 1.25, h: 3 }), yard({ t: 'pumpSet', x: 66.4, y: 87.2, rot: 180, lift: 0 }),
  yard({ t: 'thotti', x: 59.5, y: 87, w: 4, d: 5, h: 2.5 }),
  // lightning protection: air terminals on the front block's roof corners and the terrace's back corners, two copper down
  // conductors on the front corners to their earth pits (LIGHTNING)
  ...LIGHTNING.terminals.map(([x, y, h]) => ({ level: 2, t: 'airTerminal', x, y, lift: h - LEVELS[2].ffl })),
  ...LIGHTNING.down.map(d => yard({ t: 'downConductor', x: d.x, y: d.y, h: d.top, rot: d.rot })),
  ...LIGHTNING.down.map(d => yard({ t: 'cover', x: d.pit[0], y: d.pit[1], w: 1.2, d: 1.2, round: true })),
  // worker's home: kitchen counter with a sink, WC, shower and basin
  { level: 0, t: 'counter', x: -2.125, y: 101.0, len: 4.5, sink: [1.2], rot: 90 },
  { level: 0, t: 'wc', x: -1.95, y: 105.6, rot: 90 },
  { level: 0, t: 'shower', x: -2.025, y: 108.3, w: 2.6, d: 2.2, rot: 90 },
  { level: 0, t: 'basinCounter', x: 1.2, y: 105.1, w: 1.8, rot: 0 },
  // the common bathroom in the gate building: WC, basin, a grab bar by the WC, a ramp to its door
  { level: 0, t: 'wc', x: 24.9, y: 103.575, rot: 180 },
  { level: 0, t: 'grabBar', x: 26.18, y: 103.2, len: 2, rot: 270 },
  { level: 0, t: 'basinCounter', x: 22.6, y: 101.2, w: 1.8, rot: 90 },
  // farm shop at the gate: a counter behind the street window, shelves in the store behind the bathroom
  { level: 0, t: 'counter', x: 31, y: 108.85, len: 6, rot: 180 },
  { level: 0, t: 'racks', x: 22.5, y: 107.5, len: 4, rot: 90 },
  // the utility room in the gate building: the farm board, the pump starters and the relay node on its wall, shelves
  { level: 0, t: 'tankController', x: 15.1, y: 104, rot: 90 }, { level: 0, t: 'racks', x: 20.6, y: 104, len: 5, rot: 270 },
  // the dog's kennel beside the drive: a tiled lean-to, a raised bed, a bowl; the dog on the drive
  yard({ t: 'leanTo', x: 31.5, y: 80, w: 8, d: 6, h: 7, drop: 1, rot: 90 }),
  yard({ t: 'dogBed', x: 30.2, y: 79 }), yard({ t: 'bowl', x: 32.6, y: 82.6 }),
  yard({ t: 'dog', x: 39.5, y: 97, rot: 90 }),
  // trees and shrubs (PLANTING) and the hedge by the play area (HEDGES)
  ...PLANTING.map(p => yard({ t: 'tree', x: p.x, y: p.y, h: p.h, r: p.r, form: p.form, bloom: p.bloom, species: p.name })),
  ...HEDGES.map(h => yard({ t: 'hedge', x: h.x, y: h.y, len: h.len, rot: 90 })),
];

// ---- the extension's fittings (Second Home), all on the ground ----
Object.assign(FARM, {
  biogas2: { x: 185, y: 4, r: 4.8, m3: 3 },     // 3 m³ for the dairy's 50–75 kg of dung a day (50 kg suits 2 m³, 75 kg 3 m³)
  pond: { x: 213, y: 264, w: 46, d: 56, depth: 8 },
  borewell2: { x: 243, y: 297 },                 // the farm borewell in the plot's north-east corner, for the pond, the fodder and the sheds
  dairyTank: { x: 228.5, y: 40.5, litres: 2000 },
  // the shed roofs' rain: underground beside the goat shed, 12' × 8' × 7'-6" inside ≈ 20,000 L; overflow to the pond
  rainTank2: { x: 222, y: 86.5, w: 12, d: 8, depth: 7.5, litres: 20000 },
  rainRoofs: ['dairy_shed', 'dairy_store', 'hay_shed', 'goat_shed2', 'duck_house'],   // the duck house's gutter goes straight to the pond
  apiary: [0, 224, 40, 264],
});
const hfence = (x0, x1, y) => yard({ t: 'fence', x: (x0 + x1) / 2, y, len: x1 - x0 });            // a fence along x at y
const vfence = (y0, y1, x) => yard({ t: 'fence', x, y: (y0 + y1) / 2, len: y1 - y0, rot: 90 });   // a fence along y at x
const EXTENSION = [
  // the First Home's old plot line becomes the home compound's fence; its old gate is the home gate off the approach road
  vfence(-30, 110, 85), hfence(-18, -3.9, 110), hfence(52, 85, 110),
  yard({ t: 'gate', x: 44, y: 110, w: 14, h: 5, slats: true }),
  // the dairy: lean-to, manger on the north wall, bowls, fans, mister, cows and young stock, paddock fence and trough
  yard({ t: 'leanTo', x: 239, y: -2, w: 48, d: 14, h: 11, drop: 2, rot: 270 }),
  yard({ t: 'manger', x: 244.6, y: -2, len: 44, rot: 270 }),
  ...[-22, -10, 2, 14].map(y => yard({ t: 'bowl', x: 245.3, y, lift: -FFL + 2.5 })),
  ...[-12, 8].map(y => yard({ t: 'ceilingFan', x: 239, y })),
  yard({ t: 'mister', x: 237.5, y: -2, len: 44, h: 8.6, rot: 90 }),
  ...[-20, -12, -4].map(y => yard({ t: 'cow', x: 240.6, y, rot: 0 })),
  ...[6, 10, 14].map(y => yard({ t: 'cow', x: 240, y, s: 0.6, calf: true, rot: 0 })),
  yard({ t: 'cow', x: 218, y: -12, rot: 60 }),
  yard({ t: 'trough', x: 207, y: -20, len: 4, rot: 90 }),
  vfence(-26, -6, 204),
  vfence(-2, 22, 204), hfence(204, 232, -26), hfence(204, 232, 22),
  ...[[-17, 225], [13, 315]].map(([y, rot]) => yard({ t: 'cctv', x: 231.7, y, rot, y0: 8 })),
  // the dairy store: feed sacks, racks, the controller node; its tank on a stand beside it
  { level: 0, t: 'sacks', x: 235, y: 25, rot: 90 }, { level: 0, t: 'sacks', x: 235, y: 28.4, rot: 90 },
  { level: 0, t: 'racks', x: 244.9, y: 30, len: 6, rot: 270 },
  { level: 0, t: 'tankController', x: 233.2, y: 34, rot: 90 },
  yard({ t: 'waterTank', x: 228.5, y: 40.5, r: 2.3, h: 5.6, stand: 3 }),
  // the hay and straw shed
  yard({ t: 'leanTo', x: 216, y: 34, w: 16, d: 20, h: 10, drop: 1.5, rot: 270 }),
  yard({ t: 'hayStack', x: 212, y: 34, r: 3.4, h: 7 }), yard({ t: 'hayStack', x: 220, y: 34, r: 3.4, h: 7 }),
  // silage bags along both long sides of the hay shed
  ...[210, 215, 220].flatMap(x => [28.2, 40.2].map(y => yard({ t: 'sacks', x, y }))),
  // the roofs' rain: first-flush filter drums at the dairy shed's, the goat shed's and the hay shed's low corners, the rain tank's cover
  ...[[230, 23.5], [230.5, 84.5], [205, 43.8]].map(([x, y]) => yard({ t: 'rwh', x, y })),
  yard({ t: 'cover', x: FARM.rainTank2.x, y: FARM.rainTank2.y, w: FARM.rainTank2.w, d: FARM.rainTank2.d }),
  // azolla beds beside the animal yard path
  ...[181, 189].flatMap(x => [26, 34, 42, 50].map(y => yard({ t: 'azollaBed', x, y, w: 6.5, d: 6.5 }))),
  // biogas plant and the compost shed with three vermicompost beds
  yard({ t: 'biogas', x: FARM.biogas2.x, y: FARM.biogas2.y, r: FARM.biogas2.r, rot: 0 }),
  yard({ t: 'leanTo', x: 185, y: -21, w: 16, d: 8, h: 8.5, drop: 1.2 }),
  ...[179.5, 185, 190.5].map(x => yard({ t: 'compostBin', x, y: -22.5 })),
  yard({ t: 'sacks', x: 185, y: -15.5 }),
  // goats: lean-to, two slatted decks, does and kids, run fence, trough, bowls
  yard({ t: 'leanTo', x: 239, y: 62, w: 40, d: 14, h: 10, drop: 2, rot: 270 }),
  yard({ t: 'goatDeck', x: 241, y: 52, w: 18, d: 8, rot: 270 }), yard({ t: 'goatDeck', x: 241, y: 72, w: 18, d: 8, rot: 270 }),
  ...[[242, 47, 180], [241, 55, 20], [242, 68, 200], [241, 77, 10]].map(([x, y, rot]) => yard({ t: 'goat', x, y, rot, lift: -FFL + 3 })),
  ...[[214, 54, 90], [222, 60, 200], [216, 72, 30], [226, 76, 160]].map(([x, y, rot]) => yard({ t: 'goat', x, y, rot })),
  ...[[218, 57, 250], [224, 66, 120], [212, 64, 300]].map(([x, y, rot]) => yard({ t: 'goat', x, y, s: 0.6, rot })),
  yard({ t: 'trough', x: 208.5, y: 74, len: 4, rot: 90 }),
  ...[50, 70].map(y => yard({ t: 'bowl', x: 245, y, lift: -FFL + 4.2 })),
  vfence(46, 60, 206), vfence(64, 82, 206), hfence(206, 232, 46), hfence(206, 232, 82),
  // country chickens: lean-to over three night coops, feeders, hens in the run, the run's fence
  yard({ t: 'leanTo', x: 161, y: -17, w: 18, d: 18, h: 9.5, drop: 1.5, rot: 270 }),
  ...[-22, -16, -10].map(y => yard({ t: 'coop', x: 164, y, w: 5, d: 4, rot: 270 })),
  ...[-22, -16, -10].map(y => yard({ t: 'coopDoor', x: 161.85, y: y + 1, rot: 270, lift: -FFL + 2.2 })),
  yard({ t: 'henFeeder', x: 155, y: -14 }), yard({ t: 'henFeeder', x: 140, y: 0 }),
  ...Array.from({ length: 24 }, (_, i) => yard({ t: 'hen', x: 124 + (i * 37) % 44, y: -22 + (i * 23) % 34, rot: i * 47 })),
  yard({ t: 'trough', x: 130, y: -20, len: 2 }),
  vfence(-26, 14, 120), hfence(120, 140, 14), hfence(144, 170, 14), vfence(-8, 14, 170), hfence(120, 152, -26),
  // ducks: lean-to, the run's fence, ducks on the land and on the pond; the farm pond itself
  yard({ t: 'leanTo', x: 199, y: 223, w: 14, d: 14, h: 7.5, drop: 1.2 }),
  hfence(206, 236, 216), vfence(216, 232, 236),
  ...[[210, 222, 30], [214, 226, 200], [224, 223, 90], [228, 228, 300], [201, 220, 150], [218, 230, 60]].map(([x, y, rot]) => yard({ t: 'duck', x, y, rot })),
  yard({ t: 'farmPond', x: 213, y: 264, w: 46, d: 56, depth: 8 }),
  ...[[200, 250, 20], [206, 262, 110], [214, 248, 200], [222, 270, 300], [210, 280, 80], [228, 256, 160], [218, 288, 240]].map(([x, y, rot]) => yard({ t: 'duck', x, y, rot, swim: true })),
  yard({ t: 'trough', x: 210, y: 230, len: 3 }),
  ...[211, 221, 231].map((x, i) => yard({ t: 'banana', x, y: 218.4, h: 9, rot: i * 80 })),   // shade in the duck run
  // the farm borewell in the north-east corner, its cover
  yard({ t: 'cover', x: 243, y: 297, w: 2, d: 2, pipe: true }),
  // fodder beds on drip
  ...[164, 174, 184, 194, 204, 214, 224, 234].map(x => yard({ t: 'fodder', x, y: 163, len: 96, d: 4, rot: 90 })),
  ...[94, 104, 114, 124, 133, 155, 164, 172].map(x => yard({ t: 'fodder', x, y: 53, len: 60, d: 4, rot: 90 })),
  // the apiary: 30 Indian bee boxes in six rows, 10 stingless bee boxes on posts along the forest's west edge by the home approach
  ...Array.from({ length: 30 }, (_, i) => yard({ t: 'beeBox', x: 4 + (i % 5) * 8, y: 228 + Math.floor(i / 5) * 6.6 })),
  ...Array.from({ length: 10 }, (_, i) => yard({ t: 'beeBox', x: 50 + i * 5, y: 133, lift: -FFL + 2 })),
  yard({ t: 'hedge', x: 20, y: 266.5, len: 40 }), yard({ t: 'hedge', x: 1, y: 244, len: 40, rot: 90 }),
  // bananas in the food forest and bee-flower beds in the north-east
  ...[[30, 154], [54, 182], [78, 208], [30, 208], [78, 154], [66, 260], [90, 286], [114, 182], [54, 234], [18, 285]].map(([x, y], i) => yard({ t: 'banana', x, y, h: 9 + (i % 2), rot: i * 70 })),
  ...[158, 164, 170, 176, 182].map(x => yard({ t: 'planterBed', x, y: 256, len: 70, d: 3, rot: 90 })),
  // a seat in the Brahmasthan clearing
  yard({ t: 'bench', x: 114, y: 138, w: 5 }),
];

// Furniture: built-ins first, then each room's furniture, appliances and household items. (rot 0: back to -y, 90: back to
// -x, 180: back to +y, 270: back to +x.) Wall-hung pieces have their back at z = -depth / 2; small things people live
// with are flagged `lived`, so the viewer's Household switch can hide them.
const L0 = o => ({ level: 0, ...o }), L1 = o => ({ level: 1, ...o }), L2 = o => ({ level: 2, ...o });
const lived = o => ({ lived: true, ...o });
export const FURNITURE = [
  // ══ Ground floor ══
  // kitchen: a modular kitchen. Granite counter on the east wall (the LPG hob at the south end under the chimney, the sink
  // under the window, the biogas hob at the north end), a long return on the south wall; wall cabinets, the fridge and a
  // tall unit on the living wall, a dishwasher under the counter, a microwave, an RO purifier, the mixie and the wet grinder
  L0({ t: 'counter', x: 2.56, y: 35.625, len: 10.375, sink: [-0.1], hob: [3.2, -3.2], rot: 180 }),
  L0({ t: 'counter', x: -1.625, y: 29.4, len: 10.45, rot: 90 }),   // the long return, now 3' longer to meet the front counter
  L0({ t: 'chimney', x: -0.64, y: 36.45, rot: 180 }),
  L0({ t: 'wallCabinet', x: 6.3, y: 36.075, len: 2.8, rot: 180 }),
  L0({ t: 'wallCabinet', x: -2.075, y: 27.0, len: 3, rot: 90 }),
  L0({ t: 'fridge', x: 10.45, y: 28.4, rot: 270 }), L0({ t: 'cupboard', x: 10.75, y: 34.45, w: 2.5, d: 2, h: 7, rot: 270 }),   // tall unit
  L0({ t: 'dishwasher', x: 4.2, y: 34.55, rot: 180 }),
  L0({ t: 'microwave', x: 7.0, y: 35.95, lift: 2.94, rot: 180 }),
  L0({ t: 'roPurifier', x: 1.0, y: 36.4, rot: 180 }),
  lived(L0({ t: 'wetGrinder', x: -1.7, y: 26.0, lift: 2.94 })), lived(L0({ t: 'mixie', x: -1.7, y: 27.2, lift: 2.94 })),
  lived(L0({ t: 'pressureCooker', x: -0.8, y: 35.6, lift: 2.96 })), lived(L0({ t: 'kadai', x: 5.8, y: 35.6, lift: 2.96 })),
  lived(L0({ t: 'kettle', x: 1.0, y: 35.9, lift: 2.94 })), lived(L0({ t: 'dishRack', x: 4.2, y: 35.85, lift: 2.94, rot: 180 })),
  lived(L0({ t: 'spiceRack', x: 0.6, y: 36.4, w: 1.6, y0: 4.5, rot: 180 })),
  lived(L0({ t: 'trashBins', x: -1.6, y: 23.2 })), lived(L0({ t: 'riceDrum', x: -1.9, y: 21.0 })),
  L0({ t: 'fireExtinguisher', x: 11.35, y: 24.4, rot: 270 }), L0({ t: 'gasDetector', x: -2.56, y: 35, rot: 90 }),
  L0({ t: 'smokeDetector', x: 4.0, y: 28.0 }),
  // store room off the dining and the walk-in pantry off the kitchen: steel shelves and a cupboard; a garden-tool
  // cupboard under the stair's first landing
  L0({ t: 'shelves', x: -1.875, y: 14.6, len: 3.9, d: 1.5, rot: 90 }), L0({ t: 'shelves', x: 2.2, y: 13.0, len: 3.0, d: 1.5 }),
  L0({ t: 'shelves', x: 2.2, y: 18.0, len: 7.4, d: 1.5 }),
  L0({ t: 'cupboard', x: 5.5, y: 20.2, w: 2.6, d: 1.5, h: 6, rot: 270 }),
  L0({ t: 'cupboard', x: -0.875, y: 47.95, w: 3, d: 1.3, h: 3.4, rot: 180 }),
  // pooja shelf and the brass lamp
  L0({ t: 'altar', x: 25.94, y: 35.5, w: 3.2, rot: 180 }),
  lived(L0({ t: 'nilavilakku', x: 27.2, y: 34.2 })),
  // living: a sofa facing the TV on the kitchen wall, a coffee table on a rug, an AC, a fan; the shoe rack by the door
  L0({ t: 'tvUnit', x: 12.95, y: 28.9, w: 5, soundbar: true, storage: true, rot: 90 }),
  L0({ t: 'sofa', x: 21.8, y: 28.9, w: 7, rot: 270 }),
  L0({ t: 'rug', x: 18.0, y: 29.1, w: 5, d: 7.5 }),
  L0({ t: 'coffeeTable', x: 18.0, y: 29.1, w: 3.6, d: 1.8, rot: 90 }),
  L0({ t: 'acIndoor', x: 27.25, y: 25.75, rot: 270 }), L0({ t: 'ceilingFan', x: 18.0, y: 29.7 }),
  lived(L0({ t: 'floorLamp', x: 23.2, y: 35.6 })), lived(L0({ t: 'plant', x: 23.0, y: 23.0, s: 0.9 })),
  lived(L0({ t: 'setTopBox', x: 12.95, y: 27.1, lift: 1.7, rot: 90 })), lived(L0({ t: 'router', x: 12.95, y: 30.7, lift: 1.7, rot: 90 })),
  lived(L0({ t: 'wallClock', x: 23.62, y: 34.8, rot: 270 })),
  L0({ t: 'doorPhone', x: 19.0, y: 36.55, rot: 180 }), L0({ t: 'smokeDetector', x: 20, y: 32.5 }),
  // dining: a six-seat table across the dining and the living under the hall beam, a sideboard, the water dispenser, a fan,
  // Wi-Fi on the ceiling; the bedroom lobby behind its door: a floor night light
  L0({ t: 'diningTable', x: 17.5, y: 20.0, len: 5.5, wid: 3, bench: true }),   // six seats: two chairs, a wall bench for three, one at the end; a 3' walk on the living side
  L0({ t: 'sideboard', x: 26.875, y: 20.4, w: 2.6, rot: 270 }),
  lived(L0({ t: 'waterCan', x: 26.9, y: 16.7 })), lived(L0({ t: 'tableSet', x: 19.0, y: 19.6, lift: 2.46 })),
  L0({ t: 'ceilingFan', x: 19.0, y: 18.9 }), L0({ t: 'wifiAP', x: 15.5, y: 18.5 }),
  L0({ t: 'nightLight', x: 16.0, y: 15.69, rot: 180, y0: 1 }), L0({ t: 'smokeDetector', x: 14.5, y: 14 }),
  // bedroom 1 (ground): a queen bed with its head to the south wall (its bedside tables come with it), a wardrobe, an AC
  L0({ t: 'bed', x: 0.6, y: 6, w: 6, l: 6.5, rot: 90 }),
  L0({ t: 'wardrobe', x: 10.6, y: 3.5, len: 6, h: 7, rot: 270 }),   // a full 6' wardrobe on the bath wall, clear of the door
  L0({ t: 'acIndoor', x: 1.8, y: 0.725, rot: 0 }), L0({ t: 'ceilingFan', x: 4.5, y: 6 }),
  lived(L0({ t: 'laundryBasket', x: 11.0, y: 8.5 })), L0({ t: 'smokeDetector', x: 8, y: 6 }),
  // bedroom 2 (ground): the same bed; a 5'-6" wardrobe on the north wall in its dressing bay, clear of the door's swing
  L0({ t: 'bed', x: 22.0, y: 6.5, w: 5, l: 6.5, rot: 90 }),   // a queen (5' × 6'-6"), so there's room to walk round it
  L0({ t: 'wardrobe', x: 26.625, y: 13.35, len: 4.5, h: 7, rot: 270 }),   // 4'-6" in the dressing bay, clear of the bed's foot; the loft over it holds the rest
  L0({ t: 'acIndoor', x: 27.25, y: 6, rot: 270 }), L0({ t: 'ceilingFan', x: 23.2, y: 6.5 }),
  lived(L0({ t: 'laundryBasket', x: 27.0, y: 1.2 })),
  // common bath (elder care), in one line on the wet wall (bedroom 1's wall): the basin by the door, then the WC, then the
  // level shower under the window with a linear drain, no curb and no glass, a curtain on a track; a fold-down seat and grab
  // bars in the shower, beside the WC and at the basin; the geyser high on the wet wall; a night light and a call bell
  L0({ t: 'basinCounter', x: 13.1, y: 9.95, w: 2.2, rot: 90 }),
  L0({ t: 'wc', x: 13.425, y: 6.9, rot: 90 }),
  L0({ t: 'grabBar', x: 12.32, y: 8.25, len: 1.2, rot: 90 }), L0({ t: 'grabBar', x: 12.32, y: 5.4, len: 1.2, rot: 90 }),
  L0({ t: 'curtain', x: 15.25, y: 4.45, w: 5.6, sill: 0.3, head: 7, rot: 0 }),
  L0({ t: 'shower', x: 15.25, y: 2.4, w: 4.0, d: 6.0, rot: 90 }),
  L0({ t: 'showerSeat', x: 18.1, y: 2.4, w: 1.6, rot: 270 }),
  L0({ t: 'grabBar', x: 12.32, y: 2.2, len: 2, rot: 90 }), L0({ t: 'grabBar', x: 15.6, y: 0.5, len: 2, rot: 0 }),
  L0({ t: 'grabBar', x: 18.18, y: 3.9, len: 1.2, rot: 270 }),
  L0({ t: 'geyser', x: 12.85, y: 5.0, rot: 90 }), lived(L0({ t: 'towelRail', x: 18.15, y: 5.4, w: 1.6, rot: 270 })),
  L0({ t: 'nightLight', x: 18.2, y: 7.6, rot: 270 }), L0({ t: 'callButton', x: 18.2, y: 8.6, rot: 270 }),
  // the UPS room in the stair's well: a closed RCC box with a steel door onto the stair foot; the hybrid inverter and its
  // battery inside, away from the living rooms, cool and locked
  L0({ t: 'bunker', x: 3.925, y: 42.9375, w: 4.2, d: 5.7, h: 7.5, rot: 90 }),
  L0({ t: 'inverter', x: 4.2, y: 41.7, rot: 0 }), L0({ t: 'batteryBank', x: 2.2, y: 41.75, rot: 0 }),
  L0({ t: 'smokeDetector', x: 3.9, y: 43.5, lift: -2.5 }),
  // the main door: a doormat, a video doorbell and a smart lock; CCTV on the house corners and by the stair foot
  L0({ t: 'doormat', x: 16.5, y: 37.9 }),
  L0({ t: 'videoDoorbell', x: 18.7, y: 37.44 }), L0({ t: 'smartLock', x: 15.0, y: 37.2 }),
  ...[[12.6, 37.6, 0], [27.8, 37.6, 0], [-2.8, -0.6, 180], [27.8, -0.6, 180]].map(([x, y, rot]) => L0({ t: 'cctv', x, y, rot })),

  // ══ First floor: the master suite ══
  // master bedroom: a king bed with its head to the south wall, the TV on the north wall, a rug, an AC, a fan, a reading
  // corner by the balcony doors
  // the bed moved north, so the door swings and the walk in from it to the walk-in wardrobe stay clear of the bedside table
  L1({ t: 'bed', x: 15.875, y: 21, w: 6.5, l: 7.25, rot: 90 }),
  L1({ t: 'rug', x: 18.6, y: 21, w: 6, d: 9 }),
  L1({ t: 'bench', x: 20.6, y: 21, w: 5, rot: 90 }),                     // an upholstered bench at the bed's foot
  L1({ t: 'mural', x: 12.4, y: 21, w: 5, h: 2.5, y0: 4.6, art: 'tanjore', rot: 90 }),   // a Tanjore-style painting over the headboard
  L1({ t: 'tvUnit', x: 26.875, y: 21, w: 4.5, storage: true, rot: 270 }),
  L1({ t: 'curtain', x: 21, y: 36.6, w: 5, sill: 3, head: 6.9, rot: 180 }),
  lived(L1({ t: 'plant', x: 13.0, y: 36, s: 1 })), lived(L1({ t: 'uruli', x: 22.8, y: 34.6 })),
  L1({ t: 'acIndoor', x: 27.25, y: 13.4, rot: 270 }), L1({ t: 'ceilingFan', x: 18.0, y: 21 }),
  L1({ t: 'armchair', x: 23.6, y: 27.8, rot: 270 }), lived(L1({ t: 'sideTable', x: 23.8, y: 25.9 })),
  lived(L1({ t: 'floorLamp', x: 24.4, y: 32.8 })), L1({ t: 'smokeDetector', x: 21, y: 20 }),
  // window seat inside the north wall: a cushioned seat with drawers under it
  L1({ t: 'windowSeat', x: 26.625, y: 32.25, w: 8, rot: 270 }),
  // walk-in wardrobe: full-height wardrobes on the north and south walls, a full-length mirror and a console by the arch
  L1({ t: 'wardrobe', x: 26.625, y: 5.75, len: 10.5, rot: 270 }),
  L1({ t: 'wardrobe', x: 19.75, y: 3.25, len: 5.5, rot: 90 }),
  L1({ t: 'console', x: 21.2, y: 11.15, w: 1.8, rot: 180 }), L1({ t: 'mirror', x: 26.5, y: 11.69, w: 1.8, rot: 180 }),
  lived(L1({ t: 'laundryBasket', x: 23.2, y: 1.1 })),
  // master bath, in one line on the wet wall (the work space wall), the same line as the common bath below so every pipe
  // drops straight down: the double vanity by the door, then the WC, then behind a frameless glass screen the wet zone, a
  // rain shower and the tub under the window. The geyser over the wet zone, a towel rail at the screen's opening
  L1({ t: 'vanity', x: 13.175, y: 9.95, w: 3.4, rot: 90 }),
  L1({ t: 'wc', x: 13.425, y: 6.9, rot: 90 }),
  L1({ t: 'glassScreen', x: 14.25, y: 5.6, len: 4, rot: 0 }),
  L1({ t: 'shower', x: 15.25, y: 4.35, w: 2.5, d: 6.0, rot: 90 }),
  L1({ t: 'tub', x: 15.25, y: 1.75, l: 5.2, rot: 0 }),
  L1({ t: 'geyser', x: 17.9, y: 4.8, rot: 270 }), lived(L1({ t: 'towelRail', x: 18.15, y: 6.6, w: 1.4, rot: 270 })),
  lived(L1({ t: 'laundryBasket', x: 17.6, y: 8.1 })),
  // work space: two desks with a computer each; the second on the bath wall with two monitors and the PS5; a bookshelf, a
  // printer, a reading chair by the south window, an AC
  L1({ t: 'desk', x: 6, y: 1.475, w: 5 }), L1({ t: 'pcTower', x: 7.7, y: 0.9 }),
  L1({ t: 'desk', x: 10.65, y: 5.2, w: 5, monitors: 2, rot: 270 }), L1({ t: 'pcTower', x: 11.05, y: 3.3, rot: 270 }),
  L1({ t: 'ps5', x: 10.85, y: 7.35, lift: 2.52, rot: 270 }), lived(L1({ t: 'gamepad', x: 9.95, y: 6.9, lift: 2.52, rot: 270 })),
  L1({ t: 'bookshelf', x: -1.925, y: 9.7, w: 3.5, rot: 90 }),
  L1({ t: 'printer', x: 10.6, y: 1.125 }),
  L1({ t: 'armchair', x: 0.2, y: 3.4, rot: 90 }), lived(L1({ t: 'floorLamp', x: -2.1, y: 1.3 })),
  L1({ t: 'acIndoor', x: -2.25, y: 6, rot: 90 }), L1({ t: 'ceilingFan', x: 4.5, y: 7 }),
  lived(L1({ t: 'plant', x: 11.2, y: 24.0, s: 0.8 })), L1({ t: 'smokeDetector', x: 10, y: 28 }),
  // projector room, the lounge and the library in one (Aravind, Dec 16): the screen with a low console, the soundbar and two
  // speakers on the work space wall, the projector on the ceiling over the sofa; past the sofa the library end, bookshelves on
  // the stair-hall wall, a reading chair and a lamp, the tea and coffee counter under the south window; blackout curtains
  L1({ t: 'homeTheatre', x: 2.5, y: 12.95, w: 7.25 }),
  L1({ t: 'projector', x: 2.5, y: 21.0 }),
  L1({ t: 'sofa', x: 2.5, y: 22.45, w: 6.5, rot: 180 }),
  L1({ t: 'coffeeTable', x: 2.5, y: 19.4, w: 3.4, d: 1.4 }),
  L1({ t: 'rug', x: 2.5, y: 18.6, w: 5, d: 6 }),
  L1({ t: 'curtain', x: -2.6, y: 19.25, w: 4, sill: 3, head: 6.9, rot: 90 }),
  L1({ t: 'curtain', x: -2.6, y: 29, w: 4, sill: 4, head: 6.9, rot: 90 }),
  ...[-0.9, 2.45, 5.8].map(x => L1({ t: 'bookshelf', x, y: 35.925, w: 3.25, rot: 180 })),
  L1({ t: 'armchair', x: 10.8, y: 29.2, rot: 270 }), lived(L1({ t: 'floorLamp', x: 11.3, y: 27.6 })),
  lived(L1({ t: 'plant', x: 11.2, y: 20.5, s: 0.8 })),
  L1({ t: 'counter', x: -1.625, y: 29.0, len: 4.5, sink: [0], rot: 90 }),
  lived(L1({ t: 'kettle', x: -1.7, y: 27.3, lift: 2.94 })), lived(L1({ t: 'coffeeMaker', x: -1.7, y: 30.8, lift: 2.94, rot: 90 })),
  L1({ t: 'acIndoor', x: -2.25, y: 29, rot: 90 }),
  L1({ t: 'wifiAP', x: 5, y: 26.5 }), L1({ t: 'smokeDetector', x: 5.5, y: 24.5 }), L1({ t: 'smokeDetector', x: 8.5, y: 16 }),
  // balcony on the portico's roof, roofed by the service room: a pillar at its north front corner over the portico's, a small
  // table and two chairs, plants along the parapet
  L1({ t: 'pillar', x: 27.25, y: 48.25, style: 'chettinad' }),
  // the facade on the balcony: the glass railing on its kerb, a slatted wood ceiling, a slat panel on the bedroom wall, and
  // the lower half of the deep white frame (its legs and the bar along the slab), 9" proud of the front
  L1({ t: 'glassRail', x: 20, y: 49, len: 15.5, h: 2.5, lift: 1.5 }),
  L1({ t: 'slatCeiling', x: 20, y: 43, w: 15, d: 11.5, lift: 9.95 }),
  L1({ t: 'slats', x: 15.25, y: 37.4, w: 4.5, h: 9.5 }),
  L1({ t: 'frontFrame', x: 20.1875, y: 48.875, w: 16.375, h: 12, part: 'low', lift: -1 }),
  L1({ t: 'roundTable', x: 19, y: 43.5, r: 1.3 }),
  L1({ t: 'armchair', x: 16.8, y: 43.5, rot: 90 }), L1({ t: 'armchair', x: 21.2, y: 43.5, rot: 270 }),
  L1({ t: 'planter', x: 19, y: 48, len: 12 }),
  lived(L1({ t: 'plant', x: 12.9, y: 42.8, s: 0.9 })), lived(L1({ t: 'plant', x: 27.0, y: 38.2, s: 0.9 })),

  // ══ Terrace ══
  // service room over the balcony: the washing machine and a sink on the terrace wall, drying lines, shelves (the inverter
  // and its battery are down in the UPS room under the stair)
  L2({ t: 'counter', x: 19.6, y: 38.45, len: 3, sink: [0], rot: 0 }),
  L2({ t: 'washer', x: 22.6, y: 38.4, rot: 0 }),
  L2({ t: 'dryingLines', x: 19.5, y: 44.2, w: 13 }),
  L2({ t: 'racks', x: 26.8, y: 43, len: 4, rot: 270 }),
  // the 200 L solar water heater on the open terrace, in the back corner, below the tank that feeds it
  L2({ t: 'solarHeater', x: 2.5, y: 4.5, rot: 270 }),
  L2({ t: 'ladder', x: 25.0, y: 36.55, h: WALL_H + 1.8, rot: 180 }),
  // the 1,500 L overhead tank on the block's roof, north of the panels, on a 1' pad (SERVICES: ASSUME.tank)
  L2({ t: 'waterTank', x: 25.5, y: 43, r: 1.95, h: 4.6, lift: WALL_H + 0.6 }),
  // a slatted screen on the tank's street and north sides, so the front shows wood, not a plastic tank
  L2({ t: 'slats', x: 25.5, y: 45.3, w: 4.6, h: 4, horizontal: true, backing: false, lift: WALL_H + 0.6 }),
  L2({ t: 'slats', x: 27.8, y: 43, w: 4.6, h: 4, horizontal: true, backing: false, rot: 90, lift: WALL_H + 0.6 }),
  // the top half of the white frame round the service room, its north top corner rounded; slats beside its window
  L2({ t: 'frontFrame', x: 20.1875, y: 48.875, w: 16.375, h: 11.6, part: 'high' }),
  L2({ t: 'slats', x: 16.5, y: 49.45, w: 6, h: 9.5, lift: 0.25 }),
  // the 500 L tanks on the feed store (troughs and shed taps) and on the worker's home
  L0({ t: 'waterTank', x: 80, y: -14, r: 1.4, h: 3.6, lift: WALL_H + 0.6 }), L0({ t: 'waterTank', x: 0, y: 101, r: 1.4, h: 3.6, lift: WALL_H + 0.6 }),
  // about 5 kW of panels on the stair room and service room's roof: three rows tilted south, the tank north of them
  ...[0.8, 9.3, 17.8].map(x => L2({ t: 'solarRow', x, y: 43, len: 11, rot: 270, lift: WALL_H + 0.6 })),
  // a 3'-6" steel railing round the block's roof (a solid wall would shade the panels), a gap where the ladder arrives
  ...[[10.4, 37, 26.8, 0], [27.1, 37, 1.8, 0], [12.5, 49, 31, 0], [-3, 43, 12, 90], [28, 43, 12, 90]]
    .map(([x, y, len, rot]) => L2({ t: 'railing', x, y, len, rot, lift: WALL_H + 0.6, dark: true })),
  // the family terrace: a pergola in the north half with an oonjal, a six-seat table and benches; a barbecue and tea counter
  // with a sink on the stair room's wall; herb and flower beds along the west parapet; an open deck in the south half
  L2({ t: 'pergola', x: 20, y: 25, w: 14, d: 12, h: 9.4, roof: 'gable' }),   // a Kerala pavilion: clay-tile gable roof, its gable to the street in wood slats over glass
  L2({ t: 'oonjal', x: 25.4, y: 25, rot: 90 }),
  L2({ t: 'diningTable', x: 17.5, y: 25, len: 6, wid: 3.4 }),
  L2({ t: 'bench', x: 17.5, y: 22.4, w: 6 }), L2({ t: 'bench', x: 17.5, y: 27.6, w: 6, rot: 180 }),
  L2({ t: 'counter', x: 4.5, y: 35.625, len: 5.5, sink: [-1.6], rot: 180 }),
  L2({ t: 'planterBed', x: -1.625, y: 20, len: 20, d: 2, rot: 90 }),
  lived(L2({ t: 'plant', x: 26.6, y: 1.4, s: 1 })), lived(L2({ t: 'plant', x: 26.6, y: 35.4, s: 1 })),

  // ══ AC outdoor units: each on the RCC sunshade over a window of its room, none on the terrace or on stands ══
  // [level, x, y, sunshade width, rot]: bedroom 1 west, bedroom 2 north, living north, master bedroom north, work space south,
  // projector room south
  ...[[0, 6, -1.375, 5, 180], [0, 29.375, 6, 4, 90], [0, 29.375, 25.75, 5, 90], [1, 29.375, 13.4, 3, 90], [1, -4.375, 6, 4, 270],
    [1, -4.375, 29, 4, 270]]
    .flatMap(([level, x, y, w, rot]) => {
      const [dx, dy] = { 180: [0, 0.35], 90: [-0.325, 0], 270: [0.325, 0] }[rot];   // the unit sits back toward the wall
      return [{ level, t: 'chajja', x, y, w, rot }, { level, t: 'acOutdoor', x: x + dx, y: y + dy, rot, lift: 7.5 },
        { level, t: 'acScreen', x: x + dx, y: y + dy, rot, lift: 7.5 }];   // a louvred screen in front of each unit
    }),

  // ══ RCC lofts over the doors and wardrobes, in every room: Indian homes keep their trunks, suitcases and festival
  // things up there ══
  ...[[0, 'master_bed', 4.5, 10.75, 13, 180], [0, 'master_bed', 10.625, 3.5, 6, 270], [0, 'bed2', 26.625, 13.35, 4.5, 270], [0, 'common_bath', 15.25, 11.0, 5.5, 180, 1.5],
    [0, 'kitchen', 10.75, 29.4, 13.5, 270], [0, 'store', 5.25, 14.5, 4.5, 270], [0, 'pantry', 1.75, 18.25, 9, 0],
    [0, 'bed_lobby', 17.125, 13.25, 9.25, 0], [0, 'dining', 17.125, 17.25, 9.25, 0], [0, 'living', 13.25, 29.5, 10, 90], [0, 'pooja', 26, 33.5, 3.4, 0, 1.5],
    [1, 'master_suite', 18.0, 13.25, 8, 0], [1, 'walkin', 26.625, 5.75, 10.5, 270, 2, 7.75, 1.8], [1, 'suite_bath', 17.5, 7.75, 3.4, 270, 1.5],
    [1, 'study', 5.5, 10.75, 11, 180], [1, 'lounge', 2.5, 35.75, 10, 180], [2, 'service_room', 13.25, 44.5, 8, 90]]
    .map(([level, , x, y, len, rot, d = 2, y0 = 7.25, h = 2.4]) => ({ level, t: 'loft', x, y, len, rot, d, y0, h })),
  // ══ Facade: grey ledge stone on the stair tower's front and south faces, one panel a floor, cut round the windows; the tall
  // glass window's slab bands in dark spandrel panels; a round window at the top. Terracotta brick tiles round the bay window on the north ══
  ...[[0, 11, [[0.5, 5.975, 5.1, 9.95]], [[0.5, 10.475, 5, 0.95]]],
    [1, 11, [[0.5, 5.5, 5.1, 10.9]], [[0.5, 10.475, 5, 0.95]]],
    [2, 10.6, [[0.5, 4.775, 5.1, 9.45], { x: 5.5, y: 5, r: 1.45 }], []]]
    .map(([level, h, holes, fills]) => ({ level, t: 'cladding', x: 4.5, y: 49.375, w: 15.75, h, holes, fills, facade: 'front' })),
  ...[[0, 11, 8.25, 2.6], [1, 11, 8.25, 2.6], [2, 10.6, 5.25, 3.6]]
    .map(([level, h, cy, hh]) => ({ level, t: 'cladding', x: -3.375, y: 43.2475, w: 12.495, h, holes: [[-0.0475, cy, 3.1, hh]], rot: 270, facade: 'south' })),
  L1({ t: 'cladding', x: 28.375, y: 32.4375, w: 9.875, h: 11, holes: [[0.1875, 4.5, 7.2, 6.2]], mat: 'brick', rot: 90, facade: 'north' }),
  ...OUTSIDE,
  ...EXTENSION,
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

// RCC columns: the house's COLUMN_GRID, and for the outbuildings every node where ground-floor wall runs meet or end, plus EXTRA_COLUMNS.
// Upper floors reuse the same grid: a column shows wherever that floor has a wall through it.
let _cols;
export function columns() {
  if (_cols) return _cols;
  const pts = new Map(), put = p => pts.set(p.map(v => v.toFixed(3)).join(), p);
  const inHouse = ([x, y]) => x > -3.01 && x < 28.01 && y > -0.01 && y < 49.01;   // the house keeps its own grid
  COLUMN_GRID.forEach(put);
  for (const r of wallRuns(0)) for (const p of r.axis === 'h' ? [[r.a, r.c], [r.b, r.c]] : [[r.c, r.a], [r.c, r.b]]) if (!inHouse(p)) put(p);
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
    for (const g of EXTRA_GATES) if (g.axis === axis && Math.abs(g.c - c) < EPS) cuts.push([g.a, g.b]);   // Second Home: the farm gate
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

export function stairPlan(storey = 0) {
  // The compact U in front of the kitchen (see OUT), the same on both storeys: flight A goes south along the front from the
  // portico (or the balcony), a flat landing in the south-east corner, flight B goes west, a flat landing in the
  // south-west corner on the kitchen wall, flight C comes back north along the kitchen wall to a landing beside where it
  // started. Storey 0 also lays the first-floor landing strip that joins the arrival, the balcony and the next flight.
  const { riser: r, tread } = STAIR, W = 3.5;
  const { x0, xl, x1, y0, yc, ya2, ya, y1, nA, nB, nC } = OUT;
  const h1 = (nA + 1) * r, h2 = h1 + (nB + 1) * r, top = h2 + (nC + 1) * r;   // 4'-6", 7' and 11' up
  const xA = xl + nA * tread, xC = xl + nC * tread;                            // where flight A starts and flight C ends
  if (!STAIR.rooms[storey]) return { flights: [], landings: [], rails: [] };
  const flights = [{ rect: [xl, ya, xA, y1], dir: [-1, 0], h0: 0, n: nA }, { rect: [x0, ya2, xl, ya], dir: [0, -1], h0: h1, n: nB },
    { rect: [xl, y0, xC, yc], dir: [1, 0], h0: h2, n: nC }];
  const landings = [{ rect: [x0, ya, xl, y1], h: h1 }, { rect: [x0, y0, xl, ya2], h: h2 }, { rect: [xC, y0, x1, yc], h: top }];
  const rails = [[[xA, y1, 0], [xl, y1, nA * r]], [[xA, ya, 0], [xl, ya, nA * r]],          // flight A, both sides
    [[x0, ya, h1], [x0, y1, h1]], [[x0, y1, h1], [xl, y1, h1]],                              // the first landing's open sides
    [[x0, ya, h1], [x0, ya2, h1 + nB * r]], [[xl, ya, h1], [xl, ya2, h1 + nB * r]],         // flight B, both sides
    [[x0, ya2, h2], [x0, y0, h2]],                                                             // the second landing's open side
    [[xl, y0, h2], [xC, y0, h2 + nC * r]], [[xl, yc, h2], [xC, yc, h2 + nC * r]]];            // flight C: the kitchen wall and the well
  if (storey === 0) {
    landings.push({ rect: [xA, yc, x1, y1], h: top });                                       // the first-floor strip by the balcony
    rails.push([[xC, yc, top], [xA, yc, top]], [[xA, yc, top], [xA, ya, top]], [[xA, y1, top], [x1, y1, top]]);
  } else rails.push([[xC, yc, top], [x1, yc, top]]);                                          // the terrace landing's edge over the stair
  return { flights, landings, rails: rails.filter(([p, q]) => Math.hypot(q[0] - p[0], q[1] - p[1]) > 0.01), foot: [xA, ya, x1, y1],
    posts: storey === 0 ? [[x0 + 0.5, y1 - 0.5, 2 * top], [x0 + 0.5, y0 + 0.5, 2 * top], [xA - 0.5, (yc + ya) / 2, 2 * top]] : [],
    rise: top, box: [x0, y0, x1, y1], width: W };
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
  const pebble = r => [...r, 'pebble', 0.04];
  return {
    center: [14, 19],                        // plan point at the world origin
    // raised floors: the house, then the sit-out, the stair hall and the portico in front of it (one rectangle together), the side veranda, the feed store, the gate building
    plinths: [[-3.375, -0.375, 28.375, 37.375], [12.375, 37.375, 28.375, 42], [-3.375, 37.375, 12.375, 49.375], [12.375, 42, 28.375, 49.375], [-8, -0.375, -3.375, 37.375],
      [70.625, -18.375, 85.375, -9.625], [-3.875, 97.625, 35.875, 110.375], [231.625, 21.625, 246.375, 38.375]],   // last: the Second Home's dairy store
    // steps down [x0, y0, x1, y1, dx, dy]: the portico to the forecourt (full width), the side veranda's front end to the garden path,
    // the side veranda to the kitchen yard and at its back end, the outbuildings
    steps: [[12, 49.375, 28, 50.625, 0, 1.25], [-8, 37.375, -3.375, 38.375, 0, 1], [-9, 23.5, -8, 27.5, -1, 0], [-8, -1.375, -3.375, -0.375, 0, -1], [69.625, -15.5, 70.625, -12.5, -1, 0],
      [29.5, 96.625, 32.5, 97.625, 0, -1], [16.5, 96.625, 19.5, 97.625, 0, -1], [7.5, 96.625, 10.5, 97.625, 0, -1],
      [230.625, 28.5, 231.625, 31.5, -1, 0]],   // last: the Second Home's dairy store door
    ramps: [[24, 97.625, 3.5, 180]],   // [x, y, width, deg]: the common bathroom's door down to the compound
    // pavers: the forecourt in front of the portico, the drive from the gate, the farm track to the sheds and the passage
    // between the paddock and the goat run, a path from the veranda's back steps to the laundry court; lawn for the orchard, the
    // north lawn and the back strip; a pebble strip round the plinth so rain does not splash the walls
    paving: [
      ...ROADS.map(r => [...r.rect, r.finish, 0.025]),   // Second Home: the drive, the approach, the farm roads and paths
      [9, 52.75, 29, 55.75, 'stone', 0.035], [10, 52.75, 56, 66.5, 'paver', 0.025], [29, 46.5, 56, 52.75, 'paver', 0.025], [36, 64, 52, 109.6, 'paver', 0.025], [46, -16, 56, 46.5, 'paver', 0.025], [57, -18, 71, -10, 'paver', 0.025],
      [-7.6, -11.6, -4.6, -3.4, 'paver', 0.03], [-7.6, -11.6, 1.7, -8.6, 'paver', 0.03], [-7.4, 38.375, -4.0, 52.75, 'paver', 0.03], [-4.0, 50.4, 9.2, 53.2, 'paver', 0.03],
      [-17.6, 49, 36, 109.6, 'lawn'], [28.4, -12, 46, 46.5, 'lawn'], [-17.6, -29.6, 57, -12, 'lawn'], [52, 90, 84.6, 99.6, 'lawn'],
      ...[[-3.375, -1.6, 1.7, -0.4], [26.3, -1.6, 29.6, -0.4], [28.4, -0.4, 29.6, 49], [-4.0, 49.375, 12.375, 50.4], [-4.0, 38.375, -3.375, 49.375]].map(pebble),
    ],
    palms: PALMS,
    shadow: 300,                             // Second Home: the sun's shadow box covers the whole two acres
    shrubs: [[30.4, 40, 1.4], [30.4, 44, 1.2]],
    floors: {},
    // drains: the baths' soil to the septic tank behind the laundry court and on to its soak pit; the worker's bath to its
    // own septic tank by the street; the kitchen sink and the yard to the grease trap and on to the banana circle; the
    // laundry to the soak trench
    drains: [
      { kind: 'soil', pts: [[14.5, -0.8], [14.5, -1.8], [14.5, -19]] }, { kind: 'soil', pts: [[17, -22], [20, -22]] },
      { kind: 'soil', pts: [[-3.9, 103.4], [-9, 103.4], [-9, 104.5]] }, { kind: 'soil', pts: [[-12, 104.5], [-12, 101.5]] },
      { kind: 'grey', pts: [[2.5, 37.6], [-9.5, 37.6], [-9.5, 39.5]] }, { kind: 'grey', pts: [[-9.5, 39.5], [-14.5, 40]] },
      { kind: 'grey', pts: [[-13.45, 30.4], [-13.45, 37.6], [-9.5, 37.6]] },
      { kind: 'grey', pts: [[10, -4.4], [4, -4.4], [4, -16.5]] },
    ],
    // no RCC canopy: the side veranda and the kitchen yard are under a steel-sheet roof on pipe posts (fittings above);
    // the balcony's slab roofs the sit-out and the portico
    dims: [[-3.375, -6, 28.375, -6, 31.75, 5.6], [33, -0.375, 33, 37.375, 37.75, 3.1]],   // [ax, ay, bx, by, length, extension]
    north: [44, 20],
    frame: { whole: [-12, -14, 36, 53], plan: [-16, -16, 44, 55] },     // camera framing: street view, plan views
    lamps: ['living', 'dining', 'kitchen', 'master_bed', 'bed2', 'sitout', 'veranda', 'pooja', 'master_suite', 'study', 'lounge', 'balcony'],
  };
})();

export const SIM = false;                       // no simulations for this plan
// The facade (NEXT-CHANGES Round 9): Kerala + Chettinad + modern. Copings with a warm LED line on every parapet; on the
// street, a 2' stone base on the compound wall, stone-clad gate pillars with lamps and a slatted gate. The balcony's front
// parapet is a 1'-6" kerb with a 2'-6" glass railing on it (4' in all).
export const FACADE = { coping: true, wall: { stone: 2, gateSlats: true } };
export const GLASS_RAIL = [{ level: 1, axis: 'h', c: 49, a: 12, b: 28, kerb: 1.5, glass: 2.5 }];
export const FITOUT = { insectMesh: true, windowGrills: true, grillGap: 1 / 3, windowFrame: 'upvc', windowFinish: 'wood', flushDoors: true };   // uPVC frames in a wood-grain finish   // grills and mesh on every window; uPVC frames; flush doors inside, a teak main door
export const SERVICES = true;                   // the viewer loads ./services.js and shows the Services panel
// Rain-water outlets on the terrace [x, y]: two on the west parapet, two on the north; down to the recharge pit. The
// balcony has its own outlet and a pipe down beside the north-east portico pillar (services.js).
export const DOWNPIPES = [[13, 0.4], [27.6, 0.4], [27.6, 22], [27.6, 36.1]];
