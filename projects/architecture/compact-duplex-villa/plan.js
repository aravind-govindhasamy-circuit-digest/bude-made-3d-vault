// =============================================================================
// COMPACT DUPLEX VILLA — LAYOUT DATA (single source of truth)
// Read by viewer/app.js (the shared 3D viewer) and check-plan.mjs (rule checks).
//
// The duplex villa's brief (../duplex-villa) on the same plot, with every room kept and
// each room cut down to the smallest size that still holds its furniture with working
// clearances and clears the NBC 2016 minimums. Same H, same zoning, same structure rules
// and Vastu fixes. The plot, outbuilding, sump corner, gardens and outside bath are
// copied unchanged from the duplex.
//   level 0 = Ground floor — arrival, formal + family living, pooja, kitchen suite, one
//             bedroom suite; plus the outbuilding and the sump corner
//   level 1 = First floor  — master suite, upper lounge round the OTS courtyard, work studio,
//             game & theatre, balcony and terraces
//   level 2 = Roof terrace — stair cabin, water tanks, solar, utility deck, garden, yoga deck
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
export const COURTS = { front: [19.5, 36, 41.25, 46], rear: [19.5, 0, 41.25, 13.75] };

// +X = North, -X = South, +Y = East, -Y = West (east-facing plan)
export const DIR = { '+x': 'North', '-x': 'South', '+y': 'East', '-y': 'West' };

export const GROUPS = ['Arrival', 'Living', 'Kitchen', 'Service', 'Suite 2', 'Master Suite', 'Circulation', 'Work & Leisure', 'Terrace', 'Utilities', 'Outbuilding', 'Sump Corner'];

// Square open-well stair: a 3 × 3 grid of 3'-4½" cells (see stairPlan) → 10⅛" treads, 3'-4½" flights.
export const STAIR = { rooms: ['stairs', 'stair_upper'], riser: 0.55, treads: 4, cell: 3.375 };

const SUITE_NOTES = {
  bed: ['King bed, two side tables, TV wall and a reading chair', 'Bed head to the south wall, west window onto the garden',
    'Entered through the walk-in wardrobe; bath off the wardrobe'],
  wardrobe: ['Dressing lobby: 17\' of full-height wardrobes with a 2\'-9" aisle', 'Door from the lobby, then bedroom and bath; full-length mirror'],
  bath: ['4 divisions in a row: 1 soaking tub · 2 wet shower · 3 WC · 4 dry vanity', 'Twin basins and two mirrors on a 3\'-11" vanity',
    'Out of the south-west corner (Vastu); backs onto the common bath'],
};

export const ROOMS = [
  // ═══════════════════════════ GROUND FLOOR ═══════════════════════════════
  // ---- Arrival -------------------------------------------------------------
  { id: 'porch', name: 'Car Porch', level: 0, group: 'Arrival', outdoor: true, floor: 'paver',
    rects: [[0, 27.625, 19.5, 46]], label: [13.4, 36.8], labelRot: 90, labelScale: 0.85,
    notes: ['One car plus two-wheelers under the terrace slab; the second car is in the garage',
      'Open to the thinnai on the left and the sit-out on the right'] },
  { id: 'thinnai', name: 'Thinnai Verandah', local: 'திண்ணை', level: 0, group: 'Arrival', outdoor: true, floor: 'oxide',
    rects: [[-5, 0, 0, 46]], label: [-2.4, 20], labelRot: 90,
    notes: ['Raised verandah along the whole left (south) side',
      'Flat concrete canopy on seven timber-clad pillars, bench between them',
      'Steps down to the side garden halfway along'] },
  { id: 'sitout', name: 'Sit-out', local: 'முகப்பு', level: 0, group: 'Arrival', outdoor: true, floor: 'stone',
    rects: [[19.5, 36, 41.25, 41.5]], label: [31.6, 39.7],
    notes: ['Covered verandah inside the front court of the H',
      'Footwear stays here: shoe cabinet beside the main door',
      'Joined to the car porch, so you stay dry from the car to the door'] },
  { id: 'foyer', name: 'Entrance Foyer', level: 0, group: 'Arrival', floor: 'marble',
    rects: [[33, 29, 41.25, 36]], label: [38.9, 30.9], labelW: 4.2,
    notes: ['The only front door. A jali screen stands 3\'-6" inside it,',
      'so nothing of the family hall shows from the doorway',
      'Right → formal living. Round the screen → family hall'] },

  // ---- Living --------------------------------------------------------------
  { id: 'hall', name: 'Formal Living', local: 'வரவேற்பறை', level: 0, group: 'Living', floor: 'tile',
    rects: [[41.25, 32.25, 57.5, 46]], label: [49.4, 44.7], labelScale: 0.95,
    notes: ['Guest living in the north-east wing, off the foyer only',
      'A dead end by design: no door to the family hall, stairs or bedrooms',
      'Sofa set for six; windows east, north and onto the front court'] },
  { id: 'family', name: 'Family Hall', local: 'கூடம்', level: 0, group: 'Living', floor: 'tile',
    rects: [[29.875, 13.75, 41.25, 29], [19.5, 24.25, 29.875, 29], [26, 29, 33, 36]], label: [35.6, 25.6], labelW: 7,
    notes: ['The heart of the H, with the square stair at its corner',
      'TV corner by the picture window onto the lotus pond; reading nook by the sit-out',
      'Pooja, bedroom lobby and dining open off it'] },
  { id: 'pooja', name: 'Pooja Room', local: 'பூஜை அறை', level: 0, group: 'Living', floor: 'marble',
    rects: [[19.5, 29, 26, 36]], label: [22.8, 30.6], labelScale: 0.62,
    notes: ['Opens off the family hall, east zone of the house',
      'Altar on the east wall: you face east while praying',
      'Lounge above it, no bathroom beside or above'] },
  { id: 'dining', name: 'Dining', local: 'சாப்பாட்டு அறை', level: 0, group: 'Living', floor: 'tile',
    rects: [[41.25, 18.5, 57.5, 32.25]], label: [49.8, 20.3],
    notes: ['6–8 seater, open to the family hall through a 9\' opening',
      'Breakfast counter on the kitchen side: serve straight across',
      'Hand-wash basin by the family hall; work studio above'] },

  // ---- Kitchen -------------------------------------------------------------
  { id: 'open_kitchen', name: 'Open Kitchen', level: 0, group: 'Kitchen', floor: 'tile',
    rects: [[41.25, 8.5, 53, 18.5]], label: [48.4, 13.4], labelW: 5.6,
    notes: ['L-counter with the sink under the courtyard window, fridge at the end',
      'Hob on the breakfast counter: the cook faces east, toward the dining',
      'Sliding door to the closed kitchen, door to the store'] },
  { id: 'closed_kitchen', name: 'Closed Kitchen', local: 'சமையலறை', level: 0, group: 'Kitchen', floor: 'tile',
    rects: [[47.75, 0, 57.5, 8.5]], label: [52.6, 4.3],
    notes: ['Galley for heavy cooking: sink run on the west wall, hob on the east wall',
      'The cook faces east (Vastu); chimney over the hob',
      'Direct door to the utility; studio terrace above — never a bathroom'] },
  { id: 'store', name: 'Store', local: 'களஞ்சியம்', level: 0, group: 'Kitchen', floor: 'tile',
    rects: [[53, 8.5, 57.5, 18.5]], label: [55.0, 13.4], labelRot: 90, labelScale: 0.6,
    notes: ['Dry-goods pantry: 9\' of racks and a row of grain sacks', 'Door from the open kitchen'] },
  { id: 'utility', name: 'Utility & Wash', level: 0, group: 'Kitchen', floor: 'wet',
    rects: [[41.25, 0, 47.75, 8.5]], label: [44.5, 4.4], labelScale: 0.6,
    notes: ['Washer, dryer and a utility sink',
      'Door from the closed kitchen',
      'Service door to the courtyard garden: the second and last outside door'] },

  // ---- Service -------------------------------------------------------------
  { id: 'common_bath', name: 'Common Bath', local: 'குளியலறை', level: 0, group: 'Service', floor: 'wet',
    rects: [[0, 21.125, 6.5, 27.625]], label: [5.1, 25.5], labelRot: 90, labelScale: 0.5, labelW: 3.4,
    notes: ['For guests and daily use, off the bedroom lobby',
      'WC, basin and a glass shower corner',
      'South wing — far from the kitchen and the pooja'] },
  { id: 'lobby', name: 'Bedroom Lobby', level: 0, group: 'Service', floor: 'tile',
    rects: [[6.5, 21.125, 19.5, 27.625]], label: [13.4, 24.7],
    notes: ['Arch from the family hall keeps bedroom 2 out of sight',
      'Doors to the suite 2 wardrobe and the common bath',
      'Wash basin and a linen cupboard'] },
  { id: 'stairs', name: 'Staircase', level: 0, group: 'Service', floor: 'tile',
    rects: [[19.5, 13.75, 29.875, 24.25]], label: [24.8, 19.2], labelScale: 0.42, labelW: 3,
    notes: ['Square open-well stair: 4 flights of 4 treads round a 3\'-4½" square well',
      'Climbs clockwise (turning right); 20 risers of 6.6", 10⅛" treads, 3\'-4½" flights',
      'Rises from the family hall and continues to the roof terrace'] },

  // ---- Suite 2 (ground floor, south-west) ----------------------------------
  { id: 'bed2_bed', name: 'Bedroom 2', local: 'படுக்கையறை', level: 0, group: 'Suite 2', floor: 'wood', bedroom: true,
    rects: [[0, 0, 14.125, 12.625]], label: [10.0, 10.4], labelW: 4.2,
    notes: [...SUITE_NOTES.bed.slice(0, 2), 'Ground-floor suite for parents or guests: no stairs to climb'] },
  { id: 'bed2_wardrobe', name: 'Suite 2 Wardrobe', level: 0, group: 'Suite 2', floor: 'wood',
    rects: [[14.125, 0, 19.5, 21.125]], label: [15.7, 10.6], labelRot: 90, labelScale: 0.8, notes: SUITE_NOTES.wardrobe },
  { id: 'bed2_bath', name: 'Suite 2 Bath', local: 'குளியலறை', level: 0, group: 'Suite 2', floor: 'wet',
    rects: [[0, 12.625, 14.125, 21.125]], label: [7.0, 13.7], labelScale: 0.7, labelW: 9,
    notes: [...SUITE_NOTES.bath, 'Directly below the master bath: one wet stack'] },

  // ---- Outbuilding (front, south-east corner of the plot) -------------------
  { id: 'garage', name: 'Car Garage', level: 0, group: 'Outbuilding', annex: 'outbuilding', floor: 'paver',
    rects: [[-8, 94, 12, 108]], label: [2, 106.4], labelScale: 0.8,
    notes: ['One car, opens onto the forecourt with a rolling shutter', 'Ramp down to the drive', 'Door to the store room'] },
  { id: 'annex_store', name: 'Store Room', level: 0, group: 'Outbuilding', annex: 'outbuilding', floor: 'tile',
    rects: [[-16, 94, -8, 108]], label: [-12, 101], labelRot: 90, labelScale: 0.7,
    notes: ['Farm and household store: tools, grain, garden kit', 'Entered from the garage'] },
  { id: 'worker_room', name: 'Worker Room', level: 0, group: 'Outbuilding', annex: 'outbuilding', floor: 'tile',
    rects: [[-10, 82, 3, 94]], label: [-3.2, 91.6], labelScale: 0.8,
    notes: ['Own door to the forecourt, away from the house entrance',
      'Kitchen on one side, bath on the other — never next to each other'] },
  { id: 'worker_kitchen', name: 'Worker Kitchen', level: 0, group: 'Outbuilding', annex: 'outbuilding', floor: 'tile',
    rects: [[3, 82, 12, 94]], label: [7.5, 87.6], labelW: 6.6,
    notes: ['Counter with sink and two-burner hob; the cook faces east', 'South-east (Agni) corner of the plot'] },
  { id: 'out_bath', name: 'Outside Bath', local: 'குளியலறை', level: 0, group: 'Outbuilding', annex: 'bath', floor: 'wet',
    rects: [[74, -29, 83, -20]], label: [76.6, -27.3], labelScale: 0.5, labelW: 4.4,
    notes: ['North-west corner of the plot — the Vastu-preferred place for a toilet',
      'Beside the septic tank (short drain); 20\' from the kitchen with the garden between',
      'WC, shower and basin for garden work and visitors; door on the south side'] },
  { id: 'worker_bath', name: 'Worker Bath', local: 'குளியலறை', level: 0, group: 'Outbuilding', annex: 'outbuilding', floor: 'wet',
    rects: [[-16, 82, -10, 94]], label: [-12.6, 88.6], labelRot: 90, labelScale: 0.6,
    notes: ['WC, basin and shower; also serves the garden and drivers'] },

  // ---- Sump corner (front, north-east of the plot) ---------------------------
  // Three square units in a row going into the plot: the shop (the only one on the compound wall), then one unit
  // split into the motor room (entered from the shop) and a wash store, then the dog room. Three outside doors,
  // all on the south side, onto the open yard. (No toilet here: the outside bath is in the plot's north-west.)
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
  { id: 'wash_store', name: 'Wash Store', level: 0, group: 'Sump Corner', annex: 'sump', floor: 'tile',
    rects: [[68, 92.375, 72.5, 101.125]], label: [69.4, 96.75], labelRot: 90, labelScale: 0.45, labelW: 5,
    notes: ['Shares one square unit with the motor room; door on the south side onto the yard',
      'Buckets, detergent and garden tools, a step from the washing place',
      'Took the place of the outside bath, which moved out of the north-east (Vastu)'] },
  { id: 'dog_shelter', name: 'Dog Room', local: 'நாய் கூண்டு', level: 0, group: 'Sump Corner', annex: 'sump', floor: 'wet',
    rects: [[68, 83.5, 77, 92.375]], label: [71, 85.6], labelScale: 0.5, labelW: 4.4,
    notes: ['Square room at the end of the row; grille gate on the south side',
      'Grille openings on three sides for air, washable floor',
      'Near the gate to guard it, well apart from the play area'] },
  { id: 'yard', name: 'Open Yard', local: 'திறந்த வெளி', level: 0, group: 'Sump Corner', annex: 'sump', outdoor: true, grade: true, floor: 'paver',
    rects: [[46, 74, 77, 83.5], [46, 83.5, 68, 95], [52, 95, 68, 110]], label: [59.6, 101.6], labelScale: 0.9,
    notes: ['Open space in front of the three doors, joined to the gate apron',
      'Clothes-washing place: washing stone, small water tank and tap; drying line',
      'Banana trees screen it from the front walkway and drink the washing water'] },
  { id: 'play_area', name: "Children's Play Area", local: 'விளையாட்டு இடம்', level: 0, group: 'Sump Corner', annex: 'sump', outdoor: true, grade: true, floor: 'soft',
    rects: [[46, 58, 84, 72]], label: [65, 69.7], labelScale: 0.8,
    notes: ['Sandpit, swing, slide and see-saw in a row on a soft play surface',
      'Hedge, small flowering trees and a bench for parents',
      'Right in front of the formal living’s east window, away from the yard and the dog'] },

  // ═══════════════════════════ FIRST FLOOR ════════════════════════════════
  // ---- Master suite (above suite 2, same walls) ---------------------------
  { id: 'master_bed', name: 'Master Bedroom', local: 'படுக்கையறை', level: 1, group: 'Master Suite', floor: 'wood', bedroom: true,
    rects: [[0, 0, 14.125, 12.625]], label: [10.0, 10.4], labelW: 4.2,
    notes: [...SUITE_NOTES.bed, 'Its walls stand on the walls of bedroom 2 below'] },
  { id: 'master_wardrobe', name: 'Walk-in Wardrobe', level: 1, group: 'Master Suite', floor: 'wood',
    rects: [[14.125, 0, 19.5, 21.125]], label: [15.7, 10.6], labelRot: 90, labelScale: 0.8, notes: SUITE_NOTES.wardrobe },
  { id: 'master_bath', name: 'Master Bath', local: 'குளியலறை', level: 1, group: 'Master Suite', floor: 'wet',
    rects: [[0, 12.625, 14.125, 21.125]], label: [7.0, 13.7], labelScale: 0.7, labelW: 9,
    notes: [...SUITE_NOTES.bath, 'Directly above the suite 2 bath'] },
  { id: 'linen', name: 'Linen Store', level: 1, group: 'Circulation', floor: 'tile',
    rects: [[0, 21.125, 6.5, 27.625]], label: [4.6, 25.4], labelRot: 90, labelScale: 0.55,
    notes: ['Shelving for linen, luggage and seasonal things', 'Above the common bath'] },

  // ---- Circulation ---------------------------------------------------------
  { id: 'upper_lobby', name: 'Upper Lobby', level: 1, group: 'Circulation', floor: 'wood',
    rects: [[6.5, 21.125, 19.5, 27.625]], label: [13.0, 24.6],
    notes: ['Arch from the lounge to the master suite', 'Door out to the porch terrace'] },
  { id: 'stair_upper', name: 'Stairwell', level: 1, group: 'Circulation', floor: 'tile',
    rects: [[19.5, 13.75, 29.875, 24.25]], floorRects: [[26.5, 20.875, 29.875, 24.25]], label: [24.8, 19.2], labelScale: 0.42, labelW: 3,
    notes: ['Arrives in the north-east corner, at the lounge', 'Same square stair climbs on to the roof terrace',
      'Glass wall onto the OTS courtyard'] },
  { id: 'ots', name: 'OTS Courtyard', local: 'முற்றம்', level: 1, group: 'Circulation', outdoor: true, walled: true, floor: 'pebble',
    rects: [[29.875, 13.75, 37.875, 21.75]], label: [33.9, 20.7], labelW: 5.6,
    notes: ['Open-to-sky courtyard at the centre (Brahmasthan), from the first floor up',
      'Glass sliding walls to the lounge and stairwell; tulsi maadam in the middle',
      'Waterproofed slab with a drain over the family hall; safety grill at roof level'] },
  { id: 'lounge', name: 'Upper Lounge', level: 1, group: 'Work & Leisure', floor: 'wood',
    rects: [[29.875, 21.75, 41.25, 36], [37.875, 13.75, 41.25, 21.75], [19.5, 24.25, 29.875, 36]], label: [32.6, 30.4],
    notes: ['Family lounge and library wrapped round the courtyard',
      'Doors to the work studio, the game room and the balcony',
      'Above the pooja, foyer and family hall'] },

  // ---- Work, leisure + terraces --------------------------------------------
  { id: 'studio', name: 'Work Studio', level: 1, group: 'Work & Leisure', floor: 'wood',
    rects: [[41.25, 18.5, 57.5, 32.25]], label: [49.2, 29.2], labelW: 6.6,
    notes: ['Private work room: same size as the game & theatre room',
      'Desk faces north (Kubera — the Vastu direction for work and money)',
      'Meeting table for four; French doors to its own terrace'] },
  { id: 'game', name: 'Game & Theatre', level: 1, group: 'Work & Leisure', floor: 'carpet',
    rects: [[41.25, 32.25, 57.5, 46]], label: [49.0, 45.0], labelScale: 0.7,
    notes: ['Screen wall, two rows of recliners (rear row raised), foosball',
      'Office desk by the north window',
      'Same walls as the formal living below'] },
  { id: 'balcony', name: 'Front Balcony', level: 1, group: 'Terrace', outdoor: true, floor: 'stone',
    rects: [[19.5, 36, 41.25, 41.5]], label: [30.4, 38.7],
    notes: ['Over the sit-out, French doors from the lounge'] },
  { id: 'terrace_porch', name: 'Porch Terrace', level: 1, group: 'Terrace', outdoor: true, floor: 'stone',
    rects: [[0, 27.625, 19.5, 46]], label: [10.0, 42.4],
    notes: ['On the porch slab, off the upper lobby', 'Planters on the parapet, seating for two'] },
  { id: 'terrace_rear', name: 'Studio Terrace', level: 1, group: 'Terrace', outdoor: true, floor: 'stone',
    rects: [[41.25, 0, 57.5, 18.5]], label: [49.0, 15.3],
    notes: ['On the kitchen slab, reached from the work studio', 'Kitchen-garden grow beds'] },

  // ═══════════════════════════ ROOF TERRACE ═══════════════════════════════
  { id: 'stair_roof', name: 'Stair Cabin', level: 2, group: 'Utilities', floor: 'tile',
    rects: [[19.5, 13.75, 29.875, 24.25]], floorRects: [[26.5, 20.875, 29.875, 24.25]], label: [24.8, 19.2], labelScale: 0.42, labelW: 3,
    notes: ['Stair head-room (mumty) with a door onto the utility deck'] },
  { id: 'ots_sky', name: 'OTS Opening', level: 2, group: 'Utilities', outdoor: true, void: true, floor: 'roof',
    rects: [[29.875, 13.75, 37.875, 21.75]], floorRects: [], label: [33.9, 17.75], labelW: 5,
    notes: ['Open to the sky over the first-floor courtyard', 'Raised curb with an MS safety grill'] },
  { id: 'roof_solar', name: 'Solar Deck', level: 2, group: 'Utilities', outdoor: true, floor: 'roof',
    rects: [[0, 0, 19.5, 27.625]], label: [18.0, 17.2], labelRot: 90, labelScale: 0.6,
    notes: ['Two 2,000 L water tanks on an RCC stand in the south-west corner (Vastu)',
      '10 solar panels (≈ 5 kW) facing south, solar water heater',
      'Over the master suite, so the hot-water run is short'] },
  { id: 'roof_utility', name: 'Utility Deck', level: 2, group: 'Utilities', outdoor: true, floor: 'roof',
    rects: [[29.875, 21.75, 41.25, 36], [37.875, 13.75, 41.25, 21.75], [19.5, 24.25, 29.875, 36]], label: [24.7, 30.6],
    notes: ['Clothes-drying lines and a wash sink',
      'Rain-water harvesting filter on the downpipe',
      'Reached from the stair cabin'] },
  { id: 'roof_garden', name: 'Terrace Garden', level: 2, group: 'Terrace', outdoor: true, floor: 'lawn',
    rects: [[41.25, 18.5, 57.5, 32.25]], label: [42.7, 25.4], labelRot: 90, labelScale: 0.7,
    notes: ['Light synthetic turf and planters over the work studio',
      'Pergola with seating', 'Heavy soil kept off the north-east roof (Vastu)'] },
  { id: 'roof_ne', name: 'Yoga Deck', level: 2, group: 'Terrace', outdoor: true, floor: 'deck',
    rects: [[41.25, 32.25, 57.5, 46]], label: [49.4, 44.2],
    notes: ['North-east roof kept low and light (Vastu): deck tiles and a few pots only',
      'Morning sun from the east for yoga and prayer'] },
];

// Room pairs with no masonry wall between them (open plan, glass, open terrace).
export const OPEN = [['stairs', 'family'], ['stair_upper', 'lounge'], ['ots', 'lounge'], ['ots', 'stair_upper']];
// Of those, the ones closed by full-height glass sliding walls.
export const GLASS = [['ots', 'lounge'], ['ots', 'stair_upper']];
// Rooms joined vertically (for reachability).
export const LINKS = [['stairs', 'stair_upper'], ['stair_upper', 'stair_roof']];
export const RAILS = [];

// Extra columns beyond the wall junctions: the stair's free corners (they carry the stair-cabin
// beams) and the free corners of the porch and sit-out slabs.
export const EXTRA_COLUMNS = [[29.875, 13.75], [29.875, 24.25], [19.5, 24.25], [0, 46], [19.5, 46], [19.5, 41.5], [41.25, 41.5]];

// Doors sit on a wall centre-line. type: single | double | slide | shutter | grille | arch | opening.
// into: room the leaf swings into. hinge: 'a' = low-coordinate jamb, 'b' = high.
export const DOORS = [
  // ── Ground floor: only two doors lead outside — the main door and the service door ──
  { level: 0, x: 35.35, y: 36, w: 3.5, type: 'double', into: 'foyer', name: 'Main door' },
  { level: 0, x: 35, y: 29, w: 3, type: 'arch' },                       // foyer → family hall, behind the jali
  { level: 0, x: 41.25, y: 34.125, w: 3, type: 'arch' },                // foyer → formal living
  { level: 0, x: 22.75, y: 29, w: 3, type: 'double', into: 'pooja' },
  { level: 0, x: 19.5, y: 25.9, w: 3, type: 'arch' },                   // family hall → bedroom lobby
  { level: 0, x: 41.25, y: 23.75, w: 9, type: 'opening' },              // family hall ↔ dining
  { level: 0, x: 47.85, y: 18.5, w: 9, type: 'opening' },               // dining ↔ open kitchen (breakfast counter)
  { level: 0, x: 16.8, y: 21.125, w: 2.75, type: 'single', into: 'bed2_wardrobe', hinge: 'a' },
  { level: 0, x: 14.125, y: 10.4, w: 3, type: 'single', into: 'bed2_bed', hinge: 'b' },
  { level: 0, x: 14.125, y: 17.6, w: 2.5, type: 'single', into: 'bed2_bath', hinge: 'a' },
  { level: 0, x: 6.5, y: 24.4, w: 2.5, type: 'single', into: 'common_bath', hinge: 'a' },
  { level: 0, x: 50.4, y: 8.5, w: 3.5, type: 'slide' },                 // closed ↔ open kitchen
  { level: 0, x: 47.75, y: 4.25, w: 2.75, type: 'single', into: 'utility', hinge: 'a' },
  { level: 0, x: 53, y: 16.4, w: 2.5, type: 'single', into: 'store', hinge: 'a' },
  { level: 0, x: 41.25, y: 4.25, w: 3, type: 'single', into: 'utility', hinge: 'b', name: 'Service door' },
  // ── Outbuilding ──
  { level: 0, x: 12, y: 101, w: 9, type: 'shutter', name: 'Garage shutter' },
  { level: 0, x: -8, y: 101, w: 3, type: 'single', into: 'annex_store', hinge: 'a' },
  { level: 0, x: 0, y: 82, w: 3, type: 'single', into: 'worker_room', hinge: 'a', name: 'Worker room door' },
  { level: 0, x: 3, y: 88, w: 2.75, type: 'single', into: 'worker_kitchen', hinge: 'a' },
  { level: 0, x: -10, y: 92, w: 2.5, type: 'single', into: 'worker_bath', hinge: 'b' },
  // ── Sump corner ──
  { level: 0, x: 68, y: 105.6, w: 3, type: 'single', into: 'gate_store', hinge: 'b', name: 'Shop door' },
  { level: 0, x: 74.75, y: 101.125, w: 2.5, type: 'single', into: 'motor_room', hinge: 'a', name: 'Motor room door (from the shop)' },
  { level: 0, x: 68, y: 96.75, w: 2.5, type: 'single', into: 'wash_store', hinge: 'b', name: 'Wash store door' },
  { level: 0, x: 74, y: -24.55, w: 2.5, type: 'single', into: 'out_bath', hinge: 'a', name: 'Outside bath door' },
  { level: 0, x: 68, y: 88, w: 3, type: 'grille', into: 'dog_shelter', hinge: 'b', name: 'Dog room gate' },
  // ── First floor ──
  { level: 1, x: 16.8, y: 21.125, w: 2.75, type: 'single', into: 'master_wardrobe', hinge: 'a' },
  { level: 1, x: 14.125, y: 10.4, w: 3, type: 'single', into: 'master_bed', hinge: 'b' },
  { level: 1, x: 14.125, y: 17.6, w: 2.5, type: 'single', into: 'master_bath', hinge: 'a' },
  { level: 1, x: 6.5, y: 24.4, w: 2.5, type: 'single', into: 'linen', hinge: 'a' },
  { level: 1, x: 19.5, y: 25.9, w: 3, type: 'arch' },                   // lounge → upper lobby
  { level: 1, x: 12.5, y: 27.625, w: 3, type: 'single', into: 'upper_lobby', hinge: 'a', name: 'Porch terrace door' },
  { level: 1, x: 41.25, y: 30, w: 3, type: 'single', into: 'studio', hinge: 'a' },
  { level: 1, x: 41.25, y: 34.1, w: 3.5, type: 'double', into: 'game' },
  { level: 1, x: 30.5, y: 36, w: 4.5, type: 'double', into: 'lounge', name: 'Balcony doors' },
  { level: 1, x: 49.4, y: 18.5, w: 4.5, type: 'double', into: 'studio', name: 'Studio terrace doors' },
  // ── Roof ──
  { level: 2, x: 28.2, y: 24.25, w: 2.75, type: 'single', into: 'roof_utility', hinge: 'b', name: 'Terrace door' },
];

// Windows on outer walls. sill / head: height above that level's floor.
export const WINDOWS = [
  // ── Ground floor ──
  { level: 0, x: 7, y: 0, w: 4.5, sill: 2.5, head: 7 },         // bedroom 2, west onto the back garden
  { level: 0, x: 0, y: 11.1, w: 2, sill: 3, head: 7 },          // bedroom 2, south
  { level: 0, x: 0, y: 17.6, w: 2.5, sill: 5, head: 7 },        // suite 2 bath, by the tub
  { level: 0, x: 15.75, y: 0, w: 2, sill: 5, head: 7 },         // suite 2 wardrobe, over the aisle
  { level: 0, x: 0, y: 24.4, w: 2, sill: 5, head: 7 },          // common bath
  { level: 0, x: 13, y: 27.625, w: 3.5, sill: 3.5, head: 7 },   // bedroom lobby
  { level: 0, x: 24.7, y: 13.75, w: 3, sill: 6.5, head: 9.5 },  // stair, over the west flight
  { level: 0, x: 35.5, y: 13.75, w: 8, sill: 1.5, head: 8 },    // family hall picture window onto the pond
  { level: 0, x: 22.75, y: 36, w: 2, sill: 6.5, head: 8.5 },    // pooja ventilator
  { level: 0, x: 29.5, y: 36, w: 3.5, sill: 2.5, head: 7 },     // family alcove → sit-out
  { level: 0, x: 49.4, y: 46, w: 6, sill: 2, head: 7.5 },       // formal living, east
  { level: 0, x: 57.5, y: 40, w: 4.5, sill: 2.5, head: 7 },     // formal living, north
  { level: 0, x: 41.25, y: 43.75, w: 3, sill: 2.5, head: 7 },   // formal living → front court
  { level: 0, x: 57.5, y: 20.6, w: 2.5, sill: 2.5, head: 7 },   // dining
  { level: 0, x: 57.5, y: 30, w: 3, sill: 2.5, head: 7 },       // dining
  { level: 0, x: 41.25, y: 11.1, w: 3.5, sill: 3.5, head: 7 },  // open kitchen, over the sink
  { level: 0, x: 57.5, y: 4.25, w: 3, sill: 3.5, head: 7 },     // closed kitchen
  { level: 0, x: 57.5, y: 13.5, w: 2.5, sill: 5.5, head: 7 },   // store ventilator
  { level: 0, x: 44.5, y: 0, w: 2.5, sill: 4, head: 7 },        // utility
  // ── Outbuilding ──
  { level: 0, x: 2, y: 108, w: 4, sill: 5, head: 7 },           // garage
  { level: 0, x: -16, y: 101, w: 2, sill: 5.5, head: 7 },       // store
  { level: 0, x: -6.5, y: 82, w: 3, sill: 3, head: 7 },         // worker room
  { level: 0, x: 12, y: 88, w: 3, sill: 3.5, head: 7 },         // worker kitchen
  { level: 0, x: -16, y: 88, w: 2, sill: 5, head: 7 },          // worker bath
  { level: 0, x: 72.5, y: 110, w: 4, sill: 3, head: 6.5, hatch: true },  // shop: open counter window onto the road
  { level: 0, x: 77, y: 96.75, w: 2, sill: 6, head: 7.5 },      // motor room vent over the sump
  { level: 0, x: 68, y: 99.9, w: 1.4, sill: 6, head: 7.5 },     // wash store ventilator
  { level: 0, x: 83, y: -24.55, w: 2, sill: 5.5, head: 7 },     // outside bath ventilator
  { level: 0, x: 68, y: 91.4, w: 1.4, sill: 1.5, head: 6, grille: true },   // dog room: grille openings on three sides
  { level: 0, x: 77, y: 88, w: 3, sill: 1.5, head: 6, grille: true },
  { level: 0, x: 72.5, y: 83.5, w: 3, sill: 1.5, head: 6, grille: true },
  // ── First floor ──
  { level: 1, x: 7, y: 0, w: 4.5, sill: 2.5, head: 7 },         // master bedroom, west
  { level: 1, x: 0, y: 11.1, w: 2, sill: 3, head: 7 },          // master bedroom, south
  { level: 1, x: 0, y: 17.6, w: 2.5, sill: 5, head: 7 },        // master bath, by the tub
  { level: 1, x: 15.75, y: 0, w: 2, sill: 5, head: 7 },         // master wardrobe, over the aisle
  { level: 1, x: 0, y: 24.4, w: 2, sill: 4, head: 7 },          // linen
  { level: 1, x: 9, y: 27.625, w: 3, sill: 3, head: 7 },        // upper lobby
  { level: 1, x: 24.7, y: 13.75, w: 3, sill: 6.5, head: 9.5 },  // stair, over the west flight
  { level: 1, x: 33.875, y: 13.75, w: 5, sill: 2.5, head: 8 },  // OTS courtyard: jali opening in the rear wall
  { level: 1, x: 19.5, y: 32.5, w: 3.5, sill: 2.5, head: 7 },   // lounge → porch terrace
  { level: 1, x: 24.5, y: 36, w: 3.5, sill: 2.5, head: 7 },     // lounge → balcony
  { level: 1, x: 57.5, y: 25.4, w: 5, sill: 2.5, head: 7 },     // work studio, north, over the desk
  { level: 1, x: 49.4, y: 46, w: 5, sill: 3, head: 7 },         // game room, east
  { level: 1, x: 57.5, y: 39.5, w: 4, sill: 3, head: 7 },       // game room, north (office desk)
  // ── Roof ──
  { level: 2, x: 19.5, y: 18.5, w: 2.5, sill: 4, head: 7 },     // stair cabin
];

// Small floor tags (bath divisions, stair arrows, notes on the plan).
const BATH_TAGS = [['1 · TUB', 1.9], ['2 · WET', 4.875], ['3 · WC', 8.15], ['4 · DRY', 11.9]];
export const TAGS = [
  ...BATH_TAGS.map(([text, x]) => ({ level: 0, room: 'bed2_bath', text, x, y: 15.4 })),
  ...BATH_TAGS.map(([text, x]) => ({ level: 1, room: 'master_bath', text, x, y: 15.4 })),
  { level: 0, room: 'stairs', text: 'UP', x: 28.2, y: 25.1 },
  { level: 1, room: 'stair_upper', text: 'UP · DN', x: 28.2, y: 25.1 },
  { level: 2, room: 'stair_roof', text: 'DN', x: 28.2, y: 22.6 },
  { level: 0, text: 'MAIN GATE', x: 44, y: 112.4, ground: true },
  { level: 0, text: 'COURTYARD GARDEN · LOTUS POND', x: 30.4, y: 11.0, small: true, ground: true },
  { level: 0, text: 'FRONT COURT', x: 30.4, y: 45.3, small: true, ground: true },
  { level: 0, text: 'BACK GARDEN', x: 38, y: -13, ground: true },
  { level: 0, text: 'FORECOURT', x: 16, y: 70, ground: true },
  { level: 0, text: 'BOREWELL (NE)', x: 81, y: 102.6, small: true, ground: true },
  { level: 0, text: 'SUMP 10,000 L', x: 80.5, y: 93.2, small: true, ground: true },
  { level: 0, text: 'STREET WINDOW', x: 72.5, y: 112.4, small: true, ground: true },
  { level: 0, text: 'WASHING PLACE · TANK', x: 60.5, y: 83.2, small: true, ground: true },
  { level: 0, text: 'SEPTIC TANK (NW)', x: 76, y: -8.6, small: true, ground: true },
  { level: 0, text: 'SOAK PIT', x: 64, y: -21.8, small: true, ground: true },
  { level: 2, room: 'roof_solar', text: 'WATER TANKS 2 × 2,000 L', x: 5.6, y: 7.5, small: true },
  { level: 2, room: 'roof_solar', text: 'SOLAR PV ≈ 5 kW', x: 9.4, y: 26.9, small: true },
  { level: 2, room: 'roof_utility', text: 'RWH FILTER', x: 39.6, y: 17.6, small: true },
];

// Furniture: t = builder, x/y = footprint centre, rot = facing (0 → +Y/front, 90 → +X, 180 → -Y, 270 → -X).
// The two suites share one layout: bed head to the south, bath fixtures on the wall shared with the common bath.
const SUITE = (level) => [
  { level, t: 'bed', x: 4.0, y: 6.2, w: 6.5, l: 7.25, rot: 90 },
  { level, t: 'rug', x: 7.0, y: 6.2, w: 7, d: 7.5 },
  { level, t: 'tvUnit', x: 13.05, y: 6.2, w: 4.5, rot: 270 },
  { level, t: 'armchair', x: 10.6, y: 1.9 },
  { level, t: 'wardrobe', x: 18.125, y: 9.1, len: 17, rot: 270 },
  { level, t: 'mirror', x: 14.45, y: 14.4, w: 2.5, rot: 90 },
  // bath: 1 tub | 2 wet | 3 WC | 4 dry (two basins, two mirrors), along the east wall
  { level, t: 'tub', x: 1.9, y: 18.0, rot: 90 },
  { level, t: 'shower', x: 4.875, y: 18.375, w: 3.05, d: 5, rot: 180, glass: ['right', 'front'] },
  { level, t: 'partition', x: 6.525, y: 18.6, len: 4.5 },
  { level, t: 'partition', x: 9.775, y: 18.6, len: 4.5 },
  { level, t: 'wc', x: 8.15, y: 19.9, rot: 180 },
  { level, t: 'vanity', x: 11.9, y: 19.95, w: 3.9, rot: 180 },
];
const yard = o => ({ level: 0, lift: -FFL, ...o });      // things standing on the ground, not the plinth

export const FURNITURE = [
  // ══ Ground floor ══
  // Porch, sit-out, foyer
  { level: 0, t: 'car', x: 5.6, y: 37.0, rot: 180 },
  { level: 0, t: 'keralaColumn', x: 23.9, y: 41.0 }, { level: 0, t: 'keralaColumn', x: 37.1, y: 41.0 },
  { level: 0, t: 'armchair', x: 21.9, y: 38.4, rot: 160 }, { level: 0, t: 'armchair', x: 27.1, y: 38.4, rot: 200 },
  { level: 0, t: 'roundTable', x: 24.5, y: 37.4, r: 0.9, h: 1.6 },
  { level: 0, t: 'plant', x: 20.3, y: 40.9, s: 0.9 }, { level: 0, t: 'plant', x: 40.5, y: 40.9, s: 0.9 },
  { level: 0, t: 'shoeCabinet', x: 38.9, y: 37.1, w: 2.8 },
  { level: 0, t: 'jali', x: 35.15, y: 32.5, w: 3.5 },
  { level: 0, t: 'nilavilakku', x: 40.3, y: 29.9 },

  // Formal living
  { level: 0, t: 'sofa', x: 49.4, y: 34.3, w: 8 },
  { level: 0, t: 'armchair', x: 46.0, y: 42.4, rot: 160 }, { level: 0, t: 'armchair', x: 52.0, y: 42.4, rot: 200 },
  { level: 0, t: 'roundTable', x: 49.2, y: 38.6, r: 1.5, h: 1.3 },
  { level: 0, t: 'rug', x: 49.2, y: 38.4, w: 10, d: 8.4 },
  { level: 0, t: 'console', x: 56.5, y: 34.9, w: 4, rot: 270 },
  { level: 0, t: 'uruli', x: 55.4, y: 44.0 },
  { level: 0, t: 'plant', x: 42.6, y: 44.6, s: 1.0 },

  // Family hall: TV corner by the pond window, reading nook in the alcove
  { level: 0, t: 'sofa', x: 31.8, y: 17.0, w: 5.5, rot: 90 },
  { level: 0, t: 'coffeeTable', x: 35.2, y: 17.0, w: 2.2, d: 3.6 },
  { level: 0, t: 'armchair', x: 37.6, y: 21.4, rot: 150 },
  { level: 0, t: 'tvUnit', x: 40.25, y: 16.8, w: 4.2, rot: 270 },
  { level: 0, t: 'rug', x: 35.4, y: 17.2, w: 8, d: 6.4 },
  { level: 0, t: 'plant', x: 30.6, y: 27.9, s: 0.9 },
  { level: 0, t: 'bookshelf', x: 26.95, y: 32.4, w: 4.5, rot: 90 },
  { level: 0, t: 'armchair', x: 30.0, y: 33.4, rot: 250 },

  // Pooja (altar on the east wall, you face east)
  { level: 0, t: 'altar', x: 22.8, y: 34.5, w: 3.6, rot: 180 },
  { level: 0, t: 'nilavilakku', x: 20.9, y: 32.4 }, { level: 0, t: 'nilavilakku', x: 24.7, y: 32.4 },
  { level: 0, t: 'rug', x: 22.8, y: 31.5, w: 3, d: 1.4 },

  // Bedroom lobby + common bath
  { level: 0, t: 'basinCounter', x: 8.3, y: 26.4, w: 2.6, rot: 180 },
  { level: 0, t: 'shoeCabinet', x: 12.0, y: 22.075, w: 4 },
  { level: 0, t: 'wc', x: 1.35, y: 23.0, rot: 90 },
  { level: 0, t: 'basinCounter', x: 4.4, y: 22.225, w: 2.4 },
  { level: 0, t: 'shower', x: 2.05, y: 25.575, w: 3.2, d: 3.35, rot: 180, glass: ['left', 'front'] },

  // Dining
  { level: 0, t: 'diningTable', x: 49.5, y: 25.2, len: 6.5, wid: 3.5 },
  { level: 0, t: 'sideboard', x: 56.35, y: 25.2, w: 5, rot: 270 },
  { level: 0, t: 'basinCounter', x: 42.9, y: 31.15, w: 2.4, rot: 180 },
  { level: 0, t: 'plant', x: 56.4, y: 31.2, s: 1.0 },

  // Open kitchen: L-counter with the sink, fridge, hob on the breakfast counter (cook faces east)
  { level: 0, t: 'counter', x: 42.625, y: 11.6, len: 5.6, rot: 90, sink: [0] },
  { level: 0, t: 'counter', x: 46.0, y: 9.75, len: 4.75, upper: true },
  { level: 0, t: 'fridge', x: 42.925, y: 16.6, rot: 90 },
  { level: 0, t: 'counter', x: 46.7, y: 17.25, len: 4.6, hob: [0], rot: 180 },

  // Closed kitchen: sink run on the west wall, hob on the east wall (cook faces east)
  { level: 0, t: 'counter', x: 52.55, y: 1.375, len: 8.9, sink: [2], upper: true },
  { level: 0, t: 'counter', x: 54.75, y: 7.25, len: 4.6, hob: [0], upper: true, rot: 180 },

  // Store
  { level: 0, t: 'racks', x: 56.375, y: 13.5, len: 9, rot: 270 },
  { level: 0, t: 'sacks', x: 54.2, y: 12.0, rot: 90 },

  // Utility
  { level: 0, t: 'washer', x: 42.75, y: 1.5 }, { level: 0, t: 'washer', x: 44.95, y: 1.5, dryer: true },
  { level: 0, t: 'counter', x: 46.75, y: 1.375, len: 1.5, sink: [0] },
  { level: 0, t: 'shelves', x: 44.5, y: 7.5, len: 5, rot: 180 },

  // Suite 2
  ...SUITE(0),

  // Thinnai: pillars + charupadi (gap at y 25.8–32.2 for the garden steps)
  ...[0.6, 9, 17.6, 25.8, 32.2, 39.2, 45.4].map(y => ({ level: 0, t: 'keralaColumn', x: -4.4, y })),
  ...[[1.2, 8.4], [9.6, 17.0], [18.2, 25.2], [32.8, 38.6], [39.8, 44.8]]
    .map(([a, b]) => ({ level: 0, t: 'charupadi', x: -4.35, y: (a + b) / 2, len: b - a, rot: 90 })),

  // Courtyard garden with a lotus pond (rear court)
  yard({ t: 'pond', x: 30.4, y: 6.6, w: 9.5, d: 5.4 }),
  yard({ t: 'planterBed', x: 29.0, y: 1.3, len: 15, d: 1.8 }),
  yard({ t: 'bench', x: 22.4, y: 6.6, w: 4, rot: 90 }),
  yard({ t: 'plant', x: 21.0, y: 12.2, s: 1.1 }), yard({ t: 'plant', x: 37.4, y: 12.2, s: 1.0 }),

  // Outbuilding: garage, store, worker unit
  { level: 0, t: 'car', x: 2, y: 101, rot: 270 },
  { level: 0, t: 'racks', x: -15.1, y: 101, len: 12.8, rot: 90 },
  { level: 0, t: 'sacks', x: -11.4, y: 96.4 },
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
  { level: 0, t: 'shower', x: 80.6, y: -26.85, w: 4, d: 3.4, glass: ['front'] },
  { level: 0, t: 'wc', x: 81.6, y: -22.35, rot: 270 },
  { level: 0, t: 'basinCounter', x: 76.6, y: -21.25, w: 2.4, rot: 180 },
  { level: 0, t: 'dogBed', x: 75.1, y: 88, rot: 270 },
  { level: 0, t: 'bowl', x: 70, y: 85 },
  yard({ t: 'washArea', x: 60.5, y: 78.5, rot: 270 }),
  yard({ t: 'dryingLines', x: 51, y: 88, w: 9, rot: 90 }),
  ...[[45.2, 76], [45.2, 80.6], [45.2, 85.2], [45.2, 89.8], [45.2, 94.4], [55.2, 75.6], [54.2, 81], [79.5, 73.4], [83, 75]]
    .map(([x, y], i) => yard({ t: 'banana', x, y, h: 7.5 + (i % 3) * 0.7 })),
  yard({ t: 'sandpit', x: 51.5, y: 65, w: 7, d: 6 }),
  yard({ t: 'swing', x: 61.5, y: 65, w: 9 }),
  yard({ t: 'slide', x: 72, y: 65.5, rot: 180 }),
  yard({ t: 'seesaw', x: 79.5, y: 65, len: 7 }),
  yard({ t: 'bench', x: 49, y: 70.4, w: 4, rot: 180 }),
  yard({ t: 'tree', x: 47.6, y: 59.6, h: 5.5, r: 2.6 }), yard({ t: 'tree', x: 82.4, y: 70.2, h: 5.5, r: 2.6 }),

  // Back garden + site services
  ...[[-4, -18], [12, -14], [26, -21], [50, -19], [64, -14]].map(([x, y]) => yard({ t: 'tree', x, y })),
  yard({ t: 'planterBed', x: 35.5, y: -24.5, len: 24, d: 4 }),
  yard({ t: 'cover', x: 81, y: 105, w: 2, d: 2, pipe: true }), yard({ t: 'cover', x: 80.5, y: 97, w: 6, d: 5 }),
  yard({ t: 'cover', x: 76, y: -13, w: 10, d: 6, septic: true }), yard({ t: 'cover', x: 64, y: -25, w: 4, d: 4, round: true }),

  // ══ First floor ══
  ...SUITE(1),
  { level: 1, t: 'shelves', x: 1.125, y: 24.3, len: 5.6, rot: 90 },
  { level: 1, t: 'shelves', x: 4.2, y: 22.125, len: 3.6 },
  { level: 1, t: 'bookshelf', x: 12.0, y: 22.075, w: 4.5 },
  { level: 1, t: 'plant', x: 8.0, y: 26.5, s: 0.8 },

  // OTS courtyard: tulsi maadam + planters
  { level: 1, t: 'tulsi', x: 33.9, y: 18.0 },
  { level: 1, t: 'planter', x: 33.9, y: 14.85, len: 7 },
  { level: 1, t: 'plant', x: 30.7, y: 20.9, s: 0.8 }, { level: 1, t: 'plant', x: 37.1, y: 20.9, s: 0.8 },

  // Upper lounge round the courtyard
  { level: 1, t: 'sofa', x: 34.75, y: 26.4, w: 7, rot: 180 },
  { level: 1, t: 'coffeeTable', x: 34.75, y: 23.4, w: 3.6, d: 1.4 },
  { level: 1, t: 'bookshelf', x: 36.2, y: 34.9, w: 6, rot: 180 },
  { level: 1, t: 'desk', x: 24.0, y: 34.5, w: 4.5, rot: 180 },
  { level: 1, t: 'plant', x: 20.5, y: 29.5, s: 0.9 },

  // Work studio (desk faces north)
  { level: 1, t: 'desk', x: 55.9, y: 25.4, w: 5, rot: 270, monitors: 2 },
  { level: 1, t: 'bookshelf', x: 49.25, y: 31.3, w: 8, rot: 180 },
  { level: 1, t: 'sofa', x: 44.4, y: 20.45, w: 4.8 },
  { level: 1, t: 'roundTable', x: 48.6, y: 25.2, r: 1.2, h: 2.4 },
  { level: 1, t: 'armchair', x: 46.0, y: 26.8, rot: 120 }, { level: 1, t: 'armchair', x: 51.2, y: 26.8, rot: 240 },
  { level: 1, t: 'rug', x: 48.6, y: 25.4, w: 7.5, d: 5.6 },
  { level: 1, t: 'plant', x: 56.3, y: 19.8, s: 1.0 },

  // Game & theatre (+ office)
  { level: 1, t: 'screenWall', x: 49.6, y: 33.3, w: 8 },
  { level: 1, t: 'recliner', x: 48.15, y: 37.6, rot: 180 }, { level: 1, t: 'recliner', x: 51.05, y: 37.6, rot: 180 },
  { level: 1, t: 'riser', x: 49.6, y: 42.2, w: 6.4, d: 4.4 },
  { level: 1, t: 'recliner', x: 48.15, y: 42.2, rot: 180, lift: 0.6 }, { level: 1, t: 'recliner', x: 51.05, y: 42.2, rot: 180, lift: 0.6 },
  { level: 1, t: 'foosball', x: 44.0, y: 39.0 },
  { level: 1, t: 'desk', x: 56.0, y: 43.4, w: 4.4, rot: 270, monitors: 2 },

  // Terraces
  { level: 1, t: 'planter', x: 9.75, y: 44.95, len: 18 }, { level: 1, t: 'planter', x: 0.9, y: 36.6, len: 15, rot: 90 },
  { level: 1, t: 'armchair', x: 7.8, y: 37.4, rot: 70 }, { level: 1, t: 'armchair', x: 11.8, y: 37.4, rot: 290 },
  { level: 1, t: 'roundTable', x: 9.8, y: 39.2, r: 1.0, h: 1.6 },
  { level: 1, t: 'planter', x: 30.4, y: 40.75, len: 20 },
  { level: 1, t: 'armchair', x: 22.6, y: 38.6, rot: 160 }, { level: 1, t: 'armchair', x: 37.6, y: 38.6, rot: 200 },
  { level: 1, t: 'planterBed', x: 49.0, y: 5.0, len: 12, d: 3 }, { level: 1, t: 'planterBed', x: 49.0, y: 10.5, len: 12, d: 3 },
  { level: 1, t: 'planter', x: 56.4, y: 9.0, len: 16, rot: 270 },

  // ══ Roof terrace ══
  { level: 2, t: 'tankStand', x: 5.6, y: 4.2 },
  { level: 2, t: 'solarHeater', x: 15.5, y: 4.5, rot: 270 },
  { level: 2, t: 'solarRow', x: 5.2, y: 17.25, len: 18.5, rot: 270 },
  { level: 2, t: 'solarRow', x: 13.6, y: 17.25, len: 18.5, rot: 270 },
  { level: 2, t: 'dryingLines', x: 35.0, y: 30.5, w: 10 },
  { level: 2, t: 'basinCounter', x: 23.0, y: 25.475, w: 2.4 },
  { level: 2, t: 'rwh', x: 39.4, y: 15.6 },
  { level: 2, t: 'pergola', x: 49.4, y: 25.4, w: 11, d: 8 },
  { level: 2, t: 'sofa', x: 49.4, y: 22.9, w: 6.5 },
  { level: 2, t: 'armchair', x: 46.4, y: 27.6, rot: 135 }, { level: 2, t: 'armchair', x: 52.4, y: 27.6, rot: 225 },
  { level: 2, t: 'coffeeTable', x: 49.4, y: 26.0, w: 3.4, d: 1.6 },
  { level: 2, t: 'planter', x: 56.4, y: 25.4, len: 12, rot: 270 }, { level: 2, t: 'planter', x: 49.4, y: 19.6, len: 14 },
  { level: 2, t: 'rug', x: 46.5, y: 39.0, w: 2.2, d: 6 }, { level: 2, t: 'rug', x: 50.0, y: 39.0, w: 2.2, d: 6 },
  { level: 2, t: 'plant', x: 42.6, y: 44.8, s: 0.9 }, { level: 2, t: 'plant', x: 56.0, y: 44.8, s: 0.9 }, { level: 2, t: 'plant', x: 56.0, y: 33.6, s: 0.9 },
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
        else if ((P?.walled && !M) || (M?.walled && !P)) t = T_EXT;   // a walled courtyard's outer side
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
  return wallIntervals(level).filter(v => v.t === 0 && !v.plus !== !v.minus && roomById[v.plus || v.minus].outdoor);
}

// RCC columns: every node where ground-floor wall runs meet or end, plus EXTRA_COLUMNS.
// Upper floors reuse the same grid: a column shows wherever that floor has a wall through it.
let _cols;
export function columns() {
  if (_cols) return _cols;
  const pts = new Map(), put = p => pts.set(p.map(v => v.toFixed(3)).join(), p);
  for (const r of wallRuns(0)) for (const p of r.axis === 'h' ? [[r.a, r.c], [r.b, r.c]] : [[r.c, r.a], [r.c, r.b]]) put(p);
  EXTRA_COLUMNS.forEach(put);
  return (_cols = [...pts.values()].filter(([x, y]) => x >= 0 || y > 60));   // the thinnai has its own timber pillars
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

// Square open-well stair in the stair room's clear rect: a 3 × 3 grid of STAIR.cell squares.
// Corner cells are landings, side cells are flights of STAIR.treads, the centre is the well.
// It climbs clockwise (turning right at every landing) from the north-east corner, the foot,
// and arrives back over it one storey up. Cells are [i, j]: i along x (south → north), j along y (west → east).
export function stairPlan(storey = 0) {
  if (!STAIR.rooms[storey]) return { flights: [], landings: [], rails: [] };   // no stair up from the roof terrace
  const [x0, y0] = clearRect(roomById[STAIR.rooms[0]]), c = STAIR.cell, n = STAIR.treads, r = STAIR.riser;
  const cell = ([i, j]) => [x0 + i * c, y0 + j * c, x0 + (i + 1) * c, y0 + (j + 1) * c];
  const flights = [[[1, 2], [-1, 0]], [[0, 1], [0, -1]], [[1, 0], [1, 0]], [[2, 1], [0, 1]]]   // S, W, N, E
    .map(([ij, dir], k) => ({ rect: cell(ij), dir, h0: k * (n + 1) * r }));
  const landings = [[0, 2], [0, 0], [2, 0]].map((ij, k) => ({ rect: cell(ij), h: (k + 1) * (n + 1) * r }));
  const box = [x0, y0, x0 + 3 * c, y0 + 3 * c], [bx0, by0, bx1, by1] = box;
  // glass balustrade along each flight's open side (the south and west sides are walls) and the landings' outer edges
  const walled = (onX, v) => Math.abs(v - (onX ? bx0 : by0)) < 1e-6, rails = [];
  for (const { rect: [xa, ya, xb, yb], dir: [dx, dy], h0 } of flights) {
    const from = dx ? (dx > 0 ? xa : xb) : (dy > 0 ? ya : yb), to = dx ? (dx > 0 ? xb : xa) : (dy > 0 ? yb : ya);
    for (const side of dx ? [ya, yb] : [xa, xb]) {
      if (walled(!dx, side)) continue;
      const p = (s, h) => dx ? [s, side, h] : [side, s, h];
      rails.push([p(from, h0 + r), p(to, h0 + n * r)]);
    }
  }
  for (const { rect: [xa, ya, xb, yb], h } of landings) {
    if (Math.abs(yb - by1) < 1e-6) rails.push([[xa, yb, h], [xb, yb, h]]);
    if (Math.abs(xb - bx1) < 1e-6) rails.push([[xb, ya, h], [xb, yb, h]]);
  }
  return { foot: cell([2, 2]), well: cell([1, 1]), flights, landings, rails, railKind: 'glass', rise: 4 * (n + 1) * r, box };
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
  const shrubs = [[21.8, 44.0, 1.0], [39.2, 44.0, 1.0], ...[59.5, 62.5, 67.5, 70.5].map(y => [44.9, y, 1.0])];   // hedge along the play area, gap for the way in
  for (let y = -24; y < 70; y += 12) shrubs.push([X1 - 2, y, 1.5]);                       // low hedge inside the compound wall
  for (let y = -24; y < 78; y += 12) shrubs.push([X0 + 2, y, 1.5]);
  for (let x = -6; x < 80; x += 12) shrubs.push([x, Y0 + 2, 1.5]);
  return {
    center: [26.25, 23],                     // plan point at the world origin
    // plinth under the H (left wing, crossbar, right wing), the sit-out, the thinnai and the outbuilding
    plinths: [[-0.375, -0.375, 19.875, 46.375], [19.875, 13.375, 40.875, 36], [19.875, 36, 40.875, 41.5], [40.875, -0.375, 57.875, 46.375],
      [-5.4, -0.375, -0.375, 46.375], [-16.375, 81.625, 12.375, 108.375], [67.625, 83.125, 77.375, 110.375], [73.625, -29.375, 83.375, -19.625]],
    // three steps down [x0, y0, x1, y1, dx, dy]: sit-out, thinnai front + side, service door into the courtyard garden,
    // worker room door, shop / wash store / dog room onto the yard, outside bath (north-west)
    steps: [[23.5, 41.5, 37.5, 42.5, 0, 1], [-5.4, 46.375, -0.375, 47.375, 0, 1], [-6.4, 27.1, -5.4, 30.9, -1, 0],
      [39.875, 2.4, 40.875, 6.1, -1, 0], [-1.75, 80.625, 1.75, 81.625, 0, -1],
      ...[[104.1, 107.1], [95.5, 98], [86.5, 89.5]].map(([a, b]) => [66.625, a, 67.625, b, -1, 0]), [72.625, -25.8, 73.625, -23.3, -1, 0]],
    ramps: [[9.75, 46.375, 19.4, 0], [12.375, 101, 9.6, 90]],             // [x, y, width, deg]: porch → forecourt, garage → forecourt
    paving: [[0.3, 53.9, 19.875, Y1 - 0.4, 'paver', 0.025], [19.875, 46.4, 31.5, Y1 - 0.4, 'paver', 0.025], [34, 95, GATE.b, Y1 - 0.4, 'paver', 0.025],
      [31.5, 44.5, 37.5, Y1 - 0.4, 'stone', 0.03],
      ...[[19.9, 0.1, 40.85, 13.35], [X0 + 0.4, Y0 + 0.4, X1 - 0.4, -0.4], [58.3, -0.4, X1 - 0.4, Y1 - 0.4],
        [X0 + 0.4, -0.4, -5.4, 81], [37.5, 46.4, 58.3, Y1 - 0.4]].map(r => [...r, 'lawn'])],
    palms: [[-14, -12, 30, 0.10], [-14.5, 42, 28, -0.08], [10, -25, 31, -0.1], [60, -25.5, 29, 0.06], [-14.5, 70, 27, 0.12]],   // [x, y, height, lean]
    shrubs,
    floors: { thinnai: [[-5.4, 0, 0, 46.375]] },                         // floor finish carried out to the plinth edge
    canopy: [-5.9, -0.6, -0.375, 46.9],                                   // RCC canopy over the thinnai
    dims: [[-5.4, -6, -0.375, -6, 5.025, 5.6], [-0.375, -6, 19.875, -6, 20.25, 5.6], [19.875, -6, 40.875, -6, 21, 19.4],
      [40.875, -6, 57.875, -6, 17, 5.6], [66, -0.375, 66, 46.375, 46.75, 8.1]],   // [ax, ay, bx, by, length, extension]
    north: [62, 51.5],
    frame: { whole: [-9, -3, 61, 50], plan: [-10, -7.5, 70, 57.5] },     // camera framing: street view, plan views
    lamps: ['hall', 'family', 'dining', 'open_kitchen', 'foyer', 'sitout', 'porch', 'pooja', 'bed2_bed', 'master_bed', 'game', 'studio', 'lounge', 'worker_room', 'roof_garden'],
  };
})();
