# Compact Duplex Lite — services (plumbing and wiring)

Generated from `services.js` by `npm run services`. Do not edit by hand: change `plan.js` or `services.js` and run it again. `check-plan.mjs` fails if this file is out of date.

Open the viewer and pick **Services → Plumbing, Wiring or Both** (add **Alone** to hide the house), or add `&services=plumbing`, `&services=wiring` or `&services=both` and `&alone=1` to the viewer link.

A coordinated layout for planning and costing, following common Indian practice (NBC 2016, IS 732, IS 1172, IS 3043, IS 6044). An electrician and a plumber fix the final routes and sizes on site.

## Plumbing

| System | Size | Length |
|---|---|---|
| Cold water (CPVC) | 32 mm | 40 m |
| Cold water (CPVC) | 25 mm | 62 m |
| Cold water (CPVC) | 15 mm | 180 m |
| Cold water, boosted 1.5 bar | 25 mm | 19 m |
| Cold water, boosted 1.5 bar | 20 mm | 3 m |
| Cold water, boosted 1.5 bar | 15 mm | 31 m |
| Hot water (CPVC, insulated) | 25 mm | 20 m |
| Hot water (CPVC, insulated) | 20 mm | 18 m |
| Hot water (CPVC, insulated) | 15 mm | 37 m |
| Hot-water return loop | 15 mm | 39 m |
| Borewell, sump and rising main | 40 mm | 3 m |
| Borewell, sump and rising main | 32 mm | 71 m |
| Soil, WC and urinal (uPVC SWR) | 150 mm | 25 m |
| Soil, WC and urinal (uPVC SWR) | 110 mm | 57 m |
| Soil, WC and urinal (uPVC SWR) | 50 mm | 4 m |
| Waste, floor traps, basins, sinks | 75 mm | 57 m |
| Waste, floor traps, basins, sinks | 50 mm | 8 m |
| Waste, floor traps, basins, sinks | 40 mm | 71 m |
| Vent stacks | 75 mm | 38 m |
| Rain water to harvesting | 160 mm | 67 m |
| Rain water to harvesting | 110 mm | 100 m |
| LPG line (copper, exposed) | 12 mm | 7 m |

### Fittings and what feeds them

| Zone | Fitting | Room | Supply | Hot | Drain |
|---|---|---|---|---|---|
| Kitchen and dining basin | basinCounter | Dining | 15 mm gravity | — | 40 mm waste |
| Kitchen and dining basin | counter | Kitchen | 15 mm gravity | — | 40 mm waste |
| Wash area and utility | washer | Utility | 15 mm gravity | — | 40 mm waste |
| Wash area and utility | washer | Utility | 15 mm gravity | — | 40 mm waste |
| Wash area and utility | counter | Utility | 15 mm gravity | — | 40 mm waste |
| Wash area and utility | counter | Wash Area | 15 mm gravity | — | 40 mm waste |
| Common bath | wc | Common Bath | 15 mm gravity | — | 110 mm soil |
| Common bath | shower | Common Bath | 15 mm gravity | 15 mm from the geyser | 75 mm waste (floor trap) |
| Common bath | basinCounter | Common Bath | 15 mm gravity | 15 mm from the geyser | 40 mm waste |
| Suite 2 bath | wc | Suite 2 Bath | 15 mm gravity | — | 110 mm soil |
| Suite 2 bath | shower | Suite 2 Bath | 15 mm gravity | 15 mm from the geyser | 75 mm waste (floor trap) |
| Bedroom 3 bath and basin | vanity | Bedroom 3 | 15 mm gravity | 15 mm from the geyser | 40 mm waste |
| Bedroom 3 bath and basin | shower | Bedroom 3 Bath | 15 mm gravity | 15 mm from the geyser | 75 mm waste (floor trap) |
| Bedroom 3 bath and basin | wc | Bedroom 3 Bath | 15 mm gravity | — | 110 mm soil |
| Bedroom 3 bath and basin | basinCounter | Bedroom 3 Bath | 15 mm gravity | 15 mm from the geyser | 40 mm waste |
| Outside bath | shower | Outside Bath | 15 mm outdoor main | 15 mm from the geyser | 75 mm waste (floor trap) |
| Outside bath | wc | Outside Bath | 15 mm outdoor main | — | 110 mm soil |
| Outside bath | basinCounter | Outside Bath | 15 mm outdoor main | 15 mm from the geyser | 40 mm waste |
| Kitchen yard | dishSink | Kitchen Yard | 15 mm outdoor main | — | 50 mm waste |
| Kitchen yard | cleanTrough | Kitchen Yard | 15 mm outdoor main | — | 50 mm waste |
| Laundry court | washArea | Laundry Court | 15 mm outdoor main | — | 75 mm waste (floor trap) |
| Worker bath and kitchen | counter | Worker Kitchen | 15 mm outdoor main | — | 40 mm waste |
| Worker bath and kitchen | shower | Worker Bath | 15 mm outdoor main | — | 75 mm waste (floor trap) |
| Worker bath and kitchen | wc | Worker Bath | 15 mm outdoor main | — | 110 mm soil |
| Worker bath and kitchen | basinCounter | Worker Bath | 15 mm outdoor main | — | 40 mm waste |
| Master bath | wc | Master Bath | 15 mm boosted | — | 110 mm soil |
| Master bath | tub | Master Bath | 15 mm boosted | 15 mm from the geyser | 40 mm waste |
| Master bath | shower | Master Bath | 15 mm boosted | 15 mm from the geyser | 75 mm waste (floor trap) |
| Ladies' and men's baths | wc | Ladies' Bath | 15 mm boosted | — | 110 mm soil |
| Ladies' and men's baths | shower | Ladies' Bath | 15 mm boosted | 15 mm from the geyser | 75 mm waste (floor trap) |
| Ladies' and men's baths | urinal | Men's Bath | 15 mm boosted | — | 50 mm soil |
| Ladies' and men's baths | wc | Men's Bath | 15 mm boosted | — | 110 mm soil |
| Studio terrace laundry and basin | basinCounter | Studio Terrace | 15 mm boosted | — | 40 mm waste |
| Studio terrace laundry and basin | washer | Studio Terrace | 15 mm boosted | — | 40 mm waste |
| Service room wash area | washArea | Service Room | 15 mm boosted | — | 75 mm waste (floor trap) |
| Kitchen and dining basin | roPurifier | Kitchen | 15 mm gravity | — | — |
| Suite 2 bath | geyser | Suite 2 Bath | 15 mm gravity | solar line in | — |
| Bedroom 3 bath and basin | geyser | Bedroom 3 Bath | 15 mm gravity | solar line in | — |
| Common bath | geyser | Common Bath | 15 mm gravity | solar line in | — |
| Outside bath | geyser | Outside Bath | 15 mm outdoor main | cold in, electric | — |
| Master bath | geyser | Master Bath | 15 mm boosted | solar line in | — |
| Ladies' and men's baths | geyser | Ladies' Bath | 15 mm boosted | solar line in | — |
| Kitchen and dining basin | dishwasher | Kitchen | 15 mm gravity | — | 40 mm waste |

### Stacks and vents

| Zone | Stack | Vent top | Over |
|---|---|---|---|
| Suite 2 bath | soil 110 mm at (-0.6, 19.9) | 37'-11" above ground | a roof (1 m) |
| Bedroom 3 bath and basin | soil 110 mm at (33, -0.6) | 30'-6" above ground | a terrace people use (2 m) |
| Ladies' and men's baths | soil 110 mm at (39.6, -0.6) | 30'-6" above ground | a terrace people use (2 m) |
| Common bath | soil 110 mm at (55.9, -0.6) | 19'-6" above ground | a terrace people use (2 m) |
| Outside bath | soil 110 mm at (67.6, -4.35) | 16'-3½" above ground | a roof (1 m) |
| Worker bath and kitchen | soil 110 mm at (-14.9, 81.4) | 16'-3½" above ground | a roof (1 m) |

## Wiring

### Main DB, ground floor (family hall, on the stair wall)

Incomer: 4-pole 63 A isolator + 4-pole 63 A 30 mA RCCB. Connected load 33,700 W, after diversity about 20,220 W. Phases: R 11,220 W, Y 11,200 W, B 11,280 W.

| Circuit | Phase | What it feeds | Points | Load | Breaker | Cable | Backup |
|---|---|---|---|---|---|---|---|
| G01 | R | Lights and fans: Thinnai Verandah, Sit-out & Portico, Formal Living | 7 | 420 W (1.8 A) | 10 A MCB | 1.5 mm² | inverter |
| G02 | R | Lights and fans: Family Hall, Courtyard | 10 | 600 W (2.6 A) | 10 A MCB | 1.5 mm² | inverter |
| G03 | B | Lights and fans: Oonjal Hall, Pooja Room, Dining, Kitchen, Kitchen Yard | 10 | 600 W (2.6 A) | 10 A MCB | 1.5 mm² | inverter |
| G04 | B | Lights and fans: Kitchen Garden, Laundry Court, Store, Utility, Wash Area, Staircase | 8 | 480 W (2.1 A) | 10 A MCB | 1.5 mm² | inverter |
| G05 | R | Lights and fans: Bedroom 2, Suite 2 Wardrobe, Suite 2 Bath, Bedroom 3 | 10 | 600 W (2.6 A) | 10 A MCB | 1.5 mm² | inverter |
| G06 | Y | Lights and fans: Bedroom 3 Bath, Guest Lobby, Linen Store, Common Bath, Outside Bath | 10 | 600 W (2.6 A) | 10 A MCB | 1.5 mm² | inverter |
| G07 | Y | Inverter-backed sockets: doorPhone, smartSpeaker, wifiAP, router | 4 | 400 W (1.7 A) | 16 A MCB | 2.5 mm² | inverter |
| G08 | Y | 6 A sockets: Formal Living, Family Hall, Oonjal Hall, Pooja Room | 8 | 800 W (3.5 A) | 16 A MCB | 2.5 mm² | — |
| G09 | B | 6 A sockets: Dining, Kitchen, Store, Utility, Wash Area | 8 | 800 W (3.5 A) | 16 A MCB | 2.5 mm² | — |
| G10 | Y | 6 A sockets: Staircase, Bedroom 2, Suite 2 Wardrobe, Suite 2 Bath | 8 | 800 W (3.5 A) | 16 A MCB | 2.5 mm² | — |
| G11 | B | 6 A sockets: Bedroom 3, Bedroom 3 Bath, Guest Lobby, Linen Store, Common Bath | 7 | 700 W (3 A) | 16 A MCB | 2.5 mm² | — |
| G12 | B | 6 A sockets: Outside Bath, Formal Living, Family Hall | 8 | 800 W (3.5 A) | 16 A MCB | 2.5 mm² | — |
| G13 | R | 6 A sockets: Guest Lobby, Bedroom 2, Bedroom 3, Kitchen | 8 | 800 W (3.5 A) | 16 A MCB | 2.5 mm² | — |
| G14 | Y | 6 A sockets: Formal Living, Family Hall, Kitchen, Bedroom 2, Bedroom 3 | 8 | 800 W (3.5 A) | 16 A MCB | 2.5 mm² | — |
| G15 | B | 6 A sockets: Linen Store | 1 | 100 W (0.4 A) | 16 A MCB | 2.5 mm² | — |
| G16 | R | Kitchen counter 16 A: wetGrinder, mixie, microwave | 3 | 3,000 W (13 A) | 20 A MCB | 4 mm² | — |
| G17 | Y | Kitchen counter 16 A: induction, kettle, airFryer | 3 | 3,000 W (13 A) | 20 A MCB | 4 mm² | — |
| G18 | B | Fridge, Kitchen | 1 | 1,000 W (4.3 A) | 16 A MCB | 2.5 mm² | — |
| G19 | R | Washing machine, Utility | 1 | 1,000 W (4.3 A) | 16 A MCB | 2.5 mm² | — |
| G20 | Y | Washing machine, Utility | 1 | 1,000 W (4.3 A) | 16 A MCB | 2.5 mm² | — |
| G21 | B | Dishwasher, Kitchen | 1 | 1,000 W (4.3 A) | 16 A MCB | 2.5 mm² | — |
| G22 | R | 16 A sockets: chestFreezer, Store | 1 | 1,000 W (4.3 A) | 16 A MCB | 2.5 mm² | — |
| G23 | B | AC, Bedroom 2 | 1 | 1,800 W (7.8 A) | 20 A MCB | 4 mm² | — |
| G24 | R | AC, Bedroom 3 | 1 | 1,800 W (7.8 A) | 20 A MCB | 4 mm² | — |
| G25 | Y | AC, Formal Living | 1 | 1,800 W (7.8 A) | 20 A MCB | 4 mm² | — |
| G26 | B | Geyser, Suite 2 Bath | 1 | 2,000 W (8.7 A) | 16 A MCB | 2.5 mm² | — |
| G27 | B | Geyser, Bedroom 3 Bath | 1 | 2,000 W (8.7 A) | 16 A MCB | 2.5 mm² | — |
| G28 | R | Geyser, Common Bath | 1 | 2,000 W (8.7 A) | 16 A MCB | 2.5 mm² | — |
| G29 | Y | Geyser, Outside Bath | 1 | 2,000 W (8.7 A) | 16 A MCB | 2.5 mm² | — |

### First-floor DB (upper lounge, above the main DB)

Incomer: 4-pole 40 A MCB + 4-pole 40 A 30 mA RCCB. Connected load 17,190 W, after diversity about 10,314 W. Phases: R 5,690 W, Y 5,740 W, B 5,760 W.

| Circuit | Phase | What it feeds | Points | Load | Breaker | Cable | Backup |
|---|---|---|---|---|---|---|---|
| F01 | R | Lights and fans: Master Bedroom, Dressing & Walk-in, Master Bath, Stairwell | 7 | 420 W (1.8 A) | 10 A MCB | 1.5 mm² | inverter |
| F02 | B | Lights and fans: Upper Lounge | 9 | 540 W (2.3 A) | 10 A MCB | 1.5 mm² | inverter |
| F03 | Y | Lights and fans: Work Studio, Game & Theatre | 9 | 540 W (2.3 A) | 10 A MCB | 1.5 mm² | inverter |
| F04 | B | Lights and fans: Ladies' Bath, Men's Bath, Front Balcony, Porch Terrace, Studio Terrace, Stair Cabin | 10 | 600 W (2.6 A) | 10 A MCB | 1.5 mm² | inverter |
| F05 | Y | Lights and fans: Service Room, Open Terrace | 10 | 600 W (2.6 A) | 10 A MCB | 1.5 mm² | inverter |
| F06 | B | Lights and fans: Terrace Garden, Yoga Deck | 2 | 120 W (0.5 A) | 10 A MCB | 1.5 mm² | inverter |
| F07 | Y | Inverter-backed sockets: wifiAP | 1 | 100 W (0.4 A) | 16 A MCB | 2.5 mm² | inverter |
| F08 | Y | 6 A sockets: Master Bedroom, Dressing & Walk-in, Master Bath, Stairwell | 8 | 800 W (3.5 A) | 16 A MCB | 2.5 mm² | — |
| F09 | B | 6 A sockets: Upper Lounge, Work Studio, Game & Theatre, Ladies' Bath, Men's Bath | 8 | 800 W (3.5 A) | 16 A MCB | 2.5 mm² | — |
| F10 | Y | 6 A sockets: Stair Cabin, Service Room, Master Bedroom | 7 | 700 W (3 A) | 16 A MCB | 2.5 mm² | — |
| F11 | R | 6 A sockets: Upper Lounge, Work Studio, Game & Theatre, Master Bedroom | 8 | 800 W (3.5 A) | 16 A MCB | 2.5 mm² | — |
| F12 | B | 6 A sockets: Work Studio | 1 | 100 W (0.4 A) | 16 A MCB | 2.5 mm² | — |
| F13 | Y | Washing machine, Studio Terrace | 1 | 1,000 W (4.3 A) | 16 A MCB | 2.5 mm² | — |
| F14 | B | AC, Master Bedroom | 1 | 1,800 W (7.8 A) | 20 A MCB | 4 mm² | — |
| F15 | B | AC, Work Studio | 1 | 1,800 W (7.8 A) | 20 A MCB | 4 mm² | — |
| F16 | R | AC, Game & Theatre | 1 | 1,800 W (7.8 A) | 20 A MCB | 4 mm² | — |
| F17 | R | Geyser, Master Bath | 1 | 2,000 W (8.7 A) | 16 A MCB | 2.5 mm² | — |
| F18 | Y | Geyser, Ladies' Bath | 1 | 2,000 W (8.7 A) | 16 A MCB | 2.5 mm² | — |
| F19 | R | Booster pump, roof | 1 | 550 W (2.4 A) | C-curve MCB with a motor starter | 2.5 mm² | — |
| F20 | R | Hot-loop pump (timer) | 1 | 120 W (0.5 A) | C-curve MCB with a motor starter | 2.5 mm² | — |

### Annex DB (garage)

Incomer: 4-pole 40 A MCB + 4-pole 40 A 30 mA RCCB. Connected load 15,520 W, after diversity about 9,312 W. Phases: R 7,200 W, Y 4,200 W, B 4,120 W.

| Circuit | Phase | What it feeds | Points | Load | Breaker | Cable | Backup |
|---|---|---|---|---|---|---|---|
| A01 | B | Lights and fans: Car Garage, Store Room, Worker Room, Worker Kitchen, Worker Bath | 10 | 600 W (2.6 A) | 10 A MCB | 1.5 mm² | inverter |
| A02 | Y | Lights and fans: Shop · Street Window, Motor Room, Tool Store, Dog Room, Open Yard, Children's Play Area | 10 | 600 W (2.6 A) | 10 A MCB | 1.5 mm² | inverter |
| A03 | B | Lights and fans: gate pillars | 2 | 120 W (0.5 A) | 10 A MCB | 1.5 mm² | inverter |
| A04 | B | 6 A sockets: Car Garage, Store Room, Worker Room, Worker Kitchen | 8 | 800 W (3.5 A) | 16 A MCB | 2.5 mm² | — |
| A05 | Y | 6 A sockets: Worker Bath, Shop · Street Window, Motor Room, Tool Store, Dog Room | 8 | 800 W (3.5 A) | 16 A MCB | 2.5 mm² | — |
| A06 | Y | Kitchen counter 16 A: induction | 1 | 1,000 W (4.3 A) | 20 A MCB | 4 mm² | — |
| A07 | Y | AC, Worker Room | 1 | 1,800 W (7.8 A) | 20 A MCB | 4 mm² | — |
| A08 | B | Sump pump to the roof tanks | 1 | 1,100 W (4.8 A) | C-curve MCB with a motor starter | 2.5 mm² | — |
| A09 | B | Borewell submersible pump (via starter in the motor room) | 1 | 1,500 W (6.5 A) | C-curve MCB with a motor starter | 2.5 mm² | — |
| A10 | R | EV charger, 7.2 kW | 1 | 7,200 W (31.3 A) | RCBO 32 A, 30 mA, type A | 10 mm² | — |

Whole house: connected 66,410 W, maximum demand about 39,846 W after diversity. Apply to TNEB for a 3-phase service of about 40 kW.

Inverter-backed circuits draw about 2,098 W with LED lights and BLDC fans all on, inside an assumed 5 kVA hybrid inverter.

### Earthing

- **E1** at (-8, 8): main DB
- **E2** at (-8, 28): main DB
- **E3** at (14, -6): solar array, inverter and surge protectors
- **E4** at (14, 90): annex DB

### Cable lengths

| System | Size | Length |
|---|---|---|
| Mains and sub-mains (armoured) | 16 mm² | 36 m |
| Mains and sub-mains (armoured) | 10 mm² | 15 m |
| Lighting and fans, 1.5 mm² | 1.5 mm² | 1456 m |
| 6 A sockets, 2.5 mm² | 2.5 mm² | 877 m |
| 16 A power, kitchen, washers | 4 mm² | 72 m |
| 16 A power, kitchen, washers | 2.5 mm² | 85 m |
| Air conditioners, 4 mm² | 4 mm² | 89 m |
| Geysers, pumps, EV charger | 10 mm² | 16 m |
| Geysers, pumps, EV charger | 2.5 mm² | 172 m |
| Solar DC and inverter backup | 6 mm² | 40 m |
| Earthing | 8 SWG | 75 m |
| Data, TV, CCTV (low voltage) | — | 417 m |

## Assumptions

- Pipes: CPVC (SDR 11) for cold and hot supply, uPVC SWR for soil, waste and vents, uPVC for rain, HDPE for the buried rising main.
- Supply branches run in wall chases 7' above each floor and drop to each tap; drains run in the plinth fill on the ground floor and in a sunken slab upstairs.
- Two-pipe drainage: soil and waste stacks are separate on the outer wall; waste enters the sewer through a gully trap, soil through an inspection chamber.
- Every bath geyser sits in series on the solar line as backup; the outside bath has an electric geyser only.
- Electrical design loads per point (NBC/IS 732): light 60 W, fan 60 W, 6 A socket 100 W, 16 A socket 1000 W, AC 1800 W, geyser 2000 W.
- Lighting circuits: at most 10 points and 800 W; 6 A sockets at most 8; 16 A sockets at most 2 (kitchen 3 on a 20 A, 4 mm² circuit); every AC and geyser on its own circuit.
- 3-phase 415 V, 4-wire from the street pole at the gate (TNEB); sanctioned load to be applied for from the demand below.
- Hybrid inverter assumed 5 kVA: the plan draws the unit but not its size.
- Light points: one per ~100 sq ft indoors, along each room's long side; bollards outdoors. Switch boards sit beside each room's main door.

## Still missing to live there

- **Plumbing: supply, hot water, drains, vents** — now in this model: every fitting has its pipes in this model (cold, boosted, hot, soil, waste, vents).
- **Wiring: boards, circuits, cables, switches, sockets, lights** — now in this model: every room and appliance, with loads and breakers.
- **Earthing** — now in this model: four chemical earth pits; test each below 1 ohm for the main DB.
- **LPG line from the cage to the hob** — now in this model: exposed copper with valves at the cage and above the counter.
- **Data, TV and CCTV cabling** — now in this model: fibre in, Cat6 to Wi-Fi, desks, TVs and cameras, coax from the dish.
- **Inverter and solar backup wiring** — now in this model: assumed 5 kVA hybrid inverter; lights, fans, router and Wi-Fi stay on in a power cut.
- **Rain-water lines to the harvesting filter** — now in this model: every downpipe to the filter, sump and recharge well.
- **Septic for the worker block** — assumed here: the plan had none; a small septic tank and soak pit are assumed in the lawn south of the block.
- **Kitchen chimney and its duct outlet** — assumed here: a socket for it over the hob; the chimney and a 6" duct through the front wall still need drawing.
- **Hot water at the worker's bath, the dining basin and the rear terrace basin** — still open: these have cold water only; a 3 L instant geyser in the worker's bath is worth adding.
- **Borewell water treatment (iron filter or softener) and an RO for the whole house or at taps** — still open: Salem borewell water is often hard; test it before choosing.
- **Municipal water connection** — still open: the plan runs on the borewell alone; add a corporation line into the sump if one is available.
- **AC drain pipes and copper refrigerant lines** — still open: each indoor unit needs a 20 mm drain to a gully or the garden.
- **Mosquito mesh, window grills and safety grills on the stair** — still open: not in the plan.
- **False ceilings and the light fittings themselves** — still open: the model gives the points; fittings and any false ceiling are still to choose.
- **Lightning protection** — still open: optional on a two-storey house; worth it with a roof array and tanks on top.
- **Fire safety: extinguishers are in; a fire blanket in the kitchen and a smoke detector in each bedroom** — still open.
- **Approvals: building plan approval, TNEB 3-phase service, water and sewer (or septic) permission, completion certificate** — still open: none of these are drawings.
