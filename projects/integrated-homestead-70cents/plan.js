// Master architectural and agro-ecological plan for 70-Cent Integrated Homestead
// Sized for a 6-member family: 100% nutritional self-sufficiency, animal husbandry,
// modern farm machinery handling, circular bio-energy, and perimeter living green walls.

export const PLOT_SPECS = {
  name: "Bude 70-Cent Integrated Agro-Homestead",
  location: "Tropical / Sub-tropical Agro-climatic Zone (South India / Western Ghats fringe)",
  cents: 70.0,
  sqft: 30492, // 70 * 435.6 = 30,492 sq.ft
  sqm: 2832.8,
  acres: 0.70,
  widthFt: 132.0,  // East-West axis
  lengthFt: 231.0, // North-South axis
  roadFrontage: "North boundary (132 ft frontage on rural approach road)",
  familyMembers: 6,
  adultEquivalents: 6,
  dailyCalorieNeed: 13200, // 2,200 kcal/person/day
  annualCalorieNeed: 4818000,
  dailyProteinNeed: 360, // 60 g/person/day
  annualProteinNeed: 131.4, // kg/year
  setbacks: {
    north: 10, // ft
    south: 10,
    east: 10,
    west: 10
  }
};

export const ZONES = [
  {
    id: "zone0",
    name: "Zone 0 · Operations Hub & Family Day Shelter",
    areaSqFt: 4850,
    color: "#e07a5f",
    description: "Heart of operations: machinery shed for mini-tractor, workshop & tool room, post-harvest processing, 10kWp solar PV microgrid, and traditional shaded rest cottage for the 6-member family."
  },
  {
    id: "zone1",
    name: "Zone 1 · Intensive High-Yield Polyhouse & Kitchen Garden",
    areaSqFt: 4480,
    color: "#81b29a",
    description: "High-frequency food production: 1,380 sq.ft naturally ventilated UV polyhouse for nursery & year-round greens, 12 raised organic kitchen garden beds with drip lines, and 3 m³ bio-energy digester."
  },
  {
    id: "zone2",
    name: "Zone 2 · Integrated Animal Husbandry Complex",
    areaSqFt: 4250,
    color: "#f2cc8f",
    description: "Animal welfare-compliant livestock facilities: 3-cow open dairy barn with sloped urine collection, stilted goat/sheep house with slatted floor, and predator-proof poultry coop with rotational pasture run."
  },
  {
    id: "zone3",
    name: "Zone 3 · Aquaculture Pond & Wetland Ecology",
    areaSqFt: 2860,
    color: "#3d5a80",
    description: "280,000-liter freshwater farm pond stocked with Indian carps and GIFT tilapia, integrated with a stilted duck house, bio-filtration reed bed, and overflow absorption swale."
  },
  {
    id: "zone4",
    name: "Zone 4 · Agroforestry Food Forest, Staples & Apiary",
    areaSqFt: 7150,
    color: "#38b000",
    description: "Multi-strata perennial food forest: mango, jackfruit, guava, papaya, banana circles, calorie-dense root tubers (tapioca, yam, sweet potato), and 4 honey bee hives for pollination."
  },
  {
    id: "zone5",
    name: "Zone 5 · Perimeter Living Green Wall & Cash-Spice Belt",
    areaSqFt: 6902,
    color: "#2d6a4f",
    description: "Multi-tier perimeter barrier: thorny bio-fence, vetiver soil bunds, nitrogen-fixing fodder trees, 45 hybrid coconut palms intercropped with black pepper, nutmeg & coffee, plus 12-14ft tractor loop road."
  }
];

export const STRUCTURES = [
  // ZONE 0: OPERATIONS & FAMILY RETREAT
  {
    id: "machinery_barn",
    name: "Farm Machinery & Tractor Barn",
    zone: "zone0",
    category: "machinery",
    rect: [14, 185, 46, 218], // 32 ft x 33 ft = 1,056 sq.ft
    heightFt: 14,
    materials: "Steel portal frame, zinc-aluminium standing seam roof, high-strength polished concrete plinth with oil-catch sump",
    equipment: [
      "28 HP 4WD compact tractor with front loader",
      "5.5 ft rotary tiller / rotavator",
      "1.5-ton tipping hydraulic farm trailer",
      "9 HP diesel power tiller with puddle wheels",
      "4-stroke backpack brush cutters (2 units)",
      "High-pressure tractor PTO water pump & pressure washer"
    ],
    features: "14 ft drive-through bay, rollup shutter doors, overhead 1-ton chain hoist, oil separator drainage"
  },
  {
    id: "workshop_toolroom",
    name: "Mechanical Workshop & Tool Store",
    zone: "zone0",
    category: "operations",
    rect: [14, 162, 46, 182], // 32 ft x 20 ft = 640 sq.ft
    heightFt: 11,
    materials: "Exposed wire-cut terracotta brick, welded steel security mesh, heavy timber workbenches",
    equipment: [
      "Inverter arc welder & angle grinder station",
      "Pedestal drill press & bench grinder",
      "Complete mechanic tool sets (metric/imperial)",
      "Battery charging dock for cordless farm power tools",
      "Locked agricultural bio-inputs cabinet"
    ],
    features: "Pegboard wall displays, spare parts inventory shelving, fire-rated fuel & lube safety bunker"
  },
  {
    id: "post_harvest_hub",
    name: "Post-Harvest Processing & Cold Room",
    zone: "zone0",
    category: "processing",
    rect: [48, 185, 72, 218], // 24 ft x 33 ft = 792 sq.ft
    heightFt: 11,
    materials: "Insulated sandwich PUF panels, food-grade SS304 work counters, washable epoxy floor",
    equipment: [
      "2-ton solar cold room (2°C to 8°C for fruits/greens/milk)",
      "Milk testing & centrifugal cream separator",
      "Centrifugal honey extractor & double filtration settling tank",
      "Multi-grain & spice grinding hammer mill",
      "Stainless steel produce washing sink with bubble aerator"
    ],
    features: "Clean hygienic processing zone, digital platform weighing scales, packaging and bottling counter"
  },
  {
    id: "drying_yard",
    name: "Solar Sun-Drying Yard",
    zone: "zone0",
    category: "processing",
    rect: [48, 162, 72, 182], // 24 ft x 20 ft = 480 sq.ft
    heightFt: 0.5,
    materials: "Food-grade glazed smooth terracotta pavers, raised 6 inches above grade to repel dust and insects",
    equipment: [
      "UV-stabilized polycarbonate drying covers",
      "Foldable stainless steel drying mesh trays"
    ],
    features: "Drying of black pepper, turmeric, cardamom, cocoa beans, copra (coconuts), and seeds"
  },
  {
    id: "family_pavilion",
    name: "Family Day Shelter & Farm Kitchen",
    zone: "zone0",
    category: "shelter",
    rect: [76, 185, 118, 220], // 42 ft x 35 ft = 1,470 sq.ft
    heightFt: 13,
    materials: "Laterite stone walls, timber ceiling rafters, traditional Mangalore clay roof tiles, terracotta flooring",
    equipment: [
      "Twin-burner biogas cooktop connected to on-site digester",
      "Traditional wood-fired clay bread/pizza hearth with flue chimney",
      "Large solid teak farm dining table seating 8",
      "Solar DC ceiling fans and warm LED illumination"
    ],
    features: "Deep 8ft shaded 'thinnai' veranda, 2 restful sleeping/changing suites for 6 family members, 2 full bathrooms with high-pressure post-farm shower stalls, mudroom boot-wash station"
  },
  {
    id: "solar_power_utility",
    name: "Solar Microgrid & Energy Core",
    zone: "zone0",
    category: "energy",
    rect: [76, 168, 118, 182], // 42 ft x 14 ft = 588 sq.ft
    heightFt: 10,
    materials: "Elevated galvanized steel solar pergola carport canopy",
    equipment: [
      "10 kWp monocrystalline bifacial solar PV panels (producing ~40-45 kWh/day)",
      "10 kVA hybrid solar inverter with grid export synchronization",
      "15 kWh LiFePO4 battery energy storage system (BESS)",
      "3 HP DC brushless solar borewell pump controller",
      "Automated IoT fertigation valve manifold"
    ],
    features: "Zero grid dependency, powers entire farmstead machinery, cold room, pumps, and living pavilion"
  },

  // ZONE 1: POLYHOUSE, KITCHEN GARDEN & BIO-ENERGY
  {
    id: "nursery_polyhouse",
    name: "Naturally Ventilated Polyhouse",
    zone: "zone1",
    category: "crops",
    rect: [76, 130, 118, 162], // 42 ft x 32 ft = 1,344 sq.ft
    heightFt: 14,
    materials: "GI tubular arched frame, 200-micron UV-stabilized anti-drip film, 50% retractable shade net, 40-mesh insect screens",
    equipment: [
      "Overhead misting / micro-fogging system with solenoid timer",
      "Tiered seedling propagation germination tables",
      "Dutch bucket hydroponic system for heirloom vine tomatoes",
      "Vertical microgreens racks with automated watering"
    ],
    features: "Protected year-round production of disease-free seedling nursery, capsicum, seedless cucumbers, salad greens, and rare herbs"
  },
  {
    id: "kitchen_garden_beds",
    name: "Intensive Raised Kitchen Garden Beds",
    zone: "zone1",
    category: "crops",
    rect: [14, 132, 70, 158], // 56 ft x 26 ft = 1,456 sq.ft
    heightFt: 1.5,
    materials: "10 raised masonry beds (4 ft x 22 ft each) filled with living bio-char, vermicompost & topsoil blend",
    equipment: [
      "Pressure-compensating drip lateral lines with inline emitters",
      "Bamboo A-frame trellises for climbing pole beans and gourds"
    ],
    features: "Daily family fresh food: spinach, amaranth, bush beans, okra, brinjal (eggplant), green chilies, radishes, carrots, and coriander"
  },
  {
    id: "biogas_digester",
    name: "3 m³ Deenabandhu Biogas Digester",
    zone: "zone1",
    category: "energy",
    rect: [14, 108, 30, 126], // 16 ft x 18 ft = 288 sq.ft
    heightFt: 7, // subterranean dome + safety fence
    materials: "Brick masonry curved dome with plaster waterproofing, GI piping, moisture traps",
    equipment: [
      "Slurry inlet tank directly fed from cattle barn drain",
      "Digital biogas pressure regulator & flame arrestor",
      "Direct underground pipeline to farm kitchen stove"
    ],
    features: "Digests 50-75 kg cow dung + farm organic waste daily; yields 3 m³ clean methane gas/day (100% of cooking fuel) + 150 liters/day pathogen-free liquid bio-fertilizer"
  },
  {
    id: "vermicompost_units",
    name: "Vermicompost & Bio-Brewing Station",
    zone: "zone1",
    category: "soil",
    rect: [34, 108, 70, 126], // 36 ft x 18 ft = 648 sq.ft
    heightFt: 6,
    materials: "Low brick masonry pits (3 chambers) under eco-thatched shaded roof",
    equipment: [
      "Eisenia fetida composting earthworms (red wigglers)",
      "2 x 500-liter conical bottom Jeevamrutha anaerobic microbial fermenters",
      "Panchagavya organic growth booster preparation vats"
    ],
    features: "Converts animal bedding and dry crop residue into 12 tons of premium black-gold vermicompost annually"
  },

  // ZONE 2: ANIMAL HUSBANDRY
  {
    id: "dairy_cattle_barn",
    name: "Modern Indigenous Dairy Cattle Barn",
    zone: "zone2",
    category: "livestock",
    rect: [76, 96, 118, 124], // 42 ft x 28 ft = 1,176 sq.ft
    heightFt: 14,
    materials: "Open-sided galvanized steel trusses, clay tile heat-dissipating roof, anti-skid grooved concrete floor with 2% slope",
    equipment: [
      "3 HP motorized fodder chaff cutter with dual blades",
      "Automatic stainless steel push-paddle drinking bowls",
      "Interlocking EVA rubber comfort stall mats",
      "High-volume low-speed (HVLS) ceiling ventilation fans",
      "Automated cow back-scratching brush rollers"
    ],
    features: "Capacity for 3 cows + 2 calves (Gir / Sahiwal / Vechur). Dedicated milk parlor stall, calf creep pen, central feeding alley for tractor-fed fodder cart, integrated gutter flushing to biogas inlet"
  },
  {
    id: "goat_stilt_pen",
    name: "Raised-Floor Goat & Sheep Pen",
    zone: "zone2",
    category: "livestock",
    rect: [76, 72, 98, 92], // 22 ft x 20 ft = 440 sq.ft
    heightFt: 10,
    materials: "3-foot elevated stilt structure with hardwood slatted floors, GI pipe frame, insulated corrugated roof",
    equipment: [
      "Hanging V-shaped waste-preventing fodder racks",
      "Nipple water drinking system with header tank",
      "Removable metal manure catchment trays beneath slats"
    ],
    features: "Houses 10-12 goats (Malabari / Sirohi). Raised dry slatted floor eliminates foot rot and respiratory diseases; droppings dry quickly for direct soil pelleting"
  },
  {
    id: "poultry_coop_and_run",
    name: "Predator-Proof Poultry Coop & Pasture Run",
    zone: "zone2",
    category: "livestock",
    rect: [100, 72, 118, 92], // Coop: 18 ft x 20 ft = 360 sq.ft + pasture run
    heightFt: 9,
    materials: "Heavy-gauge galvanised predator wire mesh (welded 1/2-inch), timber framing, shaded nesting bays",
    equipment: [
      "Solar auto-timer pop door (opens at dawn, locks at dusk)",
      "Multi-tiered wooden roosting bars (natural night perch instinct)",
      "External egg collection drop-boxes (collect eggs without entering coop)",
      "Gravity bell drinkers with anti-spill rims"
    ],
    features: "Houses 40-50 free-range heritage hens (Aseel / Kadaknath / Gramapriya). Connected to 800 sq.ft rotational fenced pasture for bug foraging and grass scratching"
  },

  // ZONE 3: AQUACULTURE & WETLAND ECOLOGY
  {
    id: "aquaculture_farm_pond",
    name: "Ecosystem Farm Pond & Aquaculture Basin",
    zone: "zone3",
    category: "aquaculture",
    rect: [40, 42, 74, 82], // 34 ft x 40 ft = 1,360 sq.ft
    heightFt: -8, // 8 ft depth (~231,000 liters / ~61,000 gallons)
    materials: "Natural clay-lined earthen bunds reinforced with vetiver grass roots, gradual sloped underwater berms",
    equipment: [
      "Floating solar-powered micro-bubble aerator / water fountain",
      "Overhead nylon anti-bird predation canopy netting"
    ],
    features: "Polyculture of 1,200 edible fish: Catla (surface plankton feeder), Rohu (water column vegetation feeder), Mrigal (bottom detritus feeder), and GIFT Tilapia. Annual harvest: 400-500 kg fresh fish"
  },
  {
    id: "duck_pavilion",
    name: "Stilted Waterfowl & Duck Pavilion",
    zone: "zone3",
    category: "aquaculture",
    rect: [42, 84, 62, 94], // 20 ft x 10 ft = 200 sq.ft
    heightFt: 7,
    materials: "Treated bamboo and timber stilts perched directly over pond edge, slatted floor allowing duck droppings to enter pond",
    equipment: [
      "Ramped swim-in water access ladder",
      "Dark dry straw-padded egg laying nesting cubbies"
    ],
    features: "15-20 egg-laying ducks (Kangan / Indian Runner). Ducks forage on pond snails, mosquito larvae, and aquatic weeds; their nutrient-dense droppings trigger phytoplankton bloom feeding the fish naturally!"
  },
  {
    id: "wetland_filtration_swale",
    name: "Constructed Wetland & Reed Filter Swale",
    zone: "zone3",
    category: "water",
    rect: [14, 68, 38, 92], // 24 ft x 24 ft = 576 sq.ft
    heightFt: 2,
    materials: "Graded stone ballast, pea gravel, washed coarse sand, planted with Typha (cattail) & Phragmites reeds",
    equipment: [
      "Inflow sediment baffle chamber",
      "Sub-surface gravity flow piping"
    ],
    features: "Natural bio-purification: strips farmyard runoff and dairy washwater of solids and odours before clean oxygenated water trickles into the fish pond"
  },

  // ZONE 4: AGROFORESTRY FOOD FOREST, STAPLES & APIARY
  {
    id: "root_staples_patch",
    name: "High-Calorie Root & Tuber Staple Field",
    zone: "zone4",
    category: "crops",
    rect: [14, 18, 38, 64], // 24 ft x 46 ft = 1,104 sq.ft
    heightFt: 4,
    materials: "Deep raised earth ridges with mulch blanket of dry leaves and sugarcane bagasse",
    equipment: [
      "Drip tape irrigation with micro-valves",
      "Tractor subsoiler aerated soil beds"
    ],
    features: "Energy staples for the family: Tapioca/Cassava (500 kg/yr), Elephant Foot Yam (350 kg/yr), Sweet Potatoes (300 kg/yr), Arrowroot, plus wild edible leafy greens"
  },
  {
    id: "banana_circles_greywater",
    name: "Banana Circles & Greywater Catchment",
    zone: "zone4",
    category: "crops",
    rect: [44, 18, 72, 38], // 28 ft x 20 ft = 560 sq.ft
    heightFt: 12,
    materials: "3 bowl-shaped compost-filled pits (6 ft diameter each) surrounded by banana mounds",
    equipment: [
      "Gravity pipe inlet from living pavilion sink and shower greywater"
    ],
    features: "18 banana plants (Nendran, Robusta, Red Banana, Poovan). Produces 450 kg delicious nutrient-rich bananas and cooking plantains while absorbing 100% of bath greywater"
  },
  {
    id: "permaculture_food_forest",
    name: "Multi-Tier Fruit Orchard & Food Forest",
    zone: "zone4",
    category: "crops",
    rect: [76, 18, 104, 68], // 28 ft x 50 ft = 1,400 sq.ft
    heightFt: 25,
    materials: "7-layer permaculture guild: canopy, sub-canopy, shrub, herb, rhizosphere, groundcover, vine",
    equipment: [
      "Micro-sprinkler under-canopy irrigation rings"
    ],
    features: "Diverse heirloom fruits: 6 Mango varieties (Alphonso, Banganapalli, Malgova), 2 All-season Jackfruit, 6 Guavas, 4 Pomegranates, 4 Sapotas, 8 Papayas, 4 Moringa (drumstick) trees, Custard apples, Lemons, Curry leaves, and holy basil"
  },
  {
    id: "apiary_bee_station",
    name: "Homestead Apiary (4 Modern Beehives)",
    zone: "zone4",
    category: "pollination",
    rect: [106, 50, 118, 68], // 12 ft x 18 ft = 216 sq.ft
    heightFt: 4,
    materials: "Ant-proof stand with water moats, ISI-standard teak wood Langstroth / Indian bee boxes",
    equipment: [
      "Bee smoker, hive tool, protective bee veils, comb honey uncapping knife"
    ],
    features: "4 colonies of Apis cerana indica bees positioned facing morning sunrise. Boosts fruit and vegetable yields by 30-40% through cross-pollination; yields 30-45 kg pure organic medicinal honey annually"
  },
  {
    id: "medicinal_herb_garden",
    name: "Medicinal Herbs & Pollinator Flora",
    zone: "zone4",
    category: "crops",
    rect: [106, 18, 118, 48], // 12 ft x 30 ft = 360 sq.ft
    heightFt: 3,
    materials: "Terraced stone raised beds with rich organic compost",
    equipment: [
      "Micro-misting nozzles for tender medicinal botanicals"
    ],
    features: "Holy Basil (Tulsi), Ashwagandha, Brahmi, Vetiver, Lemongrass, Citronella, Aloe Vera, Marigolds to attract pollinators and deter garden pests"
  },

  // ZONE 5: GREEN WALL PERIMETER & TRACTOR ACCESS ROAD
  {
    id: "tractor_loop_road",
    name: "12-14ft All-Weather Machinery Loop Road",
    zone: "zone5",
    category: "infrastructure",
    rect: [0, 0, 132, 231], // runs along perimeter perimeter corridor
    heightFt: 0.2,
    materials: "Compacted crushed granite base with geotextile underlay and grass-grid porous turf pavers",
    equipment: [
      "Allows continuous 360-degree tractor, tiller, and trailer maneuvering with minimum 16 ft turning radius at corners"
    ],
    features: "Connects entry gate directly to machinery barn, cattle shed, compost yard, fish pond, and orchard without touching delicate garden beds"
  },
  {
    id: "living_green_wall_fence",
    name: "Multi-Tier Living Green Wall & Windbreak",
    zone: "zone5",
    category: "greenwall",
    rect: [0, 0, 132, 231], // outer 6-8 ft perimeter boundary
    heightFt: 28,
    materials: "Dense bio-shield of trees, thorny climbers, vetiver contour bunds, and live posts",
    equipment: [
      "Automated perimeter micro-drip border line"
    ],
    features: "3-tier living wall: (1) Outer impenetrable hedge of Karonda, Bougainvillea, and Agave; (2) High-protein fodder trees: Gliricidia and Subabul (yielding 20 kg/day fresh green forage for goats & cows); (3) Timber & windbreak: Teak, Rosewood, Mahogany, and dense clumping bamboo on Southwest monsoon corner"
  },
  {
    id: "coconut_spice_strip",
    name: "Coconut, Black Pepper & Agroforestry Cash Strip",
    zone: "zone5",
    category: "cashcrops",
    rect: [0, 0, 132, 231], // interspersed along perimeter
    heightFt: 35,
    materials: "45 high-yielding hybrid Coconut palms spaced 22 ft apart",
    equipment: [
      "Perimeter drip ring per palm"
    ],
    features: "Multi-tier vertical yield: Black pepper vines (Panniyur-1) trained up all 45 coconut trunks (yielding 100 kg dry pepper/yr), Nutmeg trees (40 kg/yr) and shade-tolerant Robusta coffee bushes growing in the cool understory"
  }
];

export const FARM_EQUIPMENT = [
  {
    category: "Traction & Fieldwork",
    items: [
      { name: "28 HP 4WD Compact Utility Tractor", power: "28 HP Diesel / Biofuel", purpose: "Plowing, rotavating, loading compost, trailer haulage", turningRadius: "7.2 ft (2.2 m)" },
      { name: "Hydraulic Rotavator (5.5 ft width)", power: "Tractor PTO driven", purpose: "Seedbed preparation, green manure incorporation", turningRadius: "Attached" },
      { name: "1.5-Ton Hydraulic Tipping Trailer", power: "Tractor hydraulic hookup", purpose: "Hauling fodder, compost, soil, harvested produce", turningRadius: "Trailer link" },
      { name: "9 HP Walk-Behind Diesel Power Tiller", power: "9 HP Diesel", purpose: "Maneuvering between narrow orchard rows and raised bed paths", turningRadius: "Zero turn" }
    ]
  },
  {
    category: "Livestock & Biomass Processing",
    items: [
      { name: "3 HP Heavy-Duty Motorized Chaff Cutter", power: "Solar Electric (3-phase/single)", purpose: "Chops napier grass, straw & sorghum into 1-inch digestible animal feed (800 kg/hr)", turningRadius: "Stationary in barn" },
      { name: "4-Stroke 52cc Backpack Brush Cutters (2 units)", power: "Petrol / Ethanol blend", purpose: "Harvesting fodder, clearing weeds around fence line and orchards", turningRadius: "Handheld" },
      { name: "High-Pressure Cattle Barn Wash Hose", power: "1.5 HP solar booster pump", purpose: "Hygiene washing of dairy stalls, flushes dung directly into biogas drain", turningRadius: "Stationary" }
    ]
  },
  {
    category: "Irrigation, Energy & Water",
    items: [
      { name: "3 HP DC Solar Submersible Deep Borewell Pump", power: "Direct Solar PV (2.4 kW)", purpose: "Pumping fresh groundwater from 350 ft to overhead storage towers", turningRadius: "Subterranean" },
      { name: "Automated 6-Zone Smart Fertigation Manifold", power: "12V DC IoT controller", purpose: "Injects liquid vermiwash and bio-slurry precisely into drip lines", turningRadius: "Utility cabinet" },
      { name: "Floating Micro-Bubble Solar Pond Aerator", power: "250W dedicated solar panel", purpose: "Maintains >5.5 mg/L dissolved oxygen for fish health and pond algae prevention", turningRadius: "Floating in pond" }
    ]
  },
  {
    category: "Post-Harvest & Processing",
    items: [
      { name: "2-Ton Solar-Powered Cold Storage Room", power: "Solar PV + Battery backup (0.8 kW avg)", purpose: "Extends vegetable, fruit, and milk freshness up to 14 days without spoilage", turningRadius: "Fixed room" },
      { name: "4-Frame Radial Stainless Steel Honey Extractor", power: "Manual hand crank + optional DC motor", purpose: "Centrifugal honey harvest without damaging delicate beeswax combs", turningRadius: "Benchtop" },
      { name: "Heavy-Duty Spice & Grain Hammer Mill", power: "2 HP Electric", purpose: "Grinding turmeric, pepper, grain flours for animal mash and family kitchen", turningRadius: "Stationary" }
    ]
  }
];

export const LIVESTOCK_INVENTORY = [
  {
    animal: "Dairy Cattle (Indigenous Gir / Sahiwal)",
    count: "3 Cows + 2 Calves",
    housing: "42 ft x 28 ft open dairy barn with rubber mats, ceiling fans, sloped urine drains",
    dailyFeed: "75 kg green fodder (hybrid napier/gliricidia) + 20 kg dry straw + 9 kg grain concentrate",
    dailyOutputs: "24 to 32 Liters milk/day, 60-75 kg cow dung, 25 Liters liquid urine (valuable liquid gold fertilizer)",
    familyUsage: "5 Liters daily for drinking, curd, butter, ghee, paneer. Remaining 20+ Liters sold or processed into artisan ghee"
  },
  {
    animal: "Dairy Goats (Malabari / Sirohi)",
    count: "10-12 Adult Does + Kids",
    housing: "Raised-floor stilted house (3 ft elevation) with slatted wooden floor to prevent rot",
    dailyFeed: "25 kg tree loppings (Subabul, Gliricidia, Jackfruit leaves) + 3 kg grain mash",
    dailyOutputs: "8-12 Liters nutrient-rich A2 goat milk/day, high-nitrogen dry manure pellets",
    familyUsage: "Highly digestible infant/elderly milk, artisanal goat cheese, organic manure"
  },
  {
    animal: "Heritage Free-Range Poultry",
    count: "40-50 Heritage Laying Hens",
    housing: "Predator-proof deep-litter night coop with solar auto-door + 800 sq.ft rotational pasture run",
    dailyFeed: "Free foraging on bugs, worms, greens + 3.5 kg farm grain mix & kitchen scraps",
    dailyOutputs: "32 to 42 organic eggs/day, rich high-phosphate poultry manure",
    familyUsage: "Family consumes 8-12 eggs/day; surplus 25-30 eggs/day shared with community or sold as premium country eggs"
  },
  {
    animal: "Egg-Laying & Pond Ducks (Indian Runner)",
    count: "15-20 Ducks",
    housing: "Stilted waterfowl house perched over pond margin with swim-in ramp",
    dailyFeed: "Pond aquatic snails, duckweed, water bugs, plus soaked paddy grain",
    dailyOutputs: "12-16 large rich duck eggs/day, natural pond fertilization",
    familyUsage: "Biological pest control (eliminates liver fluke snails and mosquito larvae) while fertilizing fish food plankton"
  },
  {
    animal: "Aquaculture Polyculture Fish",
    count: "1,200 Fingerlings",
    housing: "280,000-liter freshwater farm pond with bio-filtration reed bed and solar aerator",
    dailyFeed: "Plankton from duck manure, duckweed, farm-made fermented rice bran mash",
    dailyOutputs: "400 to 500 kg fresh harvestable fish annually",
    familyUsage: "8-10 kg fresh fish weekly for the family table (exceptional omega-3 and lean protein)"
  },
  {
    animal: "Honeybees (Apis cerana indica)",
    count: "4 Colonies (Apiary Hives)",
    housing: "Termite/ant-proof elevated stands along flowering food forest and spice border",
    dailyFeed: "Forages nectar and pollen across all 70 cents of blooming trees, herbs, and crops",
    dailyOutputs: "30-45 kg raw multi-flora unprocessed honey per year + pure beeswax",
    familyUsage: "Daily raw honey for family immunity, natural sweetener, beeswax for wood polish and lip balms; critical cross-pollination"
  }
];

export const NUTRITION_BALANCE = {
  familyMembers: 6,
  annualRequirements: {
    calories: 4818000, // kcal (13,200 kcal/day)
    protein: 131.4,    // kg (360 g/day)
    calcium: 219.0,    // kg
    vegetablesGreens: 876, // kg (400 g/day per person = 2.4 kg/day)
    fruits: 438,       // kg (200 g/day per person = 1.2 kg/day)
    milkAndDairy: 1095, // Liters (0.5 L/day per person = 3 L/day)
    eggs: 2190         // units (1 egg/person/day = 6/day)
  },
  homesteadProduction: {
    calories: 8950000,  // 185% of family requirement (complete food security)
    protein: 348.0,     // 265% of family requirement
    vegetablesGreens: 4200, // kg/year (480% - abundant fresh surplus)
    fruits: 3600,       // kg/year (820% - seasonal gluts for jams/dehydration)
    milkAndDairy: 11000,// Liters/year (1000% - generates artisan ghee & farm revenue)
    eggs: 14000,        // eggs/year (639% - daily abundance)
    freshFish: 450,     // kg/year (75 kg/person/year)
    stapleTubers: 1200, // kg/year (pure energy carbohydrates)
    pureHoney: 35,      // kg/year (100% natural sweetener needs)
    cookingGas: "1,095 m³ clean biogas/yr (100% replacement for commercial LPG cylinders)"
  },
  selfSufficiencyRating: "100% Fully Self-Sufficient + Commercial Grade Surplus"
};

export const CIRCULAR_FLOWS = [
  { from: "Dairy & Goat Barn", to: "Biogas Digester", material: "Manure & urine wash", benefit: "Generates 100% family cooking gas; eliminates odours & flies" },
  { from: "Biogas Digester", to: "Vermicompost & Drip lines", material: "Mineralized bio-slurry", benefit: "Zero chemical synthetic fertilizers needed; restores living soil biology" },
  { from: "Poultry & Duck House", to: "Fish Pond & Food Forest", material: "Poultry droppings & duck manure", benefit: "Sparks natural fish plankton food bloom; enriches heavy tree feeders" },
  { from: "Aquaculture Pond", to: "Polyhouse & Vegetables", material: "Nitrogen-rich pond water (aquaponics effect)", benefit: "Doubles vegetable growth rates through nutrient-dense organic pond water" },
  { from: "Living Green Wall (Gliricidia/Subabul)", to: "Cows & Goats", material: "High-protein tree forage (20 kg/day)", benefit: "Free organic livestock feed cuts purchased feed expenses by 70%" },
  { from: "Family Day Cottage", to: "Banana Circles", material: "Filtered kitchen & shower greywater", benefit: "Zero wastewater discharge; grows 450 kg heavy-feeding bananas and papayas" },
  { from: "10 kWp Solar Microgrid", to: "All Machinery & Pumps", material: "Clean solar electricity", benefit: "Zero fuel bills for deep well pumping, cold storage, workshop & processing" }
];

export function structureById(id) {
  return STRUCTURES.find(s => s.id === id);
}

export function zoneById(id) {
  return ZONES.find(z => z.id === id);
}

export function inside(x, y, rect) {
  const [x1, y1, x2, y2] = rect;
  return x >= Math.min(x1, x2) && x <= Math.max(x1, x2) &&
         y >= Math.min(y1, y2) && y <= Math.max(y1, y2);
}

export function overlap(rect1, rect2) {
  const [x1a, y1a, x2a, y2a] = rect1;
  const [x1b, y1b, x2b, y2b] = rect2;
  const xOverlap = Math.max(0, Math.min(x2a, x2b) - Math.max(x1a, x1b));
  const yOverlap = Math.max(0, Math.min(y2a, y2b) - Math.max(y1a, y1b));
  return xOverlap * yOverlap;
}
