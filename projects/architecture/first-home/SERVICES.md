# First Home farmhouse: plumbing, wiring and the biogas line

Generated from [services.js](services.js) by `npm run services:first-home`. Do not edit by hand: the checks fail if it is stale.

A coordinated layout for planning and costing, not a stamped drawing: the electrician and the plumber fix the final routes on site.

## Supply and the away switch

- **Supply:** single-phase 230 V from the street pole at the gate (TNEB); about 8 kW sanctioned covers the house and the farm. Three-phase only if a bigger borewell pump is needed.
- **Away switch:** a 2-pole 40 A isolator on the house DB marked AWAY: it cuts every house circuit but L3 (gate light, night lamp, terrace). The farm board is fed separately from the meter and is never cut, because the animals need water and light every day. So L3 stay on in the house while you are away.
- **Water:** a stop valve at the house tank's outlet; shut it when the house is locked up. The farm's tank and the troughs stay on.

## House circuits (house DB)

| Circuit | What it feeds | Points | Load | Cable | MCB |
| --- | --- | --- | --- | --- | --- |
| L1 | Lights and fans: living, pooja, dining, kitchen, stair, sit-out, portico, side veranda | 12 | 0.72 kW | 1.5 mm² | 10 A |
| L2 | Lights and fans: both bedrooms and baths, the bath exhaust fan | 7 | 0.42 kW | 1.5 mm² | 10 A |
| L3 | Kept on when away: a night lamp in the dining, the terrace, stair cabin and service room, the yard and laundry lights | 6 | 0.36 kW | 1.5 mm² | 10 A |
| S1 | 6 A sockets: living, pooja, dining, bedrooms (two by each bed, a TV point) | 11 | 1.10 kW | 2.5 mm² | 16 A |
| S2 | Kitchen: 16 A for the fridge, mixie and an oven later, 6 A by the counter | 3 | 3.00 kW | 4 mm² | 20 A |
| S3 | Service room: 16 A for the washing machine, 6 A by the sink | 2 | 2.00 kW | 4 mm² | 20 A |
| S4 | Yard sockets: the wet grinder in the kitchen yard, a weatherproof one in the laundry court | 2 | 0.20 kW | 2.5 mm² | 16 A |
| H1 | Geyser point, master bath (no geyser fitted) | 1 | 2.00 kW | 2.5 mm² | 16 A |
| H2 | Geyser point, common bath (no geyser fitted) | 1 | 2.00 kW | 2.5 mm² | 16 A |
| A1 | AC points, both bedrooms (for later; piped sleeve through the wall) | 2 | 3.00 kW | 4 mm² | 20 A |

House: connected about 14.8 kW (the AC and geyser points counted as if fitted), about 8.9 kW after diversity.

## Farm circuits (farm board in the pump room)

| Circuit | What it feeds | Points | Load | Cable | MCB |
| --- | --- | --- | --- | --- | --- |
| F1 | Shed lights: cow shed, goat shed, the hen coop, the compost shed | 4 | 0.24 kW | 1.5 mm² | 10 A |
| F2 | Feed store: 16 A for the chaff cutter, a light, a 6 A socket | 3 | 1.16 kW | 4 mm² | 20 A |
| F3 | Borewell submersible pump, 1.5 HP, with a starter and a dry-run cut-out | 1 | 1.10 kW | 4 mm² | 20 A |
| F4 | Sump pump to the house and shed tanks, with their float switches | 1 | 0.75 kW | 2.5 mm² | 16 A |
| F5 | Gate pillar light (dusk sensor), drive lights, the car and bike shed with a socket, the kennel and the pump room | 7 | 0.46 kW | 1.5 mm² | 10 A |
| F6 | Worker's home: lights, a fan, two sockets | 6 | 0.44 kW | 1.5 mm² | 10 A |
| F7 | Farm shop: a light, 16 A for a fridge (milk, curd and eggs), a socket by the counter | 4 | 1.22 kW | 4 mm² | 20 A |

Farm: connected about 5.4 kW, about 3.2 kW after diversity.
In all 35 light points, 6 fan points, 18 6 A and 7 16 A sockets, two earth pits.

## Wet fittings

| Fitting | Where | Cold | Hot | Drain |
| --- | --- | --- | --- | --- |
| counter | kitchen | yes | — | waste |
| shower | master_bath | yes | yes, from the geyser point | waste |
| wc | master_bath | yes | — | soil |
| basinCounter | master_bath | yes | yes, from the geyser point | waste |
| shower | common_bath | yes | yes, from the geyser point | waste |
| wc | common_bath | yes | — | soil |
| basinCounter | common_bath | yes | yes, from the geyser point | waste |
| counter | service_room | yes | — | waste |
| dishSink | kitchen_yard | yes | — | waste |
| cleanTrough | kitchen_yard | yes | — | waste |
| washArea | laundry_court | yes | — | waste |
| counter | worker_kitchen | yes | — | waste |
| wc | worker_bath | yes | — | soil |
| shower | worker_bath | yes | yes, from the geyser point | waste |
| basinCounter | worker_bath | yes | yes, from the geyser point | waste |

## How the water goes round

- **In:** the borewell in the north-east corner fills the 10,000 L sump by the gate. The pump in the pump room lifts it to the house tank on the service room roof and to the 1,000 L shed tank on the feed store; the worker's home has its own 500 L tank. A capped corporation line waits at the street for a village supply.
- **House out:** both baths drain to one soil stack outside the west wall, straight through the laundry court to the septic tank behind it and on to its soak pit. The kitchen sink, the dish sink and the cleaning trough drain to the grease trap and on to the banana circle. The washing stone drains to its own soak trench, so no soap reaches the bananas.
- **Worker out:** the worker's WC, shower, basin and sink drain to a small septic tank of its own by the street.
- **Farm:** the shed tank feeds the troughs (float valves) and a tap in each shed by gravity. Cow-shed wash water and dung go to the biogas plant; its slurry goes to the vermicompost beds and the fodder plot.
- **Gas:** the 1 m³ biogas plant runs a buried line to a second hob in the kitchen, with a water trap in the kitchen yard, sleeved under the side veranda. The LPG stays as the back-up.
- **Rain:** four downpipes take the terrace's rain to a recharge pit on the north lawn.

## Pipe and cable lengths

| System | Size | Metres |
| --- | --- | --- |
| Cold water (CPVC) | 25 mm | 6 |
| Cold water (CPVC) | 20 mm | 69 |
| Hot water from the geyser points (CPVC) | 15 mm | 11 |
| Sump and rising main | 32 mm | 6 |
| Sump and rising main | 25 mm | 59 |
| Corporation water line | 20 mm | 6 |
| Soil, WC (uPVC SWR) | 110 mm | 20 |
| Waste: floor traps, basins, sinks | 75 mm | 5 |
| Waste: floor traps, basins, sinks | 50 mm | 39 |
| Vent stack | 75 mm | 6 |
| Rain water to the recharge pit | 110 mm | 48 |
| Farm water: shed tank, troughs, worker's home, shop | 25 mm | 30 |
| Farm water: shed tank, troughs, worker's home, shop | 20 mm | 113 |
| Biogas line to the kitchen hob | 15 mm | 41 |
| Service cable, meter to DB (armoured) | 10 mm² | 38 |
| Service cable, meter to DB (armoured) | 6 mm² | 16 |
| Lights and fans, 1.5 mm² | 1.5 mm² | 778 |
| 6 A sockets, 2.5 mm² | 2.5 mm² | 137 |
| 16 A power, kitchen and washer, 4 mm² | 4 mm² | 256 |
| AC points (for later), 4 mm² | 4 mm² | 23 |
| Geysers and the pump, 2.5 mm² | 4 mm² | 8 |
| Geysers and the pump, 2.5 mm² | 2.5 mm² | 24 |
| Earthing | — | 19 |
| Empty conduits: camera, Wi-Fi, TV | 20 mm conduit | 18 |

## Assumptions

- **Pipes:** CPVC for cold and hot supply, uPVC SWR for soil, waste and vents, uPVC for rain, HDPE for the buried rising main; the biogas line is 15 mm HDPE.
- **Tanks:** 1500 L on the service room, 500 L on the feed store, 500 L on the worker's home, all filled from the 10,000 L sump.
- **Borewell:** depth and yield are not known until it is drilled; the 1.5 HP pump is a common size for a village borewell, not a design.
- **Geysers and ACs:** only their points, cables and pipe sleeves are laid; nothing is fitted.
- **Drip lines** for the fodder plot and the kitchen garden are in the budget but not drawn.

