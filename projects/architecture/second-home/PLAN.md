# Second Home: the plan before the build

The brief, in the owner's words (21 Dec 2026): "our first home looks good, so let's do our second home like this it's
also a same but the layout alone change ... Total of 2 acre of land. And the all are in our first home stay, but the
home will be move towards the road so pipe and plumbing and others are will be easy and backside we got lots of agri
area todo farming. Also instead of limited live stack do a profitable business please with food forest and honey form
... Also roadways and proper gate and modern forming is needed. Plan first. ALSo it's just an example, do as per vastu.
We are still not buyes a plot so place whatever you want it's a rectangular plot. With 2 side roads."

The example they sent is a two-storey, east-facing plan posted by a builder: ground floor 1,090 sq.ft and first floor
906 sq.ft, four bedrooms, the bedrooms on the south side with their baths in a line between them, a 4' passage down the
middle, the kitchen, dining and living on the north side, a sit-out and a balcony on the east, a double-height space
over the dining and living, and an outside block holding the stair. The picture itself is kept in the project folder,
not in this repo (the repo is public and the drawing is the builder's).

This is a plan only. Nothing is modelled in 3D yet; that waits for the owner's yes. **Every size here is a first
layout, every cost, yield, price and income figure is my estimate, and the vastu points are the common rules, not a
vastu consultant's reading.** Check the costs with a local contractor, the farm figures with the KVK (farm science
centre), TNAU and the district horticulture office, and the vastu with a consultant if that matters to the family.

Drawings: [site-plan.svg](site-plan.svg) and [house-plan.svg](house-plan.svg), both drawn by
[make-svgs.py](make-svgs.py) from the numbers below.

## 1. Defaults I picked (to confirm)

| Choice | Default | Why |
| --- | --- | --- |
| Plot | 330' (east to west) × 264' (north to south) = 87,120 sq.ft, exactly 2 acres (about 100 m × 80 m) | Rectangular, as they said; long east to west so the farm sits behind the house |
| Roads | On the **north** and the **east** (a north-east corner plot) | The best corner in vastu; the east road takes the house, the north road takes the farm traffic |
| Where the house stands | In a walled home compound on the east road, a little north of the middle | Near the road for short water, drain and power runs, as they asked; the plot's north-east corner and centre stay open (section 2) |
| House | G+1, faces east, 4 bedrooms like the example, the First Home's features carried over | Their words: "the same but the layout alone change" |
| Livestock | None; the dog stays | Their words: "instead of limited live stack do a profitable business" |
| Farm business | Food forest, honey (Indian bees and stingless bees), a polyhouse, drip beds, a pack house and farm shop | Their words: "food forest and honey form" and "modern forming" |
| People | A full-time farm worker in the worker's home (the First Home's part-time caretaker grows into this) | A business farm needs someone on it every day |

All coordinates are in feet. On the site, X runs west to east and Y south to north from the plot's south-west corner.
In the house, X runs west to east and Y south to north from the house block's south-west corner, which sits at site
(226, 110).

## 2. Vastu zoning of the plot

The compromise: strict vastu puts the house in the plot's south-west, but that is 250' or more from the road, which
works against short pipes. So the house gets its own walled compound on the east road, vastu is followed inside that
compound, and the plot as a whole still keeps its north-east open and its south-west heavy. If the family wants the
strict version instead, the compound moves to the south-west corner and the pipes, power and drive get about 200'
longer each (open question 2).

| Zone | What goes there | Vastu reason |
| --- | --- | --- |
| North-east (Eesanya) | Farm pond, and in the home compound's own north-east the kinaru, thanni thotti, sump, rain tank and borewell; low plants only | North-east open, low and with water |
| North (Kubera) | North road and the farm gate, drip beds, solar pump panels (low on the ground) | North open and productive; a good gate side |
| East (Indra) | East road, the house front and its main gate | The house faces east, the gate on a good pada of the east wall |
| South-east (Agni) | Gate building (shop, common bath, worker's home), car shed, kitchen garden; the house's kitchen is in the house's south-east | Fire corner: kitchen, work, service |
| South (Yama) | Food forest canopy, timber trees on the boundary | South higher and heavier than north |
| South-west (Nairutya) | The tallest trees (teak, mahogany, melia dubia) and the densest food forest; nothing dug here (no pond, well or septic tank) | South-west the heaviest and highest |
| West (Varuna) | Food forest, the apiary, the polyhouse | West heavier than east |
| North-west (Vayavya) | Farm hub (pack house and honey room, store and tools, vermicompost, nursery); the house's septic tank in the home compound's north-west | Air corner: things that move out, stores, the septic tank |
| Centre (Brahmasthan) | A clear circle about 28' across, at (165, 132), left as an open herb clearing with no tree or building | The centre stays open |

**Gates.** Each wall is split into 9 padas (parts) from its north end for the east wall and its west end for the north
wall. The house's main gate is 16' wide at Y 150–166 on the east wall, in the Mahendra pada (the fourth from the north). The farm gate
is 16' wide at X 122–138 on the north wall, in the Bhallata pada (the fourth from the west). Both are padas the common vastu texts call good.

## 3. Site layout

See [site-plan.svg](site-plan.svg).

| Item | Where (x0, y0, x1, y1) | What |
| --- | --- | --- |
| Boundary | The whole plot | Chain-link fence on stone posts with a live fence (glyricidia, karonda, bamboo on the west) where there is no wall; timber trees every 16' along the south and west |
| Perimeter path | 8' wide inside the boundary | Walking, a fire line, a tractor turning round the farm |
| Home compound | (180, 70, 330, 190), 150' × 120', about 41 cents | 7' compound wall as in the First Home; its own north gate at X 200–212 onto the link road |
| Main gate (house) | East wall, Y 150–166 | Sliding gate on stone pillars with lamps, the First Home's street front; drive to the forecourt |
| Farm gate | North wall, X 122–138 | 16' swing gate for tractors and tempos, a camera and a light; farm traffic never passes the house |
| Main farm road | (123, 8, 137, 256), 14' wide | WBM (gravel) road from the farm gate to the south end; every farm zone opens off it |
| Link road | (137, 192, 212, 204), 12' wide | From the farm road to the home compound's north gate |
| House | Block (226, 110, 270, 142), stair tower on its west, sit-out and portico on its east | Portico front at X 285, about 45' from the east road wall |
| Forecourt and car shed | (285, 118, 310, 166) and (288, 98, 308, 116) | Paved forecourt; open tiled car and bike shed |
| Gate building | (310, 72, 330, 110) | The First Home's: farm shop with a window on the road (now selling the honey and fruit), common bath, utility room with the farm board, worker's home |
| Dog kennel | (318, 138, 330, 148) | Beside the main gate |
| Kinaru, thanni thotti, bumpset room, sump, rain tank, borewell | Home compound's north-east, kinaru centred at (318, 180) | The First Home's water group; 100' or more from the septic tank |
| Play area and lawn | (235, 152, 280, 185) | North of the house, seen from the living and the kitchen side |
| Kitchen garden | (230, 74, 290, 95) | South-east of the house, beside the kitchen yard |
| Laundry court | (190, 100, 214, 118) | Behind the house on the west, by the stair tower |
| Septic tank and soak pit | (186, 165, 206, 185) | Home compound's north-west |
| Food forest | A (12, 12, 115, 150), B (141, 12, 176, 186), C (180, 12, 318, 66); about 27,800 sq.ft, 0.64 acre | Section 6 |
| Apiary | In food forest A around (34, 128), 40 Indian bee boxes in shade | About 170' from the house and the play area, a hedge on its west side so the bees fly up and over |
| Stingless bee boxes | 20 on posts along the farm road's east edge | Stingless bees do not sting, so they can sit near paths |
| Polyhouse | (12, 155, 115, 207), 103' × 52', about 500 m² | Section 6 |
| Farm hub | Store and tools (20, 228, 45, 248), pack house and honey room (70, 228, 110, 248), vermicompost and nursery (12, 212, 55, 224) | Steel-framed sheds with block walls; the honey room with washable, food-grade surfaces |
| Drip beds | (141, 208, 225, 236), about 2,350 sq.ft | Greens, vegetables and flowers for the bees |
| Solar pump | (141, 240, 171, 252) | Panels for the farm borewell's pump |
| Farm pond | Water (245, 214, 315, 250), bund round it | About 70' × 36' × 8' deep, lined; fills from roof and road runoff and the borewell; irrigation in the dry months |

## 4. The house

See [house-plan.svg](house-plan.svg). The house faces east like the example and keeps its idea: bedrooms and baths in
a line on the south, a 4' passage through the middle, living and dining on the north, double height over the living.
What changes, for vastu: the kitchen moves to the south-east, the stair goes into a closed tower on the west (the First
Home's stair building), the pooja is in the north-east, the main door is in the north half of the east wall, and the
head of the family sleeps in the south-west on both floors.

Block 44' × 32' (wall centre-lines). Ground floor 1,408 sq.ft and first floor 1,170 sq.ft (the double-height space is
not floor), plus the stair tower 12' × 18' (216 sq.ft) on three levels: about **3,226 sq.ft built-up**, about a fifth
more than the First Home's 2,666 sq.ft. The extra comes from the fourth bedroom and the bigger rooms; the owner said
the First Home's rooms felt small (17 Dec), so no room here is under 12' × 14'.

### Ground floor

| Room | Where (x0, y0, x1, y1) | Size | Notes |
| --- | --- | --- | --- |
| Elders' bedroom | (0, 0, 13, 14) | 13' × 14' | South-west; its own bath, the First Home's elder ground bath (grab bars, no step, a seat in the shower) |
| Elders' bath | (13, 0, 20, 7) | 7' × 7' | Door from the elders' bedroom |
| Common bath | (13, 7, 20, 14) | 7' × 7' | Door from the passage; guests and bedroom 2 |
| Walk-in pantry and store | (20, 0, 29, 14) | 9' × 14' | The First Home's walk-in pantry; door from the kitchen |
| Kitchen | (29, 0, 44, 14) | 15' × 14' | South-east; the counter on the east wall so whoever cooks faces east; window to the kitchen yard |
| Passage | (0, 14, 44, 18) | 4' wide | Runs from the stair tower door at the west to the living at the east |
| Bedroom 2 | (0, 18, 13, 32) | 13' × 14' | North-west, the guest room |
| Dining | (13, 18, 27, 32) | 14' × 14' | The First Home's 5'6" table with the wall bench; opens to the living |
| Living | (27, 18, 44, 32) | 17' × 14' | North-east, double height to the first-floor roof; the main door on its east wall at Y 21–24.5 |
| Pooja | (39, 27, 44, 32) | 5' × 5' | North-east corner of the living; Athangudi floor, as in the First Home |
| Stair tower | (−12, 9, 0, 27) | 12' × 18' | The First Home's U-stair, easy for elders, turning clockwise going up; UPS bunker under the landing; the tall glass window through all floors on its north face; door from the passage |
| Sit-out | (44, 14, 52, 32) | 8' × 18' | Thinnai on both sides of the main door |
| Portico | (52, 16, 59, 30) | 7' × 14' | Steps down to the forecourt across its width |
| South veranda | (0, −5, 44, 0) | 5' wide | The First Home's side veranda, from the sit-out round to the kitchen yard and the back |
| Kitchen utility yard | (29, −13, 44, −5) | 15' × 8' | The First Home's yard: dish sink, grinding stone, gas cage, lean-to roof |

### First floor

| Room | Where | Size | Notes |
| --- | --- | --- | --- |
| Master bedroom | (0, 0, 13, 14) | 13' × 14' | South-west; bed with its head to the south wall; a full-height wardrobe and dressing wall |
| Master bath | (13, 0, 20, 7) | 7' × 7' | Over the elders' bath, on the same soil stack |
| Common bath | (13, 7, 20, 14) | 7' × 7' | Over the ground common bath; for bedrooms 3 and 4, as in the example |
| Bedroom 3 | (20, 0, 32, 14) | 12' × 14' | South, the children's room |
| Study | (32, 0, 44, 14) | 12' × 14' | The First Home's two desks and the PS5 |
| Passage and gallery | (0, 14, 44, 18) | 4' wide | Looks down into the living through a glass rail; ends at the balcony door |
| Bedroom 4 | (0, 18, 13, 32) | 13' × 14' | North-west |
| Projector room | (13, 18, 27, 32) | 14' × 14' | The First Home's open projector room with the library end |
| Open to the living | (27, 18, 44, 32) | 17' × 14' | Double height; a light, open north-east |
| Balcony | (44, 14, 52, 32) | 8' × 18' | Over the sit-out, glass rail on a kerb, as in the First Home |

### Terrace

Family terrace over the first floor with the Kerala gable pavilion. The stair tower goes on up to the terrace and
carries the First Home's service room on top, the solar panels on the service room's roof, and the overhead tanks
(west, good for tanks in vastu).

### Vastu check of the house

| Rule | Here |
| --- | --- |
| Faces east, main door in the north half of the east wall | Yes, door at Y 21–24.5 of 32 |
| Kitchen south-east, cook facing east | Yes |
| Master bedroom south-west, head to the south | Yes, on both floors (elders below, the couple above) |
| Pooja north-east | Yes |
| North-east light and open | Yes: the double-height living and the balcony |
| Stair in the south, west or south-west, never the north-east or the centre; clockwise up | West, clockwise |
| No toilet in the north-east, south-west corner or centre | The baths sit in the south-middle, between the two corners |
| Centre of the house open | The passage crosses it |
| Overhead tank south-west or west | West, on the stair tower |
| Sump and borewell north-east | Yes, in the compound's north-east |

## 5. What carries over from the First Home

Kept, as built there: the closed U-stair building with the service room and solar on top, the UPS bunker under the
landing, the tall glass window through all floors, the kinaru with the thanni thotti and bumpset room, the 10,000 L
rain tank, lightning protection, the gate building (shop, common bath, utility room, worker's home) and the dog's
kennel, the 7' compound wall (round the home compound), the portico and thinnai, the side veranda, the kitchen utility
yard and the laundry court, the bigger kitchen and the walk-in pantry, the elder ground bath, the projector room, the
two desks and the PS5, lofts in every room, ACs on the sunshades, the family terrace, the mixed Kerala, Chettinad and
modern elevation, the mixed floors by room, white walls inside with the blue band outside only, wood-grain windows, the
glass balcony rail, the same class of wiring (about 18 kW planned) and the ESP32 farm automation (extended, section 6).

Left behind: the cow, calf, goats, hens, their sheds, the feed store, the fodder plots and the biogas plant (the brief
replaces livestock with the farm business). Compost now comes from the food forest's prunings and the farm's waste
through the vermicompost unit.

## 6. The farm business

**Every figure in this section is my estimate**, picked as typical-looking numbers for Tamil Nadu plains to plan with.
They depend most on the district's rain and soil, the water from the borewell, how much flowering there is within 2–3
km (bees forage beyond the plot, so the neighbours' farms matter), and above all on selling direct. Years 1–3 earn much
less than the table, because the fruit trees take that long to bear.

### What it grows

- **Food forest (0.64 acre).** Planted in layers: mango, jackfruit, coconut on the borders and tamarind as the tall
  layer; guava, sapota, amla, jamun, lemon, custard apple and pomegranate below them; banana, papaya, moringa and curry
  leaf as the quick layer that earns from year 1; turmeric, ginger and greens on the ground; passion fruit and dragon
  fruit on poles. Mulched, on drip.
- **Honey.** 40 Indian bee (Apis cerana) boxes in the food forest and 20 stingless bee boxes along the farm road. The
  food forest, the drip beds' flowers and the boundary trees are planned to flower through the year. Honey is sold raw
  and labelled from the farm shop and to order; colonies, beeswax and weekend beekeeping workshops add to it.
- **Polyhouse (about 500 m²).** Cucumber or capsicum under a naturally ventilated polyhouse, on drip with fertigation.
  A shade-net house is the cheaper choice if the family wants less risk (open question 4).
- **Drip beds (about 2,350 sq.ft).** Greens and quick vegetables for the shop and the house, and marigold, sunflower
  and drumstick for the bees.
- **Value added.** Fruit jam and dried fruit, moringa powder, honey combos, packed in the honey room and sold at the
  gate shop and by WhatsApp orders. A food licence (FSSAI) is needed for this.
- **Timber.** Melia dubia, teak and mahogany on the south and west boundary: no yearly income, a long-term asset.

### Modern farming

Drip and fertigation over the whole farm, a solar pump on the farm borewell, the lined pond as a store, mulch and
raised beds, and the First Home's ESP32 automation grown into a farm system: soil moisture sensors in each zone driving
the drip valves, the pond and sump levels, a small weather station, polyhouse temperature and humidity with its fans
and foggers, hive scales on a few boxes to see the honey flow, and cameras on both gates. Government schemes for drip,
solar pumps and polyhouses may cut these costs; whether the family qualifies depends on the land records and the
scheme rules at the time, so ask the horticulture and agriculture offices before buying.

### What it costs to set up (my estimates, ₹ lakh)

| Item | ₹ lakh |
| --- | --- |
| Boundary chain-link and live fence, about 1,000 running ft | 2.5–4.5 |
| Farm gate on the north road | 0.8–1.5 |
| Internal roads: farm road, link road, perimeter path | 3–6 |
| Farm pond with liner | 2.5–4.5 |
| Farm borewell and a 5 HP solar pump | 4–7 |
| Drip and fertigation, filters, whole farm | 1.5–3 |
| Polyhouse, about 500 m², before any subsidy | 5–8 |
| Food forest planting (about 350 trees, banana, papaya, pits, mulch) | 1.5–3 |
| Apiary: 40 Indian bee boxes with colonies, 20 stingless bee boxes, stands, suits, extractor | 2.5–4 |
| Farm hub buildings: pack house and honey room (800 sq.ft), store and tools (500 sq.ft), steel frame and block walls | 8–12 |
| Honey room fittings: settling tank, strainers, bottling, sealer | 0.8–1.5 |
| Vermicompost unit and nursery shade | 0.8–1.5 |
| ESP32 farm automation, extended | 0.6–1.2 |
| Tools: mini tiller, brush cutter, sprayer, cart | 1–2 |
| Timber trees on the boundary | 0.3–0.6 |
| **Farm setup** | **34.8–60.3** |

The polyhouse and the farm hub can wait for year 2, which takes ₹13–20 lakh off the first year.

### What it may earn from year 4–5 (my estimates, ₹ lakh a year)

| Line | Gross |
| --- | --- |
| Indian bee honey: 40 boxes × 4–8 kg at ₹450–700 a kg sold direct | 0.7–2.2 |
| Stingless bee honey: 20 boxes × 0.3–0.5 kg at ₹2,000–3,500 a kg | 0.1–0.35 |
| Colonies and beeswax | 0.2–0.6 |
| Beekeeping workshops and farm visits | 0.4–1.5 |
| Polyhouse (cucumber or capsicum) | 2–4 |
| Food forest fruit | 1.5–4 |
| Drip beds | 0.6–1.5 |
| Value added at the shop, over selling raw | 0.5–1.5 |
| **Gross** | **6–15.7** |

| Running cost | ₹ lakh a year |
| --- | --- |
| Full-time farm worker (₹12,000–18,000 a month, with the worker's home) | 1.5–2.2 |
| Seasonal labour | 0.5–1 |
| Polyhouse inputs | 0.6–1.2 |
| Seeds, saplings, bio-inputs | 0.3–0.6 |
| Jars, labels, packing, licence, transport | 0.4–0.9 |
| Power, repairs, a fund for the polyhouse film (renewed every few years) | 0.4–0.8 |
| **Running costs** | **3.7–6.7** |

So, once the trees bear, the farm runs from about break-even in a bad year to about ₹12 lakh in a very good one; a
middle case is ₹4–6 lakh a year. Years 1–3 are about −₹2 to +₹3 lakh a year. At the middle case the ₹35–60 lakh setup
pays back in roughly 7–12 years, before any subsidy and not counting the land's own value. The biggest levers are
selling the honey and fruit direct under one farm name, and running the polyhouse well.

## 7. Rough cost of the whole thing (my estimates, land not included)

Scaled from the First Home's budget ([../first-home/BUDGET.md](../first-home/BUDGET.md)) at the same rates.

| Part | ₹ lakh |
| --- | --- |
| The house with its facade, services and fit-out (3,226 sq.ft built-up, about 1.21 × the First Home's) | 145–210 |
| Gate building and the dog's kennel | 10–14 |
| Home compound: 7' wall, main gate, car shed, paving, borewell, sump, kinaru group, septic tank, play area, rain tank | 16–26 |
| Farm setup (section 6) | 35–60 |
| Approvals and design | 1.5–3 |
| **All in** | **207.5–313** |
| **With 10% contingency** | **228–344** |

## 8. To confirm before I build the 3D model

1. **Roads on the north and east**, the house gate on the east road and the farm gate on the north road? (If the plot
   they buy has its roads elsewhere, the plan turns with them.)
2. **The house near the east road in its own compound** (short pipes, vastu inside the compound, the plot's north-east
   kept open), or the house in the plot's south-west for the strict vastu reading (about 200' longer pipes, power and
   drive)?
3. **Four bedrooms like the example** (elders' and guest below, master and children's above, a double-height living),
   or three bedrooms with a bigger master suite like the First Home's?
4. **The farm:** no animals at all, or one or two native cows only for dung for the food forest? And a polyhouse
   (more income, more risk and work) or a cheaper shade-net house?

Smaller ones, my defaults until told otherwise: a full-time farm worker in the worker's home; the shop sells the farm's
honey and fruit; the plot is 330' × 264'.

## 9. Steps after the yes

1. plan.js: the house's rooms, doors, windows, stair tower and terrace, and the site with the farm zones, in the shared
   viewer, so it can be walked like the First Home.
2. services.js and SERVICES.md: plumbing (all baths on two stacks), the farm's water (borewell, pond, drip, kinaru) and
   the wiring.
3. BUDGET.md line by line, and a check-plan script like the First Home's.
4. No 3D print or STL export (the owner's rule from 16 Dec).
