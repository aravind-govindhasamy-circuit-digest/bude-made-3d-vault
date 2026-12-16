# First Home farmhouse: plumbing, wiring and the biogas line

Generated from [services.js](services.js) by `npm run services:first-home`. Do not edit by hand: the checks fail if it is stale.

A coordinated layout for planning and costing, not a stamped drawing: the electrician and the plumber fix the final routes on site.

## Supply and the away switch

- **Supply:** three-phase 415 V from the street pole at the gate (TNEB); about 12 kW sanctioned for six ACs, two geysers, the borewell and the farm (my estimate), with the rooftop solar on net metering.
- **Solar:** 5 kW: nine 550 W panels (about 2.28 m × 1.13 m each, three to a row) in three rows on the roof of the stair room and service room, tilted to the south, which is all that roof holds beside the tank; a 5 kW hybrid inverter and a 5 kWh lithium battery in the RCC UPS room under the stair keep the lights, fans, fridge and Wi-Fi on in a power cut (sizes are my estimate).
- **Away switch:** a 4-pole 63 A isolator on the house DB marked AWAY: it cuts every house circuit but L3 (gate light, night lamp, terrace). The farm board is fed separately from the meter and is never cut, because the animals need water and light every day. The solar inverter sits before the DB, so it keeps exporting to the grid while the house is shut. So L3 stay on in the house while you are away.
- **Water:** a stop valve at the house tank's outlet; shut it when the house is locked up. The farm's tank and the troughs stay on.

## House circuits (house DB)

| Circuit | What it feeds | Points | Load | Cable | MCB |
| --- | --- | --- | --- | --- | --- |
| L1 | Lights and fans: living, pooja, dining, kitchen, store room, pantry, sit-out, portico, side veranda | 13 | 0.78 kW | 1.5 mm² | 10 A |
| L2 | Lights and fans: both bedrooms, the bedroom lobby and the common bath, its exhaust fan and night light | 10 | 0.60 kW | 1.5 mm² | 10 A |
| L3 | Kept on when away: a night lamp in the dining, the stair hall (its foot and every landing), the terrace, the stair room and service room, the yard and laundry lights | 14 | 0.84 kW | 1.5 mm² | 10 A |
| L4 | Lights and fans, first floor: the master suite, window seat, walk-in, master bath (with its exhaust fan), work space, lobby, the bedroom entry, the projector room on a dimmer, balcony | 20 | 1.20 kW | 1.5 mm² | 10 A |
| S1 | 6 A sockets: living, pooja, dining, bedrooms (two by each bed, a TV point) | 11 | 1.10 kW | 2.5 mm² | 16 A |
| S5 | 6 A sockets, first floor: both sides of the bed, the TV wall, both desks (the computers, the monitors, the PS5), the walk-in mirror, the projector and the screen console, the balcony | 13 | 1.30 kW | 2.5 mm² | 16 A |
| S6 | Projector room tea counter (kettle, coffee maker) and the master bath's hair-dryer socket | 2 | 2.00 kW | 4 mm² | 20 A |
| S7 | Kitchen appliances: the dishwasher and the microwave | 2 | 2.00 kW | 4 mm² | 20 A |
| S2 | Kitchen: 16 A for the fridge, mixie and RO, 6 A by the counter | 3 | 3.00 kW | 4 mm² | 20 A |
| S3 | Service room: 16 A for the washing machine, 6 A by the sink | 2 | 2.00 kW | 4 mm² | 20 A |
| S4 | Yard sockets: the wet grinder in the kitchen yard, a weatherproof one in the laundry court | 2 | 0.20 kW | 2.5 mm² | 16 A |
| H1 | 15 L geyser, common bath | 1 | 2.00 kW | 2.5 mm² | 16 A |
| H2 | 25 L geyser, master bath (first floor) | 1 | 2.00 kW | 2.5 mm² | 16 A |
| A1 | 1.5 t inverter split ACs, both ground-floor bedrooms | 2 | 3.00 kW | 4 mm² | 20 A |
| A2 | 2 t inverter split AC, the living room | 1 | 1.50 kW | 4 mm² | 20 A |
| A3 | 1.5 t inverter split ACs, the master suite and the work space | 2 | 3.00 kW | 4 mm² | 20 A |
| A4 | 1.5 t inverter split AC, the projector room (the lounge and the library in one) | 1 | 1.50 kW | 4 mm² | 20 A |

House: connected about 28.0 kW (the six ACs and two geysers fitted), about 16.8 kW after diversity.

## Farm circuits (farm board in the gate building's utility room)

| Circuit | What it feeds | Points | Load | Cable | MCB |
| --- | --- | --- | --- | --- | --- |
| F1 | Shed lights: cow shed, goat shed, the hen coop, the compost shed | 4 | 0.24 kW | 1.5 mm² | 10 A |
| F2 | Feed store: 16 A for the chaff cutter, a light, a 6 A socket | 3 | 1.16 kW | 4 mm² | 20 A |
| F3 | Borewell submersible pump, 1.5 HP, with a starter and a dry-run cut-out | 1 | 1.10 kW | 4 mm² | 20 A |
| F4 | Submersible sump pump to the house and shed tanks, with their float switches (its starter in the utility room) | 1 | 0.75 kW | 2.5 mm² | 16 A |
| F5 | Gate pillar light (dusk sensor), drive lights, the car and bike shed with a socket, the dog's kennel and the utility room | 7 | 0.46 kW | 1.5 mm² | 10 A |
| F6 | Worker's home and the common bathroom: lights, a fan, two sockets | 7 | 0.50 kW | 1.5 mm² | 10 A |
| F7 | Farm shop: a light, 16 A for a fridge (milk, curd and eggs), a socket by the counter | 5 | 1.28 kW | 4 mm² | 20 A |
| F8 | Farm controller: the ESP32 box and its UPS, the utility-room relay node, the coop door, the cow shed fan and misting pump, the drip valve box, two shed cameras | 8 | 0.80 kW | 2.5 mm² | 16 A |

Farm: connected about 6.3 kW, about 3.8 kW after diversity.
In all 62 light points, 12 fan points, 39 6 A and 11 16 A sockets, two earth pits.

## Wet fittings

| Fitting | Where | Cold | Hot | Drain |
| --- | --- | --- | --- | --- |
| counter | kitchen | yes | — | waste |
| basinCounter | common_bath | yes | yes, solar heater and geyser | waste |
| wc | common_bath | yes | — | soil |
| shower | common_bath | yes | yes, solar heater and geyser | waste |
| vanity | suite_bath | yes | yes, solar heater and geyser | waste |
| wc | suite_bath | yes | — | soil |
| shower | suite_bath | yes | yes, solar heater and geyser | waste |
| tub | suite_bath | yes | yes, solar heater and geyser | waste |
| counter | lounge | yes | — | waste |
| counter | service_room | yes | — | waste |
| counter | terrace | yes | — | waste |
| dishSink | kitchen_yard | yes | — | waste |
| cleanTrough | kitchen_yard | yes | — | waste |
| washArea | laundry_court | yes | — | waste |
| counter | worker_kitchen | yes | — | waste |
| wc | worker_bath | yes | — | soil |
| shower | worker_bath | yes | yes, solar heater and geyser | waste |
| basinCounter | worker_bath | yes | yes, solar heater and geyser | waste |
| wc | gate_bath | yes | — | soil |
| basinCounter | gate_bath | yes | yes, solar heater and geyser | waste |

## How the water goes round

- **In:** the borewell in the north-east corner fills the 10,000 L sump by the gate. A submersible pump in the sump lifts it to the house tank on the roof of the stair room and service room at the front and to the 1,000 L shed tank on the feed store; the gate building (the worker's home and the common bathroom) has its own 500 L tank. A capped corporation line waits at the street for a village supply.
- **House out:** all three baths drain to one soil stack outside the west wall, straight through the laundry court to the septic tank behind it and on to its soak pit. The kitchen sink, the dish sink and the cleaning trough drain to the grease trap and on to the banana circle. The washing stone drains to its own soak trench, so no soap reaches the bananas.
- **Gate building out:** the worker's WC, shower, basin and sink and the common bathroom's WC and basin drain to a small septic tank of their own by the street.
- **Farm:** the shed tank feeds the troughs (float valves) and a tap in each shed by gravity. Cow-shed wash water and dung go to the biogas plant; its slurry goes to the vermicompost beds and the fodder plot.
- **Gas:** the 1 m³ biogas plant runs a buried line to a second hob in the kitchen, with a water trap in the kitchen yard, sleeved under the side veranda. The LPG stays as the back-up.
- **Hot water:** a 200 L solar water heater on the terrace, fed from the tank above it on the front block, feeds the two geysers, which only top up on cloudy days.
- **Rain:** four downpipes take the terrace's rain, and a fifth the balcony's, to a recharge pit on the north lawn.

## Pipe and cable lengths

| System | Size | Metres |
| --- | --- | --- |
| Cold water (CPVC) | 25 mm | 17 |
| Cold water (CPVC) | 20 mm | 74 |
| Hot water: the solar heater and the geysers (CPVC) | 15 mm | 32 |
| Sump and rising main | 32 mm | 6 |
| Sump and rising main | 25 mm | 65 |
| Corporation water line | 20 mm | 6 |
| Soil, WC (uPVC SWR) | 110 mm | 33 |
| Waste: floor traps, basins, sinks | 75 mm | 5 |
| Waste: floor traps, basins, sinks | 50 mm | 87 |
| Vent stack | 75 mm | 9 |
| Rain water to the 10,000 L rain tank, its overflow to the recharge pit | 110 mm | 77 |
| Farm water: shed tank, troughs, worker's home, shop | 25 mm | 30 |
| Farm water: shed tank, troughs, worker's home, shop | 20 mm | 138 |
| Biogas line to the kitchen hob | 15 mm | 42 |
| Service cable, meter to DB (armoured) | 10 mm² | 38 |
| Service cable, meter to DB (armoured) | 6 mm² | 18 |
| Lights and fans, 1.5 mm² | 1.5 mm² | 1253 |
| 6 A sockets, 2.5 mm² | 2.5 mm² | 346 |
| 16 A power, kitchen and washer, 4 mm² | 4 mm² | 375 |
| 16 A power, kitchen and washer, 4 mm² | 2.5 mm² | 426 |
| AC circuits, 4 mm² | 4 mm² | 81 |
| Solar: the panels to the inverter, the inverter to the DB | 6 mm² | 62 |
| Geysers and the pump, 2.5 mm² | 4 mm² | 25 |
| Geysers and the pump, 2.5 mm² | 2.5 mm² | 47 |
| Earthing | — | 25 |
| Lightning protection: air terminals, roof and down conductors, earth pits | — | 83 |
| Data: cameras, Wi-Fi, TVs | 20 mm conduit | 151 |

## Assumptions

- **Pipes:** CPVC for cold and hot supply, uPVC SWR for soil, waste and vents, uPVC for rain, HDPE for the buried rising main; the biogas line is 15 mm HDPE.
- **Tanks:** 1500 L on the stair room and service room, 500 L on the feed store, 500 L on the gate building, all filled from the 10,000 L sump.
- **Borewell:** depth and yield are not known until it is drilled; the 1.5 HP pump is a common size for a village borewell, not a design.
- **Geysers and ACs:** fitted: six inverter split ACs (both bedrooms, the living, the master suite, the work space, the projector room) and two geysers. Each AC outdoor unit sits on the RCC sunshade over a window of its own room, none on the terrace or on the ground.
- **Solar:** the 5 kW size, the battery and the three-phase supply are my estimates; a local installer sizes them from the TNEB bill and the roof survey.
- **Drip lines** for the fodder plot and the kitchen garden are in the budget but not drawn. Four valves in a box on the feed store wall water them when the soil sensors say the beds are dry.
- **Farm controller:** an ESP32 in the feed store runs the tank levels and the pumps (through a relay node in the gate building's utility room), the drip valves, the coop door and the cow shed fan and mister, and sends phone alerts: a tank low or overflowing, the borewell dry, the coop door stuck, the shed too hot. Its sensors report over Wi-Fi.

