// Master plan for a 5-acre integrated farm in the Salem–Dharmapuri belt, Tamil Nadu.
// Semi-arid, red loamy/sandy soil: every zone is built around catching rain,
// shading the ground, and cycling manure, fodder and pollen between enterprises.
// Plan units are feet; rect = [x1, y1, x2, y2], x west→east, y south→north (road on the north).

export const PLOT_SPECS = {
  name: "Bude 5-Acre Salem–Dharmapuri Integrated Farm",
  location: "Salem–Dharmapuri belt, Tamil Nadu · semi-arid, red loamy/sandy soil",
  acres: 5.0,
  sqft: 217800, // 5 * 43,560
  sqm: 20234.3,
  widthFt: 330,  // East-West axis, road frontage
  lengthFt: 660, // North-South axis
  roadFrontage: "North boundary (330 ft on the village road)",
  setbackFt: 20,     // 10 ft timber belt + 10 ft service lane, all sides
  rainfallMm: 850,   // design value: low end of the belt's 850–950 mm
  runoffCoeff: 0.15, // vegetated red sandy loam
  prevailingWind: "W / SW (south-west monsoon and summer winds)"
};

export const ZONES = [
  {
    id: "zone1",
    name: "Zone 1 · Farm Shop & Storage",
    areaSqFt: 10890, // 0.25 acre
    color: "#e07a5f",
    description: "Roadside farm shop, honey house, tool & feed store with the solar pump room, and vermicompost pits. Front of the plot for customer and truck access, upwind of the livestock."
  },
  {
    id: "zone2",
    name: "Zone 2 · Water Harvesting",
    areaSqFt: 15246, // 0.35 acre
    color: "#3d5a80",
    description: "30 m × 30 m × 3 m HDPE-lined farm pond (Pannai Kuttai) at the lowest contour, borewell recharge pit, fertigation tank and Azolla beds."
  },
  {
    id: "zone3",
    name: "Zone 3 · Goats & Country Chickens",
    areaSqFt: 28314, // 0.65 acre
    color: "#f2cc8f",
    description: "Elevated slatted goat shed for 50 Salem Black / Boer cross, 0.4 acre drip-fed Napier and Hedge Lucerne fodder plot, and a Nattu Kozhi night shelter whose birds rotate through the orchard. Downwind (east) of the shop."
  },
  {
    id: "zone4",
    name: "Zone 4 · Polyhouse & Vegetables",
    areaSqFt: 32670, // 0.75 acre
    color: "#81b29a",
    description: "Naturally ventilated polyhouse, 50% shade-net house and mulched raised beds on automated drip and foggers. Central, next to the pond and in sight for daily work."
  },
  {
    id: "zone5",
    name: "Zone 5 · Food Forest, Apiary & Timber Belt",
    areaSqFt: 130680, // 3.00 acres
    color: "#38b000",
    description: "A multi-strata food forest of 14 guild patches (mango, sapota, jamun, guava, citrus, dryland fruit, banana and fodder guilds) on contour swales, with winding paths, 32 Indian bee colonies in clearings, a coconut avenue and a mixed timber windbreak on the whole boundary."
  }
];

export const STRUCTURES = [
  // ZONE 1: FARM SHOP & STORAGE
  {
    id: "farm_shop",
    name: "Roadside Farm Shop",
    zone: "zone1",
    category: "commerce",
    kind: "shed",
    solarRoof: true,
    rect: [100, 600, 150, 640], // 50 x 40 = 2,000 sq.ft
    heightFt: 12,
    label: "Farm Shop", sub: "Solar roof · roadside",
    materials: "Exposed brick and rammed-earth walls, flat RCC roof carrying the PV array, deep shaded front counter",
    equipment: [
      "Chilled display for greens, eggs and honey",
      "Mango and seasonal fruit crates, moringa pods, country eggs",
      "Digital weighing scale and UPI billing counter"
    ],
    features: "Faces the gate and the village road. Sells mangoes, guava, moringa, honey, Nattu Kozhi eggs and polyhouse vegetables straight from the farm."
  },
  {
    id: "honey_unit",
    name: "Honey House & Processing Unit",
    zone: "zone1",
    category: "commerce",
    kind: "shed",
    rect: [55, 600, 95, 640], // 40 x 40 = 1,600 sq.ft
    heightFt: 11,
    label: "Honey", sub: "Extraction",
    materials: "Insect-screened brick building, washable epoxy floor, SS304 work tables",
    equipment: [
      "4-frame stainless steel honey extractor",
      "Settling tank and double strainer",
      "Moisture refractometer and bottling counter",
      "Spare supers, frames and foundation sheet store"
    ],
    features: "Clean room kept apart from livestock. Bottles mango, jamun and multi-flora honey under the farm's own label."
  },
  {
    id: "storage_barn",
    name: "Tool & Feed Store with Solar Pump Room",
    zone: "zone1",
    category: "storage",
    kind: "shed",
    rect: [20, 600, 50, 640], // 30 x 40 = 1,200 sq.ft
    heightFt: 12,
    label: "Store", sub: "5 HP solar pump",
    materials: "Steel frame, brick infill, metal roof, raised rat-proof feed platform",
    equipment: [
      "5 HP solar pump controller (PM-KUSUM eligible)",
      "IoT drip and fertigation controller",
      "Power tiller, brush cutter, sprayers and hand tools",
      "Goat concentrate and chicken grain store"
    ],
    features: "One locked store for tools, feed and the pump electrics, next to the gate for deliveries."
  },
  {
    id: "farmhouse",
    name: "Farmhouse",
    zone: "zone1",
    category: "residence",
    kind: "house",
    rect: [20, 553, 70, 594], // 50 x 41 = 2,050 sq.ft with verandah
    heightFt: 13,
    label: "Farmhouse", sub: "2 bed · thinnai",
    materials: "Exposed brick and lime plaster, Mangalore-tile hip roof, deep thinnai verandah on the east",
    equipment: ["Rooftop rainwater to a 10 kL sump", "Solar water heater", "Kitchen garden and tulsi maadam in front"],
    features: "Family or caretaker house by the gate: it sees every vehicle that comes in and sits upwind of the goats and the compost."
  },
  {
    id: "parking",
    name: "Customer Parking",
    zone: "zone1",
    category: "commerce",
    kind: "parking",
    cars: 10,
    rect: [100, 555, 150, 594], // 50 x 39 = 1,950 sq.ft
    heightFt: 0.2,
    label: "Parking", sub: "10 cars",
    materials: "Compacted murrum with grass-paver bays, shade trees along the edge",
    equipment: ["10 car bays", "Loading bay at the back of the shop"],
    features: "Customers drive in at the gate and park beside the shop without entering the working farm."
  },
  {
    id: "vermicompost_pits",
    name: "Vermicompost Pits",
    zone: "zone3",
    category: "soil",
    kind: "pits",
    pits: 3,
    rect: [265, 470, 310, 500], // 45 x 30 = 1,350 sq.ft
    heightFt: 7,
    label: "Vermicompost", sub: "3 pits",
    materials: "3 brick pits (12 x 26 ft) under a shade roof, sloped floor to a vermiwash sump",
    equipment: [
      "Eudrilus eugeniae / Eisenia fetida earthworms",
      "Vermiwash collection sump and drum",
      "Sieve and bagging table for shop sales"
    ],
    features: "Right beside the goat shed: droppings swept from under the slats go straight in, and the smell stays downwind of the farmhouse. Vermiwash goes to the fertigation tank; bagged compost sells in the shop."
  },

  // ZONE 2: WATER HARVESTING
  {
    id: "farm_pond",
    name: "Lined Farm Pond (Pannai Kuttai)",
    zone: "zone2",
    category: "water",
    kind: "pond",
    rect: [195, 345, 295, 445], // 100 x 100 ft (30.5 m square) at the top
    depthFt: 10,  // 3 m
    batter: 1.5,  // side slope 1 vertical : 1.5 horizontal
    heightFt: -10,
    label: "Farm Pond", sub: "2,070 m³ · HDPE",
    materials: "500-micron HDPE geomembrane on the porous red soil, anchor trench, stone-pitched inlet, 1:1.5 side slopes",
    equipment: [
      "Silt trap at the runoff inlet",
      "Floating suction for the 5 HP solar pump",
      "Spillway to the borewell recharge pit"
    ],
    features: "Catches runoff from the whole plot at its lowest contour. Holds about 2,070 m³ when full, enough to carry the drip system through the March–May dry spell. Lotus at the margins, ducks optional."
  },
  {
    id: "azolla_beds",
    name: "Azolla Beds",
    zone: "zone2",
    category: "water",
    kind: "azolla",
    rect: [195, 450, 295, 465], // 100 x 15 = 1,500 sq.ft
    heightFt: 1,
    label: "Azolla Beds", sub: "Feed supplement",
    materials: "Shallow brick troughs lined with silpaulin, 10 cm water, shade net over in summer",
    equipment: ["Hand net for daily harvest"],
    features: "1–1.5 kg fresh Azolla a day per trough. Fed to goats and chickens, it can cut bought feed by up to a quarter."
  },
  {
    id: "fertigation_tank",
    name: "Fertigation Tank",
    zone: "zone2",
    category: "water",
    kind: "tank",
    rect: [176, 420, 190, 434], // 14 x 14 = 196 sq.ft
    heightFt: 9,
    label: "Fertigation", sub: "10 kL tank",
    materials: "Ferro-cement tank on a raised platform",
    equipment: [
      "Venturi injector and 120-mesh disc filter",
      "Jeevamrutham and vermiwash dosing line"
    ],
    features: "Mixes liquid manures into the drip lines on the controller's schedule."
  },
  {
    id: "recharge_pit",
    name: "Borewell Recharge Pit",
    zone: "zone2",
    category: "water",
    kind: "pit",
    rect: [176, 350, 190, 364], // 14 x 14 = 196 sq.ft
    heightFt: 1,
    label: "Recharge Pit", sub: "Borewell",
    materials: "Graded boulder, gravel and sand filter around a slotted borewell casing",
    equipment: ["Overflow pipe from the pond spillway"],
    features: "Sends filtered pond overflow back down to the borewell aquifer instead of losing it off-site."
  },
  {
    id: "solar_array",
    name: "Solar Pump Array",
    zone: "zone2",
    category: "energy",
    kind: "solar",
    rect: [300, 352, 310, 428], // 10 x 76 = 760 sq.ft
    heightFt: 6,
    label: "Solar 5 kWp", sub: "pump array",
    materials: "Hot-dip galvanised ground mount, 12 × 425 Wp mono panels facing south at a 12° tilt",
    equipment: ["DC cable to the 5 HP pump controller in the store"],
    features: "Runs the borewell and drip pumps through the day with no grid bill or diesel."
  },

  // ZONE 3: GOATS & COUNTRY CHICKENS
  {
    id: "fodder_plot",
    name: "Green Fodder Plot",
    zone: "zone3",
    category: "fodder",
    kind: "fodder",
    rect: [180, 505, 310, 639], // 130 x 134 = 17,420 sq.ft (0.40 acre)
    heightFt: 6,
    label: "Fodder Plot", sub: "4 fodder strips",
    materials: "Ridges and furrows with inline drip, cut in rotation so one strip is always ready",
    equipment: ["Chaff cutter", "Drip laterals on the fertigation line"],
    // west → east strips; share of the plot width, crop height (ft), colour in the viewer
    parts: [
      { name: "CO-4 / CO-5 Napier grass", share: 0.45, h: 7, color: "#4f8a3a" },
      { name: "Fodder sorghum CO-FS 29", share: 0.2, h: 8, color: "#9aa84a" },
      { name: "Hedge lucerne (Masalavalli)", share: 0.2, h: 3, color: "#6fae4f" },
      { name: "Cowpea & horsegram (legume strip)", share: 0.15, h: 1.5, color: "#7f9f45" }
    ],
    features: "Cut-and-carry green fodder next to the shed: grass for bulk, legumes for protein. At TNAU's quoted yields the plot gives roughly 150 kg a day, most of what 50 goats eat; the forest's fodder bank and avenues cover the rest."
  },
  {
    id: "goat_shed",
    name: "Elevated Slatted Goat Shed",
    zone: "zone3",
    category: "livestock",
    kind: "elevatedShed",
    rect: [190, 470, 260, 495], // 70 x 25 = 1,750 sq.ft
    heightFt: 14,
    stiltFt: 5,
    capacity: 50,
    minSqFtPerHead: 12,
    label: "Goat Shed", sub: "50 goats · 5 ft up",
    materials: "Stone or RCC pillars, wooden or plastic slats with 1.5 cm gaps, open mesh sides, metal roof with ridge vent",
    equipment: [
      "Keyhole feed racks and nipple drinkers",
      "Kid pen and kidding corner",
      "Ramp, and a scraped floor below for droppings"
    ],
    features: "Houses 50 Salem Black or Boer cross. Droppings fall through the slats and are swept to the vermicompost pits."
  },
  {
    id: "chicken_shelter",
    name: "Nattu Kozhi Night Shelter",
    zone: "zone3",
    category: "livestock",
    kind: "coop",
    rect: [180, 290, 215, 315], // 35 x 25 = 875 sq.ft
    heightFt: 9,
    capacity: 200,
    minSqFtPerHead: 3,
    label: "Nattu Kozhi", sub: "200 birds",
    materials: "Brick base, welded-mesh walls, metal roof, deep litter of groundnut husk",
    equipment: [
      "Perches and nest boxes",
      "Hanging feeders and drinkers",
      "Portable net fencing for orchard paddocks"
    ],
    features: "Siruvidai and Peruvidai country chickens roost here at night. By day they range through the mulberry run next door, then rotate through the other forest patches behind portable nets, eating fallen fruit, ticks and weeds and manuring the trees."
  },

  // ZONE 4: POLYHOUSE & VEGETABLES
  {
    id: "polyhouse",
    name: "Naturally Ventilated Polyhouse",
    zone: "zone4",
    category: "crops",
    kind: "polyhouse",
    rect: [40, 480, 150, 540], // 110 x 60 = 6,600 sq.ft (613 m²)
    heightFt: 19,
    label: "Polyhouse", sub: "613 m² NVPH",
    materials: "GI pipe gutter-connected frame, 200-micron UV film, 40-mesh insect net on the side and roof vents",
    equipment: [
      "Overhead foggers on a humidity controller",
      "Drip on raised beds",
      "Trellis wires for cucumber and capsicum"
    ],
    features: "Year-round English cucumber, coloured capsicum and seedlings for the open beds."
  },
  {
    id: "shade_net",
    name: "Shade-Net House",
    zone: "zone4",
    category: "crops",
    kind: "shadeNet",
    rect: [40, 420, 150, 470], // 110 x 50 = 5,500 sq.ft
    heightFt: 10,
    label: "Shade-Net House", sub: "50% green net",
    materials: "GI posts and cable grid, 50% green shade net",
    equipment: ["Micro-sprinklers", "Drip on raised beds"],
    features: "Greens, coriander and nursery stock through the April–May heat, when open beds struggle."
  },
  {
    id: "raised_beds",
    name: "Mulched Raised Beds",
    zone: "zone4",
    category: "crops",
    kind: "beds",
    rect: [20, 345, 150, 410], // 130 x 65 = 8,450 sq.ft
    heightFt: 1,
    label: "Raised Beds", sub: "4-block rotation",
    materials: "4 ft beds with 2 ft paths, plastic or straw mulch, inline drip at 30 cm",
    equipment: ["Automated drip valves on the IoT controller"],
    // west → east blocks; each moves one block east every season
    parts: [
      { name: "Tomato · brinjal · chilli", share: 0.25, h: 3, color: "#5f8f35" },
      { name: "Gourds & cucumber on trellis", share: 0.25, h: 6, color: "#4f9a46", trellis: true },
      { name: "Greens · coriander · onion", share: 0.25, h: 1, color: "#8cc152" },
      { name: "Beans & cowpea (soil-building legume)", share: 0.25, h: 4, color: "#6f9a4a" }
    ],
    features: "Vegetables for the shop on a 4-block rotation: fruiting crops, then climbers, then leaves and roots, then a legume to rebuild nitrogen. No family follows itself, so pests and soil diseases don't build up."
  },
  {
    id: "rain_tanks",
    name: "Polyhouse Rainwater Tanks",
    zone: "zone4",
    category: "water",
    kind: "tanks",
    count: 4,
    rect: [22, 482, 36, 538], // 14 x 56 = 784 sq.ft
    heightFt: 8,
    label: "Rain Tanks", sub: "4 × 10 kL",
    materials: "Food-grade HDPE tanks on a raised plinth, fed by the polyhouse gutters",
    equipment: ["First-flush diverter", "Gravity line to the foggers"],
    features: "The polyhouse roof (613 m²) sheds about 470 m³ of rain a year. These tanks hold the cleanest of it for the foggers, which clog on pond water."
  },

  // ZONE 5: APIARY (the food forest itself is FOREST below)
  {
    id: "apiary_w",
    name: "Apiary (West Clearing)",
    zone: "zone5",
    category: "pollination",
    kind: "hives",
    rect: [40, 163, 140, 177], // 100 x 14 = 1,400 sq.ft
    hives: 16,
    heightFt: 4,
    label: "Apiary W", sub: "16 hives",
    materials: "Ant-proof stands with oil cups, Newton / ISI hive boxes, entrances facing east",
    equipment: ["Clay water bowls with pebbles", "Smoker, hive tool, veil"],
    features: "Apis cerana indica in a shaded clearing between the bee grove and the mango guilds. The morning sun on the entrances starts foraging early."
  },
  {
    id: "apiary_e",
    name: "Apiary (East Clearing)",
    zone: "zone5",
    category: "pollination",
    kind: "hives",
    rect: [190, 172, 300, 178], // 110 x 6 = 660 sq.ft
    hives: 16,
    heightFt: 4,
    label: "Apiary E", sub: "16 hives",
    materials: "Ant-proof stands with oil cups, Newton / ISI hive boxes, entrances facing east",
    equipment: ["Clay water bowls with pebbles"],
    features: "Between the guava, jamun and dryland guilds, so all three are in easy flight range."
  },

  // ROADS (linear; not checked for overlap)
  {
    id: "spine_road",
    name: "Spine & Cross Roads",
    zone: "zone5",
    category: "infrastructure",
    rect: [0, 0, 330, 660],
    heightFt: 0.2,
    materials: "Compacted murrum with a gravel top, side drains to the pond",
    equipment: ["14 ft spine from the north gate, 12 ft cross road at mid-plot", "10 ft service lane round the whole plot inside the timber belt", "Entrance arch with the farm name over the gate", "Coconut avenue on both sides through the food forest"],
    features: "Tractor and pick-up access from the gate to every block. Inside the forest, people walk the winding mulch paths between the guilds."
  }
];

/* ================================================================ PLANTS ==
 * layer:  food-forest stratum          shape: 3D form in the viewer
 * h, r:   mature height and crown radius (ft)
 * sp:     planting distance to the next plant of the same layer (ft)
 * color:  foliage colour (3D and 2D)  bloom: flowering months (1 = Jan, ±1 by season)
 * nectar: a real honey-bee nectar source (false = pollen only, or none)
 * nfix:   nitrogen fixer               fodder: leaves fed to goats or chickens
 */
const ALL = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12];
export const PLANTS = {
  // emergent & timber
  coconut:       { name: "Coconut (dwarf × tall)", layer: "emergent", shape: "palm", h: 32, r: 8, sp: 25, color: "#7da34a", bloom: ALL, nectar: false },
  tamarind:      { name: "Tamarind (PKM-1)", layer: "emergent", shape: "spread", h: 34, r: 15, sp: 32, color: "#4f7a3a", bloom: [5, 6, 7], nectar: true },
  teak:          { name: "Teak", layer: "emergent", shape: "oval", h: 38, r: 7, sp: 9, color: "#6b8e3a", bloom: [6, 7, 8], nectar: true },
  red_sanders:   { name: "Red sanders", layer: "emergent", shape: "round", h: 28, r: 5, sp: 9, color: "#5d7f45", bloom: [4, 5], nectar: true },
  melia:         { name: "Malabar neem (Melia dubia)", layer: "emergent", shape: "column", h: 40, r: 5, sp: 9, color: "#7fae4e", bloom: [2, 3], nectar: true },
  mahogany:      { name: "Mahogany", layer: "emergent", shape: "dome", h: 40, r: 9, sp: 9, color: "#2f5a2e", bloom: [3, 4], nectar: false },
  // canopy
  mango:         { name: "Mango", layer: "canopy", shape: "dome", h: 22, r: 10, sp: 24, color: "#2e6b30", bloom: [12, 1, 2, 3], nectar: true },
  jamun:         { name: "Jamun", layer: "canopy", shape: "oval", h: 28, r: 8, sp: 24, color: "#355e3b", bloom: [3, 4], nectar: true },
  sapota:        { name: "Sapota (PKM-1)", layer: "canopy", shape: "dome", h: 18, r: 8, sp: 22, color: "#4a6f35", bloom: [], nectar: false },
  neem:          { name: "Neem", layer: "canopy", shape: "spread", h: 28, r: 11, sp: 26, color: "#5b8c3a", bloom: [3, 4, 5], nectar: true },
  pungam:        { name: "Pungam (Pongamia)", layer: "canopy", shape: "spread", h: 24, r: 10, sp: 24, color: "#4f8a45", bloom: [3, 4, 5], nectar: true, nfix: true },
  bael:          { name: "Vilvam (bael)", layer: "canopy", shape: "oval", h: 20, r: 6, sp: 20, color: "#6f9445", bloom: [4, 5], nectar: true },
  wood_apple:    { name: "Vilam (wood apple)", layer: "canopy", shape: "oval", h: 22, r: 7, sp: 22, color: "#62824a", bloom: [2, 3, 4], nectar: true },
  soapnut:       { name: "Soapnut (Sapindus emarginatus)", layer: "canopy", shape: "dome", h: 24, r: 9, sp: 24, color: "#557a3c", bloom: [9, 10, 11], nectar: true },
  poovarasu:     { name: "Poovarasu (Thespesia populnea)", layer: "canopy", shape: "dome", h: 20, r: 8, sp: 20, color: "#4e8040", bloom: [3, 4, 5, 6, 7], nectar: true, fodder: true },
  // sub-canopy
  guava:         { name: "Guava (Taiwan Pink / Allahabad Safeda)", layer: "subcanopy", shape: "round", h: 12, r: 5, sp: 12, color: "#7aa64f", bloom: [4, 5, 6, 7, 10], nectar: true },
  pomegranate:   { name: "Pomegranate", layer: "subcanopy", shape: "round", h: 9, r: 4, sp: 10, color: "#6a9a40", bloom: [1, 2, 6, 7, 9, 10], nectar: true },
  amla:          { name: "Amla (nellikai)", layer: "subcanopy", shape: "oval", h: 14, r: 5, sp: 14, color: "#8cb85a", bloom: [3, 4, 5], nectar: true },
  custard_apple: { name: "Custard apple (seethapazham)", layer: "subcanopy", shape: "round", h: 10, r: 4.5, sp: 12, color: "#86a95a", bloom: [4, 5, 6], nectar: false },
  acid_lime:     { name: "Acid lime", layer: "subcanopy", shape: "round", h: 9, r: 4, sp: 12, color: "#4e9a3e", bloom: [1, 2, 6, 7, 9, 10], nectar: true },
  curry_leaf:    { name: "Curry leaf", layer: "subcanopy", shape: "round", h: 8, r: 3, sp: 8, color: "#3f7f3a", bloom: [3, 4], nectar: true },
  ber:           { name: "Ber (elanthai)", layer: "subcanopy", shape: "round", h: 12, r: 5, sp: 14, color: "#93a85a", bloom: [8, 9, 10], nectar: true },
  moringa:       { name: "Moringa (PKM 1/2)", layer: "subcanopy", shape: "airy", h: 16, r: 4, sp: 12, color: "#a5c56a", bloom: [2, 3, 4, 8, 9], nectar: true, fodder: true },
  papaya:        { name: "Papaya", layer: "subcanopy", shape: "papaya", h: 12, r: 3, sp: 8, color: "#7fb04c", bloom: ALL, nectar: false },
  banana:        { name: "Banana (Poovan / Nendran)", layer: "subcanopy", shape: "banana", h: 12, r: 5, sp: 8, color: "#8cc152", bloom: ALL, nectar: true },
  mulberry:      { name: "Mulberry (V1)", layer: "subcanopy", shape: "round", h: 10, r: 4, sp: 8, color: "#5f9e45", bloom: [], nectar: false, fodder: true },
  agathi:        { name: "Agathi (Sesbania grandiflora)", layer: "subcanopy", shape: "airy", h: 18, r: 3, sp: 8, color: "#9cc46a", bloom: [9, 10, 11, 12, 1], nectar: true, nfix: true, fodder: true },
  gliricidia:    { name: "Gliricidia", layer: "subcanopy", shape: "airy", h: 16, r: 4, sp: 8, color: "#b9a3d6", bloom: [12, 1, 2, 3], nectar: true, nfix: true, fodder: true },
  subabul:       { name: "Subabul", layer: "subcanopy", shape: "airy", h: 18, r: 4, sp: 8, color: "#94b86a", bloom: ALL, nectar: false, nfix: true, fodder: true },
  // shrub
  karonda:       { name: "Karonda (kila)", layer: "shrub", shape: "shrub", h: 6, r: 3, sp: 6, color: "#3d6b35", bloom: [2, 3, 4], nectar: true },
  pigeon_pea:    { name: "Pigeon pea (thuvarai)", layer: "shrub", shape: "shrub", h: 6, r: 2.5, sp: 5, color: "#c9b44a", bloom: [11, 12, 1], nectar: true, nfix: true },
  adathoda:      { name: "Adathoda", layer: "shrub", shape: "shrub", h: 5, r: 2.5, sp: 5, color: "#6c9c4a", bloom: [12, 1, 2], nectar: true },
  hedge_lucerne: { name: "Hedge lucerne (Masalavalli)", layer: "shrub", shape: "shrub", h: 4, r: 2, sp: 3, color: "#7fb455", bloom: [7, 8, 9, 10], nectar: true, nfix: true, fodder: true },
  // herbaceous
  lemongrass:    { name: "Lemongrass", layer: "herb", shape: "tuft", h: 3, r: 1.5, sp: 3, color: "#b8cf6a", bloom: [], nectar: false },
  tulsi:         { name: "Tulsi (holy basil)", layer: "herb", shape: "tuft", h: 2.5, r: 1.2, sp: 3, color: "#6b5a7e", bloom: ALL, nectar: true },
  marigold:      { name: "Marigold (pest trap)", layer: "herb", shape: "tuft", h: 2, r: 1.2, sp: 3, color: "#f2a91f", bloom: [10, 11, 12, 1, 2], nectar: false },
  aloe:          { name: "Aloe vera", layer: "herb", shape: "tuft", h: 2, r: 1.5, sp: 3, color: "#7fa38a", bloom: [], nectar: false },
  vetiver:       { name: "Vetiver (swale binder)", layer: "herb", shape: "tuft", h: 5, r: 1.5, sp: 3, color: "#a8b26a", bloom: [], nectar: false },
  // groundcover (drawn as the patch's ground texture)
  sweet_potato:  { name: "Sweet potato", layer: "ground", shape: "ground", color: "#5c8a3a", bloom: [], nectar: false },
  cowpea:        { name: "Cowpea", layer: "ground", shape: "ground", color: "#6f9c45", bloom: [9, 10, 11], nectar: true, nfix: true },
  horsegram:     { name: "Horsegram (kollu)", layer: "ground", shape: "ground", color: "#8a9a4a", bloom: [10, 11, 12], nectar: true, nfix: true },
  pumpkin:       { name: "Pumpkin", layer: "ground", shape: "ground", color: "#c9a23a", bloom: [8, 9, 10, 11], nectar: true },
  // root & rhizome
  turmeric:      { name: "Turmeric", layer: "root", shape: "mound", h: 2.5, r: 1.5, sp: 3, color: "#6fa64a", bloom: [], nectar: false },
  elephant_yam:  { name: "Elephant foot yam", layer: "root", shape: "mound", h: 4, r: 2, sp: 4, color: "#4f7f3a", bloom: [], nectar: false },
  tapioca:       { name: "Tapioca", layer: "root", shape: "shrub", h: 6, r: 2, sp: 4, color: "#7aa04f", bloom: [], nectar: false },
  // climbers (grown up the trunks in the viewer)
  ivy_gourd:     { name: "Ivy gourd (kovakkai)", layer: "vine", shape: "vine", color: "#3f7a2f", bloom: [3, 4, 5, 6, 7, 8, 9, 10], nectar: true },
  passion_fruit: { name: "Passion fruit", layer: "vine", shape: "vine", color: "#4a8a3a", bloom: [3, 4, 8, 9], nectar: true }
};

export const LAYERS = [
  ["emergent", "Emergent"], ["canopy", "Canopy"], ["subcanopy", "Sub-canopy"], ["shrub", "Shrub"],
  ["herb", "Herbaceous"], ["ground", "Groundcover"], ["root", "Root & rhizome"], ["vine", "Climber"]
];

/* ============================================================ FOOD FOREST ==
 * 14 guild patches. Each seed claims the land nearest to it (a Voronoi cell);
 * a wobble on the distance makes the borders wavy, and the strip where two
 * cells meet becomes a winding mulch path. forestCell() is the single source
 * of truth for both the 3D viewer and the area check.
 */
export const FOREST_BOUNDS = [20, 20, 310, 318]; // south half inside the setback
export const FOREST_SPINE = [150, 180];          // road + coconut avenue corridor
export const PATH_FT = 8;                        // width of the winding paths

export const FOREST = [
  // west, north of the apiary clearing
  { id: "ff_bangalora", label: "Bangalora Mango", sub: "mango · moringa · pigeon pea", seed: [52, 288], color: "#cfe3a6",
    name: "Salem Bangalora Mango Guild", role: "The main mango patch: Bangalora (Totapuri) for the pulp units and the shop, under-planted with moringa and curry leaf, with nitrogen from gliricidia and pigeon pea.",
    layers: { canopy: ["mango"], subcanopy: ["moringa", "curry_leaf", "gliricidia"], shrub: ["pigeon_pea", "karonda"], herb: ["lemongrass", "tulsi"], ground: ["sweet_potato"], root: ["turmeric"], vine: ["ivy_gourd"] } },
  { id: "ff_sapota_lime", label: "Sapota & Lime", sub: "sapota · acid lime · agathi", seed: [126, 292], color: "#e6efb0",
    name: "Sapota & Acid Lime Guild", role: "Sapota bears twice a year; acid lime and curry leaf sell daily in the shop. Passion fruit climbs the agathi.",
    layers: { canopy: ["sapota"], subcanopy: ["acid_lime", "curry_leaf", "agathi"], shrub: ["adathoda"], herb: ["tulsi", "aloe"], ground: ["pumpkin"], root: ["turmeric"], vine: ["passion_fruit"] } },
  { id: "ff_imam", label: "Imam Pasand", sub: "mango · custard apple", seed: [50, 212], color: "#bfdc9a",
    name: "Imam Pasand Mango Guild", role: "Premium table mango with custard apple between the trees, and marigold to draw pests away.",
    layers: { canopy: ["mango"], subcanopy: ["custard_apple", "moringa", "gliricidia"], shrub: ["pigeon_pea"], herb: ["marigold", "lemongrass"], ground: ["horsegram"], root: ["elephant_yam"], vine: ["ivy_gourd"] } },
  { id: "ff_coconut_banana", label: "Coconut–Banana", sub: "coconut · banana · papaya", seed: [128, 214], color: "#d7ecc0",
    name: "Coconut, Banana & Papaya Guild", role: "The thirstiest guild sits beside the coconut avenue, on the swale berm, where runoff soaks in. Banana and papaya give cash in the first two years while the trees grow.",
    layers: { emergent: ["coconut"], subcanopy: ["banana", "papaya"], shrub: ["adathoda"], herb: ["lemongrass"], ground: ["sweet_potato", "cowpea"], root: ["elephant_yam", "tapioca"], vine: ["passion_fruit"] } },
  // west, south of the apiary clearing
  { id: "ff_bee_grove", label: "Bee Grove", sub: "neem · pungam · poovarasu", seed: [42, 128], color: "#f1e3a0",
    name: "Neem, Pungam & Poovarasu Bee Grove", role: "Summer nectar right beside Apiary W, after the orchard has finished flowering. Neem leaf and pungam cake also make the farm's own pest sprays.",
    layers: { canopy: ["neem", "pungam", "poovarasu"], subcanopy: ["moringa", "curry_leaf"], shrub: ["adathoda", "karonda"], herb: ["tulsi"], ground: ["horsegram"], vine: ["ivy_gourd"] } },
  { id: "ff_alphonso", label: "Alphonso", sub: "mango · guava · agathi", seed: [112, 118], color: "#c8e0a0",
    name: "Alphonso Mango Guild", role: "Alphonso for the shop's premium boxes, guava between the mangoes, and agathi for nitrogen, bee forage and goat fodder.",
    layers: { canopy: ["mango"], subcanopy: ["guava", "agathi"], shrub: ["pigeon_pea"], herb: ["tulsi", "marigold"], ground: ["cowpea"], root: ["tapioca"], vine: ["ivy_gourd"] } },
  { id: "ff_tamarind", label: "Tamarind Grove", sub: "tamarind · vilvam · amla", seed: [40, 44], color: "#ddd3a6",
    name: "Tamarind & Vilvam Grove", role: "PKM-1 tamarind on the south-west corner blocks the hot afternoon sun and wind; vilvam, amla and adathoda make it the farm's medicinal corner.",
    layers: { emergent: ["tamarind"], canopy: ["bael"], subcanopy: ["amla"], shrub: ["adathoda", "karonda"], herb: ["aloe", "vetiver"], ground: ["horsegram"], root: ["turmeric"] } },
  { id: "ff_ber_woodapple", label: "Ber & Vilam", sub: "wood apple · ber", seed: [116, 48], color: "#e9deaa",
    name: "Ber & Wood Apple Dryland Guild", role: "The hardiest fruit on the farm, with no irrigation after year three. Ber flowers in August–October, filling the bees' leanest months.",
    layers: { canopy: ["wood_apple"], subcanopy: ["ber", "gliricidia"], shrub: ["karonda"], herb: ["aloe", "lemongrass"], ground: ["horsegram"], root: ["tapioca"], vine: ["ivy_gourd"] } },
  // east, north of the apiary clearing
  { id: "ff_mulberry_run", label: "Mulberry Run", sub: "chicken forage", seed: [208, 238], color: "#d9e6b5",
    name: "Mulberry & Chicken Forage Guild", role: "The chickens' home range beside their shelter: mulberry and papaya drop fruit, pigeon pea drops seed, and neem gives shade. Dharmapuri's sericulture mulberry (V1) grows fast here.",
    layers: { canopy: ["neem"], subcanopy: ["mulberry", "papaya", "agathi"], shrub: ["pigeon_pea"], herb: ["marigold"], ground: ["cowpea", "sweet_potato"], root: ["tapioca"], vine: ["ivy_gourd"] } },
  { id: "ff_guava_pom", label: "Guava & Pomegranate", sub: "guava · pomegranate · jamun", seed: [270, 228], color: "#cde8b0",
    name: "Guava & Pomegranate Guild", role: "Multi-bloom fruit for steady pollen and shop sales, with a few jamun for shade and premium honey.",
    layers: { canopy: ["jamun"], subcanopy: ["guava", "pomegranate", "moringa"], shrub: ["pigeon_pea"], herb: ["tulsi", "marigold"], ground: ["cowpea"], root: ["turmeric"], vine: ["passion_fruit"] } },
  { id: "ff_fodder_bank", label: "Fodder Bank", sub: "subabul · gliricidia · agathi", seed: [272, 298], color: "#b9d99a",
    name: "Fodder & Nitrogen Bank", role: "The forest patch nearest the goat shed, coppiced every 6–8 weeks for high-protein leaf. The prunings mulch the rest of the forest.",
    layers: { canopy: ["pungam"], subcanopy: ["subabul", "gliricidia", "agathi"], shrub: ["hedge_lucerne"], herb: ["vetiver"], ground: ["horsegram"], vine: ["ivy_gourd"] } },
  // east, south of the apiary clearing
  { id: "ff_jamun_amla", label: "Jamun & Amla", sub: "jamun · amla · curry leaf", seed: [212, 122], color: "#c5d9b0",
    name: "Jamun & Amla Guild", role: "Jamun flowers in March–April and its honey sells at a premium in June–July. Amla and curry leaf fill the gaps below.",
    layers: { canopy: ["jamun"], subcanopy: ["amla", "curry_leaf"], shrub: ["karonda", "pigeon_pea"], herb: ["lemongrass"], ground: ["pumpkin"], root: ["turmeric"], vine: ["passion_fruit"] } },
  { id: "ff_dryland", label: "Dryland Fruit", sub: "soapnut · custard apple · ber", seed: [282, 112], color: "#e6dca2",
    name: "Dryland Fruit Guild", role: "Custard apple, ber and amla under soapnut on contour half-moons. Drip only for the first three summers.",
    layers: { canopy: ["soapnut"], subcanopy: ["custard_apple", "ber", "amla"], shrub: ["karonda"], herb: ["aloe"], ground: ["horsegram"], root: ["tapioca"] } },
  { id: "ff_lime_pom", label: "Lime & Pomegranate", sub: "acid lime · pomegranate", seed: [240, 46], color: "#d4eab0",
    name: "Lime & Pomegranate Guild", role: "Citrus and pomegranate under neem shade; both flower three times a year and fruit for the shop almost every month.",
    layers: { canopy: ["neem"], subcanopy: ["pomegranate", "acid_lime", "gliricidia"], shrub: ["pigeon_pea"], herb: ["tulsi"], ground: ["cowpea"], root: ["elephant_yam"], vine: ["ivy_gourd"] } }
];

// Contour swales across the forest: trench on the line, planted berm 4 ft north (downhill, toward the pond).
export const SWALES = [
  { id: "swale_s", y: 62, amp: 5, wave: 110, phase: 0.6 },
  { id: "swale_m", y: 136, amp: 4, wave: 95, phase: 2.1 },
  { id: "swale_n", y: 246, amp: 5, wave: 120, phase: 4.0 }
];
export const swaleY = (s, x) => s.y + s.amp * Math.sin(2 * Math.PI * x / s.wave + s.phase);

// Lines of trees outside the forest patches. Species cycle along each line.
export const AVENUES = [
  { name: "Coconut avenue (west)", plants: ["coconut"], from: [154, 22], to: [154, 318], every: 25 },
  { name: "Coconut avenue (east)", plants: ["coconut"], from: [176, 22], to: [176, 318], every: 25 },
  { name: "Moringa & fodder avenue", plants: ["moringa", "agathi", "gliricidia"], from: [154, 345], to: [154, 640], every: 15 },
  { name: "Cross-road fodder row (west)", plants: ["agathi", "gliricidia", "subabul", "moringa"], from: [25, 341], to: [145, 341], every: 15 },
  { name: "Cross-road fodder row (east)", plants: ["agathi", "gliricidia", "subabul", "moringa"], from: [200, 341], to: [305, 341], every: 15 }
];

export const BELT = {
  name: "Timber Windbreak Belt",
  trees: ["teak", "red_sanders", "melia", "mahogany"], every: 9, inset: 5,
  hedge: ["karonda"], hedgeEvery: 4, hedgeInset: 1.5,
  features: "Blocks the hot summer wind, protects bee flight and builds long-term timber value. A karonda hedge on the outside keeps goats and trespassers out. Red sanders needs Forest Department permits to fell and transport."
};

// Clearings the forest leaves around the apiaries and the chicken shelter (4 ft margin).
const HOLES = STRUCTURES.filter(s => s.kind === "hives" || s.kind === "coop").map(s => s.rect);
const wobble = (x, y, i) => 5 * Math.sin(0.09 * x + 0.05 * y + 1.7 * i) + 4 * Math.sin(0.04 * x - 0.11 * y + 2.9 * i);

// What is at plan point (x, y) inside the forest: null outside it, else { patch, edge, path, swale }.
// edge = distance difference to the two nearest seeds; under PATH_FT the point is on a path.
export function forestCell(x, y) {
  const [x1, y1, x2, y2] = FOREST_BOUNDS;
  if (x < x1 || x > x2 || y < y1 || y > y2 || (x > FOREST_SPINE[0] && x < FOREST_SPINE[1])) return null;
  if (HOLES.some(([a, b, c, d]) => x > a - 4 && x < c + 4 && y > b - 4 && y < d + 4)) return null;
  const west = x < FOREST_SPINE[0];
  let patch = null, d1 = Infinity, d2 = Infinity;
  FOREST.forEach((p, i) => {
    if ((p.seed[0] < FOREST_SPINE[0]) !== west) return;
    const d = Math.hypot(x - p.seed[0], y - p.seed[1]) + wobble(x, y, i);
    if (d < d1) { d2 = d1; d1 = d; patch = p; } else if (d < d2) d2 = d;
  });
  const edge = d2 - d1;
  return { patch, edge, path: edge < PATH_FT, swale: SWALES.some(s => Math.abs(y - swaleY(s, x)) < 1.5) };
}

// Planted area, centroid and bounding box of each patch, sampled on a step-ft grid.
export function forestStats(step = 2) {
  const patches = new Map(FOREST.map(p => [p.id, { areaSqFt: 0, sx: 0, sy: 0, rect: [Infinity, Infinity, -Infinity, -Infinity] }]));
  let pathSqFt = 0;
  const [x1, y1, x2, y2] = FOREST_BOUNDS;
  for (let x = x1 + step / 2; x < x2; x += step)
    for (let y = y1 + step / 2; y < y2; y += step) {
      const c = forestCell(x, y);
      if (!c) continue;
      if (c.path || c.swale) { pathSqFt += step * step; continue; }
      const s = patches.get(c.patch.id);
      s.areaSqFt += step * step; s.sx += x; s.sy += y;
      s.rect = [Math.min(s.rect[0], x), Math.min(s.rect[1], y), Math.max(s.rect[2], x), Math.max(s.rect[3], y)];
    }
  for (const s of patches.values()) { const n = s.areaSqFt / (step * step); s.cx = s.sx / n; s.cy = s.sy / n; }
  return { patches, pathSqFt };
}

export const GATE = [150, 180]; // north gate opening (x)

/* ============================================================== PLANTING ==
 * Every plant on the farm, placed once: the 3D viewer and the 2D site plan draw this
 * list and the check counts it. Seeded, so each plant lands in the same spot every run.
 * Forest plants are scattered tallest layer first: a dart lands only where its own layer
 * keeps its spacing and the taller layers leave room (sub-canopy at the canopy's drip
 * line, herbs and roots between the shrubs).
 * ponytail: random darts on a 12 ft hash grid, not true Poisson-disk; fine at this density.
 */
export const TRUNKED = ["dome", "oval", "spread", "round", "column", "airy"]; // shapes with a trunk a climber can use
const CLEAR = {
  canopy:    { emergent: 0.5 },
  subcanopy: { emergent: 0.35, canopy: 0.35 },
  shrub:     { emergent: 0.12, canopy: 0.12, subcanopy: 0.2 },
  herb:      { emergent: 0.06, canopy: 0.06, subcanopy: 0.1, shrub: 0.35 },
  root:      { emergent: 0.06, canopy: 0.06, subcanopy: 0.1, shrub: 0.35, herb: 0.5 }
};
const TRIES = { emergent: 6, canopy: 6, subcanopy: 5, shrub: 3, herb: 1.2, root: 1 }; // darts per ideal plant

class Grid {
  constructor(cell = 12) { this.cell = cell; this.cells = new Map(); }
  add(x, y, v) {
    const k = `${Math.floor(x / this.cell)},${Math.floor(y / this.cell)}`;
    if (!this.cells.has(k)) this.cells.set(k, []);
    this.cells.get(k).push(v);
  }
  some(x, y, test) {
    const i0 = Math.floor(x / this.cell), j0 = Math.floor(y / this.cell);
    for (let i = i0 - 3; i <= i0 + 3; i++)
      for (let j = j0 - 3; j <= j0 + 3; j++)
        for (const v of this.cells.get(`${i},${j}`) || []) if (test(v)) return true;
    return false;
  }
}

let cachedPlantings = null;
// { plants: [{ id, x, y, j, ry, patch, where }], vines: [{ on, id }], patches } — x, y in plan feet;
// j = size factor (0.8–1.15), ry = turn (radians), patch = forest guild id or null, on = index into plants.
export function plantings() {
  if (cachedPlantings) return cachedPlantings;
  let seed = 20261017;
  const rnd = () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646;
  const pick = list => list[Math.floor(rnd() * list.length)];
  const { patches } = forestStats();
  const plants = [], vines = [];
  const put = (id, x, y, patch, where) => plants.push({ id, x, y, j: 0.8 + rnd() * 0.35, ry: rnd() * 6.28, patch, where }) - 1;

  // forest guilds
  const grids = {}, trees = new Map(FOREST.map(f => [f.id, []]));
  const crowded = (layer, x, y, sp) =>
    Object.entries({ [layer]: 1, ...CLEAR[layer] }).some(([l, k]) => grids[l]?.some(x, y, q =>
      Math.hypot(q.x - x, q.y - y) < (l === layer ? (sp + q.sp) / 2 : k * q.sp)));
  for (const [layer] of LAYERS) {
    if (!TRIES[layer]) continue; // groundcover is drawn as ground; climbers go on trunks below
    grids[layer] = new Grid(12);
    for (const f of FOREST) {
      const ids = f.layers[layer];
      if (!ids?.length) continue;
      const st = patches.get(f.id), [bx1, by1, bx2, by2] = st.rect;
      const avg = ids.reduce((a, id) => a + PLANTS[id].sp, 0) / ids.length;
      const tries = Math.ceil(st.areaSqFt / (avg * avg) * TRIES[layer]);
      for (let t = 0; t < tries; t++) {
        const id = ids[t % ids.length], p = PLANTS[id]; // species take turns, so a small patch still gets each one
        const x = bx1 + rnd() * (bx2 - bx1), y = by1 + rnd() * (by2 - by1), c = forestCell(x, y);
        if (!c || c.patch !== f || c.swale || c.edge < PATH_FT + 2 || crowded(layer, x, y, p.sp)) continue;
        grids[layer].add(x, y, { x, y, sp: p.sp });
        const i = put(id, x, y, f.id, "forest");
        if (TRUNKED.includes(p.shape)) trees.get(f.id).push(i);
      }
    }
  }
  // climbers on about 40% of the trees in guilds that have them
  for (const f of FOREST) {
    if (!f.layers.vine?.length) continue;
    for (const i of trees.get(f.id)) if (rnd() < 0.4) vines.push({ on: i, id: pick(f.layers.vine) });
  }

  // timber belt + outer hedge, skipping the gate
  const W = PLOT_SPECS.widthFt, L = PLOT_SPECS.lengthFt, gate = x => x > GATE[0] - 4 && x < GATE[1] + 4;
  const ring = (inset, every, plant) => {
    for (let y = inset; y <= L - inset; y += every) { plant(inset, y); plant(W - inset, y); }
    for (let x = inset + every; x <= W - inset - every; x += every) { plant(x, inset); if (!gate(x)) plant(x, L - inset); }
  };
  let k = 0;
  ring(BELT.inset, BELT.every, (x, y) => put(BELT.trees[k++ % BELT.trees.length], x, y, null, "belt"));
  ring(BELT.hedgeInset, BELT.hedgeEvery, (x, y) => put(BELT.hedge[0], x, y, null, "hedge"));

  // avenues
  for (const a of AVENUES) {
    const [x1, y1] = a.from, [x2, y2] = a.to, n = Math.floor(Math.hypot(x2 - x1, y2 - y1) / a.every);
    for (let i = 0; i <= n; i++) put(a.plants[i % a.plants.length], x1 + (x2 - x1) * i / n, y1 + (y2 - y1) * i / n, null, "avenue");
  }
  return cachedPlantings = { plants, vines, patches };
}

export const isLinear = s => s.category === "infrastructure";

export function structureById(id) {
  return STRUCTURES.find(s => s.id === id);
}

export function overlap(rect1, rect2) {
  const [x1a, y1a, x2a, y2a] = rect1;
  const [x1b, y1b, x2b, y2b] = rect2;
  const xOverlap = Math.max(0, Math.min(x2a, x2b) - Math.max(x1a, x1b));
  const yOverlap = Math.max(0, Math.min(y2a, y2b) - Math.max(y1a, y1b));
  return xOverlap * yOverlap;
}
