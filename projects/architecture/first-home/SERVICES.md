# First Home farmhouse: plumbing, wiring and the biogas line

Generated from [services.js](services.js) by `npm run services:first-home`. Do not edit by hand: the checks fail if it is stale.

A coordinated layout for planning and costing, not a stamped drawing: the electrician and the plumber fix the final routes on site.

## Supply and the away switch

- **Supply:** three-phase 415 V from the street pole at the gate (TNEB); about 18 kW sanctioned for six ACs, two geysers, the kitchen, the borewell, the kinaru pump and the farm (my estimate of the peak plus a margin; applying to TNEB is the owner's own step, through a licensed electrical contractor), with the rooftop solar on net metering.
- **Solar:** 5 kW: nine 550 W panels (about 2.28 m × 1.13 m each, three to a row) in three rows on the roof of the stair room and service room, tilted to the south, which is all that roof holds beside the tank; a 5 kW hybrid inverter and a 5 kWh lithium battery in the RCC UPS room under the stair keep the lights, fans, fridge and Wi-Fi on in a power cut (sizes are my estimate).
- **Away switch:** a 4-pole 63 A isolator on the house DB marked AWAY, with a 2-pole one on the backup section: they cut every house circuit but L3 (the stair hall, a night lamp, the terrace, the yard lights) and N1 (the network box, the cameras, the door phone). The farm board is fed separately from the meter and is never cut, because the animals need water and light every day. The solar inverter sits before the DB, so it keeps exporting to the grid while the house is shut. So L3 and N1 stay on in the house while you are away.
- **Water:** a stop valve at the house tank's outlet; shut it when the house is locked up. The farm's tank and the troughs stay on.

## Electrical layout, room by room

Every room's points as drawn in the 3D services view (Wiring). Switch boards sit by the door on the latch side; a second, two-way board sits at the far end of a long room and at each bed.

| Room | Floor | Lights | Fans | Switch boards (two-way) | 6 A | USB-C | 16 A | Fixed | Data |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Sit-out | Ground | 1 | — | switched from next door | 1 | — | — | — | 2 |
| Portico | Ground | 1 | — | switched from next door | — | — | — | — | — |
| Side Veranda | Ground | 1 | — | switched from next door | 1 | — | — | — | — |
| Living | Ground | 3 | 1 | 1 (1) | 7 | 1 | — | AC | 2 |
| Pooja | Ground | 1 | — | 1 | 1 | — | — | — | — |
| Dining | Ground | 2 | 1 | 1 (1) | 1 | 1 | — | — | 1 |
| Bedroom Lobby | Ground | 1 | — | 3 (2) | 1 | — | — | — | — |
| Kitchen | Ground | 4 | — | 2 | 6 | — | 7 | LED strips under the wall units | 1 |
| Kitchen Utility Yard | Ground | 1 | — | switched from next door | 1 | — | — | motion light | — |
| Laundry Court | Ground | 1 | — | — | 1 | — | — | motion light | — |
| Stair Hall | Ground | 4 | — | 2 (1) | 2 | — | — | — | — |
| Store Room | Ground | 1 | — | 1 | 1 | — | — | — | — |
| Pantry | Ground | 1 | — | 1 | — | — | — | — | — |
| Bedroom 1 | Ground | 2 | 1 | 2 (2) | 3 | 2 | — | AC | 1 |
| Common Bath | Ground | 2 | — | switched from next door | 1 | — | — | exhaust fan, geyser with a timer | 1 |
| Bedroom 2 | Ground | 2 | 1 | 2 (2) | 2 | 2 | — | AC | 1 |
| Master Bedroom | First | 4 | 1 | 2 (2) | 2 | 3 | — | AC | 2 |
| Window Seat | First | 1 | — | — | — | — | — | — | — |
| Walk-in Wardrobe | First | 1 | — | 2 | 2 | — | — | — | — |
| Master Bath | First | 1 | — | switched from next door | 1 | — | 1 | exhaust fan, geyser with a timer | 2 |
| Work Space | First | 2 | 1 | 1 | 8 | 2 | — | AC | 3 |
| Stair Hall | First | 3 | — | 2 (1) | 1 | — | — | — | — |
| Projector Room | First | 3 | 1 | 2 (2) | 4 | 1 | 1 | AC | 3 |
| Balcony | First | 1 | — | switched from next door | 1 | — | — | — | — |
| Stair Room | Terrace | 2 | — | 2 (1) | — | — | — | — | 1 |
| Service Room | Terrace | 2 | — | 1 | 3 | — | 1 | — | — |
| Open Terrace | Terrace | 2 | — | switched from next door | 2 | — | — | — | 1 |
| Car & Bike Shed | Ground | 2 | — | — | 1 | — | — | EV point, motion light | — |

In the house: 28 switch boards (15 of them two-way), 50 lights, 7 fans, 53 6 A sockets, 12 USB-C sockets, 10 16 A sockets, 6 AC points, 2 geysers and the EV point.

## Heights from the floor

| Point | Height to its centre |
| --- | --- |
| Switch boards, by the door on the latch side | 4'-3" |
| Bedside switch board (two-way to the door) | 2'-6" |
| General 6 A sockets, the fridge, the dishwasher | 1' |
| Bedside sockets with USB-C | 2' |
| Sofa, window seat and outdoor sockets (outdoor ones IP65) | 1'-6" |
| TV unit and AV console sockets | 1'-2" |
| Desk sockets (6" over a 2'-6" desk) | 3' |
| Kitchen counter sockets (about 1' over a 2'-10" counter), the induction hob | 3'-11" |
| TV sockets and TV data points | 4' |
| Dressing and pooja lamp sockets | 4' |
| Shaver and hair-dryer sockets in the baths (beside the mirror, far from the shower) | 4'-2" |
| Microwave, at its shelf | 4'-10" |
| RO purifier, above the sink | 5' |
| Chimney, hidden above the hood | 6'-11" |
| Gas leak detector, low (LPG sinks) | 1' |
| Washing machine, ironing | 3'-6" |
| Network box beside the DB | 5' |
| Geyser point, above the geyser | 6'-11" |
| AC point, beside the indoor unit | 7'-2" |
| EV point in the car shed | 4' |

## The house DB: how it is laid out

- **Where:** in the living room on the kitchen wall, 5' up, a 3-phase (TPN) double-door DB with about 48 ways. The network box sits beside it.
- **Incomer:** the 10 mm² armoured cable from the meter on the gate pillar, a type 2 surge arrester, then the 4-pole 63 A AWAY isolator.
- **Mains section** (three-phase, two 63 A 4-pole 30 mA RCCBs so one trip never blacks out the whole house): RCCB 1 for the ACs, the geysers and the washer; RCCB 2 for the kitchen, the 6 A sockets that are not backed up and the terrace; then an MCB for each circuit. The EV point has its own 32 A type A RCBO.
- **Backup section** (single-phase, from the hybrid inverter's output, its own 40 A 2-pole 30 mA RCCB): L1, L2, L5, L3, L4, L6, S1, S5, S6, K1, N1. L3 and N1 sit ahead of a 2-pole AWAY isolator, so they stay on when the house is locked.
- **Never on the inverter:** the ACs, the geysers, the induction hob, the microwave, the OTG, the dishwasher, the washer and the EV point. They would flatten the battery in minutes.
- **Labels:** every MCB labelled with its circuit and rooms, a printed copy of this table inside the DB door.

| Circuit | Section | Phase | What it feeds | Points | Load | Cable | MCB |
| --- | --- | --- | --- | --- | --- | --- | --- |
| L1 | backup | Y | Living, pooja, dining: lights and fans (the hall two-way from both ends); the sit-out and the portico | 9 + 3 boards | 0.5 kW | 1.5 mm² | 10 A |
| L2 | backup | Y | Kitchen (and the LED strips under its wall units), pantry, store, the UPS room, the side veranda | 8 + 5 boards | 0.5 kW | 1.5 mm² | 10 A |
| L5 | backup | Y | Both bedrooms, the bedroom lobby, the common bath (its exhaust fan and night light) | 10 + 7 boards | 0.6 kW | 1.5 mm² | 10 A |
| L3 | backup | Y | Kept on when away: a night lamp in the dining, the stair hall (its foot and every landing, two-way), the terrace light, the yard and laundry lights (motion sensing) | 10 + 3 boards | 0.6 kW | 1.5 mm² | 10 A |
| L4 | backup | Y | First floor: the master suite, window seat, walk-in, master bath (its exhaust fan), the balcony | 10 + 5 boards | 0.6 kW | 1.5 mm² | 10 A |
| L6 | backup | Y | First floor: the work space, the projector room (on a dimmer, two-way from the door and the screen end) | 7 + 3 boards | 0.4 kW | 1.5 mm² | 10 A |
| L7 | mains | Y | Terrace: the stair room, the service room, the pergola string lights | 5 + 2 boards | 0.3 kW | 1.5 mm² | 10 A |
| S1 | backup | Y | Backed up, ground floor: the living TV wall, the router, both beds' bedsides (USB-C), the sofa USB-C | 8 | 0.8 kW | 2.5 mm² | 16 A |
| S2 | mains | R | Ground floor, general: the living lamp, the dining sideboard and its corner, the pooja lamp, the lobby, the store, the stair hall, the UPS room | 8 | 0.8 kW | 2.5 mm² | 16 A |
| S3 | mains | Y | Both ground-floor bedrooms: the TVs, a dressing socket by each wardrobe, a study socket; the shaver socket in the common bath | 6 | 0.6 kW | 2.5 mm² | 16 A |
| S4 | mains | B | Outside, weatherproof (IP65): the kitchen yard, the laundry court, the sit-out, the side veranda | 4 | 0.4 kW | 2.5 mm² | 16 A |
| S5 | backup | Y | Backed up, the work space: three sockets and a USB-C at each desk (two monitors, the computer, the PS5), the printer | 9 | 0.9 kW | 2.5 mm² | 16 A |
| S6 | backup | Y | Backed up, first floor: the master bedsides (USB-C), the projector, the AV console under the screen | 5 | 0.5 kW | 2.5 mm² | 16 A |
| S7 | mains | R | First floor, general: the master TV wall, the window seat (USB-C), a lamp, the walk-in mirror and iron, the projector room sofa and reading chair, a work-space reading lamp, the balcony, the landing | 10 | 1.0 kW | 2.5 mm² | 16 A |
| S8 | mains | Y | Terrace, weatherproof (IP65): the barbecue counter, the pergola, the service room sink and iron | 4 | 0.4 kW | 2.5 mm² | 16 A |
| K1 | backup | Y | Backed up: the fridge, the RO purifier and the gas leak detector | 3 | 0.5 kW | 4 mm² | 20 A |
| K2 | mains | R | The induction hob and the chimney | 2 | 2.1 kW | 4 mm² | 20 A |
| K3 | mains | B | The microwave and the OTG or air fryer | 2 | 2.7 kW | 4 mm² | 20 A |
| K4 | mains | B | The dishwasher and a 16 A counter socket on the east counter | 2 | 2.8 kW | 4 mm² | 20 A |
| K5 | mains | R | The west counter: the wet grinder (16 A), the mixie, two more counter sockets | 4 | 1.3 kW | 4 mm² | 20 A |
| P1 | mains | B | Service room: 16 A for the washing machine, a 6 A by it | 2 | 1.1 kW | 4 mm² | 20 A |
| P2 | mains | Y | Projector room tea counter (kettle, coffee maker) and the master bath's hair-dryer socket | 2 | 2.0 kW | 4 mm² | 20 A |
| P3 | mains | B | Master bath: the shaver and toothbrush socket (IP44, with shutters) | 1 | 0.1 kW | 2.5 mm² | 16 A |
| A1 | mains | B | 2 t inverter split AC, Living | 1 | 2.2 kW | 4 mm² | 20 A |
| A2 | mains | B | 1.5 t inverter split AC, Bedroom 1 | 1 | 1.6 kW | 4 mm² | 20 A |
| A3 | mains | Y | 1.5 t inverter split AC, Bedroom 2 | 1 | 1.6 kW | 4 mm² | 20 A |
| A4 | mains | B | 1.5 t inverter split AC, Master Bedroom | 1 | 1.6 kW | 4 mm² | 20 A |
| A5 | mains | R | 1.5 t inverter split AC, Work Space | 1 | 1.6 kW | 4 mm² | 20 A |
| A6 | mains | Y | 1.5 t inverter split AC, Projector Room | 1 | 1.6 kW | 4 mm² | 20 A |
| H1 | mains | B | 15 L geyser, Common Bath (switched outside the door, with an indicator and a 20 A timer) | 1 | 2.0 kW | 2.5 mm² | 16 A |
| H2 | mains | Y | 25 L geyser, Master Bath (switched outside the door, with an indicator and a 20 A timer) | 1 | 2.0 kW | 2.5 mm² | 16 A |
| E1 | mains | R | EV-ready point in the car shed: 6 mm² buried for a 32 A wall charger later, a 16 A industrial socket (IP67) for now, on a 32 A type A RCBO | 1 | 3.3 kW | 6 mm² | 32 A RCBO, type A |
| N1 | backup | Y | Kept on when away: the network box by the DB (fibre ONT, PoE switch for the cameras, the recorder), the video door phone, the energy monitor | 3 | 0.3 kW | 2.5 mm² | 16 A |

## Load and the supply

- **House:** connected about 39.3 kW, about 13.8 kW at the evening peak (my demand factors: light 0.6, fan 0.6, exhaust 0.3, s6 0.1, s16 0.25, ac 0.6, geyser 0.5).
- **Farm:** connected about 7.2 kW, about 4.0 kW at the peak.
- **Together:** about 17.8 kW at the evening peak, within the 18 kW three-phase load planned for. Phases with that peak: R 5.9 kW, Y 6.0 kW, B 5.9 kW (the backup section on Y, the farm board on R).
- **EV:** the 3.3 kW EV point is left out of the peak: it charges after 10 PM on the charger's timer, when the ACs are the only big load. A 7.4 kW charger later needs the sanctioned load raised or a load-managed charger.
- **Sanctioned load:** plan for 18 kW three-phase (the peak plus a margin), not the 12 kW first assumed. Applying to TNEB is the owner's own step, through a licensed electrical contractor, who works the final figure and signs the test report. The 10 mm² armoured service cable and the 63 A main switch carry it (about 28 A a phase). With the kinaru pump the peak sits close to 18 kW, though it counts both well pumps and the relay node never runs them together; ask the electrician whether 20 kW is worth the small extra fee.

## The extras

- **Geyser timers:** a 20 A smart switch in place of each geyser switch outside its bath (2 in all), on a weekly schedule from the phone: half an hour before the morning baths, then off by itself.
- **Wi-Fi to the sheds:** a pair of outdoor 5 GHz radios, one on a short mast at the terrace's north-west corner (Cat6 and PoE from the network box), one on the feed store's west wall (PoE from the farm controller's box), in sight of each other. The shed cameras and the farm controller then join the home network.
- **Surge-protected strips:** plug-in, at both desks and the AV console (3), behind the surge arrester in the DB.
- **Spare conduits:** 3 empty 25 mm conduits with draw wires from the DB to a pull box on each floor and the terrace (about 38 m), for cables added later.
- **Energy monitor:** an ESP32 inside the DB with five split-core clamp sensors (R, Y, B, the solar feed, the battery feed), on N1 so it keeps logging when the house is locked; its page shows each phase, the solar and the battery on the phone over the home Wi-Fi.
- **Motion lights:** 5 flood lights with motion and dusk sensors: the kitchen yard, the laundry court, the two drive lights and the car shed. They glow low at night and go bright when someone moves.
- **Kitchen strip lights:** 2 LED strips under the wall units (24 V, with a driver), on the kitchen switch board.

## Power cuts: the inverter and the battery

- **Backed up:** L1, L2, L5, L3, L4, L6, S1, S5, S6, K1, N1: every light and fan, the fridge and the RO, the TV and the router, the bedsides, both desks, the projector room's console, the network box and the cameras.
- **How long:** an evening cut draws about 1011 W (half the lights, half the fans on BLDC motors, the fridge, the network box, one desk, one TV), so the 5 kWh battery lasts about 4 hours, longer with sun on the panels (my estimate).
- **Fans:** BLDC fans (about 35 W against 75 W) double the hours on the battery. Every fan point here assumes one.

## Earthing

- **House:** two main earth pits about 6 m apart (IS 3043), joined at the DB's earth bar; a 2.5 mm² earth wire with every circuit, 4 mm² to the ACs, geysers and the EV point; the metal of the geysers, the sinks and the tank stand bonded.
- **Farm board:** its own earth pit by the gate building. **Lightning:** two pits of its own, bonded to the house earth.
- **Test:** the electrician measures each pit (aim under 1 ohm for the house earth, as is common practice) and writes the value on the pit cover.

## What the electrician must confirm on site

- The 18 kW sanctioned load for the TNEB application, and the phase each circuit lands on.
- The geyser timers' rating (20 A, for a 2 kW heater), the clamp sensors' fitting inside the DB, and a clear line of sight for the Wi-Fi bridge once the trees grow.
- Cable sizes against the real run lengths (voltage drop), above all the buried EV and gate runs and the farm feed.
- The RCCB split, the EV charger's own protection (type A RCBO, and an open-PEN device if the charger has none), and the inverter's changeover wiring to the backup section.
- The bathroom zones (IS 732 / IEC 60364-7-701): no socket within 0.6 m of the shower, IP44 fittings in the baths, the geyser switches outside.
- Each earth pit's resistance after it is built.

## Farm circuits (farm board in the gate building's utility room)

| Circuit | What it feeds | Points | Load | Cable | MCB |
| --- | --- | --- | --- | --- | --- |
| F1 | Shed lights: cow shed, goat shed, the hen coop, the compost shed, the pumpset room | 5 | 0.30 kW | 1.5 mm² | 10 A |
| F2 | Feed store: 16 A for the chaff cutter, a light, a 6 A socket | 3 | 1.16 kW | 4 mm² | 20 A |
| F3 | Borewell submersible pump, 1.5 HP, with a starter and a dry-run cut-out | 1 | 1.10 kW | 4 mm² | 20 A |
| F4 | Submersible sump pump to the house and shed tanks, with their float switches (its starter in the utility room) | 1 | 0.75 kW | 2.5 mm² | 16 A |
| F5 | Gate pillar light (dusk sensor), drive lights and the car shed's flood light (motion sensing), the car and bike shed with a socket, the dog's kennel and the utility room | 8 | 0.52 kW | 1.5 mm² | 10 A |
| F6 | Worker's home and the common bathroom: lights, a fan, two sockets | 7 | 0.50 kW | 1.5 mm² | 10 A |
| F7 | Farm shop: a light, 16 A for a fridge (milk, curd and eggs), a socket by the counter | 5 | 1.28 kW | 4 mm² | 20 A |
| F8 | Farm controller: the ESP32 box and its UPS, the utility-room relay node, the coop door, the cow shed fan and misting pump, the drip valve box, two shed cameras | 8 | 0.80 kW | 2.5 mm² | 16 A |
| F9 | Kinaru pumpset, 1 HP, in its room by the well: its starter with a dry-run cut-out, switched by the relay node from the well and sump levels, and a manual switch for filling the thanni thotti | 1 | 0.75 kW | 2.5 mm² | 16 A |

Farm: connected about 7.2 kW, about 4.0 kW at the peak.
In all 69 light points, 9 fan points, 78 6 A and 12 16 A sockets, two earth pits.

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

- **In:** the kinaru (open well) in the fodder plot's east end fills the 10,000 L sump by the gate first, with a 1 HP pumpset in a small room between the well and the sump, which also fills a small thanni thotti (about 850 L) for washing; the borewell in the north-east corner tops the sump up when the well runs low. A submersible pump in the sump lifts it to the house tank on the roof of the stair room and service room at the front and to the 1,000 L shed tank on the feed store; the gate building (the worker's home and the common bathroom) has its own 500 L tank. A capped corporation line waits at the street for a village supply.
- **House out:** all three baths drain to one soil stack outside the west wall, straight through the laundry court to the septic tank behind it and on to its soak pit. The kitchen sink, the dish sink and the cleaning trough drain to the grease trap and on to the banana circle. The washing stone drains to its own soak trench, so no soap reaches the bananas.
- **Gate building out:** the worker's WC, shower, basin and sink and the common bathroom's WC and basin drain to a small septic tank of their own by the street.
- **Farm:** the shed tank feeds the troughs (float valves) and a tap in each shed by gravity. Cow-shed wash water and dung go to the biogas plant; its slurry goes to the vermicompost beds and the fodder plot.
- **Gas:** the 1 m³ biogas plant runs a buried line to a second hob in the kitchen, with a water trap in the kitchen yard, sleeved under the side veranda. The LPG stays as the back-up.
- **Hot water:** a 200 L solar water heater on the terrace, fed from the tank above it on the front block, feeds the two geysers, which only top up on cloudy days.
- **Rain:** four downpipes take the terrace's rain, and a fifth the balcony's, to a recharge pit on the north lawn.

## Pipe and cable lengths

| System | Size | Metres |
| --- | --- | --- |
| Cold water (CPVC) | 25 mm | 18 |
| Cold water (CPVC) | 20 mm | 76 |
| Hot water: the solar heater and the geysers (CPVC) | 15 mm | 32 |
| Sump and rising main | 40 mm | 7 |
| Sump and rising main | 32 mm | 7 |
| Sump and rising main | 25 mm | 69 |
| Corporation water line | 20 mm | 6 |
| Soil, WC (uPVC SWR) | 110 mm | 33 |
| Waste: floor traps, basins, sinks | 75 mm | 5 |
| Waste: floor traps, basins, sinks | 50 mm | 90 |
| Vent stack | 75 mm | 9 |
| Rain water to the 10,000 L rain tank, its overflow to the recharge pit | 110 mm | 79 |
| Farm water: shed tank, troughs, worker's home, shop | 25 mm | 30 |
| Farm water: shed tank, troughs, worker's home, shop | 20 mm | 138 |
| Biogas line to the kitchen hob | 15 mm | 43 |
| Service cable, meter to DB (armoured) | 10 mm² | 38 |
| Service cable, meter to DB (armoured) | 6 mm² | 18 |
| Lights and fans, 1.5 mm² | 1.5 mm² | 1677 |
| 6 A sockets, 2.5 mm² | 2.5 mm² | 792 |
| 16 A power, kitchen and washer, 4 mm² | 6 mm² | 22 |
| 16 A power, kitchen and washer, 4 mm² | 4 mm² | 459 |
| 16 A power, kitchen and washer, 4 mm² | 2.5 mm² | 426 |
| AC circuits, 4 mm² | 4 mm² | 83 |
| Solar: the panels to the inverter, the inverter to the DB | 6 mm² | 63 |
| Geysers and the pump, 2.5 mm² | 4 mm² | 25 |
| Geysers and the pump, 2.5 mm² | 2.5 mm² | 75 |
| Earthing | — | 36 |
| Lightning protection: air terminals, roof and down conductors, earth pits | — | 85 |
| Data: cameras, Wi-Fi, TVs, the desks (Cat6) | 20 mm conduit | 288 |
| Spare empty conduits, 25 mm, from the DB to each floor and the terrace, with pull boxes | 25 mm² | 38 |
| Projector room: speaker cables and the HDMI to the projector, in conduit | — | 29 |

## Assumptions

- **Pipes:** CPVC for cold and hot supply, uPVC SWR for soil, waste and vents, uPVC for rain, HDPE for the buried rising main; the biogas line is 15 mm HDPE.
- **Tanks:** 1500 L on the stair room and service room, 500 L on the feed store, 500 L on the gate building, all filled from the 10,000 L sump.
- **Borewell:** depth and yield are not known until it is drilled; the 1.5 HP pump is a common size for a village borewell, not a design.
- **Geysers and ACs:** fitted: six inverter split ACs (both bedrooms, the living, the master suite, the work space, the projector room) and two geysers. Each AC outdoor unit sits on the RCC sunshade over a window of its own room, none on the terrace or on the ground.
- **Solar:** the 5 kW size, the battery and the three-phase supply are my estimates; a local installer sizes them from the TNEB bill and the roof survey.
- **Drip lines** for the fodder plot and the kitchen garden are in the budget but not drawn. Four valves in a box on the feed store wall water them when the soil sensors say the beds are dry.
- **Farm controller:** an ESP32 in the feed store runs the tank levels and the pumps (through a relay node in the gate building's utility room), the drip valves, the coop door and the cow shed fan and mister, and sends phone alerts: a tank low or overflowing, the borewell dry, the coop door stuck, the shed too hot. Its sensors report over Wi-Fi.

