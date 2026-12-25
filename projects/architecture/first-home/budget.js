// =============================================================================
// FIRST HOME — LOW–HIGH BUDGET (₹ lakh, rural Tamil Nadu, December 2026)
// Areas come from plan.js; `npm run budget:first-home` writes BUDGET.md, and the checks fail if it is stale.
// src: 'sourced' (a published 2026 rate), 'scaled' (a published rate times this plan's quantity), 'assumed' (my figure).
// =============================================================================
import * as P from './plan.js';
import * as S from './services.js';

const area = ids => P.ROOMS.filter(r => ids.includes(r.id)).reduce((s, r) => s + r.rects.reduce((t, [a, b, c, d]) => t + (c - a) * (d - b), 0), 0);
const FLOORS = { vitrified: area(P.ROOMS.filter(r => r.level < 2 && !r.outer && r.floor === 'tile').map(r => r.id)),
  granite: area(['kitchen', 'pantry']), cream: area(P.ROOMS.filter(r => r.floor === 'oxideLight').map(r => r.id)) };
export const AREAS = {
  ground: area(P.ROOMS.filter(r => r.level === 0 && !r.outdoor && !r.outer && !r.stair).map(r => r.id)),   // indoor rooms, wall centre-lines (the stair hall is priced on its own line)
  first: area(P.ROOMS.filter(r => r.level === 1 && !r.outdoor && !r.stair).map(r => r.id)),                  // the first floor, the window seat included
  roof: area(['stair_roof', 'service_room']), balcony: area(['balcony']),
  sitout: area(['sitout']), portico: area(['portico']), veranda: area(['veranda']), parking: area(['parking']),
  cowShed: area(['cow_shed']), goatShed: area(['goat_shed']), feed: area(['feed_store']), compost: area(['compost_shed']),
  pumpset: area(['kinaru_pumpset']),
  worker: area(['worker_room', 'worker_kitchen', 'worker_bath']), shop: area(['shop', 'utility_room']), gateBath: area(['gate_bath']), kennel: area(['kennel']),
  wall: P.compoundWalls().reduce((s, w) => s + w.b - w.a, 0),
  sheetRoof: P.FURNITURE.filter(f => f.t === 'leanTo' && f.sheet).reduce((s, f) => s + f.w * f.d, 0),
  lofts: P.FURNITURE.filter(f => f.t === 'loft').reduce((s, f) => s + f.len, 0),
  paving: P.SITE.paving.filter(p => p[4] === 'paver').reduce((s, [a, b, c, d]) => s + (c - a) * (d - b), 0),
};
AREAS.house = AREAS.ground + AREAS.first + AREAS.roof;
const L = n => Math.round(n * 10) / 10;                     // lakh to one decimal
const rate = (q, lo, hi) => [L(q * lo / 1e5), L(q * hi / 1e5)];
const m = sys => S.schedule().filter(s => s.sys === sys).reduce((t, s) => t + s.m, 0);
const sqft = a => Math.round(a).toLocaleString('en-IN');

export const RATES = [
  ['House, standard finish', '₹2,153–2,573 per sq.ft', '[Infralens, Coimbatore 2026](https://infralens.in/knowledge/construction-cost-coimbatore-2026): standard band, for the whole G+1 shell. The master suite\'s upgrades (wood floor, false ceiling, tub, glass shower, window seat) are priced on their own lines.'],
  ['House, premium finish (for comparison)', '₹2,625–3,780 per sq.ft', 'Same source, premium band (the Compact Duplex Lite is priced at ₹2,700–3,400)'],
  ['Compound wall', '₹900–1,400 per running ft, typical national range for a wall of about 5\'-6"; taken as ₹1,150–1,800 for the 7\' wall (scaled for the height)', '[HouseYog, 2026](https://www.houseyog.com/blog/boundary-wall-construction-cost-india/)'],
  ['Small outbuildings (worker\'s home, shop, feed store)', '₹1,800–2,300 per sq.ft', 'Assumed: below the house\'s standard band, as they are single rooms with simple finishes'],
  ['Open sheds on posts with a tiled lean-to roof', '₹500–900 per sq.ft', 'Assumed'],
  ['uPVC windows', '₹450–850 per sq.ft', '[HouseYog, 2026](https://www.houseyog.com/blog/doors-and-windows-cost-india/); the line prices only the step up from the ordinary frames in the house rate (assumed)'],
  ['Teak main door', '₹1,500–4,500 per sq.ft', 'Same source'],
  ['Red-oxide floor', '₹60–120 per sq.ft', '[Verified.RealEstate, Tamil Nadu 2025](https://community.verified.realestate/article/best-flooring-options-for-houses-flats-in-tamil-nadu-2025-guide-with-prices/): the floor the house rate assumes; the mixed floors (Dec 17) are priced as a premium on top of it'],
  ['Automatic cattle drinking bowl', 'about ₹1,300 each', '[Agri-Route](https://agri-route.com/products/cow-automatic-water-bowl)'],
];

const P_HOUSE = 'house', P_FIT = 'fitout', P_FARM = 'farm', P_OUT = 'outbuildings', P_SITE = 'site';
export const PARTS = [
  { part: 'The house, with its portico, side veranda, kitchen yard and laundry court', kind: P_HOUSE,
    note: `Ground floor ${sqft(AREAS.ground)} sq.ft, first floor ${sqft(AREAS.first)} sq.ft (the master suite, its walk-in, bath, window seat, the work space, the projector room with its library end) and the terrace's stair room and service room ${sqft(AREAS.roof)} sq.ft, wall centre-lines: ${sqft(AREAS.house)} sq.ft built-up. The house rate covers structure, masonry, plaster, red-oxide and tile floors, doors and windows, the two baths, ordinary plumbing and wiring, the terrace waterproofing and the contractor's margin.`,
    lines: [
      [`Civil, finishes, basic plumbing and wiring, ${sqft(AREAS.house)} sq.ft × ₹2,153–2,573`, rate(AREAS.house, 2153, 2573), 'scaled'],
      [`Sit-out under the RCC canopy (${sqft(AREAS.sitout)} sq.ft × ₹1,400–1,800)`, rate(AREAS.sitout, 1400, 1800), 'assumed'],
      [`Portico: one corner pillar and a deep RCC beam (about 2') across the open front that carry the balcony and the service room above, no filler pillars, stone floor, three steps the full 18' width (${sqft(AREAS.portico)} sq.ft × ₹1,400–1,800)`, rate(AREAS.portico, 1400, 1800), 'assumed'],
      ['The deeper portico beam and its extra steel, for the 15\' span with no middle pillars (an engineer sizes it)', [0.1, 0.2], 'assumed'],
      ['RCC frame on one column grid (17 columns, no span over 16\'): the beams that show, over what the house rate assumes: the 16\' hall beam between the living and the dining, the master bedroom\'s roof beam over it, the beam under the master bedroom\'s wall over the bedroom lobby, the balcony\'s two beams under the service room (an engineer sizes them all)', [0.3, 0.6], 'assumed'],
      ['Partitions and doors for the bedroom lobby downstairs: about 20 running ft of 6" brick wall, two flush doors', [0.2, 0.35], 'assumed'],
      ['Bedroom 2\'s dressing bay: the dining\'s old corner walled off from the dining (about 6\' of 6" wall), its door moved to the end of the lobby, a beam under the walk-in wardrobe\'s wall over it (an engineer sizes it)', [0.15, 0.3], 'assumed'],
      ['Outside steps in front of the portico: black granite treads, a steel handrail at each end, a granite apron at the foot', [0.2, 0.4], 'assumed'],
      [`Balcony over the portico, roofed by the service room: RCC slab, a pillar at its north front corner, deck tiles, a 1'-6" kerb in front for the glass railing (the facade lines below) and a 4' parapet on the north (${sqft(AREAS.balcony)} sq.ft × ₹1,400–1,800)`, rate(AREAS.balcony, 1400, 1800), 'assumed'],
      ['Balcony planter box and its drip', [0.1, 0.2], 'assumed'],
      ['Window seat: a wide low window in the north wall with grills, a built-in seat with drawers inside the room', [0.3, 0.5], 'assumed'],
      ['RCC stair in front of the kitchen beside the portico, to the first floor and on to the terrace: a compact U of three short flights and two landings a floor, its plinth, black granite treads and risers with anti-skid nosings, steel rails on both sides of every flight, a garden-tool cupboard under the first landing (the stair room over it is in the house area)', [2.4, 3.8], 'assumed'],
      ['Closing the stair into a stair hall: about 780 sq.ft of 9" brick wall on its three open faces over two floors, plastered and painted, a 3\' steel main gate with a lock off the portico, a door from the landing into the first-floor lobby and one onto the balcony, two jali windows with grills on the south (the front\'s tall glass is in the facade lines), lights', [1.95, 2.9], 'assumed'],
      ['Store room off the bedroom lobby and a walk-in pantry opening off the kitchen, where the old inside stair was: steel shelves and a cupboard, one door, two small windows', [0.3, 0.55], 'assumed'],
      ['Master bedroom false ceiling with cove lights (the only false ceiling; light vitrified floors upstairs, in the mixed-floors line)', [0.25, 0.45], 'assumed'],
      ['uPVC windows with the grills (about 333 sq.ft of opening at ₹450–850 a sq.ft), over the ordinary frames the house rate allows', [0.5, 1.0], 'assumed'],
      ['A teak main door and frame, over the house rate\'s ordinary door (flush doors inside are in the house rate)', [0.3, 0.9], 'assumed'],
      ['Master bath upgrade: bathtub, a rain shower behind a frameless glass screen with a linear drain, a vanity with two basins and mirrors, better fittings', [1.25, 2.3], 'assumed'],
      ['Elder care in the one ground-floor bath: a 3\' door that opens out with no threshold, a level shower with a linear drain and a curtain track, a fold-down seat, five steel grab bars, anti-skid tiles, a comfort-height WC, lever taps, a night light and a wireless call bell', [0.2, 0.4], 'assumed'],
      [`Side veranda: red-oxide floor on a raised plinth, steps at the front, to the kitchen yard and at the back (${sqft(AREAS.veranda)} sq.ft × ₹700–900; no RCC canopy or pillars)`, rate(AREAS.veranda, 700, 900), 'assumed'],
      [`Steel roof over the side veranda and the kitchen yard as one: galvanised steel pipe posts and purlins, colour-coated steel sheet with an insulated underlay against the heat (${sqft(AREAS.sheetRoof)} sq.ft × ₹250–400)`, rate(AREAS.sheetRoof, 250, 400), 'assumed'],
      ['Two thinnais on the sit-out: brick platforms, sloped backrest (their Athangudi tops are in the facade lines)', [0.15, 0.3], 'assumed'],
      ['Kitchen utility yard: yard wall, jali screen, dish sink, cleaning trough, gas cage, grinding stone, wet floor (its roof is the veranda\'s steel roof)', [1.0, 1.55], 'assumed'],
      [`RCC lofts in every room, about ${Math.round(AREAS.lofts)} running ft (2' deep over doors and wardrobes, 1'-6" in the baths and the pooja), with plain laminate shutters`, rate(AREAS.lofts, 1000, 1600), 'assumed'],
      ['UPS room under the stair, built like a bunker: 6" RCC walls and roof in the stair\'s well (about 6\' × 4\' × 7\'-6"), a steel fire door, a vent to the hall, a smoke detector, a raised floor for the battery', [0.6, 1.0], 'assumed'],
      ['RCC sunshades (chajjas) over six windows, each carrying an AC outdoor unit, with anchor bolts and a drain for the condensate', [0.18, 0.36], 'assumed'],
      ['Terrace safety: the parapets raised from 3\'-6" to 4\' all round the terrace and the balcony', [0.1, 0.2], 'assumed'],
      ['A 3\'-6" black powder-coated steel railing round the roof of the stair room and service room, where the tank and the panels are (about 84 running ft)', [0.55, 0.85], 'assumed'],
      ['Family terrace: a 14\' × 12\' steel and wood pergola with a shade cloth, an oonjal, an outdoor table and two benches, a barbecue and tea counter with a sink, raised herb and flower beds on drip, string lights and two weatherproof sockets', [1.8, 3.1], 'assumed'],
      ['Laundry court: lean-to, washing stone and its tank, low walls, paver floor, clothes lines', [1.0, 1.6], 'assumed'],
      ['Grills on every window of both floors, a grill safety door at the main door, insect mesh, the stair room and terrace locks', [1.25, 2.0], 'assumed'],
      ['Athangudi tiles at the sit-out and the pooja, the blue dado band on the outside walls only (plain plaster inside since Dec 17)', [0.2, 0.45], 'assumed'],
      [`Mixed floors, all light, over the oxide in the house rate: 2' × 4' light vitrified in the living, dining, lobby, both bedrooms and the first floor (${sqft(FLOORS.vitrified)} sq.ft × ₹0–60 more), light granite in the kitchen and pantry (${sqft(FLOORS.granite)} sq.ft × ₹30–90 more), cream oxide in the store (${sqft(FLOORS.cream)} sq.ft × ₹10–30 more)`, [L((FLOORS.vitrified * 0 + FLOORS.granite * 30 + FLOORS.cream * 10) / 1e5), L((FLOORS.vitrified * 60 + FLOORS.granite * 90 + FLOORS.cream * 30) / 1e5)], 'assumed'],
      ['Anti-termite treatment, drip edges on the slabs, weathering tiles on the terrace', [0.6, 1.0], 'assumed'],
    ] },
  { part: 'The facade: Kerala, Chettinad and modern together', kind: P_HOUSE,
    note: 'NEXT-CHANGES Round 9, the full plan: what the new front, sides and roof add over the house rate. Supply and fix, Tamil Nadu 2026, my estimates; an engineer checks how the frame, the pavilion and the glass railing are fixed.',
    lines: [
      ['Grey ledge-stone cladding on the stair tower\'s front and south faces, three floors (about 320 sq.ft at ₹250–500 a sq.ft), cut round the windows and the tall glass', [0.8, 1.6], 'assumed'],
      ['One tall glass window up the stair tower\'s front, ground floor to terrace: 5\' × about 30\'-6" (about 150 sq.ft) of 12 mm (6+6) toughened laminated solar-control low-E glass in a black aluminium frame with a middle mullion, a transom at each floor, dark insulated spandrel panels across the two slabs, a top-hung vent a floor, a steel guard bar inside at 3\'-2" on each floor, the sealing and the fixing to the slab edges (₹1,200–2,000 a sq.ft)', [1.8, 3.0], 'assumed'],
      ['The deep white front frame round the balcony and the service room (RCC or a steel frame clad in cement board, its top corner rounded) and the box frames round five windows', [0.8, 1.5], 'assumed'],
      ['Wood-look slats: the balcony ceiling, a panel on the bedroom wall, a panel on the service room front, the slatted frame on the projector room window (WPC or aluminium in wood grain)', [0.9, 1.5], 'assumed'],
      ['Glass railing on the balcony\'s kerb: 15\'-6" of 12 mm toughened laminated glass, 2\'-6" high in a steel shoe, a slim top rail', [0.4, 0.65], 'assumed'],
      ['Kerala clay-tile sunshades with black steel brackets over four windows (the back of the first floor and the service room)', [0.55, 0.9], 'assumed'],
      ['Kerala pavilion on the family terrace: the pergola gets a clay-tile gable roof on steel posts, its street gable in wood slats over glass (over what the pergola line already costs)', [0.9, 1.6], 'assumed'],
      ['Terracotta tile-profile sheets in place of the plain colour-coated sheet on the veranda and kitchen yard roof, dark brown posts and a wood-look fascia', [0.15, 0.3], 'assumed'],
      ['Chettinad pillars at the portico corner and the balcony (turned shafts, black granite bases and capitals, brass rings), a black granite surround with a brass edge round the main door, Athangudi tops on the two thinnais', [0.5, 1.0], 'assumed'],
      ['Copings on every parapet with a warm LED line under them, LED lights in the portico steps, their wiring and a timer', [0.4, 0.8], 'assumed'],
      ['Louvred screens in front of the six AC outdoor units, a slatted screen round the overhead tank, the round window in the stair room', [0.4, 0.75], 'assumed'],
      ['Wood-grain finish on the uPVC windows (over the white frames priced above)', [0.2, 0.4], 'assumed'],
    ] },
  { part: 'The street front', kind: P_SITE,
    note: 'NEXT-CHANGES Round 9: the compound wall and the gate as the street sees them. My estimates.',
    lines: [
      ['A 2\' rubble-stone face on the street side of the compound wall, stone-clad gate pillars with granite caps and lamps, granite caps and small lamps on the wall\'s pillars, wood-look slats in the main gate', [0.95, 1.75], 'assumed'],
    ] },
  { part: 'The house\'s services', kind: P_HOUSE,
    note: 'What the house needs beyond the house rate, from services.js.',
    lines: [
      ['1,500 L tank on the stair room and service room roof, stand, stop valve, float switch, a steel ladder up from the terrace', [0.25, 0.4], 'assumed'],
      ['200 L evacuated-tube solar water heater on the terrace and its hot lines to the two geysers', [0.3, 0.45], 'assumed'],
      ['Rooftop solar, 5 kW: nine panels in three rows on the stair room and service room roof, the mounting frames, a hybrid inverter, a 5 kWh lithium battery, the net meter (before any PM Surya Ghar subsidy; check eligibility)', [3.8, 5.5], 'assumed'],
      ['Three-phase supply for about 18 kW sanctioned: the TNEB application and its fees (applying is the owner\'s step, through a licensed contractor), the service cable, the 4-pole away isolator', [0.35, 0.7], 'assumed'],
      [`Rising main from the sump (${m('rising')} m with the borewell line, buried)`, [0.4, 0.7], 'assumed'],
      [`Soil line to the septic tank, grey line to the grease trap, the laundry soak trench (${m('soil') + m('waste')} m with chambers)`, [0.3, 0.5], 'assumed'],
      ['Rain-water outlets, four downpipes and the recharge pit', [0.2, 0.35], 'assumed'],
      ['10,000 L underground rain tank on the north lawn (RCC or ferrocement, about 6\' × 10\' × 6\'-6" inside), a first-flush diverter and filter, a manhole and vent, a 0.5 hp pump into the farm branch for the drip lines and the shed tank, an ESP32 level sensor, the overflow to the recharge pit', [1.2, 1.8], 'assumed'],
      ['Lightning protection to IS/IEC 62305: six air terminals, copper tape round the front block and the terrace, two down conductors with test joints, two earth pits bonded to the house earth, the panel frames bonded, surge arresters at the DB, the inverter and the farm board', [0.3, 0.5], 'assumed'],
      [`House service cable from the gate (${m('mains')} m armoured with the farm feed), meter board, earth pit, Cat6 to the cameras, Wi-Fi and TVs (${m('data')} m)`, [0.6, 1.0], 'assumed'],
      [`Biogas line to the kitchen (${m('gas')} m), water trap, a biogas hob`, [0.15, 0.25], 'assumed'],
      [`Wiring over the house rate's basic wiring: a two-section three-phase DB (two 30 mA RCCBs, the inverter's backup section, the away isolators), ${S.POINTS.filter(p => p.kind === 'board' && !p.ground).length} modular switch boards (${S.POINTS.filter(p => p.twoWay).length} two-way), ${S.POINTS.filter(p => p.usb).length} USB-C sockets, a circuit of its own for each AC and geyser, five kitchen circuits, a second house earth pit, the projector room's speaker cables (${m('av')} m)`, [1.2, 2.0], 'assumed'],
      ['EV-ready point in the car shed: 6 mm² buried from the DB, a 32 A type A RCBO, a 16 A industrial socket (the 7.4 kW charger itself, about ₹25,000–50,000, later)', [0.15, 0.3], 'assumed'],
      ['Two geyser timers: 20 A smart switches with a weekly schedule, in place of the geyser switches outside the baths', [0.06, 0.12], 'assumed'],
      ['Wi-Fi bridge to the sheds: a pair of outdoor 5 GHz radios, a short mast on the terrace corner, PoE injectors, the Cat6 up to it', [0.08, 0.16], 'assumed'],
      [`Spare empty conduits from the DB to a pull box on each floor and the terrace (${m('spare')} m of 25 mm with draw wires)`, [0.04, 0.08], 'assumed'],
      ['Energy monitor in the DB: an ESP32, five split-core clamp sensors (three phases, the solar, the battery), a small enclosure', [0.04, 0.08], 'assumed'],
      ['Motion lights: five IP65 LED floods with motion and dusk sensors (the kitchen yard, the laundry court, the two drive lights, the car shed)', [0.12, 0.22], 'assumed'],
      ['LED strips under the kitchen wall units, about 3 m, with a 24 V driver and aluminium channels', [0.04, 0.08], 'assumed'],
    ] },
  { part: 'Fitting out the house', kind: P_FIT,
    note: 'Mid-range brands, bought once the house is built. All figures are my assumptions; prices move with the brand and the season sales.',
    lines: [
      ['Modular kitchen for the 15\' × 12\' kitchen: about 18 running ft of base units (the east counter and a long south return), wall units, a tall unit, quartz top, chimney, 3-burner hob beside the biogas hob', [2.9, 4.5], 'assumed'],
      ['Kitchen appliances: double-door fridge, dishwasher, microwave, RO purifier, mixie, wet grinder', [1.4, 2.2], 'assumed'],
      ['Six inverter split ACs (five 1.5 t including the projector room, one 2 t for the living), copper piping, the outdoor units on the window sunshades', [2.6, 3.8], 'assumed'],
      ['Two geysers (15 L for the common bath, 25 L for the master bath)', [0.17, 0.3], 'assumed'],
      ['Wardrobes: a 6\' one in Bedroom 1, a 5\'-6" one in Bedroom 2\'s dressing bay and the master walk-in (about 27 running ft)', [2.5, 4.0], 'assumed'],
      ['Master bedroom, so it doesn\'t look empty: an upholstered bench at the bed\'s foot, a Tanjore-style painting over the headboard, a brass uruli, a large plant, curtains on the balcony window', [0.4, 0.8], 'assumed'],
      ['Beds, mattresses and side tables for three bedrooms (a queen in Bedroom 2)', [1.1, 1.85], 'assumed'],
      ['Sofas, a 5\'-6" dining table with a wall bench and three chairs, coffee tables, two desks and chairs, bookshelves, armchairs, the window seat cushions, the balcony set', [2.0, 3.2], 'assumed'],
      ['Two TV units with storage: a console with drawers and shutters under each TV and a cabinet over it (living, master suite)', [0.4, 0.7], 'assumed'],
      ['TVs in the living and the master suite, a soundbar', [0.7, 1.3], 'assumed'],
      ['Projector room: a 4K home projector on a ceiling mount, a 100" fixed-frame screen, a soundbar with two tower speakers, a low console, blackout curtains, dimmers, HDMI and power in the ceiling', [1.0, 2.0], 'assumed'],
      ['Work space: two desktop computers, a two-monitor setup on the second desk, a PS5 with a second controller (prices move fast; check at purchase)', [1.8, 2.7], 'assumed'],
      ['Washing machine in the service room, the projector room\'s kettle and coffee maker', [0.35, 0.6], 'assumed'],
      ['Fans, light fittings, curtains and blinds through the house', [1.0, 1.6], 'assumed'],
      ['Smart and safety: four cameras and a recorder, a video door phone, a smart lock, two Wi-Fi points, smoke and gas detectors, an extinguisher', [0.8, 1.3], 'assumed'],
      ['Surge-protected power strips at the two desks and the AV console', [0.06, 0.12], 'assumed'],
      ['Household items: utensils, linen, bins, pooja items, indoor plants', [0.6, 1.0], 'assumed'],
    ] },
  { part: 'The farm', kind: P_FARM,
    note: 'Sheds, feed store, fences, biogas, compost, fodder, water, equipment and the animals themselves (FARM-PLAN.md).',
    lines: [
      [`Cow shed: posts, tiled lean-to, stone floor sloped to a dung channel, manger (${sqft(AREAS.cowShed)} sq.ft × ₹600–900)`, rate(AREAS.cowShed, 600, 900), 'assumed'],
      ['Paddock: fence, gate, trough', [0.3, 0.5], 'assumed'],
      [`Goat shed: lean-to with a slatted deck and ramp (${sqft(AREAS.goatShed)} sq.ft × ₹500–800)`, rate(AREAS.goatShed, 500, 800), 'assumed'],
      ['Goat run and hen run fences, gates', [0.25, 0.4], 'assumed'],
      ['Hen coop on legs with nest boxes, for 10 birds', [0.2, 0.35], 'assumed'],
      [`Feed store, a closed room (${sqft(AREAS.feed)} sq.ft × ₹1,800–2,300)`, rate(AREAS.feed, 1800, 2300), 'assumed'],
      [`500 L shed tank, troughs with float valves, farm water branch (${m('farm')} m with the worker's line)`, [0.25, 0.4], 'assumed'],
      [`Kinaru (open well) in the fodder plot's east end: ${P.FARM.kinaru.d}' across inside, about ${P.FARM.kinaru.depth}' deep until the water (a local well digger finds the real depth and may need to go deeper), stone-lined, a ${P.FARM.kinaru.parapet}' parapet, a lockable steel mesh cover and a pulley frame`, [2.0, 4.0], 'assumed'],
      ['Kinaru pumpset: a 1 HP open-well pump on a plinth, its starter with a dry-run cut-out, the suction pipe from the well, pipes to the sump and the thanni thotti, a level sensor, the farm board circuit', [0.27, 0.44], 'assumed'],
      [`Pumpset room beside the kinaru: a small closed room, 6' × 6' (${sqft(AREAS.pumpset)} sq.ft × ₹1,800–2,300), with a steel door, a vent, a light`, rate(AREAS.pumpset, 1800, 2300), 'assumed'],
      [`Thanni thotti: a small open cement tank, ${P.FARM.thotti.w}' × ${P.FARM.thotti.d}' outside and 2'-6" high, about 850 L, plastered and waterproofed inside, a tap, an overflow channel to the fodder beds`, [0.08, 0.15], 'assumed'],
      ['1 m³ fixed-dome biogas plant', [0.25, 0.35], 'assumed'],
      ['Compost shed and two vermicompost beds, first worms', [0.25, 0.4], 'assumed'],
      ['Napier slips for six beds (about 1,700 sq.ft) and 13 fodder tree saplings, bed preparation', [0.25, 0.4], 'assumed'],
      ['Fruit trees, coconut palms, bananas, kitchen garden beds', [0.5, 0.9], 'assumed'],
      ['Drip lines for the fodder beds, kitchen garden and trees', [0.45, 0.75], 'assumed'],
      ['Farm wiring: farm board, its feed from the gate, shed and drive lights, pump starters', [0.5, 0.8], 'assumed'],
      ['A small electric chaff cutter', [0.15, 0.25], 'assumed'],
      ['Milk cans and buckets, a fridge for the shop', [0.2, 0.35], 'assumed'],
      ['One native cow (a local breed) in milk, with her calf', [0.5, 0.9], 'assumed'],
      ['Three does', [0.25, 0.35], 'assumed'],
      ['Ten country hens and a rooster', [0.03, 0.05], 'assumed'],
      ['Two bee boxes with colonies', [0.06, 0.1], 'assumed'],
      ['Farm controller: an ESP32 in a box with a small UPS in the feed store, a relay node in the gate building\'s utility room, phone alerts', [0.03, 0.05], 'assumed'],
      ['Tank level sensors in the sump, the house tank and the shed tank; the pumps switched from them', [0.04, 0.08], 'assumed'],
      ['Drip automation: four solenoid valves in a box, four soil-moisture sensors', [0.08, 0.15], 'assumed'],
      ['Four automatic drinking bowls (cow, calf, goats) at about ₹1,300 each, with fittings', [0.05, 0.08], 'scaled'],
      ['Automatic coop door, a hanging hen feeder and nipple drinkers', [0.055, 0.1], 'assumed'],
      ['Cow shed fan and misting line on a thermostat', [0.08, 0.15], 'assumed'],
      ['Two Wi-Fi shed cameras on the house recorder', [0.06, 0.1], 'assumed'],
    ] },
  { part: 'The outbuildings, kept modest', kind: P_OUT,
    note: 'One gate building on the street south of the gate, small and plain under one roof: the shop, a common bathroom, a utility room (the farm board and the pump starters) and the worker\'s home. No pump room: both pumps are submersible. The dog has its own kennel by the drive.',
    lines: [
      [`Worker's home: room, kitchen, bath (${sqft(AREAS.worker)} sq.ft × ₹1,800–2,300)`, rate(AREAS.worker, 1800, 2300), 'assumed'],
      ['Worker\'s home fittings: WC, shower, basin, sink, 500 L tank, a geyser point', [0.4, 0.7], 'assumed'],
      [`Shop and the utility room (${sqft(AREAS.shop)} sq.ft × ₹1,800–2,300)`, rate(AREAS.shop, 1800, 2300), 'assumed'],
      ['Shop counter, shelves, the street window with a rolling grill', [0.3, 0.5], 'assumed'],
      [`Common bathroom in the gate building (${sqft(AREAS.gateBath)} sq.ft × ₹1,800–2,300)`, rate(AREAS.gateBath, 1800, 2300), 'assumed'],
      ['Common bathroom fittings: WC, basin, a grab bar, a short ramp to its door, the pipe to the worker\'s septic tank', [0.15, 0.25], 'assumed'],
      [`Dog's kennel by the drive, away from the worker's home: a tiled lean-to on posts, a stone floor, a raised bed (${sqft(AREAS.kennel)} sq.ft × ₹600–900)`, rate(AREAS.kennel, 600, 900), 'assumed'],
      ['Worker\'s septic tank and soak pit', [0.6, 0.9], 'assumed'],
    ] },
  { part: 'The site', kind: P_SITE,
    note: 'Wall, gate, the car and bike shed, paving, water and the play area.',
    lines: [
      [`Compound wall, raised to 7' with pillars (${sqft(AREAS.wall)} running ft × ₹1,150–1,800, the 5'-6" rate scaled up for the extra height)`, rate(AREAS.wall, 1150, 1800), 'scaled'],
      ['Main gate, 16\' wide for a tractor', [1.0, 1.8], 'assumed'],
      [`Car and bike shed: steel posts, clay-tile roof, for a car, two scooters and cycles (${sqft(AREAS.parking)} sq.ft × ₹500–900)`, rate(AREAS.parking, 500, 900), 'assumed'],
      [`Pavers: forecourt, drive, farm track, passage, the path round the south (${sqft(AREAS.paving)} sq.ft × ₹80–130)`, rate(AREAS.paving, 80, 130), 'assumed'],
      ['Borewell: drilling, casing, 1.5 HP submersible pump', [1.6, 2.6], 'assumed'],
      ['10,000 L sump with a submersible pump in it (no pump room)', [2.0, 2.8], 'assumed'],
      ['House septic tank and soak pit', [1.2, 1.8], 'assumed'],
      ['Grease trap, banana circle, soak trench, drain chambers', [0.6, 1.0], 'assumed'],
      ['Play area: sandpit, swing, slide, see-saw, soft floor, bench, hedge', [0.8, 1.4], 'assumed'],
      ['Lawn, pebble strips round the plinth', [0.4, 0.7], 'assumed'],
    ] },
  { part: 'Approvals and design', kind: P_HOUSE,
    note: 'Plan approval, structural design, soil test, a quantity estimate (BOQ) and site supervision for the house; the outbuildings\' approvals and the shop\'s trade licence.',
    lines: [['Plan approval, structural design for G+1, soil test, BOQ, supervision', [1.2, 2.4], 'assumed'],
      ['Outbuildings\' approvals, the shop\'s licence, the borewell permission', [0.3, 0.6], 'assumed']] },
];

const sum = (ls, i) => L(ls.reduce((t, l) => t + l[1][i], 0));
for (const p of PARTS) p.total = [sum(p.lines, 0), sum(p.lines, 1)];
const tot = ps => [L(ps.reduce((t, p) => t + p.total[0], 0)), L(ps.reduce((t, p) => t + p.total[1], 0))];
export const HOUSE = tot(PARTS.filter(p => p.kind === P_HOUSE));
export const FITOUT = tot(PARTS.filter(p => p.kind === P_FIT));
export const FARM = tot(PARTS.filter(p => p.kind === P_FARM));
export const OUTBUILDINGS = tot(PARTS.filter(p => p.kind === P_OUT));
export const SITE = tot(PARTS.filter(p => p.kind === P_SITE));
export const ALL = tot(PARTS);                               // without the finishing touches: the Second Home's budget starts from this
// The finishing touches (plan.js TOUCHES and BELL_DOORS), kept as their own part because the Second Home does not have them.
export const TOUCHES = { part: 'Finishing touches', kind: 'touches',
  note: 'NEXT-CHANGES Round 16: suggested on Dec 17, added on Dec 25, with the kitchen tiles and colours from Round 17. My estimates, supplied and fixed.',
  lines: [
    ['Two dressing tables with mirrors: a 3\' one with a stool in Bedroom 1, a slim 10" deep one in Bedroom 2\'s dressing bay (the walk-in upstairs already has its console and mirror)', [0.15, 0.35], 'assumed'],
    ['Louvred shoe cabinet for outdoors on the portico, 3\' wide on a granite kerb', [0.08, 0.18], 'assumed'],
    ['Kolam inlaid flush in the portico floor, 3\'-6" across, in line with the main door', [0.1, 0.25], 'assumed'],
    ['Tulsi madam on the forecourt: a plastered masonry pedestal with a lamp shelf', [0.12, 0.3], 'assumed'],
    ['Four stainless oonjal hooks cast into the living room slab, with extra steel round them (an engineer sizes it; the swing is not included)', [0.03, 0.08], 'assumed'],
    ['Lamp niche beside the main door: a 4" recess in the 9" wall, an arched plaster frame, a brass lamp', [0.04, 0.1], 'assumed'],
    ['Teak panel doors with brass bells at the pooja, over the flush pair in the house rate', [0.15, 0.4], 'assumed'],
    ['Brass uruli for the sit-out', [0.05, 0.15], 'assumed'],
    ['Kitchen wall tiles: about 45 sq.ft with wastage of glazed 6" tiles in an Athangudi pattern, laid and grouted with an oil-resistant grout', [0.1, 0.25], 'assumed'],
    ['Kitchen fronts in leaf green and cream: framed doors and drawers with brass pulls (about 65 sq.ft), the extra over plain white ones', [0.25, 0.6], 'assumed'],
    ['Slim hood with a filter, built into the wall unit over the biogas hob', [0.08, 0.2], 'assumed'],
  ] };
TOUCHES.total = [sum(TOUCHES.lines, 0), sum(TOUCHES.lines, 1)];
export const ALL_IN = [L(ALL[0] + TOUCHES.total[0]), L(ALL[1] + TOUCHES.total[1])];
const plus10 = ([a, b]) => [L(a * 1.1), L(b * 1.1)];
const f = ([a, b]) => `${a}–${b}`;

// What the farm earns and costs to run, ₹ lakh a year once running (FARM-PLAN.md section 6). All of it is an estimate.
export const INCOME = [
  ['Milk: a native cow gives about 4–6 L a day in milk and is dry 2–3 months a year; about 1.5–2 L a day sold through the shop and to neighbours at ₹50–70 after the family\'s share', [0.3, 0.5]],
  ['Calves: about one every 15 months; a bull calf sold young', [0.05, 0.1]],
  ['Goats: about 5 kids a year from 3 does, sold at 6–8 months for ₹5,000–8,000', [0.25, 0.4]],
  ['Eggs and birds: about 350 eggs sold at ₹12–15 after the family\'s share, cockerels and old hens', [0.05, 0.1]],
  ['Vermicompost: 0.4–0.7 tonnes at ₹8–12 a kilo', [0.05, 0.1]],
  ['Coconuts (5 palms, from year five or six), honey, fruit surplus', [0.1, 0.2]],
];
export const RUNNING = [
  ['Cow feed: concentrate, straw, and the half of the green fodder the plot does not grow', [0.3, 0.5]],
  ['Goat and hen feed', [0.08, 0.15]],
  ['Vet, vaccines, insurance, AI', [0.08, 0.12]],
  ['Electricity for the farm, repairs', [0.08, 0.12]],
];
export const WAGE = [0.96, 1.2];   // a live-in caretaker, part-time on the farm with the room free, at ₹8,000–10,000 a month
const gross = [sum(INCOME, 0), sum(INCOME, 1)], run = [sum(RUNNING, 0), sum(RUNNING, 1)];
export const NET = { gross, running: run, beforeWage: [L(gross[0] - run[1]), L(gross[1] - run[0])], afterWage: [L(gross[0] - run[1] - WAGE[1]), L(gross[1] - run[0] - WAGE[0])] };

export function budgetMarkdown() {
  const sign = v => (v < 0 ? `minus ${-v}` : `${v}`);
  const out = [
    '# First Home farmhouse: budget', '',
    'Generated from [budget.js](budget.js) by `npm run budget:first-home`. Do not edit by hand: the checks fail if it is stale.', '',
    'All figures are **₹ lakh, low to high, for rural Tamil Nadu**, December 2026. The low end is a careful contractor with mid-range brands; the high end is city labour and better brands. **These are planning figures, not quotes.** Most lines are my assumptions, and every animal, yield and income figure is an estimate: get a BOQ from a local engineer, two contractor quotes, and check the farm figures with the veterinary hospital, the milk society and the KVK before you commit.', '',
    '## The answer', '',
    `- **The G+1 house with the master suite, balcony, portico, side veranda, kitchen yard and laundry court, its services, solar and approvals:** ₹${f(HOUSE)} lakh.`,
    `- **Fitting it out (modular kitchen, appliances, six ACs, furniture, TVs, the projector, computers, smart and safety devices):** ₹${f(FITOUT)} lakh.`,
    `- **The farm (sheds, feed store, biogas, fodder, water, equipment, animals):** ₹${f(FARM)} lakh.`,
    `- **The gate building (shop, common bathroom, utility room, worker's home) and the dog's kennel:** ₹${f(OUTBUILDINGS)} lakh.`,
    `- **The site (wall, gate, car and bike shed, paving, borewell, sump, septic tank, play area):** ₹${f(SITE)} lakh.`,
    `- **Finishing touches (dressing tables, shoe cabinet, kolam, tulsi madam, lamp niche, pooja doors, uruli, oonjal hooks, the kitchen's tiles and colours):** ₹${f(TOUCHES.total)} lakh.`,
    `- **All of it:** ₹${f(ALL_IN)} lakh, or ₹${f(plus10(ALL_IN))} lakh with a 10% contingency.`, '',
    '| Part | ₹ lakh |', '| --- | --- |', ...[...PARTS, TOUCHES].map(p => `| ${p.part} | ${f(p.total)} |`),
    `| **All in** | **${f(ALL_IN)}** |`, `| **With 10% contingency** | **${f(plus10(ALL_IN))}** |`, '',
    '## What the farm earns (estimates)', '',
    '₹ lakh a year, once everything is running (the second year on). Not sourced: my planning figures.', '',
    '| Line | ₹ lakh a year |', '| --- | --- |', ...INCOME.map(([t, v]) => `| ${t} | ${f(v)} |`), `| **Gross** | **${f(gross)}** |`, '',
    '| Running cost | ₹ lakh a year |', '| --- | --- |', ...RUNNING.map(([t, v]) => `| ${t} | ${f(v)} |`), `| **Running costs** | **${f(run)}** |`,
    `| A live-in caretaker, part-time on the farm with the room free, at ₹8,000–10,000 a month | ${f(WAGE)} |`, '',
    `Before the caretaker's wage the farm comes to about ₹${sign(NET.beforeWage[0])} to ${sign(NET.beforeWage[1])} lakh a year; after it, about ₹${sign(NET.afterWage[0])} to ${sign(NET.afterWage[1])} lakh, a small loss. The family's own milk (about 1.5–2 L a day while the cow is in milk), eggs, vegetables, fruit and some cooking gas are worth about ₹0.6–0.8 lakh a year at shop prices, so the farm roughly pays for itself in food. It will not pay back the ₹${f(FARM)} lakh it costs to set up. With fewer animals the plot grows about half of their green fodder, against a tenth before.`, '',
    '## Rates and sources', '', '| Rate | Figure used | Source |', '| --- | --- | --- |', ...RATES.map(r => `| ${r.join(' | ')} |`), '',
  ];
  for (const p of [...PARTS, TOUCHES]) out.push(`## ${p.part}`, '', p.note, '', '| Item | ₹ lakh | Rate |', '| --- | --- | --- |',
    ...p.lines.map(([t, v, s]) => `| ${t} | ${f(v)} | ${s} |`), `| **Subtotal** | **${f(p.total)}** | |`, '');
  out.push('## Left out', '', '- Land, loan interest, the TNEB connection deposit and price rises during the build.',
    '- Premium brands, designer lighting, a home theatre, a lift.',
    '- A closed garage: the car and bikes have an open tiled shed on the forecourt.',
    '- Any solar subsidy: the solar line is the full price.',
    '- Leased fodder land and the first year\'s feed before the fodder beds yield.', '');
  return out.join('\n');
}
