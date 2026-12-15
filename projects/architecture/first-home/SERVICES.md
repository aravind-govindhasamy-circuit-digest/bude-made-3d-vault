# First Home: plumbing and wiring basics

Generated from [services.js](services.js) by `npm run services:first-home`. Do not edit by hand: the checks fail if it is stale.

A coordinated layout for planning and costing, not a stamped drawing: the electrician and the plumber fix the final routes on site.

## Supply and the away switch

- **Supply:** single-phase 230 V from the street pole at the gate (TNEB); a 5 kW sanctioned load is plenty for this house.
- **Away switch:** a 2-pole 40 A isolator on the DB marked AWAY: it cuts every circuit but L3 (gate light, night lamp, terrace) and P1 (tank pump with its float switch). So L3 and P1 stay on while you are away.
- **Water:** a stop valve at the tank's outlet; shut it when the house is locked up. The pump's float switch keeps the tank full without anyone there.

## Circuits

| Circuit | What it feeds | Points | Load | Cable | MCB |
| --- | --- | --- | --- | --- | --- |
| L1 | Lights and fans: living, pooja, dining, kitchen, stair, sit-out | 9 | 0.54 kW | 1.5 mm² | 10 A |
| L2 | Lights and fans: both bedrooms and baths, the bath exhaust fan | 7 | 0.42 kW | 1.5 mm² | 10 A |
| L3 | Kept on when away: gate light, a night lamp in the dining, the terrace, stair cabin and service room | 5 | 0.30 kW | 1.5 mm² | 10 A |
| S1 | 6 A sockets: living, pooja, dining, bedrooms (two by each bed, a TV point) | 11 | 1.10 kW | 2.5 mm² | 16 A |
| S2 | Kitchen: 16 A for the fridge, mixie and an oven later, 6 A by the counter | 3 | 3.00 kW | 4 mm² | 20 A |
| S3 | Service room: 16 A for the washing machine, 6 A by the sink | 2 | 2.00 kW | 4 mm² | 20 A |
| H1 | Geyser point, master bath (no geyser fitted) | 1 | 2.00 kW | 2.5 mm² | 16 A |
| H2 | Geyser point, common bath (no geyser fitted) | 1 | 2.00 kW | 2.5 mm² | 16 A |
| A1 | AC points, both bedrooms (for later; piped sleeve through the wall) | 2 | 3.00 kW | 4 mm² | 20 A |
| P1 | Sump pump with the tank float switch (kept on when away) | 1 | 0.75 kW | 2.5 mm² | 16 A |

Connected about 15.1 kW (the AC and geyser points counted as if fitted), about 9.1 kW after diversity.
16 light points, 4 fan points, 11 6 A and 5 16 A sockets, two earth pits.

## Wet fittings

| Fitting | Room | Cold | Hot | Drain |
| --- | --- | --- | --- | --- |
| counter | kitchen | yes | — | waste |
| shower | master_bath | yes | yes, from the geyser point | waste |
| wc | master_bath | yes | — | soil |
| basinCounter | master_bath | yes | yes, from the geyser point | waste |
| shower | common_bath | yes | yes, from the geyser point | waste |
| wc | common_bath | yes | — | soil |
| basinCounter | common_bath | yes | yes, from the geyser point | waste |
| washArea | yard | yes | — | waste |
| counter | service_room | yes | — | waste |

One soil stack with its vent outside the west wall behind the baths; both baths drain to it, then into the soil line along the back of the plot to the septic tank and soak pit at the north-west, the ones the outer space already has. The kitchen and the wash yard drain to the kitchen garden's grease trap and banana pit. Water comes from the sump corner: the motor room pumps from the 10,000 L sump to this house's tank. Four downpipes take the terrace's rain to a recharge pit on the north lawn.

The outbuildings (garage block, outside bath, sump corner) keep their own plumbing and wiring as the Compact Duplex Lite's services draw them; they are not counted here.

## Pipe and cable lengths

| System | Size | Metres |
| --- | --- | --- |
| Cold water (CPVC) | 25 mm | 6 |
| Cold water (CPVC) | 20 mm | 45 |
| Hot water from the geyser points (CPVC) | 15 mm | 11 |
| Sump and rising main | 25 mm | 63 |
| Corporation water line | 20 mm | 4 |
| Soil, WC (uPVC SWR) | 110 mm | 29 |
| Waste: floor traps, basins, sinks | 75 mm | 5 |
| Waste: floor traps, basins, sinks | 50 mm | 16 |
| Vent stack | 75 mm | 6 |
| Rain water to the recharge pit | 110 mm | 48 |
| Service cable, meter to DB (armoured) | 10 mm² | 38 |
| Lights and fans, 1.5 mm² | 1.5 mm² | 199 |
| 6 A sockets, 2.5 mm² | 2.5 mm² | 115 |
| 16 A power, kitchen and washer, 4 mm² | 4 mm² | 54 |
| AC points (for later), 4 mm² | 4 mm² | 23 |
| Geysers and the pump, 2.5 mm² | 2.5 mm² | 61 |
| Earthing | — | 52 |
| Empty conduits: camera, Wi-Fi, TV | 20 mm conduit | 18 |

## Assumptions

- **Pipes:** CPVC for cold and hot supply, uPVC SWR for soil, waste and vents, uPVC for rain, HDPE for the buried rising main.
- **Tank:** one 1500 L tank on the service room roof, filled from the 10,000 L sump.
- **Geysers and ACs:** only their points, cables and pipe sleeves are laid; nothing is fitted.
- **Septic tank, soak pit, sump and borewell** are the outer space's, sized for the big house; this house uses less of each.

