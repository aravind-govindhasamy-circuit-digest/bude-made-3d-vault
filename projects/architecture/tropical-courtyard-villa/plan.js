// =============================================================================
// TROPICAL COURTYARD VILLA — LAYOUT DATA (single source of truth)
// Read by viewer/app.js (the shared 3D viewer) and check-plan.mjs (rule checks).
//
// Units: feet. Plan coords: X runs left→right (south→north), Y runs rear→front
// (west→east). The main door faces EAST. Room rects are wall CENTRE-LINES;
// clear sizes, walls and areas are all derived from them, never typed by hand.
// =============================================================================

export const T_EXT = 0.75;   // 9" outer wall
export const T_INT = 0.5;    // 6" partition
export const FFL = 2;        // finished floor level (plinth height) above ground
export const WALL_H = 10;
export const DOOR_H = 7;
export const ARCH_H = 8;
export const BLOCK = [0, 0, 64, 72];            // main building, centre-lines
export const FACING = 'East';

// +X = North, -X = South, +Y = East, -Y = West (east-facing plan)
export const DIR = { '+x': 'North', '-x': 'South', '+y': 'East', '-y': 'West' };

export const GROUPS = ['Arrival', 'Living', 'Kitchen', 'Master Suite', 'Suite 2', 'Service'];

// floor: finish key used by the viewer. label: [x, y] (+ labelRot 90 to run along Y).
export const ROOMS = [
  // ---- Arrival -------------------------------------------------------------
  { id: 'porch', name: 'Car Porch', group: 'Arrival', outdoor: true, floor: 'paver',
    rects: [[0, 52, 13, 72]], label: [6.4, 53.9],
    notes: ['Covered parking for one car, gate on the front edge',
      'Side door straight into the foyer',
      'Open on the left to the thinnai verandah',
      'Driveway ramp brings the car up to plinth level'] },
  { id: 'thinnai', name: 'Thinnai Verandah', local: 'തിണ്ണ', group: 'Arrival', outdoor: true, floor: 'oxide',
    rects: [[-7, 0, 0, 72]], label: [-3.1, 40], labelRot: 90,
    notes: ['Raised verandah along the whole left (south) side',
      'Built-in charupadi bench between nine timber pillars',
      'Shades the south walls of the master suite, bath and stairs',
      'Opens to the car porch; steps down to the garden'] },
  { id: 'sitout', name: 'Sit-out', local: 'പൂമുഖം', group: 'Arrival', outdoor: true, floor: 'stone',
    rects: [[13, 72, 25, 76]], label: [19, 80.9], labelOut: true,
    notes: ['Covered entrance landing under the front gable',
      'Four 6" risers up to the 2\'-0" plinth',
      'Main double door opens into the foyer'] },
  { id: 'foyer', name: 'Entrance Foyer', group: 'Arrival', floor: 'tile',
    rects: [[13, 52, 25, 72]], label: [19.6, 53.7], labelW: 8.2,
    notes: ['Main double door on the east face',
      'Side door from the car porch',
      'Bench, shoe cabinet and console with mirror',
      '8\' arch straight into the grand hall'] },

  // ---- Living --------------------------------------------------------------
  { id: 'hall', name: 'Grand Hall', group: 'Living', floor: 'tile',
    rects: [[13, 28, 40, 52], [10, 28, 13, 36.5]], label: [32.8, 45.2],
    notes: ['Centre (brahmasthan) of the house: every room opens off it',
      'Sofa lounge facing the media wall; stair opening on the left',
      'Pooja doors centred on the rear wall; 12\' arch to family living',
      'Doors to both suites, game room, common bath and kitchen'] },
  { id: 'pooja', name: 'Pooja Room', local: 'പൂജാമുറി', group: 'Living', floor: 'marble',
    rects: [[23, 18, 31, 28]], label: [27, 24.7],
    notes: ['Centred on the hall\'s rear wall, facing the hall',
      'Deity faces east, towards the main door',
      'Carved double doors; no bathroom shares a wall',
      'Two nilavilakku lamps flank the altar'] },
  { id: 'family', name: 'Family Living', group: 'Living', floor: 'tile',
    rects: [[40, 28, 64, 46]], label: [44.4, 33.2],
    notes: ['Open to the dining and the open kitchen',
      'Sofa and TV wall; 10\' window to the north',
      '12\' arch back to the grand hall'] },
  { id: 'dining', name: 'Dining', local: 'ഊണുമുറി', group: 'Living', floor: 'tile',
    rects: [[48, 11.5, 64, 28]], label: [55.4, 26.8],
    notes: ['8-seater table beside the island: direct from the kitchen',
      'Crockery sideboard on the back wall',
      'French doors to the north garden deck',
      'Flows into family living'] },
  { id: 'game', name: 'Game & Theatre', group: 'Living', floor: 'carpet',
    rects: [[25, 52, 40, 72]], label: [32.4, 55.0], labelW: 11,
    notes: ['Screen wall with two rows of recliners (rear row raised)',
      'Gaming desk and foosball table',
      'Suite 2 wardrobes on the far wall act as a sound buffer',
      'Door from the grand hall'] },

  // ---- Kitchen -------------------------------------------------------------
  { id: 'open_kitchen', name: 'Open Kitchen', group: 'Kitchen', floor: 'tile',
    rects: [[31, 11.5, 48, 28]], label: [42.6, 25.8],
    notes: ['Modular kitchen open to dining and family living',
      '9\' island with induction hob and four bar stools',
      'Fridge and tall pantry unit on the store wall',
      'Sliding glass door through to the closed kitchen'] },
  { id: 'closed_kitchen', name: 'Closed Kitchen', local: 'അടുക്കള', group: 'Kitchen', floor: 'tile',
    rects: [[31, 0, 48, 11.5]], label: [39.6, 6.4],
    notes: ['Heavy-cooking kitchen: U counter, hob with chimney, sink under the window',
      'Sliding door keeps smoke and smell out of the open kitchen',
      'Direct doors to the utility and the store',
      'At least one room away from every bathroom'] },
  { id: 'store', name: 'Store', local: 'കലവറ', group: 'Kitchen', floor: 'tile',
    rects: [[23, 0, 31, 18]], label: [27, 13.4],
    notes: ['Dry-goods pantry with floor-to-ceiling racks on both walls',
      'Door from the closed kitchen',
      'Shares no wall with any bathroom'] },
  { id: 'utility', name: 'Utility & Wash', group: 'Kitchen', floor: 'wet',
    rects: [[48, 0, 64, 11.5]], label: [57.8, 10.1], labelW: 8.6,
    notes: ['Washer, dryer and deep utility sink',
      'Door from the closed kitchen; service door to the rear yard',
      'Shelving and a drying rack'] },

  // ---- Master suite (south-west) -------------------------------------------
  { id: 'master_bed', name: 'Master Bedroom', local: 'കിടപ്പുമുറി', group: 'Master Suite', floor: 'wood',
    rects: [[0, 11.5, 16.625, 28]], label: [10.0, 23.3], labelW: 11.8,
    notes: ['16\'-0" × 16\'-0" clear, in the south-west (nairutya) corner',
      'King bed on the rear wall; reading corner at the window',
      'Walk-in wardrobe leads on to the 4-division bath',
      'Entered from the grand hall'] },
  { id: 'master_wardrobe', name: 'Walk-in Wardrobe', group: 'Master Suite', floor: 'wood',
    rects: [[16.625, 0, 23, 28]], label: [18.85, 13.6], labelRot: 90,
    notes: ['27\' run of full-height wardrobes and drawers',
      'Walk-through: bedroom → wardrobe → bath',
      'Full-length dressing mirror'] },
  { id: 'master_bath', name: 'Master Bath', local: 'കുളിമുറി', group: 'Master Suite', floor: 'wet',
    rects: [[0, 0, 16.625, 11.5]], label: [8.4, 9.3], labelScale: 0.95,
    notes: ['4 divisions: 1 soaking tub · 2 wet shower · 3 WC · 4 dry vanity',
      'Twin basins with two separate mirrors for a couple',
      'Glass wet zone and walled WC keep the dry area dry',
      'Entered through the walk-in wardrobe'] },

  // ---- Suite 2 (north-east) ------------------------------------------------
  { id: 'bed2_wardrobe', name: 'Suite 2 Wardrobe', group: 'Suite 2', floor: 'wood',
    rects: [[40, 46, 46.375, 72]], label: [44.2, 60.5], labelRot: 90,
    notes: ['Entry lobby of suite 2, lined with 20\' of wardrobes',
      'Doors on to the bedroom and the 4-division bath',
      'Window at the east end'] },
  { id: 'bed2_bed', name: 'Bedroom 2', local: 'കിടപ്പുമുറി', group: 'Suite 2', floor: 'wood',
    rects: [[46.375, 46, 64, 60.5]], label: [58.6, 54.0], labelW: 8.8,
    notes: ['King bed facing the north window',
      'Study desk and lounge chair',
      'Entered through its own wardrobe lobby from the hall',
      'Same 4-division bath as the master'] },
  { id: 'bed2_bath', name: 'Suite 2 Bath', local: 'കുളിമുറി', group: 'Suite 2', floor: 'wet',
    rects: [[46.375, 60.5, 64, 72]], label: [55.2, 62.3],
    notes: ['Same 4 divisions as the master: tub · wet shower · WC · dry vanity',
      'Twin basins with two mirrors',
      'Entered through the suite 2 wardrobe'] },

  // ---- Service -------------------------------------------------------------
  { id: 'common_bath', name: 'Common Bath', local: 'കുളിമുറി', group: 'Service', floor: 'wet',
    rects: [[0, 28, 10, 36.5]], label: [6.9, 35.3],
    notes: ['For guests and daily use: opens off the hall, not a bedroom',
      'WC, basin with mirror and a glass shower corner',
      'South side, far from the kitchen and the pooja'] },
  { id: 'stairs', name: 'Staircase', group: 'Service', floor: 'tile',
    rects: [[0, 36.5, 13, 52]], label: [6.2, 50.9], labelScale: 0.7,
    notes: ['Dog-legged: two flights of 10 risers (6.6") with a mid landing',
      'Entered straight from the hall',
      'Landing window onto the thinnai'] },
];

// Room pairs with no wall between them (open plan).
export const OPEN = [['open_kitchen', 'dining'], ['open_kitchen', 'family'], ['dining', 'family']];

// Doors sit on a wall centre-line. type: single | double | slide | arch | opening.
// into: room the leaf swings into. hinge: 'a' = low-coordinate jamb, 'b' = high.
export const DOORS = [
  { x: 19, y: 72, w: 4.5, type: 'double', into: 'foyer', name: 'Main door' },
  { x: 13, y: 62, w: 3.5, type: 'single', into: 'foyer', hinge: 'b', name: 'Porch door' },
  { x: 19, y: 52, w: 8, type: 'arch' },
  { x: 33, y: 52, w: 3.5, type: 'double', into: 'game' },
  { x: 40, y: 48.75, w: 3, type: 'single', into: 'bed2_wardrobe', hinge: 'a' },
  { x: 46.375, y: 49, w: 3, type: 'single', into: 'bed2_bed', hinge: 'a' },
  { x: 46.375, y: 66.125, w: 2.75, type: 'single', into: 'bed2_bath', hinge: 'b' },
  { x: 40, y: 37, w: 12, type: 'arch' },
  { x: 35.5, y: 28, w: 3, type: 'single', into: 'open_kitchen', hinge: 'a' },
  { x: 27, y: 28, w: 4, type: 'double', into: 'pooja' },
  { x: 13.25, y: 28, w: 3, type: 'single', into: 'master_bed', hinge: 'b' },
  { x: 10, y: 32.25, w: 2.75, type: 'single', into: 'common_bath', hinge: 'a' },
  { x: 16.625, y: 24, w: 3, type: 'single', into: 'master_wardrobe', hinge: 'b' },
  { x: 16.625, y: 6, w: 2.75, type: 'single', into: 'master_bath', hinge: 'a' },
  { x: 39.75, y: 11.5, w: 3.5, type: 'slide' },
  { x: 48, y: 9.5, w: 3, type: 'single', into: 'utility', hinge: 'b' },
  { x: 31, y: 9.5, w: 2.75, type: 'single', into: 'store', hinge: 'b' },
  { x: 60, y: 0, w: 3, type: 'single', into: 'utility', hinge: 'b', name: 'Service door' },
  { x: 64, y: 20, w: 6, type: 'double', into: 'dining', name: 'French doors' },
  { x: 13, y: 49, w: 5, type: 'opening' },
];

// Windows on outer walls. sill / head: height above floor.
export const WINDOWS = [
  { x: 0, y: 6, w: 3, sill: 5, head: 7 },
  { x: 8, y: 0, w: 4, sill: 5, head: 7 },
  { x: 0, y: 19.75, w: 6, sill: 2.5, head: 7 },
  { x: 19.8, y: 0, w: 3, sill: 5, head: 7 },
  { x: 27, y: 0, w: 3, sill: 5.5, head: 7 },
  { x: 39.75, y: 0, w: 6, sill: 3.5, head: 7 },
  { x: 54.9, y: 0, w: 3, sill: 4, head: 7 },
  { x: 64, y: 37, w: 10, sill: 2.5, head: 7 },
  { x: 64, y: 53.25, w: 6, sill: 2.5, head: 7 },
  { x: 64, y: 66.5, w: 3, sill: 5, head: 7 },
  { x: 59, y: 72, w: 4, sill: 5, head: 7 },
  { x: 43.2, y: 72, w: 3, sill: 4, head: 7 },
  { x: 32.5, y: 72, w: 6, sill: 3, head: 7 },
  { x: 0, y: 32.25, w: 2.5, sill: 5, head: 7 },
  { x: 0, y: 39.5, w: 4, sill: 6.5, head: 9.5 },
];

// Small floor tags (bath divisions, stair arrow text, gate).
export const TAGS = [
  { room: 'master_bath', text: '1 · TUB', x: 2.45, y: 7.3 },
  { room: 'master_bath', text: '2 · WET', x: 6.5, y: 7.3 },
  { room: 'master_bath', text: '3 · WC', x: 10.05, y: 7.3 },
  { room: 'master_bath', text: '4 · DRY', x: 13.4, y: 7.3 },
  { room: 'bed2_bath', text: '4 · DRY', x: 49.8, y: 64.9 },
  { room: 'bed2_bath', text: '3 · WC', x: 53.1, y: 64.9 },
  { room: 'bed2_bath', text: '2 · WET', x: 56.8, y: 64.9 },
  { room: 'bed2_bath', text: '1 · TUB', x: 61.3, y: 64.3 },
  { room: 'stairs', text: 'UP', x: 10.05, y: 51.1 },
  { room: 'porch', text: 'GATE', x: 6.4, y: 73.2 },
];

// Furniture: t = builder, x/y = footprint centre, rot = facing (0 → +Y/front, 90 → +X, 180 → -Y, 270 → -X).
export const FURNITURE = [
  // Porch & foyer
  { t: 'car', x: 6.3, y: 63.4, rot: 180 },
  { t: 'gate', x: 6.5, y: 72.3, w: 12.4 },
  { t: 'pillar', x: 0.7, y: 71.3 }, { t: 'pillar', x: 12.3, y: 71.3 },
  { t: 'bench', x: 14.1, y: 56.25, w: 4.5, rot: 90 },
  { t: 'console', x: 24.15, y: 57.4, w: 4, rot: 270 },
  { t: 'shoeCabinet', x: 24.05, y: 66.3, w: 6.4, rot: 270 },
  { t: 'nilavilakku', x: 15.2, y: 70.3 },
  { t: 'plant', x: 23.6, y: 70.6, s: 1.3 },
  { t: 'rug', x: 19, y: 63, w: 4, d: 8.5 },
  { t: 'keralaColumn', x: 13.8, y: 75.3 }, { t: 'keralaColumn', x: 24.2, y: 75.3 },

  // Grand hall
  { t: 'tvUnit', x: 14.0, y: 42.2, w: 7.5, rot: 90 },
  { t: 'sofa', x: 23.3, y: 44.75, w: 8.5, rot: 270, arms: 'L' },
  { t: 'sofa', x: 18.8, y: 47.4, w: 5.8, rot: 180, arms: 'R' },
  { t: 'roundTable', x: 18.3, y: 42.4, r: 1.7, h: 1.3 },
  { t: 'armchair', x: 16.4, y: 37.4, rot: 10 },
  { t: 'armchair', x: 20.2, y: 37.0, rot: -12 },
  { t: 'rug', x: 19, y: 43, w: 10.5, d: 12.5 },
  { t: 'uruli', x: 33, y: 38.5 },
  { t: 'plant', x: 38.9, y: 29.2, s: 1.4 }, { t: 'plant', x: 38.9, y: 50.8, s: 1.4 },

  // Common bath
  { t: 'wc', x: 1.35, y: 29.9, rot: 90 },
  { t: 'basinCounter', x: 5.6, y: 29.1, w: 3.2 },
  { t: 'shower', x: 2.3, y: 34.5, w: 3.8, d: 3.5, rot: 180, glass: ['right', 'front'] },

  // Master bedroom + wardrobe
  { t: 'bed', x: 8.4, y: 15.4, w: 6.75, l: 7.25 },
  { t: 'rug', x: 8.4, y: 17.3, w: 9.5, d: 6.4 },
  { t: 'tvUnit', x: 8.4, y: 27.0, w: 6, rot: 180 },
  { t: 'armchair', x: 2.3, y: 21.3, rot: 0 }, { t: 'armchair', x: 2.3, y: 25.3, rot: 180 },
  { t: 'roundTable', x: 2.3, y: 23.3, r: 0.8, h: 1.8 },
  { t: 'wardrobe', x: 21.75, y: 14.1, len: 26.4, rot: 270 },
  { t: 'mirror', x: 17.0, y: 15.0, w: 2.5, rot: 90 },

  // Master bath: 1 tub | 2 wet | 3 WC | 4 dry (two basins, two mirrors)
  { t: 'tub', x: 2.45, y: 3.9, rot: 90 },
  { t: 'shower', x: 6.5, y: 3.4, w: 3.7, d: 6.05, glass: ['left', 'front'] },
  { t: 'partition', x: 8.45, y: 2.9, len: 5.05 },
  { t: 'partition', x: 11.7, y: 2.9, len: 5.05 },
  { t: 'wc', x: 10.05, y: 1.55 },
  { t: 'vanity', x: 14.1, y: 1.3, w: 4.3 },

  // Store & pooja
  { t: 'racks', x: 24.0, y: 9.05, len: 16.3, rot: 90 },
  { t: 'racks', x: 30.0, y: 4.25, len: 6.7, rot: 270 },
  { t: 'racks', x: 30.0, y: 14.35, len: 5.7, rot: 270 },
  { t: 'sacks', x: 27.2, y: 2.2 },
  { t: 'altar', x: 27, y: 19.5, w: 4.2 },
  { t: 'nilavilakku', x: 24.9, y: 21.9 }, { t: 'nilavilakku', x: 29.1, y: 21.9 },
  { t: 'rug', x: 27, y: 22.9, w: 3.2, d: 1.6 },

  // Closed kitchen (U) + utility
  { t: 'counter', x: 39.5, y: 1.375, len: 16.5, sink: [0.25], hob: [5], upper: true },
  { t: 'counter', x: 32.25, y: 4.99, len: 5.2, rot: 90, upper: true },
  { t: 'counter', x: 46.75, y: 4.99, len: 5.2, rot: 270, upper: true },
  { t: 'washer', x: 49.6, y: 1.5 }, { t: 'washer', x: 51.9, y: 1.5, dryer: true },
  { t: 'counter', x: 54.9, y: 1.375, len: 4, sink: [0] },
  { t: 'shelves', x: 62.9, y: 7.25, len: 6.5, rot: 270 },
  { t: 'dryingRack', x: 55.5, y: 7.6, w: 4.5 },

  // Open kitchen + dining
  { t: 'fridge', x: 32.85, y: 13.05 },
  { t: 'counter', x: 36.1, y: 12.75, len: 3.5, upper: true },
  { t: 'counter', x: 44.9, y: 12.75, len: 5.9, sink: [-1.5], upper: true },
  { t: 'pantry', x: 32.25, y: 16.25, len: 3.3, rot: 90 },
  { t: 'island', x: 39.6, y: 20, w: 9, d: 3.6 },
  { t: 'diningTable', x: 55.4, y: 20, len: 8.5, wid: 3.8, rot: 90 },
  { t: 'sideboard', x: 56, y: 12.5, w: 7 },
  { t: 'plant', x: 62.6, y: 13.1, s: 1.2 }, { t: 'plant', x: 62.6, y: 26.7, s: 1.2 },

  // Family living
  { t: 'tvUnit', x: 55, y: 45.0, w: 9, rot: 180 },
  { t: 'sofa', x: 55, y: 36.9, w: 9 },
  { t: 'coffeeTable', x: 55, y: 41.0, w: 4.5, d: 2.2 },
  { t: 'armchair', x: 49.3, y: 41.0, rot: 90 }, { t: 'armchair', x: 60.7, y: 41.0, rot: 270 },
  { t: 'rug', x: 55, y: 40.4, w: 12, d: 8.5 },
  { t: 'bookshelf', x: 44, y: 45.05, w: 6, rot: 180 },
  { t: 'plant', x: 62.8, y: 29.6, s: 1.3 },

  // Game & theatre
  { t: 'screenWall', x: 39.0, y: 61.5, w: 11, rot: 270 },
  { t: 'recliner', x: 33.2, y: 58.6, rot: 90 }, { t: 'recliner', x: 33.2, y: 61.5, rot: 90 }, { t: 'recliner', x: 33.2, y: 64.4, rot: 90 },
  { t: 'riser', x: 28.6, y: 61.5, w: 5.4, d: 10 },
  { t: 'recliner', x: 28.4, y: 58.6, rot: 90, lift: 0.6 }, { t: 'recliner', x: 28.4, y: 61.5, rot: 90, lift: 0.6 }, { t: 'recliner', x: 28.4, y: 64.4, rot: 90, lift: 0.6 },
  { t: 'desk', x: 28.2, y: 70.4, w: 5, rot: 180, monitors: 2 },
  { t: 'foosball', x: 36.4, y: 69.3 },

  // Suite 2
  { t: 'wardrobe', x: 41.25, y: 61.3, len: 20.3, rot: 90 },
  { t: 'mirror', x: 46.0, y: 57.5, w: 2.5, rot: 270 },
  { t: 'bed', x: 50.25, y: 55.45, w: 6.5, l: 7.25, rot: 90 },
  { t: 'rug', x: 52.0, y: 55.45, w: 7.5, d: 9 },
  { t: 'desk', x: 62.6, y: 48.6, w: 4, rot: 270 },
  { t: 'armchair', x: 61.6, y: 58.4, rot: 250 },
  { t: 'vanity', x: 48.9, y: 70.7, w: 4.3, rot: 180 },
  { t: 'partition', x: 51.3, y: 68.9, len: 5.45 },
  { t: 'partition', x: 54.6, y: 68.9, len: 5.45 },
  { t: 'wc', x: 52.95, y: 70.45, rot: 180 },
  { t: 'shower', x: 56.8, y: 68.9, w: 3.9, d: 5.45, rot: 180, glass: ['left', 'front'] },
  { t: 'tub', x: 61.3, y: 68.2, rot: 90 },

  // Thinnai: pillars + charupadi bench (gap at y 30.5–34.5 for the garden steps)
  ...[1, 10, 19, 28, 37, 46, 55, 64, 71.3].map(y => ({ t: 'keralaColumn', x: -6.4, y })),
  ...[[1.6, 9.4], [10.6, 18.4], [19.6, 27.4], [28.6, 30.5], [34.5, 36.4], [37.6, 45.4], [46.6, 54.4], [55.6, 63.4], [64.6, 70.7]]
    .map(([a, b]) => ({ t: 'charupadi', x: -6.35, y: (a + b) / 2, len: b - a, rot: 90 })),
];

// =============================================================================
// DERIVED GEOMETRY
// =============================================================================
const EPS = 1e-6;
export const roomById = Object.fromEntries(ROOMS.map(r => [r.id, r]));
const pairKey = (a, b) => [a, b].sort().join('|');
const openSet = new Set(OPEN.map(([a, b]) => pairKey(a, b)));

// Elementary wall intervals with the room on each side. t = 0 means no wall.
let _intervals;
export function wallIntervals() {
  if (_intervals) return _intervals;
  const lines = new Map();
  const add = (axis, c, a, b, room, side) => {
    const k = axis + c;
    if (!lines.has(k)) lines.set(k, { axis, c, edges: [] });
    lines.get(k).edges.push({ a, b, room, side });
  };
  for (const r of ROOMS) for (const [x0, y0, x1, y1] of r.rects) {
    add('h', y0, x0, x1, r.id, +1); // room lies on the +Y side of its rear edge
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
      if (plus !== minus) {
        if (pIn && mIn) t = openSet.has(pairKey(plus, minus)) ? 0 : T_INT;
        else if (pIn || mIn) t = T_EXT;
      }
      out.push({ axis, c, a, b, t, plus, minus });
    }
  }
  return (_intervals = out);
}

// Consecutive intervals of equal thickness merged into runs.
export function wallRuns() {
  const iv = wallIntervals().filter(v => v.t > 0)
    .sort((p, q) => (p.axis + p.c).localeCompare(q.axis + q.c) || p.c - q.c || p.a - q.a);
  const runs = [];
  for (const v of iv) {
    const last = runs[runs.length - 1];
    if (last && last.axis === v.axis && last.c === v.c && Math.abs(last.b - v.a) < EPS && last.t === v.t) last.b = v.b;
    else runs.push({ axis: v.axis, c: v.c, a: v.a, b: v.b, t: v.t });
  }
  return runs;
}

// Which wall line an opening sits on, and its span along that line.
export function openingSpan(o) {
  const iv = wallIntervals();
  const h = iv.find(v => v.axis === 'h' && Math.abs(v.c - o.y) < EPS && v.a - EPS <= o.x && o.x <= v.b + EPS);
  if (h) return { axis: 'h', c: o.y, s: o.x - o.w / 2, e: o.x + o.w / 2, iv: h };
  const v = iv.find(v => v.axis === 'v' && Math.abs(v.c - o.x) < EPS && v.a - EPS <= o.y && o.y <= v.b + EPS);
  if (v) return { axis: 'v', c: o.x, s: o.y - o.w / 2, e: o.y + o.w / 2, iv: v };
  return null;
}

// Solid wall pieces with door / window cut-outs, sills and lintels.
// y0 / y1 are heights above the floor. Run ends are extended into L-corners.
export function wallPieces() {
  const runs = wallRuns();
  const ops = [
    ...DOORS.map(d => ({ ...openingSpan(d), kind: 'door', head: d.type === 'arch' || d.type === 'opening' ? ARCH_H : DOOR_H, ref: d })),
    ...WINDOWS.map(w => ({ ...openingSpan(w), kind: 'window', ref: w })),
  ];
  const ext = (run, p) => Math.max(0, ...runs
    .filter(r => r.axis !== run.axis && Math.abs(r.c - p) < EPS && r.a - EPS <= run.c && run.c <= r.b + EPS)
    .map(r => r.t / 2));
  const pieces = [];
  for (const run of runs) {
    const on = ops.filter(o => o.axis === run.axis && Math.abs(o.c - run.c) < EPS && o.s > run.a - EPS && o.e < run.b + EPS)
      .sort((p, q) => p.s - q.s);
    const push = (a, b, y0, y1, kind, ref) => { if (b - a > 0.01) pieces.push({ axis: run.axis, c: run.c, t: run.t, a, b, y0, y1, kind, ref }); };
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

// Clear (inside-the-walls) rect of one of a room's rects.
export function clearRect(room, i = 0) {
  const [x0, y0, x1, y1] = room.rects[i];
  const iv = wallIntervals();
  const tOn = (axis, c, a, b) => Math.max(0, ...iv
    .filter(v => v.axis === axis && Math.abs(v.c - c) < EPS && v.a < b - EPS && v.b > a + EPS)
    .map(v => v.t));
  return [x0 + tOn('v', x0, y0, y1) / 2, y0 + tOn('h', y0, x0, x1) / 2,
    x1 - tOn('v', x1, y0, y1) / 2, y1 - tOn('h', y1, x0, x1) / 2];
}

export function roomArea(room) {
  return room.rects.reduce((s, _, i) => { const [a, b, c, d] = clearRect(room, i); return s + (c - a) * (d - b); }, 0);
}

export function roomCentroid(room) {
  let ax = 0, ay = 0, A = 0;
  for (const [x0, y0, x1, y1] of room.rects) {
    const a = (x1 - x0) * (y1 - y0);
    ax += a * (x0 + x1) / 2; ay += a * (y0 + y1) / 2; A += a;
  }
  return [ax / A, ay / A];
}

// Rooms that share any boundary (walled or open) with the given room.
export function neighbours(id) {
  const s = new Set();
  for (const v of wallIntervals()) {
    if (v.plus === id && v.minus && v.minus !== id) s.add(v.minus);
    if (v.minus === id && v.plus && v.plus !== id) s.add(v.plus);
  }
  return [...s];
}

// Rooms each door connects.
export function doorRooms(d) {
  const sp = openingSpan(d);
  return sp ? [sp.iv.plus, sp.iv.minus].filter(Boolean) : [];
}

// Rooms reachable from `id` through doors, arches and open-plan edges.
export function access(id) {
  const out = new Set();
  for (const d of DOORS) { const rs = doorRooms(d); if (rs.includes(id)) rs.forEach(r => r !== id && out.add(r)); }
  for (const v of wallIntervals()) {
    if (v.t > 0 || !v.plus || !v.minus || v.plus === v.minus) continue;
    if (v.plus === id) out.add(v.minus);
    if (v.minus === id) out.add(v.plus);
  }
  return [...out];
}

// Outer-wall windows of a room with the compass direction they face.
export function roomWindows(id) {
  return WINDOWS.map(w => ({ w, sp: openingSpan(w) })).filter(({ sp }) => sp && (sp.iv.plus === id || sp.iv.minus === id))
    .map(({ w, sp }) => ({ ...w, faces: DIR[(sp.iv.plus === id ? '-' : '+') + (sp.axis === 'h' ? 'y' : 'x')] }));
}

// Vastu 3×3 mandala over the main block: rows west→east, columns south→north.
export const VASTU = [
  [['SW', 'Nairutya'], ['W', 'Varuna'], ['NW', 'Vayavya']],
  [['S', 'Yama'], ['C', 'Brahmasthan'], ['N', 'Kubera']],
  [['SE', 'Agni'], ['E', 'Indra'], ['NE', 'Ishanya']],
];
export function vastuZone(x, y) {
  const [X0, Y0, X1, Y1] = BLOCK;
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
// SHARED VIEWER — what viewer/app.js needs from every plan. This house is one
// storey with no RCC grid, no parapets and no compound wall.
// =============================================================================
export const LEVELS = [{ id: 0, name: 'Ground floor', short: 'Ground', key: 'g', ffl: FFL, block: BLOCK }];
for (const list of [ROOMS, DOORS, WINDOWS, FURNITURE, TAGS]) for (const o of list) o.level ??= 0;
export const RAILS = [];
export const isGlass = () => false;
export const parapets = () => [];
export const columnsOn = () => [];
export const carpet = () => ROOMS.filter(r => !r.outdoor).reduce((s, r) => s + roomArea(r), 0);

// Dog-legged stair: flight 1 climbs west from the hall, a full-width landing, flight 2 climbs back east, mid wall between.
export const STAIR = { rooms: ['stairs'], riser: 0.55, treads: 9 };
export function stairPlan() {
  const [x0, y0, x1] = clearRect(roomById.stairs), { riser: r, treads: n } = STAIR, ys = 50, yl = 42.5;
  const f1 = [x1 - 5.4, x1], f2 = [x0, x0 + 5.375], wm = (f2[1] + f1[0]) / 2;
  return {
    flights: [{ rect: [f1[0], yl, f1[1], ys], dir: [0, -1], h0: 0 }, { rect: [f2[0], yl, f2[1], ys], dir: [0, 1], h0: (n + 1) * r }],
    landings: [{ rect: [x0, y0, x1, yl], h: (n + 1) * r }],
    foot: [f1[0], ys, f1[1], ys + 1.8],
    walls: [{ rect: [wm - 0.225, yl, wm + 0.225, ys], h: 11.3 }],
    rails: [],
  };
}

// What the viewer draws around the house, in plan feet
export const SITE = {
  center: [32, 36],                          // plan point at the world origin
  plinths: [[-7.4, -0.375, 64.375, 72.375], [13, 72.375, 25, 76], [64.375, 13, 71, 27]],   // house + thinnai, sit-out landing, dining deck
  // three steps down [x0, y0, x1, y1, dx, dy]: sit-out (east), thinnai front + side, deck, service door
  steps: [[13, 76, 25, 77, 0, 1], [-7.4, 72.375, -0.375, 73.375, 0, 1], [-8.4, 30.5, -7.4, 34.5, -1, 0],
    [71, 16, 72, 24, 1, 0], [58.5, -1.375, 61.5, -0.375, 0, -1]],
  ramps: [[6.5, 72.375, 12.4, 0]],                                        // [x, y, width, deg]: porch → drive
  paving: [[64.375, 13, 71, 27, 'deck', FFL - 0.01], [0, 79.8, 13, 104, 'paver'], [14.5, 79, 23.5, 104, 'stone']],   // deck, drive, walkway
  palms: [[-19, -3, 24, 0.10], [-21, 57, 22, -0.08], [84, 6, 25, -0.1], [-15, 95, 23, 0.12], [64, 100, 24, 0.06]],   // [x, y, height, lean]
  shrubs: [[-2, 77, 1.6], [27, 77.5, 1.9], [31, 76.6, 1.4], [36, 77.2, 1.8], [41, 76.5, 1.3], [46, 77.4, 1.9], [52, 76.6, 1.5], [58, 77.3, 1.8],
    [63, 76.4, 1.4], [67.5, 72, 1.7], [68, 60, 1.5], [68.4, 50, 1.9], [67.8, 36, 1.4], [-11, 20, 1.8], [-11.5, 52, 1.6], [-10.6, 64, 1.9],
    [10, -4, 1.6], [30, -4.5, 1.9], [48, -4, 1.5]],
  floors: { thinnai: [[-7.4, 0, 0, 72.375]] },                           // floor finish carried out to the plinth edge
  dims: [[-7.4, -6.5, -0.375, -6.5, 7.025, 6.1], [-0.375, -6.5, 64.375, -6.5, 64.75, 6.1], [77, -0.375, 77, 72.375, 72.75, 12.6]],
  north: [70.5, 81.5],
  frame: { whole: [-11, -4, 74, 80, 30], plan: [-11, -9, 79, 87] },      // camera framing: street view (up to the ridge), plan views
  lamps: ['hall', 'family', 'dining', 'open_kitchen', 'master_bed', 'bed2_bed', 'foyer', 'game', 'porch', 'pooja'],
  // tiled hip roof over the eaves, ridge east–west, with a Kerala gable (mukhappu) over the entrance
  roof: { eaves: [-8.5, -2.5, 66.5, 75.5], pitch: 24, gable: [10.5, 58, 27.5, 79.5], gablePitch: 38 },
};
