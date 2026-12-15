// =============================================================================
// COMPACT DUPLEX LITE — LAYOUT DATA (single source of truth)
// The compact duplex (../compact-duplex-villa) with these changes: the rear-court lotus pond is gone and a third
// bedroom with its own bath stands there, with the store and the utility's wash area where the service court was; the
// parents' bath (suite 2) is step-free; the first-floor OTS courtyard is gone (lounge floor, with a glass skylight above
// it); the car porch is built in: the kitchen in the south-east corner (Agni, Vastu), the dining beside it and a
// dog-legged stair inside the house on the south side, climbing clockwise from the family hall to the upper lounge and
// on to a roof cabin; the old kitchen wing in the north-west keeps the guest lobby, the linen store and the common bath;
// upstairs the game & theatre room sits over bedroom 3, so the front balcony runs on over the formal living, covered by
// the yoga deck; common men's and ladies' baths with a urinal stand side by side over the wash area and the utility,
// off the studio terrace, with a shared handwash on the terrace.
// Then the owner's courtyard round: an open-to-sky courtyard (nadumuttam) at the centre of the family hall, open through
// the upper lounge and the roof; the guest bedroom became the oonjal hall, joined to the family hall, with the pooja in
// its north-east; the dining opens into the family hall so the TV shows from the kitchen's breakfast counter; bedroom 3
// is entered from the suite 2 wardrobe; the front of the crossbar steps out to the kitchen's line, the sit-out runs on
// to the front as a portico under the balcony (a straight front upstairs), the elephants flank its steps under a Kerala
// tiled roof that wraps the thinnai and the whole front; a car shed on four posts over criss-cross pavers; on the roof a
// closed service room beside the stair cabin carries the water tanks and the solar on its own roof. Then no glass round
// the courtyard: a tiled funnel in the roof opening drops the rain down the centre, a bar railing guards the lounge.
// Then the pooja moved to the north-east corner of the house, off the oonjal hall, and the
// work studio ran on over the formal living, in place of that part of the balcony, as one long room. Then the master
// suite was reworked: a wide bedroom, a dressing room with the basins between the lounge and the bath, no upper lobby,
// and a wide west window with a thinnai seat inside it, with another below it in bedroom 2. One door, the balcony's,
// serves the balcony and the porch terrace, which are one open space. Suite 2's bath took the master's layout, its twin
// basins out in the dressing lobby. The foyer became a shallow entry with its arch to the family hall offset from the door. The
// bedroom lobby went into the family hall. Then the main door grew to 5' and its arch to 4', so furniture goes in
// easily; the thinnai went plain, with an outside wash at its kitchen end.
// Then the entrance moved to the edge: the main door went to the north corner of the front court, beside the formal
// living's wall, and the foyer became part of the formal living, so you walk straight into the guest room.
// Then the 10-year round (PLAN-10-YEARS.md): the roof funnel became a raised glass skylight with open, meshed sides; the
// outside wash left the thinnai for a walled kitchen yard on the south side, behind a jali; bedroom 3 got its own door
// off the family hall; a covered walk crosses the studio terrace to the upstairs toilets and the studio.
// Read by viewer/app.js (the shared 3D viewer) and check-plan.mjs (rule checks).
//
// The duplex villa's brief (../duplex-villa) on the same plot, with every room kept and
// each room cut down to the smallest size that still holds its furniture with working
// clearances and clears the NBC 2016 minimums. Same H, same zoning, same structure rules
// and Vastu fixes. The plot, outbuilding, sump corner, gardens and outside bath are
// copied unchanged from the duplex.
//   level 0 = Ground floor — arrival, formal + family living round the courtyard, oonjal hall, pooja, kitchen + dining,
//             the stair, bedroom suite 2, bedroom 3, the guest lobby; plus the outbuilding, the outside bath, the sump
//             corner and the car shed
//   level 1 = First floor  — master suite, upper lounge round the courtyard void, work studio, game & theatre, balcony
//             and terraces
//   level 2 = Roof terrace — stair cabin, service room (tanks + solar on its roof), open terrace, garden, yoga deck
//
// Units: feet. Plan coords: X runs left→right (south→north), Y runs rear→front
// (west→east). The main door faces EAST. Room rects are wall CENTRE-LINES;
// clear sizes, walls, columns and areas are derived.
// =============================================================================

export const T_EXT = 0.75;   // 9" outer wall
export const T_INT = 0.5;    // 6" partition
export const FFL = 2;        // ground floor level (plinth height) above ground
export const WALL_H = 10;
export const SLAB = 1;       // RCC slab + finish
export const DOOR_H = 7;
export const ARCH_H = 8;
export const RAIL_H = 3.5;
export const PARAPET_H = 3.5;  // 3'-6" (1.07 m): over the NBC 1.0 m minimum (the duplex's 3' is under it)
export const COLUMN = 1;     // 12" × 12" RCC column
export const FACING = 'East';

export const PLOT = [-18, -30, 85, 110];   // compound wall centre-line (103' × 140', ≈ 33 cents) — same as the duplex
export const GATE = { a: 36, b: 52 };      // main gate on the east wall (4th pada, Mahendra)
export const LEVELS = [
  { id: 0, name: 'Ground floor', short: 'Ground', key: 'g', ffl: FFL, block: PLOT },
  { id: 1, name: 'First floor', short: 'First', key: 'f', ffl: FFL + WALL_H + SLAB, block: [0, 0, 57.5, 46] },
  { id: 2, name: 'Roof terrace', short: 'Terrace', key: 't', ffl: FFL + 2 * (WALL_H + SLAB), block: [0, 0, 57.5, 46] },
];
export const BLOCK = [0, 0, 57.5, 46];     // H footprint (wall centre-lines), used for the Vastu grid
export const COURTS = { front: [19.5, 37.5, 41.25, 46] };   // the sit-out + portico; the rear court is built over

// +X = North, -X = South, +Y = East, -Y = West (east-facing plan)
export const DIR = { '+x': 'North', '-x': 'South', '+y': 'East', '-y': 'West' };

export const GROUPS = ['Arrival', 'Living', 'Kitchen', 'Service', 'Suite 2', 'Bedroom 3', 'Guest Lobby', 'Master Suite', 'Circulation', 'Work & Leisure', 'Terrace', 'Utilities', 'Outbuilding', 'Sump Corner'];

// Chettinad palette for the shared viewer (other plans stay grey): lime-white walls with a 3' Chettinad-blue dado inside
// and out, blue doors, window frames, plinth and slab bands, teak timber, indigo fabrics, mustard rugs with blue borders,
// brass lamps; red-oxide floors (the 'oxide' finish), Athangudi tiles at the entrance and the pooja (their own colours).
const BLUE = 0x1f4f9c;
export const THEME = {
  colors: {
    wallSide: 0xf6f3ea, ceiling: 0xf6f3ea, door: BLUE, plinth: BLUE,
    woodDark: 0x5b3a1f, woodMid: 0x8a5a2b, woodLight: 0xc49a6c,
    fabricDark: 0x23396b, fabric: 0x3d5c9c, linen: 0xfbfaf6, linenGrey: 0xe8e2d4,
    rug: 0xd9a441, rugBorder: BLUE, cabinet: 0xf3efe6, brass: 0xc9a14a, brassIn: 0xc9a14a,
    leaf: 0x4e7d3c, palmLeaf: 0x6a9a48, trunk: 0x6b4c31, pot: 0xa5532e, soil: 0x6b4a32, tile: 0xb4552f,
  },
  floors: { oxide: 0xb5453a, wet: 0xe4effc, stone: 0xfff1dc, paver: 0xf5c79a, crisscross: 0xf5c79a, lawn: 0x9fd47a, roof: 0xf0a58a, deck: 0xe0a878, carpet: 0x8fa6d8, pebble: 0xe8dcc4 },
  dado: { h: 3, color: BLUE },
};

// Dog-legged stair (see stairPlan): per storey two flights of 9 treads (10") and 10 risers (6.6"), 3'-5½" wide.
export const STAIR = { rooms: ['stairs', 'stair_upper'], riser: 0.55, treads: 9, tread: 10 / 12 };

const SUITE_NOTES = {
  bed: ['King bed, two side tables and a TV wall', 'Bed head to the south wall, west windows onto the garden, a thinnai seat under the wide one'],
};

export const ROOMS = [
  // ═══════════════════════════ GROUND FLOOR ═══════════════════════════════
  // ---- Arrival -------------------------------------------------------------
  { id: 'thinnai', name: 'Thinnai Verandah', local: 'திண்ணை', level: 0, group: 'Arrival', outdoor: true, floor: 'oxide',
    rects: [[-5, 0, 0, 46]], label: [-2.4, 18], labelRot: 90,
    notes: ['A plain raised verandah along the left (south) side: no chairs, no benches, you sit on the floor',
      'Kerala clay-tile roof on timber pillars; the same tiled eave turns the corner and runs along the whole front',
      'The kitchen\'s service door opens onto its front end; steps down from there into the kitchen yard on the south'] },
  { id: 'sitout', name: 'Sit-out & Portico', local: 'முகப்பு', level: 0, group: 'Arrival', outdoor: true, floor: 'athangudi',
    rects: [[19.5, 37.5, 41.25, 46]], label: [24.6, 44.4], labelW: 6,
    notes: ['The whole front court, roofed by the balcony and the tiled eave: seating at the south end, three timber pillars',
      'Steps down to the front walk, a pair of elephant statues on either side under the tiled eave',
      'Footwear stays here: shoe cabinet beside the main door; the car stands in the car shed on the forecourt'] },

  // ---- Living --------------------------------------------------------------
  { id: 'hall', name: 'Formal Living', local: 'வரவேற்பறை', level: 0, group: 'Living', floor: 'oxide',
    rects: [[41.25, 32.25, 51.5, 46], [33, 31, 41.25, 37.5]], label: [46.4, 35.4], labelScale: 0.95,
    notes: ['The room you enter: the main door, in the north corner of the front court, opens straight into it',
      'The old foyer is now its entry end: a lamp under a kolam panel ahead of the door, a 4\' arch on to the family hall beside it',
      'TV wall on the court side facing the sofa set; smart speaker, air purifier, video door phone; windows east and onto the court'] },
  // Family hall: a ring round the open-to-sky courtyard, and the TV corner at the front, open to the dining.
  { id: 'family', name: 'Family Hall', local: 'கூடம்', level: 0, group: 'Living', floor: 'oxide',
    rects: [[19.5, 25.5, 33, 37.5], [15.5, 21.125, 19.5, 29], [33, 25.5, 41.25, 31], [19.5, 13.75, 41.25, 17.5], [19.5, 17.5, 25, 25.5], [33, 17.5, 41.25, 25.5]],
    label: [29.0, 27.3], labelW: 7,
    notes: ['The heart of the house, wrapped round the courtyard (nadumuttam) at the centre',
      'TV on the formal living\'s wall, facing the dining: seen from the kitchen\'s breakfast counter across the dining',
      'A 9\' opening to the oonjal hall; the stair, the suite 2 wardrobe and the guest lobby open straight off it'] },
  { id: 'courtyard', name: 'Courtyard', local: 'நடு முற்றம்', level: 0, group: 'Living', outdoor: true, floor: 'pebble',
    rects: [[25, 17.5, 33, 25.5]], label: [29.0, 24.5], labelW: 5,
    notes: ['Open to the sky at the centre of the house (Brahmasthan, which Vastu keeps open)',
      'Pebbles, an uruli and plants; a timber pillar at each corner, open to the family hall all round',
      'Under a raised glass skylight with open, meshed sides: dry all year, hot air still leaves through the sides; a kerbed cleaning drain round the uruli'] },
  { id: 'oonjal', name: 'Oonjal Hall', local: 'ஊஞ்சல்', level: 0, group: 'Living', floor: 'oxide',
    rects: [[41.25, 18.5, 57.5, 32.25]], label: [49.4, 30.6], labelW: 6,
    notes: ['Where the guest bedroom was: the oonjal (swing) faces the courtyard through a 9\' opening in the family hall',
      'One hall with the family hall; two north windows, one clean rectangle under the work studio',
      'The pooja opens off its east wall'] },
  { id: 'pooja', name: 'Pooja Room', local: 'பூஜை அறை', level: 0, group: 'Living', floor: 'athangudi',
    rects: [[51.5, 32.25, 57.5, 46]], label: [54.5, 36.4], labelScale: 0.7,
    notes: ['In the north-east corner of the house (Ishanya), the place Vastu likes best for a pooja; opens off the oonjal hall',
      'Altar on the east wall, straight ahead of the door: you face east while praying; room for the family to sit together',
      'Work studio above it, no bathroom beside or above; guests in the formal living do not pass it'] },
  { id: 'dining', name: 'Dining', local: 'சாப்பாட்டு அறை', level: 0, group: 'Living', floor: 'oxide',
    rects: [[0, 29, 19.5, 37.5]], label: [13.6, 35.6], labelW: 6,
    notes: ['Where the car porch was: a 6–8 seater beside the kitchen, windows south onto the thinnai',
      'A 7\'-4" opening into the family hall\'s TV corner; a breakfast counter into the kitchen',
      'Hand-wash basin on the stair wall'] },

  // ---- Kitchen (south-east corner: Agni, the Vastu place for fire) ------------
  { id: 'kitchen', name: 'Kitchen', local: 'சமையலறை', level: 0, group: 'Kitchen', floor: 'oxide',
    rects: [[0, 37.5, 19.5, 46]], label: [9.7, 42.2], labelW: 6,
    notes: ['South-east corner of the house (Agni): the hob in the kitchen\'s own south-east corner, the cook faces east',
      'Breakfast counter open to the dining: from it the family-hall TV shows across the dining; sink under the north window',
      'Service door onto the outside wash; porch terrace above — never a bathroom'] },
  { id: 'out_wash', name: 'Kitchen Yard', local: 'பாத்திரம் கழுவும் இடம்', level: 0, group: 'Kitchen', outdoor: true, grade: true, floor: 'wet',
    rects: [[-14, 30, -5.4, 46]], label: [-9.4, 33.6], labelRot: 90, labelScale: 0.7,
    notes: ['A walled yard on the south side, two steps down from the thinnai at the kitchen\'s service door',
      'Dish wash and cleaning trough against the south wall under a tiled lean-to; anti-skid floor falling to a drain',
      'A full-height terracotta jali and a planter close its front (east) side: from the gate it reads as a screen, not dishes',
      'LPG cylinders in a meshed cage against the thinnai plinth, piped to the hob; grinding stone by the trough; grease trap before the garden'] },
  { id: 'kitchen_garden', name: 'Kitchen Garden', local: 'வீட்டுத் தோட்டம்', level: 0, group: 'Kitchen', outdoor: true, grade: true, floor: 'lawn',
    rects: [[-17.6, 4, -5.4, 30]], label: [-11.5, 16.8], labelRot: 90, labelScale: 0.7,
    notes: ['The kitchen side of the plot (south, Agni): the whole south strip behind the kitchen yard, open to it',
      'Firewood adupu for big vessels at the far end, its chimney above head height; drying platform for vadam, chillies and grain in the winter sun',
      'Herb beds, curry leaf and a drumstick tree that shades the yard; a two-bay compost bin',
      'Kitchen and dish water only: through the grease trap to a banana pit, never into the septic line'] },
  { id: 'laundry_court', name: 'Laundry Court', local: 'துணி துவைக்கும் இடம்', level: 0, group: 'Kitchen', outdoor: true, grade: true, floor: 'paver',
    rects: [[35, -12, 59.6, -0.375]], label: [53, -11], labelScale: 0.7,
    notes: ['The bath side of the plot (north-west, Vayu): behind the wash area, the store and the common bath, out to the outside bath and the septic tank',
      'A door from the wash area; washing stone with its tank and a bucket rack under a tiled lean-to on the house wall',
      'Clothes lines in the afternoon sun; a wood-fired water boiler as backup to the roof solar heater',
      'Low walls on the garden side with a gap for the path; every bath drain runs along here in one line with inspection chambers to the septic'] },
  { id: 'store', name: 'Store', local: 'களஞ்சியம்', level: 0, group: 'Kitchen', floor: 'oxide',
    rects: [[41.25, 0, 47.75, 8.5]], label: [44.5, 6.8], labelScale: 0.55,
    notes: ['Household and bulk-grain store: racks and a row of grain sacks',
      'Door from the guest lobby; the day-to-day pantry is under the stair landing',
      'Open studio terrace above, no bathroom over the grain'] },
  { id: 'utility', name: 'Utility', level: 0, group: 'Kitchen', floor: 'wet',
    rects: [[35, 7, 41.25, 13.75]], label: [38.1, 9.0], labelScale: 0.55,
    notes: ['Washer, dryer and a utility sink', 'Door from the guest lobby, arch to the wash area',
      'The men\'s bath stands on it upstairs (wet over wet)'] },
  { id: 'wash', name: 'Wash Area', level: 0, group: 'Kitchen', floor: 'wet',
    rects: [[35, 0, 41.25, 7]], label: [38.1, 4.6], labelScale: 0.55,
    notes: ['Laundry and garden sink on the store wall; a door onto the laundry court; arch to the utility',
      'The ladies\' bath stands on it upstairs (wet over wet)'] },

  // ---- Service -------------------------------------------------------------
  { id: 'stairs', name: 'Staircase', local: 'மாடிப்படி', level: 0, group: 'Circulation', floor: 'oxide',
    rects: [[0, 21.125, 15.5, 29]], label: [7.6, 25.1], labelScale: 0.45, labelW: 6,
    notes: ['Inside the house on the south side (Yama zone, where Vastu wants the stair); none in the centre or north-east',
      'Dog-legged and clockwise: up south from the family hall, right across the landing on the south wall, back north',
      '20 risers of 6.6" a storey, 10" treads, 3\'-5½" flights; pantry shelves under the top landing'] },

  // ---- Suite 2 (ground floor, south-west) ----------------------------------
  { id: 'bed2_bed', name: 'Bedroom 2', local: 'படுக்கையறை', level: 0, group: 'Suite 2', floor: 'oxide', bedroom: true,
    rects: [[0, 0, 14.125, 12.625]], label: [10.0, 10.4], labelW: 4.2,
    notes: [...SUITE_NOTES.bed.slice(0, 2), 'Ground-floor suite for parents: no stairs to climb, step-free bath'] },
  { id: 'bed2_wardrobe', name: 'Suite 2 Wardrobe', level: 0, group: 'Suite 2', floor: 'oxide',
    rects: [[14.125, 0, 19.5, 21.125], [9.775, 12.625, 14.125, 21.125]], label: [15.7, 8.6], labelRot: 90, labelScale: 0.8,
    notes: ['Parents\' dressing lobby: 17\' of full-height wardrobes with a 3\' aisle, the twin basins in its wide end',
      'Door from the family hall, then bedroom 2 and its bath; private now that bedroom 3 has its own door'] },
  { id: 'bed2_bath', name: 'Suite 2 Bath', local: 'குளியலறை', level: 0, group: 'Suite 2', floor: 'wet',
    rects: [[0, 12.625, 9.775, 21.125]], label: [4.9, 13.45], labelScale: 0.55, labelW: 7,
    notes: ['Parents\' bath: the tub and wet zone are one step-free walk-in shower with a fold-down seat',
      'Grab bars in the shower and beside the WC; 3\' door (over the 900 mm accessible minimum)',
      'Laid out as the master\'s, directly below it: shower and WC off one aisle, the twin basins outside in the dressing lobby'] },

  // ---- Bedroom 3 (ground floor, where the rear-court pond was) ---------------
  { id: 'bed3_bed', name: 'Bedroom 3', local: 'படுக்கையறை', level: 0, group: 'Bedroom 3', floor: 'oxide', bedroom: true,
    rects: [[19.5, 0, 29.5, 13.75], [29.5, 7, 35, 13.75]], label: [25.6, 12.3], labelW: 5.6,
    notes: ['Third bedroom, built in the rear court where the lotus pond was',
      'Queen bed head-to-south, study desk under the west window, wardrobe; its own door off the family hall, behind the courtyard',
      'West (Varuna) zone: good for a children\'s room or study; attached bath'] },
  { id: 'bed3_bath', name: 'Bedroom 3 Bath', local: 'குளியலறை', level: 0, group: 'Bedroom 3', floor: 'wet',
    rects: [[29.5, 0, 35, 7]], label: [30.95, 1.4], labelScale: 0.45, labelW: 2.3,
    notes: ['Shower, WC and basin', 'Windows onto the back garden; shares no wall with the kitchen, utility or pooja'] },

  // ---- Guest lobby (north-west, where the two kitchens were) ----
  { id: 'guest_lobby', name: 'Guest Lobby', level: 0, group: 'Guest Lobby', floor: 'oxide',
    rects: [[41.25, 8.5, 57.5, 18.5]], label: [48.4, 11.6], labelW: 6,
    notes: ['Where the open kitchen was: wardrobe and a study desk under the north window',
      'Door from the family hall; doors to the common bath, the linen store, the store and the utility'] },
  { id: 'linen', name: 'Linen Store', level: 0, group: 'Guest Lobby', floor: 'oxide',
    rects: [[47.75, 0, 51.5, 8.5]], label: [49.6, 4.3], labelRot: 90, labelScale: 0.45,
    notes: ['Shelving for linen, luggage and seasonal things', 'Off the guest lobby (it was upstairs where the stair now lands)'] },
  { id: 'common_bath', name: 'Common Bath', local: 'குளியலறை', level: 0, group: 'Guest Lobby', floor: 'wet',
    rects: [[51.5, 0, 57.5, 8.5]], label: [54.3, 6.6], labelScale: 0.5, labelW: 3.6,
    notes: ['For guests and daily use, off the guest lobby (not inside the bedroom)',
      'WC, basin and a glass shower corner',
      'North-west corner (Vayavya), a Vastu-accepted place for a toilet; far from the kitchen and the pooja'] },

  // ---- Outbuilding (front, south-east corner of the plot) -------------------
  { id: 'garage', name: 'Car Garage', level: 0, group: 'Outbuilding', annex: 'outbuilding', floor: 'paver',
    rects: [[-8, 94, 12, 108]], label: [2, 106.4], labelScale: 0.8,
    notes: ['One car, opens onto the forecourt with a rolling shutter', 'Ramp down to the drive', 'Door to the workshop', 'Grain, household boxes, the bicycle and garden tools on its side walls'] },
  { id: 'annex_store', name: 'Maker Workshop', level: 0, group: 'Outbuilding', annex: 'outbuilding', floor: 'tile',
    rects: [[-16, 94, -8, 108]], label: [-12, 101], labelRot: 90, labelScale: 0.7,
    notes: ['Was the store room: a workbench with a tool wall, a 3D printer, a soldering station with a fume extractor, a dust extractor and parts shelves',
      'Entered from the garage: lift the shutter for big jobs; an exhaust fan by the high window clears fumes and dust',
      'Away from the bedrooms, on its own board (the annex DB); the printer stays on through a power cut'] },
  { id: 'worker_room', name: 'Worker Room', level: 0, group: 'Outbuilding', annex: 'outbuilding', floor: 'tile',
    rects: [[-10, 82, 3, 94]], label: [-3.2, 91.6], labelScale: 0.8,
    notes: ['Own door to the forecourt, away from the house entrance',
      'Kitchen on one side, bath on the other — never next to each other'] },
  { id: 'worker_kitchen', name: 'Worker Kitchen', level: 0, group: 'Outbuilding', annex: 'outbuilding', floor: 'tile',
    rects: [[3, 82, 12, 94]], label: [7.5, 87.6], labelW: 6.6,
    notes: ['Counter with sink and two-burner hob; the cook faces east', 'South-east (Agni) corner of the plot'] },
  { id: 'out_bath', name: 'Outside Bath', local: 'குளியலறை', level: 0, group: 'Outbuilding', annex: 'bath', floor: 'wet',
    rects: [[60, -11, 69, -2]], label: [62.6, -9.3], labelScale: 0.5, labelW: 4.4,
    notes: ['North-west of the plot, the Vastu-preferred place for a toilet; moved in from the far corner to just behind the house (10-year plan)',
      'Between the laundry court and the septic tank: a short drain, and no long walk across the garden at night',
      'WC, shower and basin for garden work and visitors; door on the south side onto the laundry court'] },
  { id: 'worker_bath', name: 'Worker Bath', local: 'குளியலறை', level: 0, group: 'Outbuilding', annex: 'outbuilding', floor: 'wet',
    rects: [[-16, 82, -10, 94]], label: [-12.6, 88.6], labelRot: 90, labelScale: 0.6,
    notes: ['WC, basin and shower; also serves the garden and drivers'] },

  // ---- Sump corner (front, north-east of the plot) ---------------------------
  // Three square units in a row going into the plot: the shop (the only one on the compound wall), then one unit
  // split into the motor room (entered from the shop) and a wash store, then the dog room. Three outside doors,
  // all on the south side, onto the open yard. (No toilet here: the outside bath is in the plot's north-west.) The washing place
  // moved to the laundry court on the bath side, so this north-east yard stays open and dry (10-year plan).
  { id: 'gate_store', name: 'Shop · Street Window', local: 'கடை', level: 0, group: 'Sump Corner', annex: 'sump', floor: 'tile',
    rects: [[68, 101.125, 77, 110]], label: [71.4, 106.6], labelScale: 0.5, labelW: 5.2,
    notes: ['Square room, the only one attached to the compound wall',
      'Counter window straight onto the road: a small shop, or parcels, milk and gas cylinders',
      'Door on the south side onto the yard; inner door to the motor room'] },
  { id: 'motor_room', name: 'Motor Room', local: 'மோட்டார் அறை', level: 0, group: 'Sump Corner', annex: 'sump', floor: 'tile',
    rects: [[72.5, 92.375, 77, 101.125]], label: [73.6, 96.75], labelRot: 90, labelScale: 0.45, labelW: 6,
    notes: ['Entered from the shop only — no door of its own to the outside',
      'Sump and borewell pumps, pressure tank and starter panel',
      'Sump right outside its north wall, louvred vent above it'] },
  { id: 'wash_store', name: 'Tool Store', level: 0, group: 'Sump Corner', annex: 'sump', floor: 'tile',
    rects: [[68, 92.375, 72.5, 101.125]], label: [69.4, 96.75], labelRot: 90, labelScale: 0.45, labelW: 5,
    notes: ['Shares one square unit with the motor room; door on the south side onto the yard',
      'Garden tools, hose and seed store; the buckets and detergent moved with the washing place to the laundry court',
      'Took the place of the outside bath, which moved out of the north-east (Vastu)'] },
  { id: 'dog_shelter', name: 'Dog Room', local: 'நாய் கூண்டு', level: 0, group: 'Sump Corner', annex: 'sump', floor: 'wet',
    rects: [[68, 83.5, 77, 92.375]], label: [71, 85.6], labelScale: 0.5, labelW: 4.4,
    notes: ['Square room at the end of the row; grille gate on the south side',
      'Grille openings on three sides for air, washable floor',
      'Near the gate to guard it, well apart from the play area'] },
  { id: 'yard', name: 'Open Yard', local: 'திறந்த வெளி', level: 0, group: 'Sump Corner', annex: 'sump', outdoor: true, grade: true, floor: 'paver',
    rects: [[46, 74, 77, 83.5], [46, 83.5, 68, 95], [52, 95, 68, 110]], label: [59.6, 101.6], labelScale: 0.9,
    notes: ['Open space in front of the three doors, joined to the gate apron',
      'Kept open and dry: the clothes-washing place moved to the laundry court on the bath side (Vastu: a clear north-east)',
      'Banana trees screen it from the front walkway and drink the washing water'] },
  { id: 'play_area', name: "Children's Play Area", local: 'விளையாட்டு இடம்', level: 0, group: 'Sump Corner', annex: 'sump', outdoor: true, grade: true, floor: 'soft',
    rects: [[46, 58, 84, 72]], label: [65, 69.7], labelScale: 0.8,
    notes: ['Sandpit, swing, slide and see-saw in a row on a soft play surface',
      'Hedge, small flowering trees and a bench for parents',
      'Right in front of the formal living’s east window, away from the yard and the dog'] },

  // ═══════════════════════════ FIRST FLOOR ════════════════════════════════
  // ---- Master suite (in the south-west, over suite 2) -----------------------
  { id: 'master_bed', name: 'Master Bedroom', local: 'படுக்கையறை', level: 1, group: 'Master Suite', floor: 'oxide', bedroom: true,
    rects: [[0, 0, 19.5, 12.625]], label: [10.5, 10.9], labelW: 5,
    notes: [...SUITE_NOTES.bed, 'One wide room over bedroom 2 and its wardrobe, in the south-west (Vastu): a thinnai seat under the wide west window, two chairs at the window beside it',
      'Entered through the dressing room, a short walk from the lounge door'] },
  { id: 'master_wardrobe', name: 'Dressing & Walk-in', level: 1, group: 'Master Suite', floor: 'oxide',
    rects: [[9.775, 12.625, 19.5, 21.125]], label: [14.8, 17.3], labelScale: 0.7, labelW: 5.5,
    notes: ['Dressing room between the lounge, the bedroom and the bath: twin basins, wardrobes on two walls, a full-length mirror',
      'Door from the lounge; doors to the bedroom and the bath; no outer wall, so artificial light'] },
  { id: 'master_bath', name: 'Master Bath', local: 'குளியலறை', level: 1, group: 'Master Suite', floor: 'wet',
    rects: [[0, 12.625, 9.775, 21.125]], label: [4.9, 13.7], labelScale: 0.7, labelW: 7,
    notes: ['Soaking tub, wet shower and WC off one aisle, door from the dressing room; the twin basins stand outside it',
      'Wet fittings directly above the suite 2 bath; out of the south-west corner (Vastu)'] },

  // ---- Circulation ---------------------------------------------------------
  { id: 'stair_upper', name: 'Stairwell', level: 1, group: 'Circulation', floor: 'oxide',
    rects: [[0, 21.125, 15.5, 29]], floorRects: [[11.375, 21.125, 15.5, 29]], label: [13.4, 25.1], labelRot: 90, labelScale: 0.42, labelW: 5,
    notes: ['The stair arrives on a landing over its foot, straight into the lounge through a 6\' arch',
      'The same dog-leg climbs on to the roof cabin'] },
  { id: 'lounge', name: 'Upper Lounge', level: 1, group: 'Work & Leisure', floor: 'oxide',
    rects: [[19.5, 25.5, 41.25, 37.5], [19.5, 13.75, 41.25, 17.5], [19.5, 17.5, 25, 25.5], [33, 17.5, 41.25, 25.5], [15.5, 21.125, 19.5, 29]], label: [29.0, 27.3],
    notes: ['Family lounge and library wrapped round the courtyard void, open to it behind a 3\'-6" MS bar railing, no glass',
      'The stair opens straight into it, no lobby; doors to the master suite, the game room, the balcony and the studio terrace',
      'Above the family hall and the formal living\'s entry end'] },
  { id: 'ots', name: 'Courtyard Void', local: 'நடு முற்றம்', level: 1, group: 'Circulation', outdoor: true, void: true, floor: 'pebble',
    rects: [[25, 17.5, 33, 25.5]], floorRects: [], label: [29.0, 21.5], labelW: 5,
    notes: ['The ground-floor courtyard open on up to the roof skylight', 'Bar railing, no glass; daylight from the full 8\' × 8\' of sky'] },

  // ---- Work, leisure + terraces --------------------------------------------
  { id: 'studio', name: 'Work Studio', level: 1, group: 'Work & Leisure', floor: 'oxide',
    rects: [[41.25, 18.5, 57.5, 46]], label: [49.2, 29.2], labelW: 6.6,
    notes: ['Private work room, one long room 27\'-6" from the studio terrace to the front, over the oonjal hall and the formal living',
      'Desk faces north (Kubera — the Vastu direction for work and money); sitting area at the front, windows east, north and onto the balcony',
      'Meeting table for four; entered by its French doors from the studio terrace, no door from the lounge'] },
  { id: 'game', name: 'Game & Theatre', level: 1, group: 'Work & Leisure', floor: 'carpet',
    rects: [[19.5, 0, 35, 13.75]], label: [32.4, 5.4], labelRot: 90, labelScale: 0.6,
    notes: ['Over bedroom 3, on its walls: screen wall, two rows of recliners (rear row raised), foosball',
      'Office desk on the north wall; two west windows',
      'Door from the lounge; about the size of the work studio'] },

  // ---- Common toilets: side by side in the crossbar, over the wash area and the utility (wet over wet, never a kitchen) ----
  { id: 'ladies_bath', name: 'Ladies\' Bath', local: 'குளியலறை', level: 1, group: 'Service', floor: 'wet',
    rects: [[35, 0, 41.25, 7]], label: [38.1, 4.6], labelScale: 0.45, labelW: 3.4,
    notes: ['WC and a shower', 'Door from the studio terrace, beside the shared handwash', 'Over the wash area'] },
  { id: 'mens_bath', name: 'Men\'s Bath', local: 'குளியலறை', level: 1, group: 'Service', floor: 'wet',
    rects: [[35, 7, 41.25, 13.75]], label: [39.2, 12.4], labelScale: 0.45, labelW: 3.4,
    notes: ['A urinal, and a WC behind a partition', 'Door from the studio terrace, beside the shared handwash',
      'Over the utility'] },
  { id: 'balcony', name: 'Front Balcony', level: 1, group: 'Terrace', outdoor: true, floor: 'stone',
    rects: [[19.5, 37.5, 41.25, 46]], label: [30.4, 41.6],
    notes: ['One straight front with the porch terrace, over the sit-out and portico, up to the work studio\'s wall',
      'Open to the porch terrace; its double doors into the lounge are the one door to both'] },
  { id: 'terrace_porch', name: 'Porch Terrace', level: 1, group: 'Terrace', outdoor: true, floor: 'stone',
    rects: [[0, 29, 19.5, 46]], label: [10.0, 42.4],
    notes: ['On the kitchen and dining slab (no bathroom over the kitchen)',
      'No door of its own: reached through the front balcony; a window onto it from the lounge; seating for two'] },
  { id: 'terrace_rear', name: 'Studio Terrace', level: 1, group: 'Terrace', outdoor: true, floor: 'stone',
    rects: [[41.25, 0, 57.5, 18.5]], label: [49.0, 15.3],
    notes: ['One clean rectangle over the guest lobby, the store, the linen store and the common bath',
      'Door from the lounge; the work studio, the men\'s and ladies\' baths and a handwash open off it',
      'Kitchen-garden grow beds'] },

  // ═══════════════════════════ ROOF TERRACE ═══════════════════════════════
  { id: 'stair_roof', name: 'Stair Cabin', level: 2, group: 'Utilities', floor: 'oxide',
    rects: [[0, 21.125, 15.5, 29]], floorRects: [[11.375, 21.125, 15.5, 29]], label: [13.4, 25.1], labelRot: 90, labelScale: 0.42, labelW: 5,
    notes: ['Stair head-room (mumty), opening into the service room', 'Heavy in the south, as Vastu prefers'] },
  { id: 'service_room', name: 'Service Room', level: 2, group: 'Utilities', floor: 'wet',
    rects: [[0, 0, 19.5, 21.125], [15.5, 21.125, 19.5, 29]], label: [9.75, 18.2], labelW: 7,
    notes: ['Closed utility joined to the stair cabin, over the master suite: washing stone and tank, drying lines for rainy days, storage racks',
      'Its roof carries the two 2,000 L water tanks (south-west, Vastu), the solar water heater and 8 solar panels (≈ 4 kW); steel ladder up from the terrace',
      'Door out onto the open terrace; jali windows south and west'] },
  { id: 'roof_utility', name: 'Open Terrace', level: 2, group: 'Utilities', outdoor: true, floor: 'roof',
    rects: [[19.5, 0, 41.25, 17.5], [19.5, 17.5, 25, 25.5], [33, 17.5, 41.25, 25.5], [19.5, 25.5, 41.25, 37.5]], label: [30.4, 9.4],
    notes: ['One clean rectangle over the crossbar: drying lines in the sun, the rain-water harvesting filter',
      'The courtyard\'s skylight stands in it on a curb that keeps the terrace\'s own water out; a walkway grating beside it for cleaning',
      'Off the service room; runs on into the terrace garden and the yoga deck'] },
  { id: 'ots_sky', name: 'Courtyard Skylight', level: 2, group: 'Utilities', outdoor: true, void: true, floor: 'roof',
    rects: [[25, 17.5, 33, 25.5]], floorRects: [], label: [29.0, 21.5], labelW: 5, cap: { rise: 1.5, overhang: 2 },
    notes: ['A clear polycarbonate cap on four posts, 1\'-6" above the 18" curb and 2\' past it on every side: rain driven at up to 45° stays out',
      'The sides stay open behind stainless insect mesh and a bird guard, so hot air still rises out of the house',
      'MS safety grid across the opening; reach it from the cat ladder and clean it from the grating beside it'] },
  { id: 'roof_garden', name: 'Terrace Garden', level: 2, group: 'Terrace', outdoor: true, floor: 'lawn',
    rects: [[41.25, 18.5, 57.5, 32.25]], label: [42.7, 25.4], labelRot: 90, labelScale: 0.7,
    notes: ['Light synthetic turf and planters over the work studio',
      'Pergola with seating', 'Heavy soil kept off the north-east roof (Vastu)'] },
  { id: 'roof_ne', name: 'Yoga Deck', level: 2, group: 'Terrace', outdoor: true, floor: 'deck',
    rects: [[41.25, 32.25, 57.5, 46]], label: [49.4, 44.2],
    notes: ['North-east roof kept low and light (Vastu): deck tiles and a few pots only',
      'Morning sun from the east for yoga and prayer; roofs the front of the work studio'] },
];

// Upper partitions and walls with no wall under them, carried by a short beam between columns instead.
export const BEAMS = [
  { level: 1, axis: 'h', c: 12.625, a: 14.125, b: 19.5 },    // bedroom | dressing room, over suite 2's wardrobe
  { level: 2, axis: 'v', c: 19.5, a: 21.125, b: 29 },        // service room's east wall, over the lounge by the stair
  { level: 1, axis: 'v', c: 41.25, a: 32.25, b: 37.5 },      // lounge | studio wall, over the formal living's open entry end (old foyer wall)
];
// Room pairs with no masonry wall between them (open plan, glass, open terrace).
export const OPEN = [['courtyard', 'family'], ['ots', 'lounge']];
// Of those, the ones closed by full-height glass sliding walls.
export const GLASS = [];
// Rooms joined vertically (for reachability).
export const LINKS = [['stairs', 'stair_upper'], ['stair_upper', 'stair_roof']];
// Railings on open floor edges inside the house: MS bars round the courtyard void (the dog-leg has a mid wall instead).
export const RAILS = [
  { level: 1, axis: 'h', c: 17.5, a: 25, b: 33, bars: true }, { level: 1, axis: 'h', c: 25.5, a: 25, b: 33, bars: true },
  { level: 1, axis: 'v', c: 25, a: 17.5, b: 25.5, bars: true }, { level: 1, axis: 'v', c: 33, a: 17.5, b: 25.5, bars: true },
];

// Extra columns beyond the wall junctions (none: timber pillars carry the portico front and the courtyard corners).
export const EXTRA_COLUMNS = [[14.125, 21.125]];   // on the master bath's back wall line: keeps the grid now the wall below stops short

// Doors sit on a wall centre-line. type: single | double | slide | shutter | grille | arch | opening.
// into: room the leaf swings into. hinge: 'a' = low-coordinate jamb, 'b' = high.
export const DOORS = [
  // ── Ground floor: only two doors lead outside — the main door and the service door ──
  { level: 0, x: 38, y: 37.5, w: 5, type: 'double', into: 'hall', name: 'Main door' },   // north corner of the front court
  { level: 0, x: 35.375, y: 31, w: 4, type: 'arch' },                   // formal living's entry end → family hall, left of the lamp
  { level: 0, x: 41.25, y: 23.75, w: 9, type: 'opening' },              // family hall ↔ oonjal hall: one hall on a beam
  { level: 0, x: 54.5, y: 32.25, w: 3, type: 'double', into: 'pooja' }, // oonjal hall → pooja, facing the altar
  { level: 0, x: 15.5, y: 27.0, w: 3, type: 'arch' },                   // family hall → stair foot
  { level: 0, x: 19.5, y: 33.25, w: 7.3, type: 'opening' },             // dining ↔ family hall's TV corner
  { level: 0, x: 11, y: 37.5, w: 13, type: 'opening' },                 // dining ↔ kitchen, over the breakfast counter
  { level: 0, x: 0, y: 42.1, w: 2.75, type: 'single', into: 'kitchen', hinge: 'b', name: 'Service door' },   // onto the thinnai, steps down to the kitchen yard
  { level: 0, x: 17.5, y: 21.125, w: 2.75, type: 'single', into: 'bed2_wardrobe', hinge: 'a' },
  { level: 0, x: 14.125, y: 10.4, w: 3, type: 'single', into: 'bed2_bed', hinge: 'b' },
  { level: 0, x: 9.775, y: 14.6, w: 3, type: 'single', into: 'bed2_bath', hinge: 'a' },       // parents' bath: 3' door
  { level: 0, x: 21.6, y: 13.75, w: 2.75, type: 'single', into: 'bed3_bed', hinge: 'a', name: 'Bedroom 3 door', vent: true },   // family hall → bedroom 3
  { level: 0, x: 41.25, y: 16.1, w: 3, type: 'single', into: 'guest_lobby', hinge: 'a' },    // family hall → guest lobby
  { level: 0, x: 53.0, y: 8.5, w: 2.5, type: 'single', into: 'common_bath', hinge: 'a' },
  { level: 0, x: 49.6, y: 8.5, w: 2, type: 'single', into: 'linen', hinge: 'a' },
  { level: 0, x: 42.9, y: 8.5, w: 2.5, type: 'single', into: 'store', hinge: 'a' },
  { level: 0, x: 41.25, y: 11.0, w: 2.5, type: 'single', into: 'utility', hinge: 'b' },
  { level: 0, x: 38.1, y: 7, w: 3, type: 'arch' },                     // utility ↔ wash area
  { level: 0, x: 29.5, y: 3.6, w: 2.5, type: 'single', into: 'bed3_bath', hinge: 'b' },
  // ── Outbuilding ──
  { level: 0, x: 12, y: 101, w: 9, type: 'shutter', name: 'Garage shutter' },
  { level: 0, x: -8, y: 101, w: 3, type: 'single', into: 'annex_store', hinge: 'a' },
  { level: 0, x: 0, y: 82, w: 3, type: 'single', into: 'worker_room', hinge: 'a', name: 'Worker room door' },
  { level: 0, x: 3, y: 88, w: 2.75, type: 'single', into: 'worker_kitchen', hinge: 'a', vent: true },
  { level: 0, x: -10, y: 92, w: 2.5, type: 'single', into: 'worker_bath', hinge: 'b' },
  // ── Sump corner ──
  { level: 0, x: 68, y: 105.6, w: 3, type: 'single', into: 'gate_store', hinge: 'b', name: 'Shop door' },
  { level: 0, x: 74.75, y: 101.125, w: 2.5, type: 'single', into: 'motor_room', hinge: 'a', name: 'Motor room door (from the shop)' },
  { level: 0, x: 68, y: 96.75, w: 2.5, type: 'single', into: 'wash_store', hinge: 'b', name: 'Tool store door' },
  { level: 0, x: 60, y: -6.55, w: 2.5, type: 'single', into: 'out_bath', hinge: 'a', name: 'Outside bath door' },
  { level: 0, x: 37, y: 0, w: 3, type: 'single', into: 'wash', hinge: 'a', name: 'Laundry door' },
  { level: 0, x: 68, y: 88, w: 3, type: 'grille', into: 'dog_shelter', hinge: 'b', name: 'Dog room gate' },
  // ── First floor ──
  { level: 1, x: 17.5, y: 21.125, w: 2.75, type: 'single', into: 'master_wardrobe', hinge: 'a' }, // lounge → dressing room
  { level: 1, x: 16, y: 12.625, w: 2.5, type: 'single', into: 'master_bed', hinge: 'a' },
  { level: 1, x: 9.775, y: 14.6, w: 2.5, type: 'single', into: 'master_bath', hinge: 'a' },
  { level: 1, x: 15.5, y: 25, w: 6, type: 'arch' },                     // lounge → stair landing
  { level: 1, x: 41.25, y: 16.1, w: 3, type: 'single', into: 'terrace_rear', hinge: 'b', name: 'Lounge terrace door' },   // opens out
  { level: 1, x: 49.4, y: 18.5, w: 4.5, type: 'double', into: 'studio', name: 'Studio terrace doors' },
  { level: 1, x: 30.5, y: 37.5, w: 4.5, type: 'double', into: 'lounge', name: 'Balcony doors' },
  { level: 1, x: 33.0, y: 13.75, w: 2.75, type: 'single', into: 'game', hinge: 'b', name: 'Game room door', vent: true },
  { level: 1, x: 41.25, y: 5.2, w: 2.5, type: 'single', into: 'ladies_bath', hinge: 'a', name: 'Ladies\' bath door' },
  { level: 1, x: 41.25, y: 9.0, w: 2.5, type: 'single', into: 'mens_bath', hinge: 'b', name: 'Men\'s bath door' },
  // ── Roof ──
  { level: 2, x: 15.5, y: 25.05, w: 2.75, type: 'single', into: 'stair_roof', hinge: 'a', name: 'Stair cabin door' },
  { level: 2, x: 19.5, y: 25.05, w: 3, type: 'single', into: 'service_room', hinge: 'b', name: 'Terrace door' },
];

// Windows on outer walls. sill / head: height above that level's floor.
export const WINDOWS = [
  // ── Ground floor ──
  { level: 0, x: 5.6, y: 0, w: 3, sill: 2.5, head: 7, shade: { d: 2.5, fins: 1.5, blind: true } },         // bedroom 2, west, beside the bed
  { level: 0, x: 10.75, y: 0, w: 5.5, sill: 1.5, head: 7, shade: { d: 2.5, fins: 1.5, blind: true } },     // bedroom 2, west, over the thinnai seat
  { level: 0, x: 0, y: 11.1, w: 2, sill: 3, head: 7 },          // bedroom 2, south
  { level: 0, x: 0, y: 17.6, w: 2.5, sill: 5, head: 7 },        // suite 2 bath, by the tub
  { level: 0, x: 15.4, y: 0, w: 1.5, sill: 5, head: 7 },        // suite 2 wardrobe, over the aisle
  { level: 0, x: 0, y: 25.05, w: 3, sill: 6.5, head: 9.5 },     // stair, south, at the mid landing
  { level: 0, x: 0, y: 33.25, w: 4, sill: 2.5, head: 7 },       // dining, south onto the thinnai
  { level: 0, x: 9.75, y: 46, w: 5, sill: 3.5, head: 7 },       // kitchen, east, over the counter
  { level: 0, x: 19.5, y: 44, w: 2.5, sill: 3.5, head: 7 },     // kitchen, north, over the sink
  { level: 0, x: 24.5, y: 0, w: 4, sill: 2.5, head: 7, shade: { d: 2.5, fins: 1.5, blind: true } },        // bedroom 3, west onto the back garden
  { level: 0, x: 33.3, y: 0, w: 2, sill: 5, head: 7 },          // bedroom 3 bath
  { level: 0, x: 26.25, y: 37.5, w: 5.5, sill: 1.5, head: 8 },  // family TV corner → sit-out: wide, jali shutters
  { level: 0, x: 48.4, y: 46, w: 4.5, sill: 2, head: 7.5 },       // formal living, east
  { level: 0, x: 57.5, y: 40, w: 4.5, sill: 2.5, head: 7 },     // pooja, north
  { level: 0, x: 41.25, y: 43.75, w: 3, sill: 2.5, head: 7 },   // formal living → sit-out
  { level: 0, x: 57.5, y: 22.1, w: 4.5, sill: 2.5, head: 7 },   // oonjal hall, north
  { level: 0, x: 57.5, y: 29, w: 2.5, sill: 3.5, head: 7 },     // oonjal hall, north
  { level: 0, x: 57.5, y: 4.25, w: 2, sill: 5, head: 7 },       // common bath ventilator
  { level: 0, x: 57.5, y: 14, w: 4.5, sill: 3, head: 7 },       // guest lobby, north, over the desk
  { level: 0, x: 44.5, y: 0, w: 2.5, sill: 4, head: 7 },        // store
  // ── Outbuilding ──
  { level: 0, x: 2, y: 108, w: 4, sill: 5, head: 7 },           // garage
  { level: 0, x: -16, y: 101, w: 2, sill: 5.5, head: 7 },       // store
  { level: 0, x: -6.5, y: 82, w: 3, sill: 3, head: 7 },         // worker room
  { level: 0, x: 12, y: 88, w: 3, sill: 3.5, head: 7 },         // worker kitchen
  { level: 0, x: -16, y: 88, w: 2, sill: 5, head: 7 },          // worker bath
  { level: 0, x: 72.5, y: 110, w: 4, sill: 3, head: 6.5, hatch: true },  // shop: open counter window onto the road
  { level: 0, x: 77, y: 96.75, w: 2, sill: 6, head: 7.5 },      // motor room vent over the sump
  { level: 0, x: 68, y: 99.9, w: 1.4, sill: 6, head: 7.5, shade: { d: 1.75 } },     // wash store ventilator
  { level: 0, x: 69, y: -6.55, w: 2, sill: 5.5, head: 7 },      // outside bath ventilator
  { level: 0, x: 68, y: 91.4, w: 1.4, sill: 1.5, head: 6, grille: true, shade: { d: 1.75 } },   // dog room: grille openings on three sides
  { level: 0, x: 77, y: 88, w: 3, sill: 1.5, head: 6, grille: true },
  { level: 0, x: 72.5, y: 83.5, w: 3, sill: 1.5, head: 6, grille: true, shade: { d: 1.75 } },
  // ── First floor ──
  { level: 1, x: 5.6, y: 0, w: 3, sill: 5, head: 7, shade: { d: 2.5, fins: 1.5, blind: true } },           // master bedroom, west, beside the bed: a high window (less afternoon sun, privacy at the bed)
  { level: 1, x: 10.75, y: 0, w: 5.5, sill: 1.5, head: 7, shade: { d: 2.5, fins: 1.5, blind: true } },     // master bedroom, west, over the thinnai seat
  { level: 1, x: 0, y: 11.1, w: 2, sill: 3, head: 7 },          // master bedroom, south
  { level: 1, x: 0, y: 17.6, w: 2.5, sill: 5, head: 7 },        // master bath, by the tub
  { level: 1, x: 15.75, y: 0, w: 3, sill: 2.5, head: 7, shade: { d: 2.5, fins: 1.5, blind: true } },       // master bedroom, west, at the sitting corner (3', was 4': less west glass)
  { level: 1, x: 0, y: 25.05, w: 3, sill: 6.5, head: 9.5, shade: { d: 1.75 } },     // stair, south, at the mid landing
  { level: 1, x: 19.5, y: 32.5, w: 3.5, sill: 2.5, head: 7, shade: { d: 1.75 } },   // lounge → porch terrace
  { level: 1, x: 17.5, y: 29, w: 2.75, sill: 2.5, head: 7, shade: { d: 1.75 } },    // lounge by the stair → porch terrace, where its door was
  { level: 1, x: 24.5, y: 37.5, w: 3.5, sill: 2.5, head: 7, shade: { d: 1.75 } },   // lounge → balcony
  { level: 1, x: 57.5, y: 25.4, w: 5, sill: 2.5, head: 7 },     // work studio, north, over the desk
  { level: 1, x: 57.5, y: 39, w: 5, sill: 2.5, head: 7 },       // work studio, north, at the sitting area
  { level: 1, x: 49.4, y: 46, w: 8, sill: 2.5, head: 7 },       // work studio, east, the front
  { level: 1, x: 41.25, y: 41.75, w: 3, sill: 2.5, head: 7, shade: { d: 1.75 } },   // work studio → balcony
  { level: 1, x: 21.4, y: 0, w: 2.8, sill: 3, head: 7, shade: { d: 2.5, fins: 1.5, blind: true } },        // game room, west, either side of the screen wall
  { level: 1, x: 32.85, y: 0, w: 2.5, sill: 3, head: 7, shade: { d: 2.5, fins: 1.5, blind: true } },
  { level: 1, x: 39.75, y: 0, w: 2, sill: 5, head: 7 },         // ladies' bath ventilator
  { level: 1, x: 41.25, y: 12.6, w: 1.6, sill: 5.5, head: 7, shade: { d: 1.75 } },  // men's bath ventilator, over the terrace handwash
  // ── Roof: the service room's jali windows ──
  ...[[0, 5.5], [0, 16.5], [4.5, 0], [10, 0]].map(([x, y]) => ({ level: 2, x, y, w: 4, sill: 3, head: 7, grille: true })),
];

// Small floor tags (bath divisions, stair arrows, notes on the plan).
const BATH_TAGS = [['1 · TUB', 1.9], ['2 · WET', 4.875], ['3 · WC', 8.15]];
export const TAGS = [
  ...[['1 · SEAT SHOWER', 3.4], ['2 · WC', 8.15]].map(([text, x]) => ({ level: 0, room: 'bed2_bath', text, x, y: 14.45 })),
  { level: 0, room: 'bed2_wardrobe', text: '3 · DRY', x: 11.9, y: 18.3 },
  ...BATH_TAGS.map(([text, x]) => ({ level: 1, room: 'master_bath', text, x, y: 15.4 })),
  { level: 1, room: 'master_wardrobe', text: '4 · DRY', x: 11.9, y: 18.3 },
  { level: 0, room: 'stairs', text: 'UP', x: 13.3, y: 27.0 },
  { level: 1, room: 'stair_upper', text: 'UP · DN', x: 13.3, y: 25.05 },
  { level: 2, room: 'stair_roof', text: 'DN', x: 13.3, y: 25.05 },
  { level: 0, text: 'MAIN GATE', x: 44, y: 112.4, ground: true },
  { level: 0, text: 'BACK GARDEN', x: 30, y: -17, ground: true },
  { level: 0, text: 'GREASE TRAP', x: -9.4, y: 29.2, small: true, ground: true },
  { level: 0, text: 'BANANA PIT', x: -11.8, y: 17.4, small: true, ground: true },
  { level: 0, text: 'BOILER', x: 50.6, y: -3.6, small: true, ground: true },
  { level: 0, text: 'FORECOURT', x: 26, y: 70, ground: true },
  { level: 0, text: 'CAR SHED', x: 9.8, y: 74.4, small: true, ground: true },
  { level: 0, text: 'BOREWELL (NE)', x: 81, y: 102.6, small: true, ground: true },
  { level: 0, text: 'SUMP 10,000 L', x: 80.5, y: 93.2, small: true, ground: true },
  { level: 0, text: 'STREET WINDOW', x: 72.5, y: 112.4, small: true, ground: true },
  { level: 0, text: 'SEPTIC TANK (NW)', x: 76, y: -8.6, small: true, ground: true },
  { level: 0, text: 'SOAK PIT', x: 64, y: -21.8, small: true, ground: true },
  { level: 2, room: 'roof_utility', text: 'LADDER TO TANKS + SOLAR', x: 22.6, y: 6.2, small: true },
  { level: 2, room: 'roof_utility', text: 'RWH FILTER', x: 39.6, y: 17.6, small: true },
];

// Furniture: t = builder, x/y = footprint centre, rot = facing (0 → +Y/front, 90 → +X, 180 → -Y, 270 → -X).
// Suite 2's layout: bed head to the south, bath fixtures on the wall shared with the common bath.
const SUITE = (level) => [
  { level, t: 'bed', x: 4.0, y: 6.2, w: 6.5, l: 7.25, rot: 90 },
  { level, t: 'rug', x: 7.0, y: 6.2, w: 7, d: 7.5 },
  { level, t: 'tvUnit', x: 13.05, y: 6.2, w: 4.5, rot: 270 },
  { level, t: 'armchair', x: 10.6, y: 1.9 },
  { level, t: 'wardrobe', x: 18.125, y: 9.1, len: 17, rot: 270 },
  { level, t: 'mirror', x: 14.45, y: 14.4, w: 2.5, rot: 90 },
  // bath, along the east wall: WC cubicle and dry vanity (two basins, two mirrors) in both suites
  { level, t: 'partition', x: 6.525, y: 18.6, len: 4.5 },
  { level, t: 'partition', x: 9.775, y: 18.6, len: 4.5 },
  { level, t: 'wc', x: 8.15, y: 19.9, rot: 180 },
  { level, t: 'vanity', x: 11.9, y: 19.95, w: 3.9, rot: 180 },
];
// Master bath: 1 tub | 2 wet shower beside the WC and vanity above.
const BATH4 = (level) => [
  { level, t: 'tub', x: 1.9, y: 18.0, rot: 90 },
  { level, t: 'shower', x: 4.875, y: 18.375, w: 3.05, d: 5, rot: 180, glass: ['right', 'front'] },
];
// Parents' bath (suite 2): tub + wet zone become one step-free walk-in shower with a fold-down seat; grab bars.
const BATH_PARENTS = [
  { level: 0, t: 'shower', x: 3.4, y: 18.375, w: 6, d: 5, rot: 180 },
  { level: 0, t: 'showerSeat', x: 1.0, y: 18.4, w: 2.2, rot: 90 },
  { level: 0, t: 'grabBar', x: 3.4, y: 20.6, len: 2.5, rot: 180 },
  { level: 0, t: 'grabBar', x: 6.9, y: 19.6, len: 2, rot: 90 },
];
const yard = o => ({ level: 0, lift: -FFL, ...o });      // things standing on the ground, not the plinth

// Garden: trees and shrubs that grow well in Tamil Nadu, placed so their roots stay clear of the house and the buried
// services. Root class: L = big tree (20' from the plinth, 15' from any pit, 10' from a buried pipe), M = medium
// (10' / 10' / 6'), S = small tree or shrub (5' / 6' / 3'). check-plan holds every tree and palm to its class.
// Tall trees stand south and west (Vastu), where they also shade the west wall in the afternoon; the north and the
// north-east keep to low flowering shrubs. Sizes are for trees about ten years old.
export const CLEARANCE = { L: { plinth: 20, pit: 15, pipe: 10 }, M: { plinth: 10, pit: 10, pipe: 6 }, S: { plinth: 5, pit: 6, pipe: 3 } };
export const PLANTING = [
  // west garden: a row of shade and fruit trees across the back of the house
  { name: 'Neem', local: 'வேம்பு', form: 'neem', cls: 'L', x: -10, y: -22, h: 15, r: 7.5, why: 'evergreen shade on the south-west corner; dry-hardy; leaves keep pests off' },
  { name: 'Mango', local: 'மா', form: 'mango', cls: 'L', x: 2, y: -22, h: 9, r: 8, why: 'broad low canopy in front of bedroom 2 and the master bedroom above it; fruit in April to June' },
  { name: 'Jamun', local: 'நாவல்', form: 'round', cls: 'L', x: 17, y: -22, h: 14, r: 6.5, why: 'tall evergreen shade for bedroom 3 and the game room; fruit in June and July' },
  { name: 'Guava', local: 'கொய்யா', form: 'multi', cls: 'M', x: 30, y: -19, h: 5, r: 4, why: 'small fruit tree by the herb bed; easy to pick' },
  { name: 'Sapota', local: 'சப்போட்டா', form: 'round', cls: 'M', x: 40, y: -19, h: 6, r: 4.5, why: 'dense evergreen; shades the washing place lean-to' },
  { name: 'Golden shower', local: 'கொன்றை', form: 'konrai', cls: 'M', x: 52, y: -20, h: 12, r: 5.5, bloom: 'chains', why: 'yellow flower chains in April and May; light shade for the laundry court' },
  { name: 'Amla', local: 'நெல்லி', form: 'round', cls: 'M', x: 82, y: -24, h: 8, r: 4, why: 'hardy fruit tree in the north-west corner, away from the septic tank' },
  // kitchen garden: kept on the clear ground between the drains and the earth pits
  { name: 'Drumstick', local: 'முருங்கை', form: 'moringa', cls: 'S', x: -16, y: 32, h: 12, r: 3.5, why: 'light shade on the outdoor wash yard; leaves and pods for the kitchen' },
  { name: 'Curry leaf', local: 'கறிவேப்பிலை', form: 'round', cls: 'S', x: -12, y: 0.5, h: 4, r: 1.8, why: 'a step from the kitchen door' },
  { name: 'Lemon', local: 'எலுமிச்சை', form: 'round', cls: 'S', x: -15, y: 3.5, h: 4, r: 2, bloom: 'fruit', why: 'fruits most of the year in full sun' },
  // flowering small trees
  { name: 'Night jasmine', local: 'பவளமல்லி', form: 'round', cls: 'S', x: 42, y: 80, h: 5, r: 2.5, bloom: 'white', why: 'scented flowers for the puja, beside the front path' },
  { name: 'Night jasmine', local: 'பவளமல்லி', form: 'round', cls: 'S', x: 70, y: 10, h: 5, r: 2.5, bloom: 'white', why: 'low enough for the north lawn' },
  // play area: two small fruit trees by the sandpit and the swing
  { name: 'Pomegranate', local: 'மாதுளை', form: 'multi', cls: 'S', x: 47.6, y: 59.6, h: 4.5, r: 2.6, bloom: 'red', why: 'small fruit tree; light shade over the sandpit' },
  { name: 'Pomegranate', local: 'மாதுளை', form: 'multi', cls: 'S', x: 58, y: 70.5, h: 4.5, r: 2.6, bloom: 'red', why: 'beside the swing, moved clear of a buried pipe' },
  // flowering shrubs, kept low on the north and east lawns
  ...[[75, 30], [70, 36], [75, 40], [50, 55], [74, 55]].map(([x, y]) => ({ name: 'Hibiscus', local: 'செம்பருத்தி', form: 'bush', cls: 'S', x, y, r: 1.8, bloom: 'red', why: 'flowers all year; low for the north side' })),
  ...[[64, 40], [70, 18], [66, 54]].map(([x, y]) => ({ name: 'Crape jasmine', local: 'நந்தியாவட்டை', form: 'bush', cls: 'S', x, y, r: 1.6, bloom: 'white', why: 'white flowers for the puja; needs little water' })),
];
// coconut palms, south and west only; two moved off the soak pits (worker septic soak, main soak pit)
export const PALMS = [[-14, -12, 30, 0.10], [-15, 50, 28, -0.08], [10, -25, 31, -0.1], [56, -26, 29, 0.06], [-15.5, 56.5, 27, 0.12]];
// clipped hedge on the lawn side of the front stone path, with a gap at the way into the play area
export const HEDGES = [{ name: 'Ixora hedge', local: 'இட்லிப்பூ', x: 39, y: 59.75, len: 5.5 }, { name: 'Ixora hedge', local: 'இட்லிப்பூ', x: 39, y: 80.75, len: 26.5 }];

export const FURNITURE = [
  // ══ Ground floor ══
  // Sit-out and portico: three timber pillars carry the balcony's front beam, two of them framing the steps
  ...[24.85, 30.2, 38.8].map(x => ({ level: 0, t: 'keralaColumn', x, y: 45.5 })),
  { level: 0, t: 'armchair', x: 21.9, y: 41.6, rot: 160 }, { level: 0, t: 'armchair', x: 27.1, y: 41.6, rot: 200 },
  { level: 0, t: 'roundTable', x: 24.5, y: 39.6, r: 0.9, h: 1.6 },
  { level: 0, t: 'plant', x: 20.4, y: 45.3, s: 0.9 }, { level: 0, t: 'plant', x: 40.4, y: 45.3, s: 0.9 },
  { level: 0, t: 'shoeCabinet', x: 33.9, y: 38.6, w: 2.8 },
  { level: 0, t: 'nilavilakku', x: 39.4, y: 32.0 },                     // entry end of the formal living: the first thing through the door

  // Formal living
  { level: 0, t: 'sofa', x: 49.7, y: 39.5, w: 8, rot: 270 },            // on the pooja's wall, facing the room
  { level: 0, t: 'tvUnit', x: 42.3, y: 40.0, w: 4.4, rot: 90, soundbar: true },   // TV wall on the court side, facing the sofa
  { level: 0, t: 'armchair', x: 46.3, y: 36.0, rot: 0 }, { level: 0, t: 'armchair', x: 46.3, y: 44.4, rot: 180 },
  { level: 0, t: 'roundTable', x: 46.3, y: 40.2, r: 1.3, h: 1.3 },
  { level: 0, t: 'rug', x: 46.4, y: 40.2, w: 9, d: 8 },
  { level: 0, t: 'console', x: 46.5, y: 33.1, w: 4 },
  { level: 0, t: 'uruli', x: 49.9, y: 44.6 },
  { level: 0, t: 'plant', x: 42.6, y: 44.6, s: 1.0 },

  // Family hall: TV corner at the front, the TV on the formal living's wall facing the dining and the kitchen counter beyond it,
  // the sofa's back to the dining; the ring round the courtyard: timber pillars at its corners, an uruli, a bookshelf
  { level: 0, t: 'tvUnit', x: 31.95, y: 33.5, w: 3.9, rot: 270 },
  { level: 0, t: 'sofa', x: 23.2, y: 33.5, w: 5.5, rot: 90 },
  { level: 0, t: 'coffeeTable', x: 27.4, y: 33.5, w: 3.6, d: 1.6, rot: 90 },
  { level: 0, t: 'rug', x: 27.0, y: 33.5, w: 7, d: 6 },
  ...[[25, 17.5], [33, 17.5], [25, 25.5], [33, 25.5]].map(([x, y]) => ({ level: 0, t: 'keralaColumn', x, y })),
  { level: 0, t: 'uruli', x: 29.0, y: 21.5 }, { level: 0, t: 'rainBed', x: 29.0, y: 21.5, w: 5 },   // cleaning drain round the uruli
  { level: 0, t: 'plant', x: 25.75, y: 21.5, s: 0.9 }, { level: 0, t: 'plant', x: 32.25, y: 21.5, s: 0.9 },   // outside the kerb
  { level: 0, t: 'bookshelf', x: 29.0, y: 14.45, w: 6 },
  { level: 0, t: 'plant', x: 40.4, y: 27.9, s: 0.9 },

  // Oonjal hall (the old guest bedroom): the swing faces the courtyard through the wide opening
  { level: 0, t: 'oonjal', x: 47.4, y: 23.6, w: 5, d: 2.4, rot: 270 },
  { level: 0, t: 'rug', x: 47.4, y: 23.6, w: 6.5, d: 6.4 },
  { level: 0, t: 'armchair', x: 43.6, y: 30.2, rot: 210 },
  { level: 0, t: 'plant', x: 56.4, y: 19.6, s: 1.0 },

  // Pooja (altar on the east wall, you face east)
  { level: 0, t: 'altar', x: 54.5, y: 44.5, w: 3.6, rot: 180 },
  { level: 0, t: 'nilavilakku', x: 52.5, y: 44.2 }, { level: 0, t: 'nilavilakku', x: 56.5, y: 44.2 },
  { level: 0, t: 'rug', x: 54.5, y: 40.6, w: 3.6, d: 3.6 },

  // Stair foot: pantry racks under the top landing
  { level: 0, t: 'racks', x: 14.3, y: 22.125, len: 2.4 },   // shortened in item 6 so the under-stair cupboard opens

  // Dining (where the car porch was): table for six, basin on the stair wall
  { level: 0, t: 'diningTable', x: 6.6, y: 33.25, len: 6.5, wid: 3 },
  { level: 0, t: 'basinCounter', x: 13.0, y: 30.1, w: 2.4 },
  { level: 0, t: 'plant', x: 1.2, y: 36.5, s: 0.9 },

  // Kitchen (south-east): east-wall counter with the hob in the SE corner (cook faces east) and the sink in the NE;
  // on the dining side a breakfast counter open above (the family-hall TV shows over it), fridge in the SW
  { level: 0, t: 'counter', x: 9.75, y: 44.625, len: 18.75, hob: [6.75], sink: [-6.5], rot: 180 },
  { level: 0, t: 'counter', x: 9.25, y: 38.75, len: 9.5 },
  { level: 0, t: 'fridge', x: 2.0, y: 39.05 },

  // Store (under the studio terrace)
  { level: 0, t: 'racks', x: 46.75, y: 4.25, len: 6, rot: 270 },
  { level: 0, t: 'sacks', x: 43.6, y: 1.0 },

  // Utility (under the men's bath)
  { level: 0, t: 'washer', x: 36.4, y: 12.5, rot: 180 }, { level: 0, t: 'washer', x: 38.6, y: 12.5, dryer: true, rot: 180 },
  { level: 0, t: 'exhaustFan', x: 36, y: 7.2, y0: 8, room: 'utility' },   // fix plan F3: ducted over the wash area to the back wall
  { level: 0, t: 'counter', x: 36.25, y: 9.0, len: 2.5, sink: [0], rot: 90 },
  { level: 0, t: 'counter', x: 40.25, y: 3.6, len: 4, sink: [0], rot: 270 },        // wash area: laundry and garden sink on the store wall

  // Guest lobby with a wardrobe and a study desk at the north window, linen store, common bath
  { level: 0, t: 'wardrobe', x: 50.0, y: 17.25, len: 6, rot: 180 },
  { level: 0, t: 'desk', x: 56.0, y: 14.0, w: 4.5, rot: 270 },
  { level: 0, t: 'shelves', x: 48.75, y: 3.5, len: 5.6, rot: 90 },
  { level: 0, t: 'wc', x: 55.95, y: 6.0, rot: 270 },
  { level: 0, t: 'shower', x: 55.6, y: 2.0, w: 3.05, d: 3.25, glass: ['left', 'front'] },
  { level: 0, t: 'basinCounter', x: 52.6, y: 3.6, w: 2.2, rot: 90 },

  // Suite 2 (parents) + bedroom 3
  ...SUITE(0).filter(f => !['wardrobe', 'armchair', 'mirror'].includes(f.t) && !(f.t === 'partition' && f.x === 9.775)), ...BATH_PARENTS,
  { level: 0, t: 'mirror', x: 14.45, y: 6, w: 2.5, rot: 90 },
  { level: 0, t: 'windowSeat', x: 10.75, y: 1.375, w: 5.5 },        // thinnai under the west window, inside the room
  { level: 0, t: 'wardrobe', x: 18.125, y: 9.1, len: 17, rot: 270 },   // one run again: bedroom 3 has its own door
  { level: 0, t: 'bed', x: 23.2, y: 7.6, w: 5, l: 6.75, rot: 90 },
  { level: 0, t: 'rug', x: 25.6, y: 7.6, w: 5, d: 6 },
  { level: 0, t: 'desk', x: 25.6, y: 1.475, w: 3.6 },
  { level: 0, t: 'vanity', x: 28.4, y: 5.95, w: 1.8, d: 1.5, basins: 1, rot: 270 },   // fix plan F4: a basin outside the bath, on its wet wall
  { level: 0, t: 'wardrobe', x: 32.1, y: 8.25, len: 4.5 },
  { level: 0, t: 'shower', x: 33.3125, y: 1.875, w: 2.625, d: 3, glass: ['left', 'front'] },
  { level: 0, t: 'wc', x: 33.45, y: 5.3, rot: 270 },
  { level: 0, t: 'basinCounter', x: 30.9, y: 5.9, w: 2.2, rot: 180 },

  // Outside bath (plot north-west, just behind the house)
  { level: 0, t: 'shower', x: 66.6, y: -8.85, w: 4, d: 3.4, glass: ['front'] },
  { level: 0, t: 'wc', x: 67.6, y: -4.35, rot: 270 },
  { level: 0, t: 'basinCounter', x: 62.6, y: -3.25, w: 2.4, rot: 180 },

  // Thinnai: pillars only (up to the underside of the tiled roof); the floor stays plain
  ...[0.6, 9, 17.6, 25.8, 32.2, 40.6, 45.4].map(y => ({ level: 0, t: 'keralaColumn', x: -4.4, y, h: 8.9 })),
  // Kitchen yard (south side, two steps down from the thinnai): dish wash and cleaning trough on the south wall under a
  // tiled lean-to, a jali and planter across its front so the gate never sees it
  yard({ t: 'yardWall', x: -14, y: 38, len: 16, rot: 90 }),
  yard({ t: 'jaliWall', x: -9.7, y: 45.75, len: 8.6 }),
  yard({ t: 'leanTo', x: -11.75, y: 39.5, w: 13, d: 4.5, rot: 90 }),
  yard({ t: 'dishSink', x: -12.85, y: 42.4, len: 4.6, rot: 90 }),
  yard({ t: 'cleanTrough', x: -12.65, y: 37.6, rot: 90 }),
  // Kitchen side (south, Agni): gas cage, grinding stone and vessel rack in the yard; the garden behind it
  yard({ t: 'gasCage', x: -6.9, y: 35.8, rot: 270 }),
  yard({ t: 'grindStone', x: -12.3, y: 34.4 }),
  yard({ t: 'vesselRack', x: -10.4, y: 44.9, w: 3, rot: 180 }),
  yard({ t: 'cover', x: -9.4, y: 31.4, w: 2, d: 2, grease: true }),
  yard({ t: 'adupu', x: -15.4, y: 27.2, rot: 90 }),
  yard({ t: 'dryPlatform', x: -11, y: 12, w: 8, d: 5 }),
  yard({ t: 'compostBin', x: -16.2, y: 6.8, rot: 90 }),
  yard({ t: 'planterBed', x: -16.6, y: 16, len: 8, d: 1.6, rot: 90 }),
  yard({ t: 'cover', x: -11.8, y: 20, w: 3, d: 3, round: true, pit: true }),
  ...[[-13.8, 21.6], [-9.8, 21.8], [-11.8, 18]].map(([x, y], i) => yard({ t: 'banana', x, y, h: 7 + i * 0.6 })),
  yard({ t: 'stones', x: -9.6, y: 26.6, len: 5, rot: 90 }),
  // Bath side (north-west, Vayu): washing place under a lean-to on the house wall, lines, boiler, low walls
  yard({ t: 'leanTo', x: 42.5, y: -2.6, w: 13, d: 5, h: 10.5, drop: 1.5, rot: 180 }),
  yard({ t: 'washArea', x: 42.5, y: -3.4, rot: 180 }),
  yard({ t: 'racks', x: 36.8, y: -3.6, len: 4, rot: 90 }),
  yard({ t: 'dryingLines', x: 53, y: -7.5, w: 10 }),
  yard({ t: 'boiler', x: 50.6, y: -1.6, rot: 180 }),
  yard({ t: 'yardWall', x: 40.25, y: -12, len: 10.5, h: 4.5 }),
  yard({ t: 'yardWall', x: 54.55, y: -12, len: 10.1, h: 4.5 }),
  // inspection chambers on the one bath drain line to the septic tank
  ...[[12, -1.8], [24, -1.8], [33, -1.8], [47.3, -1.8], [58.5, -1], [70.2, -1], [70.2, -8]].map(([x, y]) => yard({ t: 'cover', x, y, w: 1.5, d: 1.5, chamber: true })),

  // Car shed on the forecourt pad: four slim steel posts, a tiled roof, criss-cross pavers under it (SITE.paving)
  yard({ t: 'carport', x: 9.8, y: 63, w: 11.5, d: 19 }),
  yard({ t: 'car', x: 9.8, y: 63, rot: 180 }),

  // Tulsi maadam on the lawn north-east of the entrance (Vastu: north-east), in open sun beyond the tiled eave
  yard({ t: 'tulsi', x: 40.5, y: 54.0 }),
  // big pots either side of the portico steps, on the ground (jasmine)
  yard({ t: 'plant', x: 30.3, y: 48.0, s: 1.2 }), yard({ t: 'plant', x: 38.7, y: 48.0, s: 1.2 }),
  // herb pots by the kitchen garden (mint, tulsi, aloe)
  ...[-8, -9.4].map(x => yard({ t: 'plant', x, y: 1.4, s: 0.8 })),

  // ── Chettinad art ──
  // Kolam on the floor: at the main door, and in front of the pooja door
  { level: 0, t: 'kolam', x: 38.0, y: 40.2, r: 1.5 },
  { level: 0, t: 'kolam', x: 54.5, y: 30.4, r: 1.0 },
  // A pair of elephant statues on pedestals either side of the portico steps, under the tiled eave, facing the gate
  yard({ t: 'elephant', x: 29.4, y: 48.5 }), yard({ t: 'elephant', x: 39.6, y: 48.5 }),
  // Paintings (mural: w × h at y0 above the floor, back on the wall face; rot = the way it faces)
  { level: 0, t: 'mural', art: 'kolam', x: 39.4, y: 31.3, w: 2.4, h: 2.4, y0: 4.0 },                 // entry end, ahead of the main door, over the lamp
  { level: 0, t: 'mural', art: 'tanjore', x: 51.2, y: 39.5, w: 3.2, h: 3.6, y0: 3.6, rot: 270 },                // formal living, above the sofa
  { level: 0, t: 'mural', art: 'chettinad', x: 19.8, y: 17.4, w: 5, h: 3.2, y0: 4.2, rot: 90 },         // family hall, south wall
  { level: 0, t: 'mural', art: 'chettinad', x: 47.4, y: 18.8, w: 4, h: 2.6, y0: 4.2 },                 // oonjal hall, behind the swing
  { level: 0, t: 'mural', art: 'elephant', x: 6.6, y: 29.3, w: 4.4, h: 2.4, y0: 4.0 },                 // dining, on the stair wall
  { level: 0, t: 'mural', art: 'peacock', x: 49.4, y: 31.95, w: 3.6, h: 3.0, y0: 4.2, rot: 180 },        // oonjal hall, on the formal living's wall
  { level: 0, t: 'mural', art: 'elephant', x: 19.8, y: 7.6, w: 3.6, h: 2.2, y0: 4.2, rot: 90 },         // bedroom 3, above the bed
  { level: 0, t: 'mural', art: 'chettinad', x: 0.425, y: 6.2, w: 3.6, h: 2.6, y0: 4.2, rot: 90 },       // bedroom 2, above the bed
  // Front (east) wall: elephant reliefs either side of the kitchen window, peacocks either side of the formal living's
  { level: 0, t: 'relief', art: 'elephant', x: 3.9, y: 46.385, w: 4.4, h: 3.6, y0: 2.6, face: 1 },
  { level: 0, t: 'relief', art: 'elephant', x: 15.6, y: 46.385, w: 4.4, h: 3.6, y0: 2.6, face: -1 },
  { level: 0, t: 'relief', art: 'peacock', x: 44.1, y: 46.385, w: 4, h: 4.2, y0: 2.4, face: 1 },
  { level: 0, t: 'relief', art: 'peacock', x: 52.7, y: 46.385, w: 4, h: 4.2, y0: 2.4, face: -1 },
  // Back (west) wall: elephants either side of bedroom 2's window, a peacock on the common bath's blank wall
  { level: 0, t: 'relief', art: 'elephant', x: 2.3, y: -0.385, w: 3.2, h: 2.7, y0: 2.6, face: -1, rot: 180 },
  { level: 0, t: 'relief', art: 'elephant', x: 17.5, y: -0.385, w: 2.6, h: 2.2, y0: 2.6, face: 1, rot: 180 },
  { level: 0, t: 'relief', art: 'peacock', x: 54.5, y: -0.385, w: 4.4, h: 4.2, y0: 2.4, face: 1, rot: 180 },

  // Outbuilding: garage, store, worker unit
  { level: 0, t: 'car', x: 2, y: 101, rot: 270 },
  // Garage side walls: what the store room held, on racks along the back wall (the car's doors still open)
  { level: 0, t: 'racks', x: -2.5, y: 107.25, len: 8, rot: 180 },
  { level: 0, t: 'sacks', x: 3.6, y: 106.9 },
  // item 1: Maker workshop in the old store room, off the garage
  { level: 0, t: 'workbench', x: -12.3, y: 106.5, w: 6.8, d: 2.2, rot: 180, room: 'annex_store' },
  { level: 0, t: 'toolWall', x: -12.3, y: 107.6, w: 6, rot: 180, room: 'annex_store' },
  { level: 0, t: 'printer3d', x: -14.5, y: 103.6, rot: 90, room: 'annex_store' },
  { level: 0, t: 'racks', x: -12, y: 95.2, len: 6.4, rot: 0, room: 'annex_store' },
  { level: 0, t: 'dustExtractor', x: -9.2, y: 104.9, room: 'annex_store' },
  { level: 0, t: 'exhaustFan', x: -15.6, y: 98.2, rot: 90, room: 'annex_store' },
  { level: 0, t: 'fireExtinguisher', x: -8.6, y: 96.2, rot: 270, room: 'annex_store' },
  // item 2: smart home. A wall cabinet in the store holds the home server (a Jetson running Home Assistant, a Zigbee and
  // ESP32 gateway, a PoE switch); a smart lock on the main door; motion lights on the outer walls; a sliding-gate motor
  { level: 0, t: 'homeServer', x: 41.65, y: 4.6, rot: 90, room: 'store' },
  { level: 0, t: 'smartLock', x: 38.35, y: 37.7, room: 'sitout' },
  ...[[2, -0.5, 180], [56, -0.5, 180], [58, 30, 90], [12.5, 96.5, 90], [67.5, 90, 270], [59.5, -9.5, 270]].map(([x, y, rot]) => ({ level: 0, t: 'motionLight', x, y, rot, lift: -FFL })),
  yard({ t: 'gateMotor', x: 54.5, y: 108.6 }),
  // item 3, water smarts: a tank controller beside the pump starter, and a small pump for the greywater tank in the laundry court
  { level: 0, t: 'tankController', x: 75.5, y: 101.0, rot: 180, room: 'motor_room' },
  yard({ t: 'greyPump', x: 39.6, y: -9, rot: 270 }),
  // item 5, parents' comfort: amber night lights low on the wall from their bed to their toilet, call buttons by the bed and
  // the WC with chimes in the family hall and the upper lounge, and a bench under the mango reached by steps off the thinnai
  ...[[14.05, 8.8, 270], [9.2, 12.55, 180], [14.2, 11.6, 90], [11.9, 12.7, 0], [9.7, 16.5, 270]].map(([x, y, rot]) => ({ level: 0, t: 'nightLight', x, y, rot })),
  { level: 0, t: 'callButton', x: 0.05, y: 3.0, rot: 90, room: 'bed2_bed' },
  { level: 0, t: 'callButton', x: 6.9, y: 21.05, rot: 180, room: 'bed2_bath' },
  { level: 0, t: 'chime', x: 15.55, y: 27.5, rot: 90 }, { level: 1, t: 'chime', x: 15.55, y: 27.5, rot: 90 },
  yard({ t: 'stones', x: -2.6, y: -8, len: 12, rot: 90 }),
  yard({ t: 'bench', x: 1.2, y: -16.8, w: 5 }),
  // item 6, storage: a shoe cabinet and a bench under the kitchen window by the steps from the carport, lofts over every
  // wardrobe, a pull-out cupboard under the upper flight, and a bike stand and garden-tool rack in the garage
  yard({ t: 'shoeCabinet', x: 11.3, y: 47.0, w: 1.8, d: 1.2 }), yard({ t: 'bench', x: 8.8, y: 47.1, w: 3 }),
  ...[[0, 50.0, 17.25, 6, 180], [0, 18.125, 9.1, 17, 270], [0, 32.1, 8.25, 4.5, 0], [1, 18.25, 16, 6, 270], [1, 12.8, 13.875, 3.6, 0]]
    .map(([level, x, y, len, rot]) => ({ level, t: 'loft', x, y, len, rot })),
  { level: 0, t: 'cupboard', x: 8.9, y: 23.0, w: 3.2, d: 4.8, h: 6.5, rot: 90, room: 'stairs' },
  { level: 0, t: 'bikeStand', x: 4, y: 94.6, rot: 0 }, { level: 0, t: 'cycle', x: 4, y: 95.3, rot: 90 },
  { level: 0, t: 'gardenTools', x: 9.3, y: 94.4, rot: 0 },
  // item 8, repair access: a service shaft on each floor around the boards and the risers, with a lockable door
  ...[0, 1].map(level => ({ level, t: 'serviceShaft', x: 16.2, y: 23.0, w: 2.6, d: 1.4, rot: 90 })),
  { level: 0, t: 'bed', x: -6.45, y: 86, w: 3.5, l: 6.5, rot: 90 },
  { level: 0, t: 'shelves', x: -2.6, y: 93.2, len: 4, rot: 180, d: 1.2 },
  { level: 0, t: 'armchair', x: 0.6, y: 90.2, rot: 240 },
  { level: 0, t: 'counter', x: 7.5, y: 92.75, len: 8.2, sink: [2], hob: [-2], upper: true, rot: 180 },
  { level: 0, t: 'shower', x: -12.95, y: 84.2, w: 5.3, d: 3.6, glass: ['front'] },
  { level: 0, t: 'wc', x: -14.9, y: 88.2, rot: 90 },
  { level: 0, t: 'basinCounter', x: -14.75, y: 92.0, w: 2.2, rot: 90 },

  // Sump corner: four square rooms in a row, the open yard with the washing place, banana trees, play area
  { level: 0, t: 'racks', x: 75.85, y: 106.3, len: 5.8, rot: 270 }, { level: 0, t: 'racks', x: 70.9, y: 102.1, len: 3.4 },
  { level: 0, t: 'pumpSet', x: 75, y: 96, rot: 270 },
  { level: 0, t: 'shelves', x: 71.65, y: 96.75, len: 7.6, rot: 270, d: 1.2 },
  { level: 0, t: 'dogBed', x: 75.1, y: 88, rot: 270 },
  { level: 0, t: 'bowl', x: 70, y: 85 },
  ...[[45.2, 76], [45.2, 80.6], [45.2, 85.2], [45.2, 89.8], [45.2, 94.4], [55.2, 75.6], [54.2, 81], [79.5, 73.4], [83, 75]]
    .map(([x, y], i) => yard({ t: 'banana', x, y, h: 7.5 + (i % 3) * 0.7 })),
  yard({ t: 'sandpit', x: 51.5, y: 65, w: 7, d: 6 }),
  yard({ t: 'swing', x: 61.5, y: 65, w: 9 }),
  yard({ t: 'slide', x: 72, y: 65.5, rot: 180 }),
  yard({ t: 'seesaw', x: 79.5, y: 65, len: 7 }),
  yard({ t: 'bench', x: 49, y: 70.4, w: 4, rot: 180 }),

  // Back garden + site services
  // garden trees and shrubs (PLANTING) and the hedge along the front path (HEDGES)
  ...PLANTING.map(p => yard(p.form === 'bush' ? { t: 'bush', x: p.x, y: p.y, r: p.r, bloom: p.bloom, species: p.name }
    : { t: 'tree', x: p.x, y: p.y, h: p.h, r: p.r, form: p.form, bloom: p.bloom, species: p.name })),
  ...HEDGES.map(h => yard({ t: 'hedge', x: h.x, y: h.y, len: h.len, rot: 90 })),
  yard({ t: 'planterBed', x: 35.5, y: -24.5, len: 24, d: 4 }),
  yard({ t: 'cover', x: 81, y: 105, w: 2, d: 2, pipe: true }), yard({ t: 'cover', x: 80.5, y: 97, w: 6, d: 5 }),
  // fix plan F2: rain-water harvesting: first-flush and filter chamber before the sump, recharge well for its overflow
  yard({ t: 'cover', x: 80.5, y: 92.5, w: 2.5, d: 2.5 }), yard({ t: 'cover', x: 81, y: 88, w: 4.5, d: 4.5, round: true }),
  yard({ t: 'cover', x: 76, y: -13, w: 10, d: 6, septic: true }), yard({ t: 'cover', x: 64, y: -25, w: 4, d: 4, round: true }),

  // ══ First floor ══
  // Master suite: the bed where bedroom 2's is, the TV across the wide room, a thinnai seat under the wide window, two chairs at the window beside it
  { level: 1, t: 'bed', x: 4.0, y: 6.2, w: 6.5, l: 7.25, rot: 90 },
  { level: 1, t: 'rug', x: 9.0, y: 6.2, w: 10, d: 7.5 },
  { level: 1, t: 'tvUnit', x: 18.425, y: 6.2, w: 4.5, rot: 270 },
  { level: 1, t: 'windowSeat', x: 10.75, y: 1.375, w: 5.5 },
  { level: 1, t: 'armchair', x: 15.2, y: 2.0 }, { level: 1, t: 'armchair', x: 17.9, y: 2.0 },
  // Dressing room: wardrobes on the lounge wall and beside the bath door, the twin basins on the stair wall
  { level: 1, t: 'wardrobe', x: 18.25, y: 16, len: 6, rot: 270 },
  { level: 1, t: 'wardrobe', x: 12.8, y: 13.875, len: 3.6 },
  { level: 1, t: 'vanity', x: 11.9, y: 19.95, w: 3.9, rot: 180 },
  { level: 1, t: 'mirror', x: 15.1, y: 20.8, w: 1.5, rot: 180 },
  // Master bath: 1 tub | 2 wet shower | 3 WC, off one aisle
  { level: 1, t: 'partition', x: 6.525, y: 18.6, len: 4.5 },
  { level: 1, t: 'wc', x: 8.15, y: 19.9, rot: 180 },
  ...BATH4(1),
  { level: 1, t: 'mural', art: 'tanjore', x: 0.425, y: 6.2, w: 3, h: 3.4, y0: 4.0, rot: 90 },           // master bedroom, above the bed
  { level: 1, t: 'mural', art: 'kolam', x: 40.95, y: 25.4, w: 4.4, h: 4.0, y0: 3.4, rot: 270 },         // upper lounge, north wall

  // Upper lounge round the courtyard void: library corner on the south side, a gallery along the back, the sofa
  // facing the courtyard railing at the front
  { level: 1, t: 'bookshelf', x: 20.575, y: 18, w: 6, rot: 90 },
  { level: 1, t: 'armchair', x: 23.2, y: 18.6, rot: 270 },
  { level: 1, t: 'plant', x: 20.6, y: 23.4, s: 0.8 },
  { level: 1, t: 'bookshelf', x: 39.4, y: 14.825, w: 3.2 },
  { level: 1, t: 'plant', x: 30.6, y: 14.9, s: 0.8 },
  { level: 1, t: 'sofa', x: 36.0, y: 30.6, w: 7, rot: 180 },
  { level: 1, t: 'coffeeTable', x: 36.0, y: 27.6, w: 3.6, d: 1.4 },
  { level: 1, t: 'bookshelf', x: 36.2, y: 36.4, w: 6, rot: 180 },
  { level: 1, t: 'desk', x: 24.0, y: 36.0, w: 4.5, rot: 180 },
  { level: 1, t: 'plant', x: 20.5, y: 29.5, s: 0.9 },

  // Work studio (desk faces north)
  { level: 1, t: 'desk', x: 55.9, y: 25.4, w: 5, rot: 270, monitors: 2 },
  { level: 1, t: 'bookshelf', x: 42.325, y: 35, w: 5, rot: 90 },
  { level: 1, t: 'sofa', x: 44.4, y: 20.45, w: 4.8 },
  { level: 1, t: 'roundTable', x: 48.6, y: 25.2, r: 1.2, h: 2.4 },
  { level: 1, t: 'armchair', x: 46.0, y: 26.8, rot: 120 }, { level: 1, t: 'armchair', x: 51.2, y: 26.8, rot: 240 },
  { level: 1, t: 'rug', x: 48.6, y: 25.4, w: 7.5, d: 5.6 },
  { level: 1, t: 'plant', x: 56.3, y: 19.8, s: 1.0 },

  // Game & theatre (+ office), over bedroom 3
  { level: 1, t: 'screenWall', x: 27.6, y: 1.175, w: 8 },
  { level: 1, t: 'recliner', x: 26.15, y: 5.475, rot: 180 }, { level: 1, t: 'recliner', x: 29.05, y: 5.475, rot: 180 },
  { level: 1, t: 'riser', x: 27.6, y: 10.075, w: 6.2, d: 4.4 },
  { level: 1, t: 'recliner', x: 26.15, y: 10.075, rot: 180, lift: 0.6 }, { level: 1, t: 'recliner', x: 29.05, y: 10.075, rot: 180, lift: 0.6 },
  { level: 1, t: 'foosball', x: 22.15, y: 6.9 },
  { level: 1, t: 'desk', x: 33.5, y: 4.6, w: 4.4, rot: 270, monitors: 2 },

  // Common toilets: ladies' WC + shower; men's urinal, WC behind a partition (both on the game-room wall); a shared
  // handwash on the terrace between their doors
  { level: 1, t: 'wc', x: 39.6, y: 1.35 },
  { level: 1, t: 'shower', x: 36.6, y: 1.9, w: 2.5, d: 3, glass: ['right', 'front'] },
  { level: 1, t: 'urinal', x: 35.75, y: 8.4, rot: 90 },
  { level: 1, t: 'partition', x: 37.0, y: 9.9, len: 3.5, rot: 90 },
  { level: 1, t: 'wc', x: 36.2, y: 11.7, rot: 90 },
  { level: 1, t: 'basinCounter', x: 42.5, y: 12.0, w: 2.4, rot: 90 },

  // Terraces
  { level: 1, t: 'planter', x: 9.75, y: 44.95, len: 18 }, { level: 1, t: 'planter', x: 0.9, y: 37.85, len: 12.5, rot: 90 },
  { level: 1, t: 'armchair', x: 7.8, y: 37.4, rot: 70 }, { level: 1, t: 'armchair', x: 11.8, y: 37.4, rot: 290 },
  { level: 1, t: 'roundTable', x: 9.8, y: 39.2, r: 1.0, h: 1.6 },
  { level: 1, t: 'planter', x: 30.4, y: 45.05, len: 20 },
  // work studio's sitting area, over the formal living
  { level: 1, t: 'sofa', x: 49.4, y: 34.4, w: 6.5 },
  { level: 1, t: 'coffeeTable', x: 49.4, y: 38.2, w: 3.4, d: 1.6 },
  { level: 1, t: 'armchair', x: 46.4, y: 41.6, rot: 160 }, { level: 1, t: 'armchair', x: 52.4, y: 41.6, rot: 200 },
  { level: 1, t: 'planterBed', x: 52.0, y: 4.25, len: 7, d: 3 }, { level: 1, t: 'planterBed', x: 50.5, y: 12.5, len: 9, d: 3 },
  // Covered walk: from the lounge door past both toilet doors and the shared handwash, then across to the studio doors
  { level: 1, t: 'coveredWalk', x: 43.5, y: 9.25, len: 18, w: 4.5, rot: 90 },
  { level: 1, t: 'coveredWalk', x: 49.5, y: 16.4, len: 7.5, w: 4.2, rot: 180 },
  { level: 1, t: 'planter', x: 56.4, y: 9.0, len: 16, rot: 270 },
  // fix plan F4: an upstairs laundry under the covered walk by the baths' wet wall, and drying lines on the terrace
  { level: 1, t: 'washer', x: 42.45, y: 2.1, rot: 90 },
  { level: 1, t: 'dryingLines', x: 48.2, y: 8.0, w: 5, rot: 90 },

  // ══ Roof terrace ══
  // On the service room's roof (lift = its slab top): tanks on a low stand in the south-west, the heater, 8 panels
  ...[{ t: 'tankStand', x: 5.6, y: 4.2, leg: 1.5 }, { t: 'solarHeater', x: 15.5, y: 4.5, rot: 270 },
    { t: 'solarRow', x: 5.2, y: 14.1, len: 13.2, rot: 270 }, { t: 'solarRow', x: 13.6, y: 14.1, len: 13.2, rot: 270 }]
    .map(f => ({ level: 2, lift: WALL_H + 0.6, ...f })),
  { level: 2, t: 'ladder', x: 19.9, y: 6.2, h: WALL_H + 3.6, rot: 90 },          // up the service room's east wall
  // Service room: washing stone and tank under the west window, rainy-day drying lines, storage racks
  { level: 2, t: 'washArea', x: 9.75, y: 3.0 },
  // fix plan F3: booster pump for the upper floor and roof lines, and the hot-water loop's timer pump by the heater
  { level: 2, t: 'pump', x: 17.4, y: 2.2, vessel: true },
  { level: 2, lift: WALL_H + 0.6, t: 'pump', x: 15.5, y: 8.4 },
  { level: 2, t: 'dryingLines', x: 9.75, y: 13.0, w: 12 },
  { level: 2, t: 'racks', x: 7.0, y: 20.125, len: 8, rot: 180 },
  { level: 2, t: 'dryingLines', x: 35.0, y: 30.5, w: 10 },
  { level: 2, t: 'rwh', x: 39.4, y: 15.6 },
  // item 4: a raised solar canopy over the open terrace (8 more panels, tilted south) that also shades it
  { level: 2, t: 'solarCanopy', x: 30.3, y: 7.7, w: 15.6, d: 14.6, nx: 2, nz: 4, rot: 180, room: 'roof_utility' },
  // item 7, terrace life: a tea corner in the canopy's shade, and a row of grow bags in the sun along the east parapet
  { level: 2, t: 'roundTable', x: 27, y: 9, r: 1.3 },
  { level: 2, t: 'armchair', x: 24.8, y: 9, rot: 90 }, { level: 2, t: 'armchair', x: 29.2, y: 9, rot: 270 },
  { level: 2, t: 'teaCart', x: 27, y: 11.8 },
  ...[21, 23, 25, 27, 29, 31, 33].map((x, i) => ({ level: 2, t: 'growBag', x, y: 36.5, s: i % 2 ? 0.85 : 1 })),
  { level: 2, t: 'pergola', x: 49.4, y: 25.4, w: 11, d: 8 },
  { level: 2, t: 'sofa', x: 49.4, y: 22.9, w: 6.5 },
  { level: 2, t: 'armchair', x: 46.4, y: 27.6, rot: 135 }, { level: 2, t: 'armchair', x: 52.4, y: 27.6, rot: 225 },
  { level: 2, t: 'coffeeTable', x: 49.4, y: 26.0, w: 3.4, d: 1.6 },
  { level: 2, t: 'planter', x: 56.4, y: 25.4, len: 12, rot: 270 }, { level: 2, t: 'planter', x: 49.4, y: 19.6, len: 14 },
  { level: 2, t: 'rug', x: 46.5, y: 39.0, w: 2.2, d: 6 }, { level: 2, t: 'rug', x: 50.0, y: 39.0, w: 2.2, d: 6 },
  { level: 2, t: 'plant', x: 42.6, y: 44.8, s: 0.9 }, { level: 2, t: 'plant', x: 56.0, y: 33.6, s: 0.9 },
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
  // the thinnai has its own timber pillars; the pooja's partition and the suite baths' partition need none
  const partition = ['51.500,32.250', '51.500,46.000', '9.775,12.625', '9.775,21.125'];
  return (_cols = [...pts.values()].filter(([x, y]) => (x >= 0 || y > 60) && !partition.includes(`${x.toFixed(3)},${y.toFixed(3)}`)));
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

// Dog-legged stair inside the house on the south side, one run per storey (0: ground → first, 1: first → roof):
// flight 1 climbs south (east half) from the foot by the family hall to a full-width landing on the south wall, the
// stair turns right (clockwise) and flight 2 climbs back north (west half) to the landing over the foot. A mid wall
// runs between the flights.
export function stairPlan(storey = 0) {
  if (!STAIR.rooms[storey]) return { flights: [], landings: [], rails: [] };   // no stair up from the roof terrace
  const [x0, y0, x1, y1] = clearRect(roomById.stairs), { riser: r, treads: n, tread } = STAIR, mid = (n + 1) * r;
  const xm = x0 + 3.5, xf = xm + n * tread, ym = (y0 + y1) / 2, w0 = ym - 0.225, w1 = ym + 0.225;   // landing | flights | foot, south → north
  return {
    flights: [{ rect: [xm, w1, xf, y1], dir: [-1, 0], h0: 0 }, { rect: [xm, y0, xf, w0], dir: [1, 0], h0: mid }],
    landings: [{ rect: [x0, y0, xm, y1], h: mid }],
    foot: [xf, w1, x1, y1],
    walls: [{ rect: [xm, w0, xf, w1], h: WALL_H + SLAB }],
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
  const [X0, Y0, X1, Y1] = PLOT;
  const shrubs = [59.5, 62.5, 67.5, 70.5].map(y => [44.9, y, 1.0]);   // hedge along the play area, gap for the way in
  for (let y = -24; y < 70; y += 12) shrubs.push([X1 - 2, y, 1.5]);                       // low hedge inside the compound wall
  for (let y = -24; y < 78; y += 12) shrubs.push([X0 + 2, y, 1.5]);
  for (let x = -6; x < 80; x += 12) shrubs.push([x, Y0 + 2, 1.5]);
  // drop a hedge bush where a tree or palm now stands
  const kept = shrubs.filter(([x, y]) => ![...PLANTING, ...PALMS.map(([px, py]) => ({ x: px, y: py }))].some(p => Math.hypot(p.x - x, p.y - y) < 3));
  return {
    center: [26.25, 23],                     // plan point at the world origin
    // plinth under the house (left wing, crossbar, right wing, bedroom 3 + store), the sit-out + portico, the thinnai,
    // the outbuilding, the sump-corner block and the outside bath
    plinths: [[-0.375, -0.375, 19.875, 46.375], [19.875, 13.375, 40.875, 37.5], [19.875, 37.5, 40.875, 46.375], [40.875, -0.375, 57.875, 46.375],
      [-5.4, -0.375, -0.375, 46.375], [19.875, -0.375, 40.875, 13.375], [-16.375, 81.625, 12.375, 108.375], [67.625, 83.125, 77.375, 110.375],
      [59.625, -11.375, 69.375, -1.625]],
    // three steps down [x0, y0, x1, y1, dx, dy]: portico, thinnai front, worker room door, shop / wash store / dog room
    // onto the yard, outside bath (north-west)
    steps: [[31, 46.375, 38, 47.375, 0, 1], [-5.4, 46.375, -0.375, 47.375, 0, 1], [-1.75, 80.625, 1.75, 81.625, 0, -1],
      ...[[104.1, 107.1], [95.5, 98], [86.5, 89.5]].map(([a, b]) => [66.625, a, 67.625, b, -1, 0]), [58.625, -7.8, 59.625, -5.3, -1, 0], [35.5, -1.375, 38.5, -0.375, 0, -1],
      [-4.6, -1.375, -0.6, -0.375, 0, -1],                                  // thinnai's back end → the shady bench under the mango (item 5)
      [-6.4, 39.4, -5.4, 43.4, -1, 0]],                                    // thinnai → kitchen yard, by the service door
    ramps: [[12.375, 101, 9.6, 90]],                                      // [x, y, width, deg]: garage → forecourt
    // the forecourt pad in front of the kitchen (where the porch ramp was) runs on to the garage; criss-cross pavers
    // under the car shed
    paving: [[0.3, 46.4, 19.875, Y1 - 0.4, 'paver', 0.025], [19.875, 46.4, 31, Y1 - 0.4, 'paver', 0.025], [34, 95, GATE.b, Y1 - 0.4, 'paver', 0.025],
      [31, 46.4, 38, Y1 - 0.4, 'stone', 0.03], [3.9, 53.4, 15.7, 72.6, 'crisscross', 0.035], [-7.0, -0.375, -5.4, 46.375, 'pebble', 0.06],
      ...[[X0 + 0.4, Y0 + 0.4, X1 - 0.4, -0.4], [58.3, -0.4, X1 - 0.4, Y1 - 0.4], [X0 + 0.4, -0.4, -5.4, 81], [38, 46.4, 58.3, Y1 - 0.4]].map(r => [...r, 'lawn'])],
    palms: PALMS,   // [x, y, height, lean]
    shrubs: kept,
    floors: { thinnai: [[-5.4, 0, 0, 46.375]] },
    splash: [-7.0, -0.375, -5.4, 46.375],   // fix plan F2: pebble bed under the tiled eave's drip line, beside the thinnai
    // drains on the ground plan [kind, points]: soil = every bath to the septic tank along the back wall; grey = the
    // kitchen and the dish wash through the grease trap to the banana pit (never joins the soil line)
    drains: [
      { kind: 'soil', pts: [[12, -1.8], [58.5, -1.8], [58.5, -1], [70.2, -1], [70.2, -10.5], [71, -11.5]] },
      { kind: 'soil', pts: [[2, -1.8], [12, -1.8]] }, { kind: 'soil', pts: [[67.6, -4.35], [70.2, -4.35]] },
      { kind: 'grey', pts: [[0, 38.5], [-9.4, 38.5], [-9.4, 32.4]] },
      { kind: 'grey', pts: [[-11.9, 42.4], [-10.4, 42.4], [-9.4, 38.5]] }, { kind: 'grey', pts: [[-11.35, 37.6], [-9.4, 37.6]] },
      { kind: 'grey', pts: [[-9.4, 30.4], [-9.4, 26], [-11.8, 21.5]] }],                         // floor finish carried out to the plinth edge
    // Kerala clay-tile roof round the ground floor: it springs from the wall line under the first-floor slab and falls
    // 5'-6" out at 22½° — over the thinnai on the south, round the corner and along the whole front over the portico
    // steps and the elephants, with short hip returns onto the back and north walls
    skirt: { path: [[5, -0.375], [-0.375, -0.375], [-0.375, 46.375], [57.875, 46.375], [57.875, 40.875]], depth: 5.5, pitch: 22.5,
      top: FFL + WALL_H + SLAB - 0.1 },
    dims: [[-5.4, -6, -0.375, -6, 5.025, 5.6], [-0.375, -6, 19.875, -6, 20.25, 5.6], [19.875, -6, 40.875, -6, 21, 5.6],
      [40.875, -6, 57.875, -6, 17, 5.6], [75, -0.375, 75, 46.375, 46.75, 17.1]],   // [ax, ay, bx, by, length, extension]
    north: [76, 52.5],
    frame: { whole: [-9, -6, 64, 53], plan: [-19, -14, 72, 57.5] },     // camera framing: street view, plan views
    lamps: ['hall', 'family', 'dining', 'kitchen', 'sitout', 'oonjal', 'pooja', 'bed2_bed', 'bed3_bed', 'master_bed', 'game', 'studio', 'lounge', 'worker_room', 'roof_garden'],
  };
})();

// ═══════════════════════ A HOUSE 10 YEARS LIVED IN (10-year plan, M3) ═══════════════════════
// Everyday household items, each flagged `lived` so the viewer can show or hide them as one layer ("Household items").
// Wall-hung pieces sit with their back on the wall face: centre = wall line + 0.375 + depth / 2.
const LIVED_ROOMS = ['bed2_bed', 'bed3_bed', 'master_bed', 'studio', 'hall', 'lounge', 'dining', 'game'];   // rooms that get curtains
export const HOUSEHOLD = (() => {
  const L0 = o => ({ level: 0, lived: true, ...o }), L1 = o => ({ level: 1, lived: true, ...o }), out = o => ({ level: 0, lift: -FFL, lived: true, ...o });
  const items = [
    // ceiling fans: every room people sit or sleep in (none in the kitchen, where they blow out the flame)
    ...[[46.4, 40.2], [26.25, 31.5], [37.1, 21.5], [9.75, 33.25], [7, 6.2], [24.5, 7], [49.4, 13.5], [-3.5, 88]].map(([x, y]) => L0({ t: 'ceilingFan', x, y })),
    ...[[9, 6.2], [30.4, 31.5], [37.1, 21.5], [49.4, 25.4], [49.4, 38.2], [27.6, 7.5]].map(([x, y]) => L1({ t: 'ceilingFan', x, y })),
    // split ACs added over the years: indoor units over the bed heads, outdoor units on the back and north walls
    L0({ t: 'acIndoor', x: 0.75, y: 6.2, rot: 90 }), L0({ t: 'acIndoor', x: 20.25, y: 7.6, rot: 90 }),
    L1({ t: 'acIndoor', x: 0.75, y: 6.2, rot: 90 }), L1({ t: 'acIndoor', x: 56.75, y: 32.2, rot: 270 }), L1({ t: 'acIndoor', x: 34.25, y: 9.6, rot: 270 }),
    out({ t: 'acOutdoor', x: 11, y: -1.1, rot: 180 }), out({ t: 'acOutdoor', x: 26.6, y: -1.1, rot: 180 }),
    L1({ t: 'acOutdoor', x: 13.4, y: -1, rot: 180, bracket: true }), L1({ t: 'acOutdoor', x: 27, y: -1, rot: 180, bracket: true }),
    L1({ t: 'acOutdoor', x: 58.5, y: 32.2, rot: 90, bracket: true }),
    // added later: the formal living (indoor unit high on the oonjal wall, outdoor unit on the north wall between the oonjal
    // windows, piped through the oonjal ceiling) and the worker's room in the outbuilding (outdoor unit on its back wall)
    L0({ t: 'acIndoor', x: 49.0, y: 32.85, room: 'hall' }), out({ t: 'acOutdoor', x: 58.6, y: 26.0, rot: 90 }),
    L0({ t: 'acIndoor', x: -9.4, y: 86.0, rot: 90, room: 'worker_room' }), out({ t: 'acOutdoor', x: -4.0, y: 80.9, rot: 180 }),
    // bedrooms: a steel almirah beside the wardrobe
    L0({ t: 'almirah', x: 9.1, y: 11.33, rot: 180 }), L0({ t: 'almirah', x: 33.4, y: 12.45, rot: 180 }),
    // kitchen and store: wet grinder and mixie on the breakfast counter, RO purifier over the sink, rice drum, a chest freezer
    L0({ t: 'wetGrinder', x: 12.8, y: 38.75, lift: 2.94 }), L0({ t: 'mixie', x: 11.3, y: 38.9, lift: 2.94 }),
    L0({ t: 'roPurifier', x: 2, y: 45.35, rot: 180 }), L0({ t: 'riceDrum', x: 18.6, y: 38.7 }),
    L0({ t: 'chestFreezer', x: 43, y: 4, rot: 90 }),
    L0({ t: 'wallClock', x: 46.5, y: 32.7 }), L0({ t: 'wallClock', x: 18.5, y: 37.95 }),
    // inverter and battery for power cuts, in the utility
    L0({ t: 'inverter', x: 40.5, y: 8.3, rot: 270 }),
    L0({ t: 'batteryBank', x: 40.7, y: 10.5, rot: 270 }),
    // baths: a bucket and mug at every shower, a geyser on the wall (the roof solar heater does not cover winter mornings)
    ...[[5.4, 16.6], [33.3, 1.4], [55.6, 1.2], [37.9, 12.9], [-12.9, 83.4]].map(([x, y]) => L0({ t: 'bucket', x, y })),
    out({ t: 'bucket', x: 66.6, y: -9.6, lift: 0 }),
    ...[[4.9, 17], [36.6, 1.3]].map(([x, y]) => L1({ t: 'bucket', x, y })),
    L0({ t: 'geyser', x: 0.95, y: 19.8, rot: 90 }), L0({ t: 'geyser', x: 34.05, y: 2.6, rot: 270 }), L0({ t: 'geyser', x: 55, y: 0.95 }),
    L0({ t: 'geyser', x: 66.6, y: -10.05 }),
    L1({ t: 'geyser', x: 4.9, y: 20.175, rot: 180 }), L1({ t: 'geyser', x: 36.6, y: 0.95 }),
    // outside: a scooter and a cycle under the car shed, a DTH dish on the service room roof, pots on the balcony
    out({ t: 'twoWheeler', x: 6.6, y: 58 }), out({ t: 'cycle', x: 13.6, y: 58 }),
    { level: 2, lift: 10.6, lived: true, t: 'dthDish', x: 1.6, y: 9.5, rot: 270 },
    L1({ t: 'plant', x: 20.4, y: 38.4, s: 0.9 }), L1({ t: 'plant', x: 40.3, y: 38.4, s: 0.9 }),
    // modern home kit: a video doorbell at the main door with its screen inside, Wi-Fi on the ceilings, a robot vacuum,
    // smoke detectors and an LPG detector, a dishwasher and a microwave in the kitchen, CCTV on the corners, an EV charger
    L0({ t: 'videoDoorbell', x: 35.0, y: 37.95, room: 'sitout' }), L0({ t: 'doorPhone', x: 34.6, y: 37.075, rot: 180, room: 'hall' }),
    L0({ t: 'smartSpeaker', x: 47.7, y: 33.1, lift: 2.72, room: 'hall' }), L0({ t: 'airPurifier', x: 50.6, y: 33.4, room: 'hall' }),
    L0({ t: 'wifiAP', x: 36.5, y: 15.6, room: 'family' }), L1({ t: 'wifiAP', x: 36.0, y: 31.5, room: 'lounge' }),
    L0({ t: 'robotVacuum', dock: true, x: 33.6, y: 14.15, room: 'family' }), L0({ t: 'robotVacuum', x: 35.6, y: 15.4, room: 'family' }),
    L0({ t: 'smokeDetector', x: 9.75, y: 41.5, room: 'kitchen' }), L0({ t: 'smokeDetector', x: 28.0, y: 29.5, room: 'family' }),
    L1({ t: 'smokeDetector', x: 26.0, y: 29.5, room: 'lounge' }), L0({ t: 'gasDetector', x: 0.44, y: 43.0, rot: 90, room: 'kitchen' }),
    L0({ t: 'dishwasher', x: 13.6, y: 43.7, rot: 180, room: 'kitchen' }), L0({ t: 'microwave', x: 5.6, y: 44.9, rot: 180, lift: 2.94, room: 'kitchen' }),
    ...[[1.0, 46.5, 0], [56.5, 46.5, 0], [1.0, -0.5, 180], [56.5, -0.5, 180]].map(([x, y, rot]) => L0({ t: 'cctv', x, y, rot })),
    out({ t: 'evCharger', x: 15.0, y: 66, rot: 270 }),
    // ── daily-use items, room by room ──
    // a modern kitchen: wall cabinets, an induction top beside the gas hob, small appliances on the counter, cookware on
    // the hob, a dish rack at the sink, a spice rack and a utensil rail, segregated bins, a fire extinguisher by the door
    ...[[5.85, 2.4], [15.85, 6.5]].map(([x, len]) => L0({ t: 'wallCabinet', x, y: 45.075, len, rot: 180, room: 'kitchen' })),
    L0({ t: 'spiceRack', x: 5.85, y: 45.42, w: 2, rot: 180, room: 'kitchen' }), L0({ t: 'utensilRail', x: 18.2, y: 45.6, w: 1.6, y0: 4.8, rot: 180, room: 'kitchen' }),
    ...[['pressureCooker', 2.6], ['kadai', 3.5]].map(([t, x]) => L0({ t, x, y: 44.7, lift: 2.96, room: 'kitchen' })),
    ...[['knifeBlock', 6.9], ['induction', 8.4], ['choppingBoard', 10.0], ['fruitBowl', 11.5], ['kettle', 12.75], ['coffeeMaker', 13.6], ['toaster', 14.5], ['dishRack', 18.2]]
      .map(([t, x]) => L0({ t, x, y: 44.85, rot: 180, lift: 2.94, room: 'kitchen' })),
    ...[['airFryer', 5.4], ['riceCooker', 6.8]].map(([t, x]) => L0({ t, x, y: 38.9, lift: 2.94, room: 'kitchen' })),
    L0({ t: 'trashBins', x: 18.6, y: 42.3, rot: 270, room: 'kitchen' }), L0({ t: 'fireExtinguisher', x: 18.92, y: 40.3, rot: 270, room: 'kitchen' }),
    // dining: a casserole, a water jug and glasses on the table, the drinking-water dispenser by the handwash
    L0({ t: 'tableSet', x: 6.6, y: 33.25, lift: 2.46, room: 'dining' }), L0({ t: 'waterCan', x: 17.0, y: 29.9, room: 'dining' }),
    // formal living's entry: doormats inside and out, a key holder by the door phone, an umbrella stand
    L0({ t: 'doormat', x: 38.0, y: 36.6, room: 'hall' }), L0({ t: 'doormat', x: 38.0, y: 38.35, room: 'sitout' }),
    L0({ t: 'keyHolder', x: 33.55, y: 37.065, rot: 180, room: 'hall' }), L0({ t: 'umbrellaStand', x: 33.6, y: 36.5, room: 'hall' }),
    // family hall: a set-top box and the router on the TV unit, a reading lamp and a side table by the sofa, a bean bag
    L0({ t: 'setTopBox', x: 31.95, y: 32.2, lift: 1.7, rot: 270, room: 'family' }), L0({ t: 'router', x: 31.95, y: 34.9, lift: 1.7, rot: 270, room: 'family' }),
    L0({ t: 'floorLamp', x: 22.6, y: 36.7, room: 'family' }), L0({ t: 'sideTable', x: 23.2, y: 29.8, room: 'family' }), L0({ t: 'beanBag', x: 30.0, y: 27.7, room: 'family' }),
    // pooja: the brass puja plate on its low stool, an incense stand
    L0({ t: 'pujaKit', x: 53.4, y: 42.6, room: 'pooja' }), L0({ t: 'incenseStand', x: 55.7, y: 42.6, room: 'pooja' }),
    // bedrooms: bedside tables with lamps, laundry baskets
    ...[[1.2, 2.0], [1.2, 10.4]].flatMap(([x, y]) => [L0({ t: 'bedsideTable', x, y, rot: 90, room: 'bed2_bed' }), L1({ t: 'bedsideTable', x, y, rot: 90, room: 'master_bed' })]),
    L0({ t: 'bedsideTable', x: 20.6, y: 4.2, rot: 90, room: 'bed3_bed' }),
    L0({ t: 'laundryBasket', x: 15.0, y: 1.2, room: 'bed2_wardrobe' }), L0({ t: 'laundryBasket', x: 30.4, y: 13.0, room: 'bed3_bed' }), L1({ t: 'laundryBasket', x: 18.6, y: 11.6, room: 'master_bed' }),
    // baths: a towel rail and a bin in each
    L0({ t: 'towelRail', x: 3.5, y: 13.0, room: 'bed2_bath' }), L1({ t: 'towelRail', x: 3.5, y: 13.0, room: 'master_bath' }),
    L0({ t: 'towelRail', x: 30.6, y: 0.5, room: 'bed3_bath' }), L0({ t: 'towelRail', x: 53.0, y: 0.5, room: 'common_bath' }),
    L1({ t: 'towelRail', x: 35.375, y: 5.0, rot: 90, room: 'ladies_bath' }), L0({ t: 'towelRail', x: 63.5, y: -10.5, room: 'out_bath' }),
    ...[[6.2, 13.3, 'bed2_bath'], [34.4, 3.9, 'bed3_bath'], [52.0, 5.7, 'common_bath'], [61.0, -9.8, 'out_bath']].map(([x, y, room]) => L0({ t: 'bathBin', x, y, room })),
    ...[[6.2, 13.3, 'master_bath'], [38.0, 6.4, 'ladies_bath'], [40.6, 12.9, 'mens_bath']].map(([x, y, room]) => L1({ t: 'bathBin', x, y, room })),
    // utility, wash, linen and store: first-aid box, broom and mop, the iron board, grain drums
    L0({ t: 'firstAid', x: 35.4, y: 11.5, rot: 90, room: 'utility' }),
    L0({ t: 'broomSet', x: 35.4, y: 4.0, rot: 90, room: 'wash' }), L0({ t: 'mopBucket', x: 36.0, y: 5.9, room: 'wash' }),
    L0({ t: 'ironBoard', x: 51.05, y: 2.5, rot: 270, room: 'linen' }), L0({ t: 'storageDrums', x: 45.1, y: 7.3, room: 'store' }),
    // upstairs: an extinguisher at the stair, a reading lamp in the lounge, the game room's console and speakers, the
    // studio's printer and whiteboard, a laundry basket by the upstairs washer
    L1({ t: 'fireExtinguisher', x: 19.2, y: 21.45, room: 'lounge' }), L1({ t: 'floorLamp', x: 40.6, y: 31.6, room: 'lounge' }),
    L1({ t: 'gameConsole', x: 27.6, y: 2.3, room: 'game' }), ...[24.6, 30.6].map(x => L1({ t: 'speakerTower', x, y: 1.0, room: 'game' })),
    L1({ t: 'printer', x: 56.6, y: 29.2, rot: 270, room: 'studio' }), L1({ t: 'whiteboard', x: 54.5, y: 18.93, room: 'studio' }),
    L1({ t: 'laundryBasket', x: 44.3, y: 0.9, room: 'terrace_rear' }),
    // worker kitchen: an induction top and a cooker
    L0({ t: 'induction', x: 6.0, y: 92.9, rot: 180, lift: 2.94, room: 'worker_kitchen' }), L0({ t: 'pressureCooker', x: 8.4, y: 92.9, lift: 2.94, room: 'worker_kitchen' }),
    // outside: municipal bins and a letter box inside the gate, a hose reel at the garden tap, garden tools
    out({ t: 'garbageBins', x: 33.0, y: 108.5, rot: 180 }), out({ t: 'letterBox', x: 35.0, y: 108.9, rot: 180 }),
    out({ t: 'hoseReel', x: -6.4, y: 28.6, rot: 270 }), out({ t: 'gardenTools', x: -16.9, y: 11.5, rot: 90 }),
    // ── fit-out for living in it (SERVICES.md "What was missing") ──
    // a 3 L instant geyser over the worker's shower, a smoke detector in every bedroom, a fire blanket by the kitchen
    // extinguisher, the kitchen chimney over the hob (its duct runs out through the front wall: services.js), and
    // lockable child gates at the foot and the head of the stair
    L0({ t: 'geyser', x: -12.95, y: 82.45, instant: true, kw: 3, room: 'worker_bath' }),
    L0({ t: 'smokeDetector', x: 3.0, y: 9.5, room: 'bed2_bed' }), L0({ t: 'smokeDetector', x: 22.0, y: 11.0, room: 'bed3_bed' }),
    L1({ t: 'smokeDetector', x: 3.0, y: 9.5, room: 'master_bed' }), L0({ t: 'smokeDetector', x: 0.0, y: 91.0, room: 'worker_room' }),
    L0({ t: 'fireBlanket', x: 19.05, y: 39.2, rot: 270, room: 'kitchen' }),
    L0({ t: 'chimney', x: 3.0, y: 45.45, rot: 180, room: 'kitchen' }),
    L0({ t: 'stairGate', x: 11.6, y: (25.2875 + 28.75) / 2, w: 28.75 - 25.2875, rot: 90, room: 'stairs' }),
    L1({ t: 'stairGate', x: 11.6, y: (21.375 + 24.8375) / 2, w: 24.8375 - 21.375, rot: 90, room: 'stair_upper' }),
  ];
  // curtains on every window of the rooms people live in, on the room side of the wall
  for (const w of WINDOWS) {
    const sp = openingSpan(w);
    if (!sp) continue;
    for (const side of ['plus', 'minus']) {
      if (!LIVED_ROOMS.includes(sp.iv[side])) continue;
      const k = side === 'plus' ? 1 : -1, d = 0.5 * k;
      items.push(sp.axis === 'h'
        ? { level: lvl(w), lived: true, t: 'curtain', x: w.x, y: sp.c + d, w: w.w, sill: w.sill ?? 2.5, head: w.head ?? 7, rot: k > 0 ? 0 : 180, room: sp.iv[side] }
        : { level: lvl(w), lived: true, t: 'curtain', x: sp.c + d, y: w.y, w: w.w, sill: w.sill ?? 2.5, head: w.head ?? 7, rot: k > 0 ? 90 : 270, room: sp.iv[side] });
    }
  }
  return items;
})();
FURNITURE.push(...HOUSEHOLD);

// ═══════════════════════ 10 YEARS LATER (10-year plan, M4) ═══════════════════════
// Clutter that piles up (flagged `aged`, shown only with the viewer's "10 years later" switch), and the marks the
// weather and daily use leave. Every mark comes from a rule, with its cause and the maintenance step that prevents it.
export const AGED = [
  { level: 0, aged: true, t: 'plasticChairs', x: 56.4, y: 17.4 },                 // stacked for guests, in the guest lobby corner
  { level: 0, aged: true, t: 'newspapers', x: 21.2, y: 36.7 },
  { level: 0, aged: true, t: 'schoolBag', x: 28.3, y: 1.0 }, { level: 0, aged: true, t: 'schoolBag', x: 12.1, y: 36.7, rot: 30 },
  { level: 0, aged: true, t: 'suitcase', x: 32.1, y: 8.25, lift: 7.5 }, { level: 0, aged: true, t: 'suitcase', x: 9.1, y: 11.33, lift: 6.5, rot: 180 },
  { level: 0, aged: true, t: 'shoePile', x: 32.0, y: 38.5 },
  { level: 0, aged: true, t: 'boxes', x: -6.6, y: 95.6 }, { level: 0, aged: true, t: 'boxes', x: 9.6, y: 106.5, rot: 90 },
  { level: 1, aged: true, t: 'clothesPile', x: 15.2, y: 2, lift: 1.3 },
  { level: 0, aged: true, t: 'airCooler', x: 2.2, y: 92.9, rot: 180 },
  { level: 0, aged: true, t: 'plasticChair', x: -2.4, y: 30.5, rot: 90 },          // the thinnai keeps a chair after all
  { level: 1, aged: true, t: 'dryingLines', x: 9.75, y: 32.4, w: 12 },             // extra lines on the porch terrace
  { level: 1, aged: true, t: 'dryingRack', x: 35.4, y: 41.2, w: 4.5 },
  ...[[21, 45.2], [22.6, 45.2], [39.6, 45.2]].map(([x, y], i) => ({ level: 0, aged: true, t: 'plant', x, y, s: 0.6 + i * 0.1 })),
];
FURNITURE.push(...AGED);

const AGE_WHY = {
  damp: ['Rising damp: the north and west plinth takes the monsoon rain and gets little sun to dry it',
    'DPC and a 3\' sloped apron at the plinth, garden soil kept 6" below it, breathable anti-fungal paint'],
  bath: ['Water from the bath above seeps along the slab edge and stains the wall below',
    'Waterproof the bath floor 1\' up the walls, a drip groove at the slab edge, check the trap seals every year'],
  parapet: ['Rain runs off the terrace edge and down the wall below',
    'Drip moulding under the coping, a 1:100 slope to the rain outlets, clear the outlets before June'],
  moss: ['The north-facing parapet top stays damp and shaded', 'Sloped coping with a drip; scrub and seal it every year before the monsoon'],
  wear: ['Daily footfall wears the red oxide floor at the door', 'Re-polish the oxide every 5 years; a granite threshold at the busiest doors'],
  rust: ['Grille and sunshade rust runs down the weather (south and west) faces', 'Galvanised grilles, a drip under each sunshade, repaint the steel every 3 years'],
  termite: ['Timber pillars on the floor take termites and floor-wash water', 'Keep the granite base dry, anti-termite treatment at the plinth, check every year'],
};
export const AGEING = (() => {
  const marks = [], out = id => !id || roomById[id].outdoor, why = k => ({ cause: AGE_WHY[k][0], fix: AGE_WHY[k][1] });
  const side = v => out(v.minus) && !out(v.plus) ? -1 : out(v.plus) && !out(v.minus) ? 1 : 0;
  const gaps = (v, level) => {                                  // the interval minus its door openings
    const ds = DOORS.filter(d => lvl(d) === level).map(openingSpan).filter(s => s && s.axis === v.axis && Math.abs(s.c - v.c) < EPS && s.s > v.a - EPS && s.e < v.b + EPS)
      .sort((p, q) => p.s - q.s);
    const res = []; let a = v.a;
    for (const s of ds) { if (s.s - a > 0.5) res.push([a, s.s]); a = s.e; }
    if (v.b - a > 0.5) res.push([a, v.b]);
    return res;
  };
  // damp: ground-floor walls facing west or north
  for (const v of wallIntervals(0).filter(v => v.t > 0)) {
    const k = side(v);
    if (!((v.axis === 'h' && k < 0) || (v.axis === 'v' && k > 0))) continue;
    for (const [a, b] of gaps(v, 0)) marks.push({ kind: 'damp', level: 0, axis: v.axis, c: v.c, side: k, t: v.t, a, b, y0: 0, y1: 1.6, ...why('damp') });
  }
  // streaks under the outer walls of baths upstairs and the roof service room
  for (const L of [1, 2]) for (const v of wallIntervals(L).filter(v => v.t > 0)) {
    const k = side(v), inner = k < 0 ? v.plus : v.minus;
    if (k && inner && roomById[inner].floor === 'wet') marks.push({ kind: 'streak', level: L, axis: v.axis, c: v.c, side: k, t: v.t, a: v.a, b: v.b, y0: -4.5, y1: 0.4, drips: true, room: inner, ...why('bath') });
  }
  // streaks below every terrace parapet; moss on the north-facing ones
  for (const L of [1, 2]) for (const v of parapets(L)) {
    const k = v.plus ? -1 : 1;
    marks.push({ kind: 'streak', level: L, axis: v.axis, c: v.c, side: k, t: 0.7, a: v.a, b: v.b, y0: -3, y1: 0, drips: true, room: v.plus || v.minus, ...why('parapet') });
    if (v.axis === 'v' && k > 0) marks.push({ kind: 'moss', level: L, axis: v.axis, c: v.c, side: k, a: v.a, b: v.b, top: PARAPET_H, room: v.plus || v.minus, ...why('moss') });
  }
  // rust under the windows of the weather faces (west and south)
  for (const w of WINDOWS.filter(w => lvl(w) < 2)) {
    const sp = openingSpan(w); if (!sp) continue;
    const k = side(sp.iv);
    if (!((sp.axis === 'h' && k < 0) || (sp.axis === 'v' && k < 0))) continue;
    const sill = w.sill ?? 2.5, m = (sp.s + sp.e) / 2;
    marks.push({ kind: 'rust', level: lvl(w), axis: sp.axis, c: sp.c, side: k, t: sp.iv.t, a: m - w.w * 0.35, b: m + w.w * 0.35, y0: Math.max(0.2, sill - 1.8), y1: sill, drips: true, ...why('rust') });
  }
  // worn floor at the doors people use every day (not the baths)
  for (const d of DOORS.filter(d => lvl(d) < 2 && ['single', 'double', 'arch', 'opening'].includes(d.type))) {
    const rs = doorRooms(d), sp = openingSpan(d);
    if (!sp || rs.some(id => roomById[id]?.floor === 'wet' || roomById[id]?.annex)) continue;
    const along = Math.min(d.w, 6) * 0.42, across = d.name === 'Main door' ? 2.2 : 1.4;
    marks.push({ kind: 'wear', level: lvl(d), x: d.x, y: d.y, rx: sp.axis === 'h' ? along : across, ry: sp.axis === 'h' ? across : along, door: d.name || rs.join(' / '), ...why('wear') });
  }
  // termite marks where the thinnai's timber pillars meet their bases
  for (const f of FURNITURE.filter(f => f.t === 'keralaColumn')) marks.push({ kind: 'termite', level: lvl(f), x: f.x, y: f.y, ...why('termite') });
  return marks;
})();

// ═══════════════════════ RAIN-WATER DOWNPIPES (10-year plan, M5) ═══════════════════════
// Every roof and open terrace drains to a 110 mm downpipe on a back or side wall, never the street face, down to the
// rain-water line at the foot of the wall (filter, then the sump). [x, y] is the pipe's centre, just off the wall face;
// top = height of its roof outlet above ground; serves = the roofs that fall to it. A spout throws water clear instead
// of a pipe; concealed = buried in the wall; chase = in an open chase with a removable cover. sim.js checks these against a
// 100 mm/hr storm.
export const SIM = true;                       // the viewer loads ./sim.js and shows the Simulate panel
// Fit-out the viewer draws on every glazed window: a stainless insect-mesh shutter outside the glass and an MS safety
// grill inside it (12 mm square bars at 4" centres), as most Indian homes have them.
export const FITOUT = { insectMesh: true, windowGrills: true, grillGap: 1 / 3 };
export const SERVICES = true;                  // the viewer loads ./services.js and shows the Services panel (plumbing and wiring)
const ROOF2 = FFL + 2 * (WALL_H + SLAB), TOPS = ROOF2 + 10.6;   // roof terrace floor; the service room's and stair cabin's roof
export const DOWNPIPES = [
  { id: 'DP1', x: 8, y: -0.625, top: TOPS, serves: ['service_room', 'stair_roof'], note: 'service room and stair cabin roof, down the back wall' },
  { id: 'DP1b', x: 16, y: -0.625, top: TOPS, serves: ['service_room', 'stair_roof'], note: 'service room roof, its second outlet' },
  { id: 'DP2', x: 22, y: -0.625, top: ROOF2, serves: ['roof_utility', 'ots_sky'], note: 'roof terrace, back wall, south end' },
  { id: 'DP3', x: 33.5, y: -0.625, top: ROOF2, serves: ['roof_utility', 'ots_sky'], note: 'roof terrace, back wall, north end' },
  { id: 'DP4', x: 58.125, y: 22, top: ROOF2, serves: ['roof_garden', 'roof_ne'], note: 'roof garden, north wall' },
  { id: 'DP5', x: 58.125, y: 36, top: ROOF2, serves: ['roof_garden', 'roof_ne'], note: 'yoga deck end, north wall' },
  { id: 'DP6', x: 50, y: -0.625, top: FFL + WALL_H + SLAB, serves: ['terrace_rear'], note: 'studio terrace, back wall, into the laundry court' },
  // fix plan F2: the porch terrace's spout became a pipe through a lead collar in the tiled roof and down a chase in the
  // south wall behind a removable timber cover (so the thinnai floor stays clear), then under the thinnai floor to the
  // kitchen garden; the balcony's buried pipe now sits in an open chase with a removable cover and a cleaning eye
  { id: 'DP8', x: -0.25, y: 37, top: FFL + WALL_H + SLAB, serves: ['terrace_porch'], collar: true, boxed: true, chase: true, note: 'porch terrace: through a lead collar in the tiled roof, down a chase in the south wall behind a timber cover, under the thinnai floor to the kitchen garden' },
  { id: 'DP7', x: 40.9, y: 37.9, top: FFL + WALL_H + SLAB, serves: ['balcony'], chase: true, note: 'balcony: in an open chase in the sit-out corner, removable cover, cleaning eye at the foot' },
];
// drawn as one piece per storey, so each floor shows its own length and the wall cut trims it
for (const p of DOWNPIPES.filter(p => !p.concealed)) {
  if (p.spout) { FURNITURE.push({ level: 1, t: 'spout', x: p.x, y: p.y, rot: p.x < 1 ? 270 : p.y < 1 ? 180 : p.x > 57 ? 90 : 0 }); continue; }
  for (const L of LEVELS) {
    const base = L.id === 0 ? 0 : L.ffl, next = LEVELS[L.id + 1]?.ffl ?? Infinity, h = Math.min(next, p.top) - base;
    if (h > 0.2) FURNITURE.push({ level: L.id, t: 'downpipe', x: p.x, y: p.y, lift: L.id === 0 ? -FFL : 0, h, foot: L.id === 0, head: p.top <= next, boxed: !!p.boxed && L.id === 0, eye: !!p.chase && L.id === 0 });
  }
}

// ═══════════════════════ RAIN-WATER HARVESTING (fix plan F2) ═══════════════════════
// Every downpipe runs to the rain-water line: a first-flush valve sends the dirty first rain of each shower to the
// recharge well, a filter chamber cleans the rest into the 10,000 L sump; the sump's overflow goes to a recharge well
// (4' across, 10' deep, filled with boulders, gravel and sand over the bottom 6'), and only when that is full does the
// water reach the street drain at the gate. sim.js checks the sump in a burst against this.
export const RWH = {
  firstFlush: true, filter: { x: 80.5, y: 92.5 },
  recharge: [{ x: 81, y: 88, d: 4, depth: 10 }],
  overflow: 'street drain at the gate',
};

// ═══════════════════════ PLUMBING (fix plan F3) ═══════════════════════
// The roof tanks feed the ground floor by gravity. The first floor and the roof service room run through a small
// booster pump that holds about 1.5 bar, because the tanks stand only a few feet above those showers. Hot water from
// the solar heater runs round an insulated return loop past every bath, with a small pump on a timer for the morning
// and evening, so the baths far from the heater don't run cold water first; the geysers stay as backup.
export const PLUMBING = {
  booster: { levels: [1, 2], bar: 1.5 },
  hotLoop: { timer: ['5:30–8:30 am', '6–9 pm'], leftInPipe: 0.5 },   // litres that still run cold at a bath on the loop
};

// ═══════════════════════ CONSTRUCTION SPEC (fix plan F4) ═══════════════════════
// The details that keep the damp out for the long run. sim.js counts a cause of damp as handled when its detail is
// here; the maintenance calendar keeps each one working.
export const SPEC = {
  wetRoomMembrane: 'Every bath and the roof service room: a waterproofing membrane under the floor, turned 1\' up the walls, 48-hour pond test before tiling',
  terraceMembrane: 'Every terrace slab: a membrane under a screed sloped 1:100 to the outlets, coved 1\' up the parapets',
  rootBarrier: 'Terrace garden: planters raised on pedestals over a root-barrier membrane and a drainage mat; no soil on the slab',
  dpc: 'A damp-proof course at plinth level under every wall',
  apron: 'A 3\' sloped concrete apron round the house on the west and north',
  dripGrooves: 'A drip groove under every sunshade and coping',
  pillarBases: 'The thinnai\'s timber pillars on granite bases with a DPC sheet under the timber',
};
