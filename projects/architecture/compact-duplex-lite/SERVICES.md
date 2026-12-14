# Compact Duplex Lite — services (plumbing and wiring)

Generated from `services.js` by `npm run services`. Do not edit by hand: change `plan.js` or `services.js` and run it again. `check-plan.mjs` fails if this file is out of date.

Open the viewer and pick **Services → Plumbing, Wiring or Both** (add **Alone** to hide the house), or add `&services=plumbing`, `&services=wiring` or `&services=both` and `&alone=1` to the viewer link.

A coordinated layout for planning and costing, following common Indian practice (NBC 2016, IS 732, IS 1172, IS 3043, IS 6044). An electrician and a plumber fix the final routes and sizes on site.

## Plumbing

| System | Size | Length |
|---|---|---|
| Cold water (CPVC) | 32 mm | 40 m |
| Cold water (CPVC) | 25 mm | 62 m |
| Cold water (CPVC) | 15 mm | 186 m |
| Cold water, boosted 1.5 bar | 25 mm | 19 m |
| Cold water, boosted 1.5 bar | 20 mm | 3 m |
| Cold water, boosted 1.5 bar | 15 mm | 31 m |
| Hot water (CPVC, insulated) | 25 mm | 20 m |
| Hot water (CPVC, insulated) | 20 mm | 18 m |
| Hot water (CPVC, insulated) | 15 mm | 43 m |
| Hot-water return loop | 15 mm | 39 m |
| Borewell, sump and rising main | 40 mm | 3 m |
| Borewell, sump and rising main | 32 mm | 71 m |
| Soil, WC and urinal (uPVC SWR) | 150 mm | 25 m |
| Soil, WC and urinal (uPVC SWR) | 110 mm | 57 m |
| Soil, WC and urinal (uPVC SWR) | 50 mm | 4 m |
| Waste, floor traps, basins, sinks | 75 mm | 60 m |
| Waste, floor traps, basins, sinks | 50 mm | 8 m |
| Waste, floor traps, basins, sinks | 40 mm | 71 m |
| Vent stacks | 75 mm | 38 m |
| Rain water to harvesting | 160 mm | 67 m |
| Rain water to harvesting | 110 mm | 100 m |
| LPG line (copper, exposed) | 12 mm | 7 m |
| Corporation water line (capped until connected) | 20 mm | 13 m |
| AC refrigerant lines (insulated copper pair) | 12 mm | 55 m |
| AC condensate drains, 20 mm PVC | 20 mm | 46 m |
| Kitchen chimney duct, 150 mm | 150 mm | 1 m |
| Drip irrigation, 16 mm LDPE on smart tap timers | 16 mm | 69 m |
| Greywater reuse: washing machines to the trees | 40 mm | 3 m |
| Greywater reuse: washing machines to the trees | 25 mm | 21 m |
| Greywater reuse: washing machines to the trees | 16 mm | 3 m |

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
| Worker bath and kitchen | shower | Worker Bath | 15 mm outdoor main | 15 mm from the geyser | 75 mm waste (floor trap) |
| Worker bath and kitchen | wc | Worker Bath | 15 mm outdoor main | — | 110 mm soil |
| Worker bath and kitchen | basinCounter | Worker Bath | 15 mm outdoor main | 15 mm from the geyser | 40 mm waste |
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
| Worker bath and kitchen | geyser | Worker Bath | 15 mm outdoor main | cold in, electric | — |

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

Incomer: 4-pole 63 A isolator + 4-pole 63 A 30 mA RCCB. Connected load 34,710 W, after diversity about 20,826 W. Phases: R 11,560 W, Y 11,600 W, B 11,550 W.

| Circuit | Phase | What it feeds | Points | Load | Breaker | Cable | Backup |
|---|---|---|---|---|---|---|---|
| G01 | Y | Lights and fans: Thinnai Verandah, Sit-out & Portico, Formal Living | 7 | 420 W (1.8 A) | 10 A MCB | 1.5 mm² | inverter |
| G02 | R | Lights and fans: Family Hall, Courtyard | 10 | 600 W (2.6 A) | 10 A MCB | 1.5 mm² | inverter |
| G03 | B | Lights and fans: Oonjal Hall, Pooja Room, Dining, Kitchen, Kitchen Yard | 10 | 600 W (2.6 A) | 10 A MCB | 1.5 mm² | inverter |
| G04 | Y | Lights and fans: Kitchen Garden, Laundry Court, Store, Utility, Wash Area, Staircase | 8 | 480 W (2.1 A) | 10 A MCB | 1.5 mm² | inverter |
| G05 | R | Lights and fans: Bedroom 2, Suite 2 Wardrobe | 9 | 540 W (2.3 A) | 10 A MCB | 1.5 mm² | inverter |
| G06 | B | Lights and fans: Suite 2 Bath, Bedroom 3, Bedroom 3 Bath | 8 | 480 W (2.1 A) | 10 A MCB | 1.5 mm² | inverter |
| G07 | R | Lights and fans: Guest Lobby, Linen Store, Common Bath, Outside Bath | 8 | 480 W (2.1 A) | 10 A MCB | 1.5 mm² | inverter |
| G08 | R | Lights and fans: outdoor motion lights | 4 | 240 W (1 A) | 10 A MCB | 1.5 mm² | inverter |
| G09 | Y | Inverter-backed sockets: homeServer, doorPhone, smartSpeaker, wifiAP, router | 5 | 500 W (2.2 A) | 16 A MCB | 2.5 mm² | inverter |
| G10 | Y | 6 A sockets: Formal Living, Family Hall, Oonjal Hall, Pooja Room | 8 | 800 W (3.5 A) | 16 A MCB | 2.5 mm² | — |
| G11 | B | 6 A sockets: Dining, Kitchen, Store, Utility, Wash Area | 8 | 800 W (3.5 A) | 16 A MCB | 2.5 mm² | — |
| G12 | Y | 6 A sockets: Staircase, Bedroom 2, Suite 2 Wardrobe, Suite 2 Bath | 8 | 800 W (3.5 A) | 16 A MCB | 2.5 mm² | — |
| G13 | B | 6 A sockets: Bedroom 3, Bedroom 3 Bath, Guest Lobby, Linen Store, Common Bath | 7 | 700 W (3 A) | 16 A MCB | 2.5 mm² | — |
| G14 | B | 6 A sockets: Outside Bath, Formal Living, Family Hall | 8 | 800 W (3.5 A) | 16 A MCB | 2.5 mm² | — |
| G15 | R | 6 A sockets: Guest Lobby, Bedroom 2, Bedroom 3, Kitchen | 8 | 800 W (3.5 A) | 16 A MCB | 2.5 mm² | — |
| G16 | Y | 6 A sockets: Formal Living, Family Hall, Kitchen, Bedroom 2, Bedroom 3 | 8 | 800 W (3.5 A) | 16 A MCB | 2.5 mm² | — |
| G17 | R | 6 A sockets: Linen Store | 1 | 100 W (0.4 A) | 16 A MCB | 2.5 mm² | — |
| G18 | R | Kitchen counter 16 A: wetGrinder, mixie, microwave | 3 | 3,000 W (13 A) | 20 A MCB | 4 mm² | — |
| G19 | Y | Kitchen counter 16 A: induction, kettle, airFryer | 3 | 3,000 W (13 A) | 20 A MCB | 4 mm² | — |
| G20 | B | Fridge, Kitchen | 1 | 1,000 W (4.3 A) | 16 A MCB | 2.5 mm² | — |
| G21 | R | Washing machine, Utility | 1 | 1,000 W (4.3 A) | 16 A MCB | 2.5 mm² | — |
| G22 | Y | Washing machine, Utility | 1 | 1,000 W (4.3 A) | 16 A MCB | 2.5 mm² | — |
| G23 | B | Dishwasher, Kitchen | 1 | 1,000 W (4.3 A) | 16 A MCB | 2.5 mm² | — |
| G24 | R | 16 A sockets: chestFreezer, Store | 1 | 1,000 W (4.3 A) | 16 A MCB | 2.5 mm² | — |
| G25 | B | AC, Bedroom 2 | 1 | 1,800 W (7.8 A) | 20 A MCB | 4 mm² | — |
| G26 | R | AC, Bedroom 3 | 1 | 1,800 W (7.8 A) | 20 A MCB | 4 mm² | — |
| G27 | Y | AC, Formal Living | 1 | 1,800 W (7.8 A) | 20 A MCB | 4 mm² | — |
| G28 | B | Geyser, Suite 2 Bath | 1 | 2,000 W (8.7 A) | 16 A MCB | 2.5 mm² | — |
| G29 | B | Geyser, Bedroom 3 Bath | 1 | 2,000 W (8.7 A) | 16 A MCB | 2.5 mm² | — |
| G30 | R | Geyser, Common Bath | 1 | 2,000 W (8.7 A) | 16 A MCB | 2.5 mm² | — |
| G31 | Y | Geyser, Outside Bath | 1 | 2,000 W (8.7 A) | 16 A MCB | 2.5 mm² | — |
| G32 | B | Greywater pump, laundry court (float switch) | 1 | 370 W (1.6 A) | C-curve MCB with a motor starter | 2.5 mm² | — |

### First-floor DB (upper lounge, above the main DB)

Incomer: 4-pole 40 A MCB + 4-pole 40 A 30 mA RCCB. Connected load 17,290 W, after diversity about 10,374 W. Phases: R 5,790 W, Y 5,760 W, B 5,740 W.

| Circuit | Phase | What it feeds | Points | Load | Breaker | Cable | Backup |
|---|---|---|---|---|---|---|---|
| F01 | R | Lights and fans: Master Bedroom, Dressing & Walk-in, Master Bath, Stairwell | 7 | 420 W (1.8 A) | 10 A MCB | 1.5 mm² | inverter |
| F02 | B | Lights and fans: Upper Lounge | 9 | 540 W (2.3 A) | 10 A MCB | 1.5 mm² | inverter |
| F03 | Y | Lights and fans: Work Studio, Game & Theatre | 9 | 540 W (2.3 A) | 10 A MCB | 1.5 mm² | inverter |
| F04 | B | Lights and fans: Ladies' Bath, Men's Bath, Front Balcony, Porch Terrace, Studio Terrace, Stair Cabin | 10 | 600 W (2.6 A) | 10 A MCB | 1.5 mm² | inverter |
| F05 | Y | Lights and fans: Service Room, Open Terrace | 10 | 600 W (2.6 A) | 10 A MCB | 1.5 mm² | inverter |
| F06 | R | Lights and fans: Terrace Garden, Yoga Deck | 2 | 120 W (0.5 A) | 10 A MCB | 1.5 mm² | inverter |
| F07 | R | Inverter-backed sockets: wifiAP | 1 | 100 W (0.4 A) | 16 A MCB | 2.5 mm² | inverter |
| F08 | Y | 6 A sockets: Master Bedroom, Dressing & Walk-in, Master Bath, Stairwell | 8 | 800 W (3.5 A) | 16 A MCB | 2.5 mm² | — |
| F09 | B | 6 A sockets: Upper Lounge, Work Studio, Game & Theatre, Ladies' Bath, Men's Bath | 8 | 800 W (3.5 A) | 16 A MCB | 2.5 mm² | — |
| F10 | Y | 6 A sockets: Stair Cabin, Service Room, Master Bedroom | 7 | 700 W (3 A) | 16 A MCB | 2.5 mm² | — |
| F11 | R | 6 A sockets: Upper Lounge, Work Studio, Game & Theatre, Open Terrace, Master Bedroom | 8 | 800 W (3.5 A) | 16 A MCB | 2.5 mm² | — |
| F12 | B | 6 A sockets: Master Bedroom, Work Studio | 2 | 200 W (0.9 A) | 16 A MCB | 2.5 mm² | — |
| F13 | Y | Washing machine, Studio Terrace | 1 | 1,000 W (4.3 A) | 16 A MCB | 2.5 mm² | — |
| F14 | B | AC, Master Bedroom | 1 | 1,800 W (7.8 A) | 20 A MCB | 4 mm² | — |
| F15 | B | AC, Work Studio | 1 | 1,800 W (7.8 A) | 20 A MCB | 4 mm² | — |
| F16 | R | AC, Game & Theatre | 1 | 1,800 W (7.8 A) | 20 A MCB | 4 mm² | — |
| F17 | R | Geyser, Master Bath | 1 | 2,000 W (8.7 A) | 16 A MCB | 2.5 mm² | — |
| F18 | Y | Geyser, Ladies' Bath | 1 | 2,000 W (8.7 A) | 16 A MCB | 2.5 mm² | — |
| F19 | R | Booster pump, roof | 1 | 550 W (2.4 A) | C-curve MCB with a motor starter | 2.5 mm² | — |
| F20 | Y | Hot-loop pump (timer) | 1 | 120 W (0.5 A) | C-curve MCB with a motor starter | 2.5 mm² | — |

### Annex DB (garage)

Incomer: 4-pole 40 A MCB + 4-pole 40 A 30 mA RCCB. Connected load 21,650 W, after diversity about 12,990 W. Phases: R 7,200 W, Y 7,240 W, B 7,210 W.

| Circuit | Phase | What it feeds | Points | Load | Breaker | Cable | Backup |
|---|---|---|---|---|---|---|---|
| A01 | B | Lights and fans: Car Garage, Maker Workshop, Worker Room, Worker Kitchen | 9 | 540 W (2.3 A) | 10 A MCB | 1.5 mm² | inverter |
| A02 | Y | Lights and fans: Worker Bath, Shop · Street Window, Motor Room, Tool Store, Dog Room, Open Yard | 9 | 540 W (2.3 A) | 10 A MCB | 1.5 mm² | inverter |
| A03 | B | Lights and fans: Children's Play Area, gate pillars, outdoor motion lights | 7 | 420 W (1.8 A) | 10 A MCB | 1.5 mm² | inverter |
| A04 | Y | Inverter-backed sockets: printer3d | 1 | 100 W (0.4 A) | 16 A MCB | 2.5 mm² | inverter |
| A05 | B | 6 A sockets: Car Garage, Maker Workshop, Worker Room, Worker Kitchen | 8 | 800 W (3.5 A) | 16 A MCB | 2.5 mm² | — |
| A06 | Y | 6 A sockets: Worker Bath, Shop · Street Window, Motor Room, Tool Store, Dog Room | 8 | 800 W (3.5 A) | 16 A MCB | 2.5 mm² | — |
| A07 | Y | 6 A sockets: Maker Workshop, Motor Room | 3 | 300 W (1.3 A) | 16 A MCB | 2.5 mm² | — |
| A08 | Y | Kitchen counter 16 A: induction | 1 | 1,000 W (4.3 A) | 20 A MCB | 4 mm² | — |
| A09 | B | 16 A sockets: workbench, Maker Workshop; dustExtractor, Maker Workshop | 2 | 2,000 W (8.7 A) | 16 A MCB | 2.5 mm² | — |
| A10 | B | AC, Worker Room | 1 | 1,800 W (7.8 A) | 20 A MCB | 4 mm² | — |
| A11 | Y | Geyser, Worker Bath | 1 | 3,000 W (13 A) | 16 A MCB | 2.5 mm² | — |
| A12 | B | Sump pump to the roof tanks (started by the tank controller) | 1 | 1,100 W (4.8 A) | C-curve MCB with a motor starter | 2.5 mm² | — |
| A13 | Y | Borewell submersible pump (via starter in the motor room) | 1 | 1,500 W (6.5 A) | C-curve MCB with a motor starter | 2.5 mm² | — |
| A14 | R | EV charger, 7.2 kW | 1 | 7,200 W (31.3 A) | RCBO 32 A, 30 mA, type A | 10 mm² | — |
| A15 | B | Sliding-gate motor (with a battery backup board) | 1 | 550 W (2.4 A) | 16 A MCB | 2.5 mm² | — |

Whole house: connected 73,650 W, maximum demand about 44,190 W after diversity. Apply to TNEB for a 3-phase service of about 45 kW.

Inverter-backed circuits draw about 2,365.5 W with LED lights and BLDC fans all on, inside an assumed 10 kVA hybrid inverter.

Solar: 8.4 kWp in two strings (4 kW on the service room roof and 4.4 kW on the terrace canopy), net-metered. It makes about 38 kWh on an average day (assumed 4.5 kWh per kWp), about 1,140 kWh a month; daytime use comes from the panels first and the surplus is exported. The sanctioned load above stays the same. The 10 kWh battery runs the backed-up circuits for about 3.8 hours with all of them on at once, much longer at night with only lights, fans and Wi-Fi.

### Earthing

- **E1** at (-8, 8): main DB
- **E2** at (-8, 28): main DB
- **E3** at (14, -6): solar array, inverter and surge protectors
- **E4** at (14, 90): annex DB
- **E5** at (-6, 19.5): lightning protection, bonded to E1
- **E6** at (64, 30): lightning protection, bonded to E1

### Cable lengths

| System | Size | Length |
|---|---|---|
| Mains and sub-mains (armoured) | 16 mm² | 36 m |
| Mains and sub-mains (armoured) | 10 mm² | 15 m |
| Lighting and fans, 1.5 mm² | 1.5 mm² | 1633 m |
| 6 A sockets, 2.5 mm² | 2.5 mm² | 954 m |
| 16 A power, kitchen, washers | 4 mm² | 72 m |
| 16 A power, kitchen, washers | 2.5 mm² | 129 m |
| Air conditioners, 4 mm² | 4 mm² | 89 m |
| Geysers, pumps, EV charger | 10 mm² | 16 m |
| Geysers, pumps, EV charger | 2.5 mm² | 208 m |
| Solar DC and inverter backup | 35 mm² | 1 m |
| Solar DC and inverter backup | 6 mm² | 54 m |
| Earthing | 8 SWG | 81 m |
| Lightning protection, 25 × 3 mm copper tape | 25 mm² | 52 m |
| Data, TV, CCTV (low voltage) | — | 507 m |

## Fit-out

### Water treatment and corporation water

- Treatment: pressure sand filter, iron-removal filter and a water softener on the rising main, after the pump (sizes after a water test); the RO at the kitchen sink stays for drinking.
- Corporation water: a 20 mm line from the street at the gate to the sump, with a meter box at the boundary, capped until the supply comes.

### Air conditioners

| Room | Outdoor unit | Refrigerant pair | Drain | Drains to |
|---|---|---|---|---|
| Work Studio | wall bracket at (58.5, 32.2) | 2.1 m | 6.3 m, 20 mm | garden bed |
| Worker Room | ground stand at (-4, 80.9) | 6 m | 4.6 m, 20 mm | garden bed |
| Bedroom 3 | ground stand at (26.6, -1.1) | 7.4 m | 5.7 m, 20 mm | garden bed |
| Bedroom 2 | ground stand at (11, -1.1) | 8.2 m | 5.2 m, 20 mm | garden bed |
| Game & Theatre | wall bracket at (27, -1) | 7 m | 9 m, 20 mm | garden bed |
| Master Bedroom | wall bracket at (13.4, -1) | 7.6 m | 8 m, 20 mm | garden bed |
| Formal Living | ground stand at (58.6, 26) | 16.2 m (over 15 m: extra gas charge, or move the outdoor unit closer) | 7.4 m, 20 mm | garden bed |

Copper pairs are insulated and run in a PVC sleeve through the wall, sloping out; each drain falls all the way to its outlet.

### Light fittings

| Fitting | Count | Each | Total |
|---|---|---|---|
| LED surface downlight, 15 W, warm white | 34 | 15 W | 510 W |
| LED garden bollard, 7 W, IP65 | 23 | 7 W | 161 W |
| LED ceiling light, IP44, 12 W | 16 | 12 W | 192 W |
| LED batten, 4 ft, 20 W | 9 | 20 W | 180 W |
| LED surface panel, 1 × 1 ft, 18 W, cool white | 7 | 18 W | 126 W |
| LED wall light with a PIR motion sensor, 10 W, IP65 | 6 | 10 W | 60 W |
| LED surface light, 12 W | 5 | 12 W | 60 W |
| Amber LED step light with a PIR sensor, 1.5 W, 1' above the floor | 5 | 1.5 W | 7.5 W |
| LED ceiling light, IP54, 12 W | 4 | 12 W | 48 W |
| LED gate pillar light, 9 W, IP65 | 2 | 9 W | 18 W |

All 111 fittings together draw about 1,362.5 W. Circuits are still sized at 60 W a point, so any fitting can be swapped later.

### Windows, stair and safety

- **Windows:** all 45 glazed windows (571 sq ft) get a stainless steel insect-mesh shutter outside the glass and an MS safety grill inside it, 12 mm square bars at 4" centres.
- **Stair:** grille railings on every flight (plan.js), with lockable child gates at the foot and at the first-floor head.
- **Fire:** smoke detectors in Kitchen, Family Hall, Upper Lounge, Bedroom 2, Bedroom 3, Master Bedroom, Worker Room; an LPG detector in the kitchen; a fire blanket and an extinguisher by the kitchen door, another extinguisher at the upstairs landing.
- **Kitchen chimney:** a hood over the hob, its 150 mm duct up under the slab and out through the front wall with a cowl and a back-draught flap.
- **Worker's bath:** a 3 kW, 3 L instant geyser over the shower, fed cold from the outdoor main, hot to the shower and the basin.

### Lightning protection

- An ESE air terminal on a 2 m mast on the service room roof, above the tanks, the solar heater and the panels.
- Two down conductors of 25 × 3 mm copper tape, one down the south face and one across the roof terrace and down the north face, each with a test joint 1.5 m up.
- Two earth pits of their own (E5, E6), bonded to the main earth so the house has one earthing system (IS/IEC 62305).

## Living additions

- **Maker workshop** (the old store room, off the garage): A01 Lights and fans, A04 Inverter-backed sockets, A05 6 A sockets, A07 6 A sockets, A09 16 A sockets, all on the annex DB. The bench has a 16 A point for the soldering station and tools and a twin 6 A board; the 3D printer is on the inverter so a print survives a power cut; the dust extractor has its own 16 A point; an exhaust fan by the high window.
- **Smart home:** smart switch modules (Zigbee, with a manual fallback) behind every switch board; Home Assistant on a Jetson home server in the store, working without the internet. Smart modules behind all 42 switch boards; scenes: "Good night" (everything off but the night lights, gate shut, doors locked), "Leaving" (lights, ACs and geysers off, cameras armed), "Movie" (family hall dimmed), "Wake up" (geysers on 30 minutes before the alarm). A smart lock with a keypad and fingerprint on the main door, 6 motion lights on the outer walls (G08, A03), an automatic sliding gate on its own circuit, and the video doorbell and cameras on the same server. The server, router and Wi-Fi are on the inverter. Small ESP32 nodes do the jobs below (tank levels, leak alarms, garden watering) and report to it over Wi-Fi.
- **Water smarts:** a tank controller in the motor room (A07) starts the sump pump when the roof tanks fall to 30% and stops it at 95%; a wired probe in the sump stops it before it runs dry, and the roof tanks report by Wi-Fi. 14 leak sensors sit under the sinks, washers, dishwasher, RO unit and geysers; any of them shuts a motorised valve on the roof tank outlet and sends an alert. Three smart tap timers run 69 m of drip line: the kitchen garden at dawn, the front hedge and shrubs in the evening, and the terrace grow bags twice a day, skipped when it has rained. A three-way valve on the washers' drain sends wash water to a 200 L tank in the laundry court, and a small pump (G32) drips it under neem, mango, jamun, guava, sapota, golden shower through 27 m of buried line. Set the valve to the sewer for a bleach or nappy wash; the tank overflows to the laundry court gully.
- **Rooftop solar:** a raised steel canopy over the open terrace carries 8 more panels (550 W each), tilted about 10° south, and shades the terrace below it. With the roof array that makes 8.4 kWp on a 10 kVA 3-phase hybrid inverter, a 10 kWh LFP battery beside it in the utility, and a net meter at the gate. The canopy frame is bonded to E3.
- **Parents' comfort:** 5 amber night lights 1' above the floor, each with its own motion sensor, light the way from the parents' bed through the dressing room to their toilet (on G05 and G06, on the inverter). 2 call buttons, by the bed and by the WC, are cabled to the home server; a press rings chimes in the family hall and the upper lounge and sends a phone alert. A bench under the mango in the west garden, reached by steps off the thinnai's back end and a stepping-stone path, sits in the house's shadow in the morning and under the mango in the afternoon.
- **Terrace:** a tea corner in the solar canopy's shade with a weatherproof 6 A socket for the kettle (F11), 7 grow bags along the east parapet on drip zone 3, and the pergola seating on the terrace garden as before.

## Assumptions

- Pipes: CPVC (SDR 11) for cold and hot supply, uPVC SWR for soil, waste and vents, uPVC for rain, HDPE for the buried rising main.
- Supply branches run in wall chases 7' above each floor and drop to each tap; drains run in the plinth fill on the ground floor and in a sunken slab upstairs.
- Two-pipe drainage: soil and waste stacks are separate on the outer wall; waste enters the sewer through a gully trap, soil through an inspection chamber.
- Every bath geyser sits in series on the solar line as backup; the outside bath and the worker's bath have electric geysers only.
- Electrical design loads per point (NBC/IS 732): light 60 W, fan 60 W, 6 A socket 100 W, 16 A socket 1000 W, AC 1800 W, geyser 2000 W.
- Lighting circuits: at most 10 points and 800 W; 6 A sockets at most 8; 16 A sockets at most 2 (kitchen 3 on a 20 A, 4 mm² circuit); every AC and geyser on its own circuit.
- 3-phase 415 V, 4-wire from the street pole at the gate (TNEB); sanctioned load to be applied for from the demand below.
- Hybrid inverter assumed 10 kVA: the plan draws the unit but not its size.
- Light points: one per ~100 sq ft indoors, along each room's long side; bollards outdoors. Switch boards sit beside each room's main door.

## Repair access

- **Service shaft:** a plastered riser around the main DB on the ground floor and the first-floor DB above it, with a lockable door on each floor. The sub-main and the Cat6 and TV risers run up inside it, so a new circuit or cable upstairs needs no chasing of a finished wall.
- **Access panels:** 10, one over each wet zone's stop valve where its supply enters: Suite 2 Bath, Master Bath, Bedroom 3 Bath, Wash Area, Ladies' Bath, Common Bath, Service Room, Kitchen, Outside Bath, Worker Bath. Each is a 1' square tiled or painted hatch.
- **Cleaning eyes:** 6, one at the foot of each soil stack, and the inspection chambers below them.

### Board labels

Print each card and fix it inside the board's door. Circuit, phase, breaker, then what it feeds.

```
MDB  Main DB, ground floor (family hall, on the stair wall)
G01  Y  10 A    Lights and fans: Thinnai Verandah, Sit-out & Portico, Formal Living  [inverter]
G02  R  10 A    Lights and fans: Family Hall, Courtyard  [inverter]
G03  B  10 A    Lights and fans: Oonjal Hall, Pooja Room, Dining, Kitchen, Kitchen Yard  [inverter]
G04  Y  10 A    Lights and fans: Kitchen Garden, Laundry Court, Store, Utility, Wash Area, Staircase  [inverter]
G05  R  10 A    Lights and fans: Bedroom 2, Suite 2 Wardrobe  [inverter]
G06  B  10 A    Lights and fans: Suite 2 Bath, Bedroom 3, Bedroom 3 Bath  [inverter]
G07  R  10 A    Lights and fans: Guest Lobby, Linen Store, Common Bath, Outside Bath  [inverter]
G08  R  10 A    Lights and fans: outdoor motion lights  [inverter]
G09  Y  16 A    Inverter-backed sockets: homeServer, doorPhone, smartSpeaker, wifiAP, router  [inverter]
G10  Y  16 A    6 A sockets: Formal Living, Family Hall, Oonjal Hall, Pooja Room
G11  B  16 A    6 A sockets: Dining, Kitchen, Store, Utility, Wash Area
G12  Y  16 A    6 A sockets: Staircase, Bedroom 2, Suite 2 Wardrobe, Suite 2 Bath
G13  B  16 A    6 A sockets: Bedroom 3, Bedroom 3 Bath, Guest Lobby, Linen Store, Common Bath
G14  B  16 A    6 A sockets: Outside Bath, Formal Living, Family Hall
G15  R  16 A    6 A sockets: Guest Lobby, Bedroom 2, Bedroom 3, Kitchen
G16  Y  16 A    6 A sockets: Formal Living, Family Hall, Kitchen, Bedroom 2, Bedroom 3
G17  R  16 A    6 A sockets: Linen Store
G18  R  20 A    Kitchen counter 16 A: wetGrinder, mixie, microwave
G19  Y  20 A    Kitchen counter 16 A: induction, kettle, airFryer
G20  B  16 A    Fridge, Kitchen
G21  R  16 A    Washing machine, Utility
G22  Y  16 A    Washing machine, Utility
G23  B  16 A    Dishwasher, Kitchen
G24  R  16 A    16 A sockets: chestFreezer, Store
G25  B  20 A    AC, Bedroom 2
G26  R  20 A    AC, Bedroom 3
G27  Y  20 A    AC, Formal Living
G28  B  16 A    Geyser, Suite 2 Bath
G29  B  16 A    Geyser, Bedroom 3 Bath
G30  R  16 A    Geyser, Common Bath
G31  Y  16 A    Geyser, Outside Bath
G32  B  C-curve MCB with a motor starter  Greywater pump, laundry court (float switch)
```

```
SDB  First-floor DB (upper lounge, above the main DB)
F01  R  10 A    Lights and fans: Master Bedroom, Dressing & Walk-in, Master Bath, Stairwell  [inverter]
F02  B  10 A    Lights and fans: Upper Lounge  [inverter]
F03  Y  10 A    Lights and fans: Work Studio, Game & Theatre  [inverter]
F04  B  10 A    Lights and fans: Ladies' Bath, Men's Bath, Front Balcony, Porch Terrace, Studio Terrace, Stair Cabin  [inverter]
F05  Y  10 A    Lights and fans: Service Room, Open Terrace  [inverter]
F06  R  10 A    Lights and fans: Terrace Garden, Yoga Deck  [inverter]
F07  R  16 A    Inverter-backed sockets: wifiAP  [inverter]
F08  Y  16 A    6 A sockets: Master Bedroom, Dressing & Walk-in, Master Bath, Stairwell
F09  B  16 A    6 A sockets: Upper Lounge, Work Studio, Game & Theatre, Ladies' Bath, Men's Bath
F10  Y  16 A    6 A sockets: Stair Cabin, Service Room, Master Bedroom
F11  R  16 A    6 A sockets: Upper Lounge, Work Studio, Game & Theatre, Open Terrace, Master Bedroom
F12  B  16 A    6 A sockets: Master Bedroom, Work Studio
F13  Y  16 A    Washing machine, Studio Terrace
F14  B  20 A    AC, Master Bedroom
F15  B  20 A    AC, Work Studio
F16  R  20 A    AC, Game & Theatre
F17  R  16 A    Geyser, Master Bath
F18  Y  16 A    Geyser, Ladies' Bath
F19  R  C-curve MCB with a motor starter  Booster pump, roof
F20  Y  C-curve MCB with a motor starter  Hot-loop pump (timer)
```

```
ADB  Annex DB (garage)
A01  B  10 A    Lights and fans: Car Garage, Maker Workshop, Worker Room, Worker Kitchen  [inverter]
A02  Y  10 A    Lights and fans: Worker Bath, Shop · Street Window, Motor Room, Tool Store, Dog Room, Open Yard  [inverter]
A03  B  10 A    Lights and fans: Children's Play Area, gate pillars, outdoor motion lights  [inverter]
A04  Y  16 A    Inverter-backed sockets: printer3d  [inverter]
A05  B  16 A    6 A sockets: Car Garage, Maker Workshop, Worker Room, Worker Kitchen
A06  Y  16 A    6 A sockets: Worker Bath, Shop · Street Window, Motor Room, Tool Store, Dog Room
A07  Y  16 A    6 A sockets: Maker Workshop, Motor Room
A08  Y  20 A    Kitchen counter 16 A: induction
A09  B  16 A    16 A sockets: workbench, Maker Workshop; dustExtractor, Maker Workshop
A10  B  20 A    AC, Worker Room
A11  Y  16 A    Geyser, Worker Bath
A12  B  C-curve MCB with a motor starter  Sump pump to the roof tanks (started by the tank controller)
A13  Y  C-curve MCB with a motor starter  Borewell submersible pump (via starter in the motor room)
A14  R  RCBO 32 A, 30 mA, type A  EV charger, 7.2 kW
A15  B  16 A    Sliding-gate motor (with a battery backup board)
```

## What was missing to live there

- **Plumbing: supply, hot water, drains, vents** — now in this model: every fitting has its pipes in this model (cold, boosted, hot, soil, waste, vents).
- **Wiring: boards, circuits, cables, switches, sockets, lights** — now in this model: every room and appliance, with loads and breakers.
- **Earthing** — now in this model: four chemical earth pits for the boards and the solar; test each below 1 ohm for the main DB.
- **LPG line from the cage to the hob** — now in this model: exposed copper with valves at the cage and above the counter.
- **Data, TV and CCTV cabling** — now in this model: fibre in, Cat6 to Wi-Fi, desks, TVs and cameras, coax from the dish.
- **Inverter and solar backup wiring** — now in this model: assumed 10 kVA 3-phase hybrid inverter with a 10 kWh battery; lights, fans, router and Wi-Fi stay on in a power cut.
- **Rain-water lines to the harvesting filter** — now in this model: every downpipe to the filter, sump and recharge well.
- **Borewell water treatment** — now in this model: a treatment skid after the pump: sand filter, iron filter and softener; size it after a water test.
- **Corporation water connection** — now in this model: a 20 mm line from the street to the sump with a meter box at the boundary, capped until the supply comes.
- **AC drain pipes and copper refrigerant lines** — now in this model: every indoor unit piped to its outdoor unit, with a 20 mm drain to the garden.
- **Mosquito mesh and window grills** — now in this model: every glazed window: stainless insect mesh outside the glass, an MS grill inside it.
- **Stair safety** — now in this model: the stair already has grille railings; lockable child gates added at its foot and its head.
- **Hot water at the worker's bath** — now in this model: a 3 L instant geyser over the shower, on its own circuit.
- **Light fittings** — now in this model: a surface-mounted LED fitting at every light point, so no false ceiling is needed.
- **Kitchen chimney and its duct** — now in this model: a hood over the hob and a 150 mm duct out through the front wall with a cowl.
- **Lightning protection** — now in this model: an ESE air terminal on the service room roof, two down conductors and two earth pits bonded to the main earth.
- **Fire safety** — now in this model: smoke detectors in every bedroom, the kitchen and the halls, a fire blanket and extinguishers.
- **Septic for the worker block** — assumed here: the plan had none; a small septic tank and soak pit are assumed in the lawn south of the block.
- **False ceilings** — optional: not needed with surface fittings; add gypsum in the formal living or the family hall only if wanted.
- **Approvals and connections** — checklist: not drawings: see the checklist below.

## Approvals and connections checklist

None of these can be drawn. Rules differ by town, so check each with the local body.

- [ ] Building plan approval from the local body (corporation, municipality or panchayat, or DTCP) before work starts
- [ ] Structural stability certificate from the structural engineer
- [ ] Temporary construction power, then the permanent 3-phase service connection from TNEB, with the wiring test report signed by a licensed electrical contractor
- [ ] Net-metering approval from TNEB for the 8.4 kWp rooftop solar (both arrays), and a bi-directional meter
- [ ] Septic tank and soak pit to IS 2470, with the local body's sanitation clearance (or a sewer connection where one runs past)
- [ ] Corporation water connection when available, and any borewell registration the local body asks for
- [ ] Completion or occupancy certificate from the local body after the final inspection
- [ ] Property tax assessment, door number and address change for the electricity and water bills
