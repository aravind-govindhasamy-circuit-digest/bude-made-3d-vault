// =============================================================================
// COMPACT DUPLEX VILLA — LAYOUT DATA (single source of truth)
// Read by app.js (3D viewer) and check-plan.mjs (rule checks).
//
// Compact version of the H-shaped RCC duplex villa for the same 14,420 sq.ft plot.
// Retains all rooms from the brief (formal living, family hall, pooja, open+closed
// kitchen, dual suites with walk-in wardrobe and 4-division baths, square clockwise stair,
// OTS courtyard, studio, game & theatre, roof solar/garden, and identical outbuildings & sump corner).
//
// Built-up area: ~2,400 to 2,500 sq.ft (approx 50% more compact than original).
// Units: feet. Plan coords: X runs left→right (south→north), Y runs rear→front (west→east).
// =============================================================================

export const T_EXT = 0.75;   // 9" outer wall
export const T_INT = 0.5;    // 6" partition
export const FFL = 2;        // plinth height above ground
export const WALL_H = 10;
export const SLAB = 1;
export const DOOR_H = 7;
export const ARCH_H = 8;
export const RAIL_H = 3.5;
export const PARAPET_H = 3;
export const COLUMN = 1;
export const FACING = 'East';

export const PLOT = [-18, -30, 85, 110];   // 103' × 140' ≈ 33 cents
export const GATE = { a: 36, b: 52 };      // East gate (Mahendra pada)
export const LEVELS = [
  { id: 0, name: 'Ground floor', short: 'Ground', key: 'g', ffl: FFL, block: PLOT },
  { id: 1, name: 'First floor', short: 'First', key: 'f', ffl: FFL + WALL_H + SLAB, block: [0, 0, 52, 44] },
  { id: 2, name: 'Roof terrace', short: 'Terrace', key: 't', ffl: FFL + 2 * (WALL_H + SLAB), block: [0, 0, 52, 44] },
];
export const BLOCK = [0, 0, 52, 44];       // Compact H footprint
export const COURTS = { front: [18, 36, 34, 44], rear: [18, 0, 34, 14] };

export const DIR = { '+x': 'North', '-x': 'South', '+y': 'East', '-y': 'West' };
export const GROUPS = ['Arrival', 'Living', 'Kitchen', 'Service', 'Suite 2', 'Master Suite', 'Circulation', 'Work & Leisure', 'Terrace', 'Utilities', 'Outbuilding', 'Sump Corner'];

export const STAIR = { rooms: ['stairs', 'stair_upper'], riser: 0.55, treads: 4, cell: 2.75 };

const SUITE_NOTES = {
  bed: ['12\'-4" × 13\'-4" clear in the south-west corner', 'Bed head to the south wall, west window onto the garden',
    'Entered through the walk-in wardrobe; bath off the wardrobe'],
  wardrobe: ['Dressing lobby: door from the lobby, then bedroom and bath', '16\' run of full-height wardrobes, full-length mirror'],
  bath: ['4 divisions: 1 soaking tub · 2 wet shower · 3 WC · 4 dry vanity', 'Twin basins with separate mirrors',
    'Out of the south-west corner (Vastu); backs onto the common bath'],
};

export const ROOMS = [
  // ═══════════════════════════ GROUND FLOOR ═══════════════════════════════
  // ---- Arrival -------------------------------------------------------------
  { id: 'porch', name: 'Car Porch', level: 0, group: 'Arrival', outdoor: true, floor: 'paver',
    rects: [[0, 30, 18, 44]], label: [9, 37], labelRot: 90, labelScale: 0.85,
    notes: ['Compact covered parking under the terrace slab',
      'Open to the thinnai on the left and sit-out on the right',
      'Second car in the outbuilding garage'] },
  { id: 'thinnai', name: 'Thinnai Verandah', local: 'திண்ணை', level: 0, group: 'Arrival', outdoor: true, floor: 'oxide',
    rects: [[-5, 0, 0, 44]], label: [-2.5, 16], labelRot: 90,
    notes: ['Raised verandah along the full south side', 'Flat canopy on six timber-clad pillars with seating bench'] },
  { id: 'sitout', name: 'Sit-out', local: 'முகப்பு', level: 0, group: 'Arrival', outdoor: true, floor: 'stone',
    rects: [[18, 36, 34, 44]], label: [26, 40],
    notes: ['Covered verandah inside the front court of the H', 'Shaded by the first-floor balcony'] },
  { id: 'foyer', name: 'Entrance Foyer', level: 0, group: 'Arrival', floor: 'marble',
    rects: [[26.5, 30, 34, 36]], label: [30, 32.8], labelW: 4.8,
    notes: ['The only front door. A jali screen stands 3\'-0" inside it',
      'Right → formal living. Round the screen → family hall'] },

  // ---- Living --------------------------------------------------------------
  { id: 'hall', name: 'Formal Living', local: 'வரவேற்பறை', level: 0, group: 'Living', floor: 'tile',
    rects: [[34, 30, 52, 44]], label: [43, 40],
    notes: ['Guest living in the north-east wing, entered solely off the foyer',
      'Windows east, north and onto the front court'] },
  { id: 'family', name: 'Family Hall', local: 'கூடம்', level: 0, group: 'Living', floor: 'tile',
    rects: [[26.5, 14, 34, 30], [18, 22.625, 26.5, 30]], label: [29, 25], labelW: 6.5,
    notes: ['Central family space wrapping the square stair',
      'Pooja, bedroom lobby and dining open off it; picture window onto the lotus pond'] },
  { id: 'pooja', name: 'Pooja Room', local: 'பூஜை அறை', level: 0, group: 'Living', floor: 'marble',
    rects: [[18, 30, 26.5, 36]], label: [22.25, 32.8], labelScale: 0.65,
    notes: ['Opens off the family hall in the east zone', 'Altar on the east wall: you face east while praying'] },
  { id: 'dining', name: 'Dining', local: 'சாப்பாட்டு அறை', level: 0, group: 'Living', floor: 'tile',
    rects: [[34, 14, 52, 30]], label: [43, 22],
    notes: ['6-8 seater dining, open to family hall and open kitchen', 'Hand-wash basin, windows north; work studio above'] },

  // ---- Kitchen -------------------------------------------------------------
  { id: 'open_kitchen', name: 'Open Kitchen', level: 0, group: 'Kitchen', floor: 'tile',
    rects: [[34, 7, 47, 14]], label: [40.5, 10.5], labelW: 5.5,
    notes: ['Modular kitchen with island counter (cook faces east)', 'Sliding door to closed kitchen, door to store'] },
  { id: 'closed_kitchen', name: 'Closed Kitchen', local: 'சமையலறை', level: 0, group: 'Kitchen', floor: 'tile',
    rects: [[41, 0, 52, 7]], label: [46.5, 3.5],
    notes: ['Galley for heavy cooking: hob on east wall (cook faces east)', 'Door to utility and service entrance'] },
  { id: 'store', name: 'Store', local: 'களஞ்சியம்', level: 0, group: 'Kitchen', floor: 'tile',
    rects: [[47, 7, 52, 14]], label: [49.5, 10.5], labelW: 4.5,
    notes: ['Dry pantry with wall shelving, accessed from open kitchen'] },
  { id: 'utility', name: 'Utility & Wash', level: 0, group: 'Kitchen', floor: 'wet',
    rects: [[34, 0, 41, 7]], label: [37.5, 3.5], labelScale: 0.65,
    notes: ['Washing machine, sink, and service door to courtyard garden'] },

  // ---- Service -------------------------------------------------------------
  { id: 'common_bath', name: 'Common Bath', local: 'குளியலறை', level: 0, group: 'Service', floor: 'wet',
    rects: [[0, 22, 6.5, 30]], label: [3.25, 26], labelW: 3.2,
    notes: ['Guest bath off bedroom lobby: WC, shower, wash basin'] },
  { id: 'lobby', name: 'Bedroom Lobby', level: 0, group: 'Service', floor: 'tile',
    rects: [[6.5, 22, 18, 30]], label: [12.25, 26],
    notes: ['Arched entrance from family hall, keeps Suite 2 private'] },
  { id: 'stairs', name: 'Staircase', level: 0, group: 'Service', floor: 'tile',
    rects: [[18, 14, 26.5, 22.625]], label: [22.25, 18.3], labelScale: 0.45, labelW: 3.2,
    notes: ['Compact square open-well stair: 4 flights round a 2\'-9" well',
      'Climbs clockwise with 20 risers to the upper floor and roof'] },

  // ---- Suite 2 (ground floor, south-west) ----------------------------------
  { id: 'bed2_bed', name: 'Bedroom 2', local: 'படுக்கையறை', level: 0, group: 'Suite 2', floor: 'wood', bedroom: true,
    rects: [[0, 0, 13, 14]], label: [6.5, 7], labelW: 6.5,
    notes: [...SUITE_NOTES.bed.slice(0, 2), 'Ground-floor parents suite'] },
  { id: 'bed2_wardrobe', name: 'Suite 2 Wardrobe', level: 0, group: 'Suite 2', floor: 'wood',
    rects: [[13, 0, 18, 22]], label: [15.5, 11], labelRot: 90, notes: SUITE_NOTES.wardrobe },
  { id: 'bed2_bath', name: 'Suite 2 Bath', local: 'குளியலறை', level: 0, group: 'Suite 2', floor: 'wet',
    rects: [[0, 14, 13, 22]], label: [6.5, 18], labelScale: 0.8,
    notes: [...SUITE_NOTES.bath, 'Directly below master bath: one wet stack'] },

  // ---- Outbuilding (Identical to original) ----------------------------------
  { id: 'garage', name: 'Car Garage', level: 0, group: 'Outbuilding', annex: 'outbuilding', floor: 'paver',
    rects: [[-8, 94, 12, 108]], label: [2, 106.4], labelScale: 0.8,
    notes: ['One car garage with rolling shutter onto forecourt'] },
  { id: 'annex_store', name: 'Store Room', level: 0, group: 'Outbuilding', annex: 'outbuilding', floor: 'tile',
    rects: [[-16, 94, -8, 108]], label: [-12, 101], labelRot: 90, labelScale: 0.7,
    notes: ['Tools and garden store entered from the garage'] },
  { id: 'worker_room', name: 'Worker Room', level: 0, group: 'Outbuilding', annex: 'outbuilding', floor: 'tile',
    rects: [[-10, 82, 3, 94]], label: [-3.2, 91.6], labelScale: 0.8,
    notes: ['Worker room with detached kitchen and bath'] },
  { id: 'worker_kitchen', name: 'Worker Kitchen', level: 0, group: 'Outbuilding', annex: 'outbuilding', floor: 'tile',
    rects: [[3, 82, 12, 94]], label: [7.5, 87.6], labelW: 6.6,
    notes: ['Counter with sink and hob; cook faces east'] },
  { id: 'out_bath', name: 'Outside Bath', local: 'குளியலறை', level: 0, group: 'Outbuilding', annex: 'bath', floor: 'wet',
    rects: [[74, -29, 83, -20]], label: [76.6, -27.3], labelScale: 0.5, labelW: 4.4,
    notes: ['North-west corner of plot beside septic tank; door faces south'] },
  { id: 'worker_bath', name: 'Worker Bath', local: 'குளியலறை', level: 0, group: 'Outbuilding', annex: 'outbuilding', floor: 'wet',
    rects: [[-16, 82, -10, 94]], label: [-12.6, 88.6], labelRot: 90, labelScale: 0.6,
    notes: ['WC, basin and shower for worker'] },

  // ---- Sump Corner (Identical to original) ----------------------------------
  { id: 'gate_store', name: 'Shop · Street Window', local: 'கடை', level: 0, group: 'Sump Corner', annex: 'sump', floor: 'tile',
    rects: [[68, 101.125, 77, 110]], label: [71.4, 106.6], labelScale: 0.5, labelW: 5.2,
    notes: ['Square shop with counter window onto road'] },
  { id: 'motor_room', name: 'Motor Room', local: 'மோட்டார் அறை', level: 0, group: 'Sump Corner', annex: 'sump', floor: 'tile',
    rects: [[72.5, 92.375, 77, 101.125]], label: [73.6, 96.75], labelRot: 90, labelScale: 0.45, labelW: 6,
    notes: ['Entered from shop only; pumps for 10,000 L sump and borewell'] },
  { id: 'wash_store', name: 'Wash Store', level: 0, group: 'Sump Corner', annex: 'sump', floor: 'tile',
    rects: [[68, 92.375, 72.5, 101.125]], label: [69.4, 96.75], labelRot: 90, labelScale: 0.45, labelW: 5,
    notes: ['Wash store beside motor room, opening onto yard'] },
  { id: 'dog_shelter', name: 'Dog Room', local: 'நாய் கூண்டு', level: 0, group: 'Sump Corner', annex: 'sump', floor: 'wet',
    rects: [[68, 83.5, 77, 92.375]], label: [71, 85.6], labelScale: 0.5, labelW: 4.4,
    notes: ['Ventilated dog room with steel grille gate'] },
  { id: 'yard', name: 'Open Yard', local: 'திறந்த வெளி', level: 0, group: 'Sump Corner', annex: 'sump', outdoor: true, grade: true, floor: 'paver',
    rects: [[46, 74, 77, 83.5], [46, 83.5, 68, 95], [52, 95, 68, 110]], label: [59.6, 101.6], labelScale: 0.9,
    notes: ['Washing stone, water tank, drying lines, and 5+ banana trees'] },
  { id: 'play_area', name: "Children's Play Area", local: 'விளையாட்டு இடம்', level: 0, group: 'Sump Corner', annex: 'sump', outdoor: true, grade: true, floor: 'soft',
    rects: [[46, 58, 84, 72]], label: [65, 69.7], labelScale: 0.8,
    notes: ['Sandpit, swing, slide and see-saw on rubber safety tiles'] },

  // ═══════════════════════════ FIRST FLOOR ════════════════════════════════
  { id: 'master_bed', name: 'Master Bedroom', local: 'படுக்கையறை', level: 1, group: 'Master Suite', floor: 'wood', bedroom: true,
    rects: [[0, 0, 13, 14]], label: [6.5, 7], labelW: 6.5,
    notes: [...SUITE_NOTES.bed, 'Stacked over bedroom 2 on identical walls'] },
  { id: 'master_wardrobe', name: 'Walk-in Wardrobe', level: 1, group: 'Master Suite', floor: 'wood',
    rects: [[13, 0, 18, 22]], label: [15.5, 11], labelRot: 90, notes: SUITE_NOTES.wardrobe },
  { id: 'master_bath', name: 'Master Bath', local: 'குளியலறை', level: 1, group: 'Master Suite', floor: 'wet',
    rects: [[0, 14, 13, 22]], label: [6.5, 18], labelScale: 0.8,
    notes: [...SUITE_NOTES.bath, 'Directly above suite 2 bath'] },
  { id: 'linen', name: 'Linen Store', level: 1, group: 'Circulation', floor: 'tile',
    rects: [[0, 22, 6.5, 30]], label: [3.25, 26], labelRot: 90, labelScale: 0.65,
    notes: ['Linen storage over common bath'] },
  { id: 'upper_lobby', name: 'Upper Lobby', level: 1, group: 'Circulation', floor: 'wood',
    rects: [[6.5, 22, 18, 30]], label: [12.25, 26],
    notes: ['Lobby connecting master suite to lounge and porch terrace'] },
  { id: 'stair_upper', name: 'Stairwell', level: 1, group: 'Circulation', floor: 'tile',
    rects: [[18, 14, 26.5, 22.625]], floorRects: [[23.75, 19.875, 26.5, 22.625]], label: [22.25, 18.3], labelScale: 0.45, labelW: 3.2,
    notes: ['Square stair arrives from below and continues to roof'] },
  { id: 'ots', name: 'OTS Courtyard', local: 'முற்றம்', level: 1, group: 'Circulation', outdoor: true, walled: true, floor: 'pebble',
    rects: [[26.5, 14, 34, 22]], label: [30.25, 18], labelW: 5.5,
    notes: ['Central open-to-sky courtyard (Brahmasthan) with sliding glass walls'] },
  { id: 'lounge', name: 'Upper Lounge', level: 1, group: 'Work & Leisure', floor: 'wood',
    rects: [[18, 22.625, 26.5, 36], [26.5, 22, 34, 36]], label: [25, 27],
    notes: ['Family lounge wrapping round the OTS courtyard and stair'] },
  { id: 'studio', name: 'Work Studio', level: 1, group: 'Work & Leisure', floor: 'wood',
    rects: [[34, 14, 52, 30]], label: [43, 22], labelW: 7,
    notes: ['Private work room, desk faces north (Kubera), French doors to terrace'] },
  { id: 'game', name: 'Game & Theatre', level: 1, group: 'Work & Leisure', floor: 'carpet',
    rects: [[34, 30, 52, 44]], label: [43, 37], labelScale: 0.85,
    notes: ['Entertainment & media room, office desk, front balcony'] },
  { id: 'balcony', name: 'Front Balcony', level: 1, group: 'Terrace', outdoor: true, floor: 'stone',
    rects: [[18, 36, 34, 44]], label: [26, 40],
    notes: ['Balcony over sit-out, doors from lounge'] },
  { id: 'terrace_porch', name: 'Porch Terrace', level: 1, group: 'Terrace', outdoor: true, floor: 'stone',
    rects: [[0, 30, 18, 44]], label: [9, 37],
    notes: ['Terrace over car porch, accessed from upper lobby'] },
  { id: 'terrace_rear', name: 'Studio Terrace', level: 1, group: 'Terrace', outdoor: true, floor: 'stone',
    rects: [[34, 0, 52, 14]], label: [43, 7],
    notes: ['Terrace over kitchen suite with kitchen-garden planters'] },

  // ═══════════════════════════ ROOF TERRACE ═══════════════════════════════
  { id: 'stair_roof', name: 'Stair Cabin', level: 2, group: 'Utilities', floor: 'tile',
    rects: [[18, 14, 26.5, 22.625]], floorRects: [[23.75, 19.875, 26.5, 22.625]], label: [22.25, 18.3], labelScale: 0.45, labelW: 3.2,
    notes: ['Stair mumty with door onto utility deck'] },
  { id: 'ots_sky', name: 'OTS Opening', level: 2, group: 'Utilities', outdoor: true, void: true, floor: 'roof',
    rects: [[26.5, 14, 34, 22]], floorRects: [], label: [30.25, 18], labelW: 5,
    notes: ['Roof opening above OTS courtyard with curb and safety grill'] },
  { id: 'roof_solar', name: 'Solar Deck', level: 2, group: 'Utilities', outdoor: true, floor: 'roof',
    rects: [[0, 0, 18, 30]], label: [9, 15], labelRot: 90, labelScale: 0.8,
    notes: ['Two 2,000 L tanks and 10 solar PV panels in south-west'] },
  { id: 'roof_utility', name: 'Utility Deck', level: 2, group: 'Utilities', outdoor: true, floor: 'roof',
    rects: [[18, 22.625, 26.5, 36], [26.5, 22, 34, 36]], label: [26, 28],
    notes: ['Clothes drying lines and RWH filter'] },
  { id: 'roof_garden', name: 'Terrace Garden', level: 2, group: 'Terrace', outdoor: true, floor: 'lawn',
    rects: [[34, 14, 52, 30]], label: [43, 22], labelScale: 0.75,
    notes: ['Turf and pergola over work studio'] },
  { id: 'roof_ne', name: 'Yoga Deck', level: 2, group: 'Terrace', outdoor: true, floor: 'deck',
    rects: [[34, 30, 52, 44]], label: [43, 37],
    notes: ['Lightweight deck tiles for morning yoga in north-east'] },
];

export const OPEN = [['stairs', 'family'], ['stair_upper', 'lounge'], ['ots', 'lounge'], ['ots', 'stair_upper']];
export const GLASS = [['ots', 'lounge'], ['ots', 'stair_upper']];
export const LINKS = [['stairs', 'stair_upper'], ['stair_upper', 'stair_roof']];
export const RAILS = [];

export const EXTRA_COLUMNS = [[26.5, 14], [26.5, 22.625], [18, 22.625], [0, 44], [18, 44], [18, 40], [34, 40]];

export const DOORS = [
  // Ground floor
  { level: 0, x: 30.25, y: 36, w: 3.5, type: 'double', into: 'foyer', name: 'Main door' },
  { level: 0, x: 30.25, y: 30, w: 3, type: 'arch' },                       // foyer → family hall
  { level: 0, x: 34, y: 34, w: 3, type: 'arch' },                       // foyer → formal living
  { level: 0, x: 21.75, y: 30, w: 3.5, type: 'double', into: 'pooja' }, // pooja door
  { level: 0, x: 18, y: 26, w: 3, type: 'arch' },                       // family → bedroom lobby
  { level: 0, x: 34, y: 22, w: 10, type: 'opening' },                   // family ↔ dining
  { level: 0, x: 40.5, y: 14, w: 7, type: 'opening' },                  // dining ↔ open kitchen
  { level: 0, x: 15.5, y: 22, w: 2.75, type: 'single', into: 'bed2_wardrobe', hinge: 'a' },
  { level: 0, x: 13, y: 10, w: 2.75, type: 'single', into: 'bed2_bed', hinge: 'b' },
  { level: 0, x: 13, y: 17, w: 2.5, type: 'single', into: 'bed2_bath', hinge: 'a' },
  { level: 0, x: 6.5, y: 26, w: 2.5, type: 'single', into: 'common_bath', hinge: 'a' },
  { level: 0, x: 44, y: 7, w: 3, type: 'slide' },                       // open ↔ closed kitchen
  { level: 0, x: 41, y: 3.5, w: 2.75, type: 'single', into: 'utility', hinge: 'a' }, // closed kitchen ↔ utility
  { level: 0, x: 47, y: 10.5, w: 2.5, type: 'single', into: 'store', hinge: 'a' },   // open kitchen ↔ store
  { level: 0, x: 34, y: 3.5, w: 3, type: 'single', into: 'utility', hinge: 'b', name: 'Service door' },
  // Outbuilding
  { level: 0, x: 12, y: 101, w: 9, type: 'shutter', name: 'Garage shutter' },
  { level: 0, x: -8, y: 101, w: 3, type: 'single', into: 'annex_store', hinge: 'a' },
  { level: 0, x: 0, y: 82, w: 3, type: 'single', into: 'worker_room', hinge: 'a', name: 'Worker room door' },
  { level: 0, x: 3, y: 88, w: 2.75, type: 'single', into: 'worker_kitchen', hinge: 'a' },
  { level: 0, x: -10, y: 92, w: 2.5, type: 'single', into: 'worker_bath', hinge: 'b' },
  // Sump corner
  { level: 0, x: 68, y: 105.6, w: 3, type: 'single', into: 'gate_store', hinge: 'b', name: 'Shop door' },
  { level: 0, x: 74.75, y: 101.125, w: 2.5, type: 'single', into: 'motor_room', hinge: 'a', name: 'Motor room door (from the shop)' },
  { level: 0, x: 68, y: 96.75, w: 2.5, type: 'single', into: 'wash_store', hinge: 'b', name: 'Wash store door' },
  { level: 0, x: 74, y: -24.55, w: 2.5, type: 'single', into: 'out_bath', hinge: 'a', name: 'Outside bath door' },
  { level: 0, x: 68, y: 88, w: 3, type: 'grille', into: 'dog_shelter', hinge: 'b', name: 'Dog room gate' },
  // First floor
  { level: 1, x: 15.5, y: 22, w: 2.75, type: 'single', into: 'master_wardrobe', hinge: 'a' },
  { level: 1, x: 13, y: 10, w: 2.75, type: 'single', into: 'master_bed', hinge: 'b' },
  { level: 1, x: 13, y: 17, w: 2.5, type: 'single', into: 'master_bath', hinge: 'a' },
  { level: 1, x: 6.5, y: 26, w: 2.5, type: 'single', into: 'linen', hinge: 'a' },
  { level: 1, x: 18, y: 26, w: 3, type: 'arch' },                       // lounge → upper lobby
  { level: 1, x: 12, y: 30, w: 3, type: 'single', into: 'upper_lobby', hinge: 'a', name: 'Porch terrace door' },
  { level: 1, x: 34, y: 26, w: 3, type: 'single', into: 'studio', hinge: 'a' },
  { level: 1, x: 34, y: 34, w: 3.5, type: 'double', into: 'game' },
  { level: 1, x: 26, y: 36, w: 4.5, type: 'double', into: 'lounge', name: 'Balcony doors' },
  { level: 1, x: 43, y: 14, w: 4.5, type: 'double', into: 'studio', name: 'Studio terrace doors' },
  // Roof
  { level: 2, x: 24.5, y: 22.625, w: 2.75, type: 'single', into: 'roof_utility', hinge: 'b', name: 'Terrace door' },
];

export const WINDOWS = [
  // Ground floor
  { level: 0, x: 6.5, y: 0, w: 4.5, sill: 2.5, head: 7 },       // bed 2, west
  { level: 0, x: 0, y: 7, w: 2.5, sill: 3, head: 7 },           // bed 2, south
  { level: 0, x: 0, y: 18, w: 2.5, sill: 5, head: 7 },          // suite 2 bath
  { level: 0, x: 15.5, y: 0, w: 2.5, sill: 5, head: 7 },        // wardrobe vent
  { level: 0, x: 0, y: 26, w: 2, sill: 5, head: 7 },            // common bath
  { level: 0, x: 22.25, y: 14, w: 3, sill: 6, head: 9 },         // stair window
  { level: 0, x: 30.25, y: 14, w: 5.5, sill: 1.5, head: 8 },     // family hall picture window onto pond
  { level: 0, x: 21.75, y: 36, w: 2, sill: 6.5, head: 8.5 },    // pooja vent
  { level: 0, x: 43, y: 44, w: 6, sill: 2, head: 7.5 },         // formal living, east
  { level: 0, x: 52, y: 37, w: 4, sill: 2.5, head: 7 },         // formal living, north
  { level: 0, x: 34, y: 40, w: 3.5, sill: 2.5, head: 7 },       // formal living, court
  { level: 0, x: 52, y: 22, w: 4.5, sill: 2.5, head: 7 },       // dining
  { level: 0, x: 52, y: 3.5, w: 3, sill: 3.5, head: 7 },        // closed kitchen
  { level: 0, x: 52, y: 10.5, w: 2.5, sill: 5.5, head: 7 },      // store vent
  { level: 0, x: 37.5, y: 0, w: 3, sill: 4, head: 7 },          // utility
  // Outbuilding
  { level: 0, x: 2, y: 108, w: 4, sill: 5, head: 7 },
  { level: 0, x: -16, y: 101, w: 2, sill: 5.5, head: 7 },
  { level: 0, x: -6.5, y: 82, w: 3, sill: 3, head: 7 },
  { level: 0, x: 12, y: 88, w: 3, sill: 3.5, head: 7 },
  { level: 0, x: -16, y: 88, w: 2, sill: 5, head: 7 },
  { level: 0, x: 72.5, y: 110, w: 4, sill: 3, head: 6.5, hatch: true },
  { level: 0, x: 77, y: 96.75, w: 2, sill: 6, head: 7.5 },
  { level: 0, x: 68, y: 99.9, w: 1.4, sill: 6, head: 7.5 },
  { level: 0, x: 83, y: -24.55, w: 2, sill: 5.5, head: 7 },
  { level: 0, x: 68, y: 91.4, w: 1.4, sill: 1.5, head: 6, grille: true },
  { level: 0, x: 77, y: 88, w: 3, sill: 1.5, head: 6, grille: true },
  { level: 0, x: 72.5, y: 83.5, w: 3, sill: 1.5, head: 6, grille: true },
  // First floor
  { level: 1, x: 6.5, y: 0, w: 4.5, sill: 2.5, head: 7 },       // master bed, west
  { level: 1, x: 0, y: 7, w: 2.5, sill: 3, head: 7 },           // master bed, south
  { level: 1, x: 0, y: 18, w: 2.5, sill: 5, head: 7 },          // master bath
  { level: 1, x: 15.5, y: 0, w: 2.5, sill: 5, head: 7 },        // master wardrobe
  { level: 1, x: 0, y: 26, w: 2, sill: 4, head: 7 },            // linen
  { level: 1, x: 22.25, y: 14, w: 3, sill: 6, head: 9 },         // stair window
  { level: 1, x: 30.25, y: 14, w: 5, sill: 2.5, head: 8 },      // OTS rear jali
  { level: 1, x: 52, y: 22, w: 5, sill: 2.5, head: 7 },         // work studio north
  { level: 1, x: 43, y: 44, w: 5, sill: 3, head: 7 },           // game room east
  { level: 1, x: 52, y: 37, w: 3.5, sill: 3, head: 7 },         // game room north
  // Roof
  { level: 2, x: 18, y: 18.3, w: 2.5, sill: 4, head: 7 },       // stair cabin
];

const BATH_TAGS = [['1 · TUB', 2.2], ['2 · WET', 5.5], ['3 · WC', 8.5], ['4 · DRY', 11.2]];
export const TAGS = [
  ...BATH_TAGS.map(([text, x]) => ({ level: 0, room: 'bed2_bath', text, x, y: 18 })),
  ...BATH_TAGS.map(([text, x]) => ({ level: 1, room: 'master_bath', text, x, y: 18 })),
  { level: 0, room: 'stairs', text: 'UP', x: 25, y: 23 },
  { level: 1, room: 'stair_upper', text: 'UP · DN', x: 25, y: 23 },
  { level: 2, room: 'stair_roof', text: 'DN', x: 25, y: 21 },
  { level: 0, text: 'MAIN GATE', x: 44, y: 112.4, ground: true },
  { level: 0, text: 'COURTYARD GARDEN · LOTUS POND', x: 26, y: 10, small: true, ground: true },
  { level: 0, text: 'FRONT COURT', x: 26, y: 43, small: true, ground: true },
  { level: 0, text: 'BACK GARDEN', x: 26, y: -16, ground: true },
  { level: 0, text: 'FORECOURT', x: 26, y: 68, ground: true },
  { level: 0, text: 'BOREWELL (NE)', x: 81, y: 102.6, small: true, ground: true },
  { level: 0, text: 'SUMP 10,000 L', x: 80.5, y: 93.2, small: true, ground: true },
  { level: 0, text: 'STREET WINDOW', x: 72.5, y: 112.4, small: true, ground: true },
  { level: 0, text: 'WASHING PLACE · TANK', x: 60.5, y: 83.2, small: true, ground: true },
  { level: 0, text: 'SEPTIC TANK (NW)', x: 76, y: -8.6, small: true, ground: true },
  { level: 0, text: 'SOAK PIT', x: 64, y: -21.8, small: true, ground: true },
  { level: 2, room: 'roof_solar', text: 'WATER TANKS 2 × 2,000 L', x: 4.5, y: 8, small: true },
  { level: 2, room: 'roof_solar', text: 'SOLAR PV ≈ 5 kW', x: 12, y: 9, small: true },
  { level: 2, room: 'roof_utility', text: 'RWH FILTER', x: 30, y: 24, small: true },
];

const SUITE = (level) => [
  { level, t: 'bed', x: 3.5, y: 7, w: 6, l: 6.5, rot: 90 },
  { level, t: 'wardrobe', x: 17, y: 10, len: 16, rot: 270 },
  { level, t: 'tub', x: 2.2, y: 20, rot: 90 },
  { level, t: 'shower', x: 5.5, y: 20.2, w: 3.2, d: 5, rot: 180, glass: ['right', 'front'] },
  { level, t: 'wc', x: 8.5, y: 20.8, rot: 180 },
  { level, t: 'vanity', x: 11.2, y: 21, w: 3.2, rot: 180 },
];
const yard = o => ({ level: 0, lift: -FFL, ...o });

export const FURNITURE = [
  // Porch, sit-out, foyer
  { level: 0, t: 'car', x: 4.5, y: 37, rot: 180 },
  { level: 0, t: 'keralaColumn', x: 22, y: 43.4 }, { level: 0, t: 'keralaColumn', x: 30, y: 43.4 },
  { level: 0, t: 'armchair', x: 22, y: 39, rot: 160 }, { level: 0, t: 'armchair', x: 28, y: 39, rot: 200 },
  { level: 0, t: 'jali', x: 30.25, y: 33, w: 3.5 },
  // Formal living
  { level: 0, t: 'sofa', x: 43, y: 33, w: 7.5 },
  { level: 0, t: 'coffeeTable', x: 43, y: 37, w: 4, d: 2 },
  { level: 0, t: 'armchair', x: 38, y: 38, rot: 160 },
  // Family hall
  { level: 0, t: 'tvUnit', x: 33, y: 25, w: 4.5, rot: 180 },
  { level: 0, t: 'sofa', x: 30, y: 20, w: 7 },
  // Pooja
  { level: 0, t: 'altar', x: 21.75, y: 34.5, w: 3.5, rot: 180 },
  // Common bath & lobby
  { level: 0, t: 'wc', x: 1.5, y: 24, rot: 90 },
  { level: 0, t: 'basinCounter', x: 4.5, y: 23, w: 2.2 },
  { level: 0, t: 'shower', x: 2, y: 28, w: 3, d: 3, rot: 180, glass: ['right', 'front'] },
  { level: 0, t: 'basinCounter', x: 16, y: 28.5, w: 2.5, rot: 180 },
  // Dining
  { level: 0, t: 'diningTable', x: 43, y: 22, len: 7, wid: 3.5 },
  // Kitchens
  { level: 0, t: 'island', x: 40.5, y: 10.5, w: 5, d: 3, stools: 2 },
  { level: 0, t: 'counter', x: 46.5, y: 1.2, len: 7, sink: [0], upper: true },
  { level: 0, t: 'counter', x: 51, y: 4.5, len: 4, hob: [0], upper: true, rot: 180 },
  { level: 0, t: 'racks', x: 51, y: 10.5, len: 5, rot: 270 },
  { level: 0, t: 'washer', x: 36.5, y: 1.5 }, { level: 0, t: 'washer', x: 38.5, y: 1.5, dryer: true },
  // Suites
  ...SUITE(0),
  // Thinnai
  ...[1, 9, 18, 27, 36, 43].map(y => ({ level: 0, t: 'keralaColumn', x: -4.5, y })),
  ...[[1.5, 8.5], [9.5, 17.5], [18.5, 26.5], [27.5, 35.5], [36.5, 42.5]]
    .map(([a, b]) => ({ level: 0, t: 'charupadi', x: -4.4, y: (a + b) / 2, len: b - a, rot: 90 })),
  // Rear court lotus pond
  yard({ t: 'pond', x: 26, y: 7, w: 9, d: 5 }),
  yard({ t: 'bench', x: 20, y: 7, w: 4, rot: 90 }),
  // Outbuilding
  { level: 0, t: 'car', x: 2, y: 101, rot: 270 },
  { level: 0, t: 'racks', x: -15.1, y: 101, len: 12.8, rot: 90 },
  { level: 0, t: 'sacks', x: -11.4, y: 96.4 },
  { level: 0, t: 'bed', x: -6.45, y: 86, w: 3.5, l: 6.5, rot: 90 },
  { level: 0, t: 'shelves', x: -2.6, y: 93.2, len: 4, rot: 180, d: 1.2 },
  { level: 0, t: 'counter', x: 7.5, y: 92.75, len: 8.2, sink: [2], hob: [-2], upper: true, rot: 180 },
  { level: 0, t: 'shower', x: -12.95, y: 84.2, w: 5.3, d: 3.6, glass: ['front'] },
  { level: 0, t: 'wc', x: -14.9, y: 88.2, rot: 90 },
  { level: 0, t: 'basinCounter', x: -14.75, y: 92.0, w: 2.2, rot: 90 },
  // Sump corner
  { level: 0, t: 'racks', x: 75.85, y: 106.3, len: 5.8, rot: 270 },
  { level: 0, t: 'pumpSet', x: 75, y: 96, rot: 270 },
  { level: 0, t: 'shelves', x: 71.65, y: 96.75, len: 7.6, rot: 270, d: 1.2 },
  { level: 0, t: 'shower', x: 80.6, y: -26.85, w: 4, d: 3.4, glass: ['front'] },
  { level: 0, t: 'wc', x: 81.6, y: -22.35, rot: 270 },
  { level: 0, t: 'dogBed', x: 72.5, y: 88 },
  yard({ t: 'cover', x: 80.5, y: 93.2, w: 6, d: 8 }),
  yard({ t: 'cover', x: 81, y: 102.6, w: 2.5, d: 2.5, pipe: true }),
  yard({ t: 'washArea', x: 60.5, y: 83.2, w: 7, d: 4.5 }),
  ...[[56, 81], [58, 81], [60, 81], [62, 81], [64, 81], [66, 81]].map(([x, y]) => yard({ t: 'banana', x, y, s: 1.1 })),
  yard({ t: 'sandpit', x: 50.5, y: 65, w: 6.5, d: 9 }),
  yard({ t: 'swing', x: 59, y: 65, w: 8, d: 5 }),
  yard({ t: 'slide', x: 67, y: 65, w: 6.5, d: 3.5 }),
  yard({ t: 'seesaw', x: 75, y: 65, w: 7.5, d: 2 }),
  yard({ t: 'bench', x: 81.5, y: 68.5, w: 4.5 }),
  yard({ t: 'cover', x: 76, y: -8.6, w: 7, d: 5, septic: true }),
  yard({ t: 'cover', x: 64, y: -21.8, w: 5, d: 5, soak: true }),
  // First floor
  ...SUITE(1),
  { level: 1, t: 'tulsi', x: 30.25, y: 18, s: 0.9 },
  { level: 1, t: 'sofa', x: 26, y: 32, w: 7 },
  { level: 1, t: 'desk', x: 43, y: 28, w: 6, rot: 180 },
  { level: 1, t: 'officeChair', x: 43, y: 26, rot: 180 },
  { level: 1, t: 'desk', x: 43, y: 42, w: 6, rot: 180 },
  { level: 1, t: 'officeChair', x: 43, y: 40, rot: 180 },
  { level: 1, t: 'recliners', x: 43, y: 34, w: 7 },
  // Roof
  { level: 2, t: 'tankStand', x: 4.5, y: 8, w: 7, d: 7, h: 4 },
  ...[10, 15, 20, 25].map(y => ({ level: 2, t: 'solarRow', x: 12, y, len: 10 })),
  { level: 2, t: 'solarHeater', x: 12, y: 5, w: 7 },
  { level: 2, t: 'dryingLines', x: 26, y: 30, len: 10 },
  { level: 2, t: 'pergola', x: 43, y: 22, w: 12, d: 10 },
];

export const VASTU = [
  [['SW', 'Nairutya'], ['W', 'Varuna'], ['NW', 'Vayavya']],
  [['S', 'Yama'], ['C', 'Brahmasthan'], ['N', 'Kubera']],
  [['SE', 'Agni'], ['E', 'Indra'], ['NE', 'Ishanya']],
];

export function vastuZone(x, y, block = BLOCK) {
  const [x0, y0, x1, y1] = block;
  const c = Math.max(0, Math.min(2, Math.floor(((x - x0) / (x1 - x0)) * 3)));
  const r = Math.max(0, Math.min(2, Math.floor(((y - y0) / (y1 - y0)) * 3)));
  return VASTU[r][c];
}

export const roomById = Object.fromEntries(ROOMS.map(r => [r.id, r]));
const lvl = o => o.level ?? roomById[o.room]?.level ?? 0;
const pairKey = (a, b) => a < b ? `${a}|${b}` : `${b}|${a}`;
const openSet = new Set(OPEN.map(([a, b]) => pairKey(a, b)));
const EPS = 1e-4;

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
        else if ((P?.walled && !M) || (M?.walled && !P)) t = T_EXT;
      }
      out.push({ axis, c, a, b, t, plus, minus, level });
    }
  }
  return (_iv[level] = out);
}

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

export function openingSpan(o) {
  const iv = wallIntervals(lvl(o));
  const h = iv.find(v => v.axis === 'h' && Math.abs(v.c - o.y) < EPS && v.a - EPS <= o.x && o.x <= v.b + EPS);
  if (h) return { axis: 'h', c: o.y, s: o.x - o.w / 2, e: o.x + o.w / 2, iv: h };
  const v = iv.find(v => v.axis === 'v' && Math.abs(v.c - o.x) < EPS && v.a - EPS <= o.y && o.y <= v.b + EPS);
  if (v) return { axis: 'v', c: o.x, s: o.y - o.w / 2, e: o.y + o.w / 2, iv: v };
  return null;
}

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

export function parapets(level) {
  if (!level) return [];
  return wallIntervals(level).filter(v => v.t === 0 && !v.plus !== !v.minus && roomById[v.plus || v.minus].outdoor);
}

let _cols;
export function columns() {
  if (_cols) return _cols;
  const pts = new Map(), put = p => pts.set(p.map(v => v.toFixed(3)).join(), p);
  for (const r of wallRuns(0)) for (const p of r.axis === 'h' ? [[r.a, r.c], [r.b, r.c]] : [[r.c, r.a], [r.c, r.b]]) put(p);
  EXTRA_COLUMNS.forEach(put);
  return (_cols = [...pts.values()].filter(([x, y]) => x >= 0 || y > 60));
}
const onRun = ([x, y], r) => r.axis === 'h'
  ? Math.abs(y - r.c) < EPS && x > r.a - EPS && x < r.b + EPS
  : Math.abs(x - r.c) < EPS && y > r.a - EPS && y < r.b + EPS;
export const columnsOn = level => level === 0 ? columns() : columns().filter(p => wallRuns(level).some(r => onRun(p, r)));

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

export function clearRect(room, i = 0) {
  const [x0, y0, x1, y1] = room.rects[i];
  const iv = wallIntervals(lvl(room));
  const tOn = (axis, c, a, b) => Math.max(0, ...iv
    .filter(v => v.axis === axis && Math.abs(v.c - c) < EPS && v.a < b - EPS && v.b > a + EPS)
    .map(v => v.t));
  return [x0 + tOn('v', x0, y0, y1) / 2, y0 + tOn('h', y0, x0, x1) / 2,
    x1 - tOn('v', x1, y0, y1) / 2, y1 - tOn('h', y1, x0, x1) / 2];
}

export function stairPlan() {
  const [x0, y0] = clearRect(roomById[STAIR.rooms[0]]), c = STAIR.cell, n = STAIR.treads, r = STAIR.riser;
  const cell = ([i, j]) => [x0 + i * c, y0 + j * c, x0 + (i + 1) * c, y0 + (j + 1) * c];
  const flights = [[[1, 2], [-1, 0]], [[0, 1], [0, -1]], [[1, 0], [1, 0]], [[2, 1], [0, 1]]]
    .map(([ij, dir], k) => ({ rect: cell(ij), dir, h0: k * (n + 1) * r }));
  const landings = [[0, 2], [0, 0], [2, 0]].map((ij, k) => ({ rect: cell(ij), h: (k + 1) * (n + 1) * r }));
  return { foot: cell([2, 2]), well: cell([1, 1]), flights, landings, rise: 4 * (n + 1) * r, box: [x0, y0, x0 + 3 * c, y0 + 3 * c] };
}

export function roomArea(room) {
  return room.rects.reduce((s, _, i) => { const [a, b, c, d] = clearRect(room, i); return s + (c - a) * (d - b); }, 0);
}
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

export function neighbours(id) {
  const s = new Set();
  for (const v of wallIntervals(lvl(roomById[id]))) {
    if (v.plus === id && v.minus && v.minus !== id) s.add(v.minus);
    if (v.minus === id && v.plus && v.plus !== id) s.add(v.plus);
  }
  return [...s];
}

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

export function roomWindows(id) {
  return WINDOWS.filter(w => lvl(w) === lvl(roomById[id])).map(w => ({ w, sp: openingSpan(w) }))
    .filter(({ sp }) => sp && (sp.iv.plus === id || sp.iv.minus === id))
    .map(({ w, sp }) => ({ ...w, faces: DIR[(sp.iv.plus === id ? '-' : '+') + (sp.axis === 'h' ? 'y' : 'x')] }));
}

export function roomSize(room) {
  const [a, b, c, d] = clearRect(room, 0);
  return { w: c - a, d: d - b };
}

export const ftIn = f => {
  const sign = f < 0 ? '-' : '';
  const val = Math.abs(f);
  const ft = Math.floor(val);
  const inches = (val - ft) * 12;
  const inInt = Math.round(inches * 2) / 2;
  if (Math.abs(inInt - 12) < 1e-4) return `${sign}${ft + 1}'-0"`;
  const whole = Math.floor(inInt);
  const frac = inInt - whole > 0.25 ? '½' : '';
  return `${sign}${ft}'-${whole}${frac}"`;
};
export const metres = f => (f * 0.3048).toFixed(2);
export const sqft = a => Math.round(a).toLocaleString('en-IN');
export const sqm = a => (a * 0.092903).toFixed(1);

