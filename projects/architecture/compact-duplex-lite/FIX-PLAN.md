# Compact Duplex Lite: plan to fix the 46 simulation issues

The six simulations (`sim.js`, listed in [`ISSUES.md`](ISSUES.md)) found 46 issues. This plan groups them into four
milestones, one commit each on `main`, with the plan checks passing after each. Every fix goes into the plan data
(`plan.js`), so the viewer draws it and the simulations see it; at the end all six simulations run again and
`ISSUES.md` is regenerated with what is fixed and what is left.

**Choice** marks a fix that is a trade-off or a design choice, with the default picked. The budget is not re-priced
(still out of scope).

**Status:** all four milestones are built on `main`. 45 of the 46 are fixed and one is left by design (Day 3); the
simulations were run again and [`ISSUES.md`](ISSUES.md) lists both. Two changes from the plan as first written: the
blinds and fins alone left the master bedroom at about 530 W, so its bedside window became a high window and its
sitting-corner window went from 4' to 3'; and the thinnai's damp issue cleared in F2, with the splash bed.

## F1. Shade and shelter on the windows (15 issues)

Each window can carry its own sunshade depth, side fins and an outside blind; the viewer draws them and the sun and
rain simulations use them.

| Issue | Fix |
| --- | --- |
| Sun 1: master bedroom, 2.4 kW through the west windows on April afternoons | 2'-6" sunshade with 1'-6" side fins, and an outside bamboo chick blind rolled down on summer afternoons; the bedside window made a high window and the sitting-corner window 3'. **Choice:** blinds first, so the west view and winter sun stay, and only as much less glass as it took |
| Sun 2: bedroom 2, 1.7 kW, west | Same as the master bedroom |
| Sun 3: game room, west | 2'-6" sunshade with fins and an outside blind (the room is used in the evening, so the blind costs no view) |
| Sun 4: bedroom 3, west | 2'-6" sunshade with fins and an outside blind |
| Sun 5: upper lounge, south window onto the porch terrace, no sunshade | 1'-9" sunshade with a drip groove |
| Sun 6: work studio, south window onto the balcony, no sunshade | 1'-9" sunshade with a drip groove |
| Rain 4: tool store, south window | 1'-9" sunshade with a drip groove |
| Rain 5, 6: dog room, south and west grille openings | 1'-9" sunshades with drip grooves |
| Rain 7: stair's high window (above the normal sunshade line) | 1'-9" sunshade just above its head |
| Rain 8, 9: upper lounge, south and east windows onto the porch terrace | Covered by the sunshades in Sun 5 (and the east one gets its own) |
| Rain 10: upper lounge, east window onto the balcony | 1'-9" sunshade |
| Rain 11: work studio, south window onto the balcony | Covered by Sun 6 |
| Rain 12: men's bath, north window onto the studio terrace | 1'-9" sunshade |

## F2. Roof water (4 issues)

| Issue | Fix |
| --- | --- |
| Rain 1: balcony pipe hidden in the wall | Bring it out into an open chase in the sit-out corner with a removable cover and a cleaning eye at the foot |
| Rain 2: porch terrace spouts onto the tiled roof | A downpipe from the terrace outlet through a lead collar in the tiled roof, down a chase in the south wall, to a covered channel under the thinnai floor out to the kitchen garden. **Choice:** the pipe runs in a wall chase behind a removable timber cover, so the thinnai floor stays clear; the terrace has no other edge clear of the tiled roof |
| Rain 3: tiled eave drips 6" past the thinnai edge | An 18" pebble splash bed along the drip line. **Choice:** pebbles rather than an eave gutter, which would need more downpipes and clogs with leaves |
| Rain 13: an hour of heavy rain overflows the sump in about 16 minutes, no recharge pit | A first-flush valve and filter before the sump, a recharge well beside the sump for its overflow, and the last overflow to the street drain at the gate |

## F3. Air and water (10 issues)

| Issue | Fix |
| --- | --- |
| Air 1: utility has no window | An exhaust fan through the wall to the wash area's outside wall, on the light switch |
| Air 2: bedroom 3, windows on the west only | A jali ventilator over its door to the family hall, so air crosses the room to the courtyard. **Choice:** a jali over the door (some sound carries) rather than a new window on an inside wall |
| Air 3, 4: worker room and worker kitchen, one side each | A jali ventilator over the door between them, so the west window and the north window work as a pair |
| Air 5: game room, windows on the west only | A jali ventilator over its door to the upper lounge, which draws air up through the courtyard opening |
| Water 1: upstairs showers get about 0.5 bar | A small pressure pump (booster) on the upper-floor and roof lines, set to about 1.5 bar. **Choice:** a booster rather than raising the tank stand by 6' or more (taller, heavier, seen from the street) |
| Water 2, 3, 4: common bath, suite 2 bath, bedroom 3 bath wait 4.5 to 6.4 L for solar hot water | An insulated hot-water return loop from the solar heater past every bath, with a small timer pump for the morning and evening. **Choice:** a loop, so the solar heater serves the ground floor too, rather than leaving those baths on their geysers |
| Water 5: roof service-room tap at 0.27 bar | On the booster line from Water 1 |

## F4. Daily life and the long run (17 issues)

| Issue | Fix |
| --- | --- |
| Day 1: the daughter waits for bedroom 3's bath three times a day | A basin outside the bath in bedroom 3, so washing up and brushing don't need the bath, and the daughter's bath moved to 6:05 am. **Choice:** the routine change is a household habit, not a building change |
| Day 2: the mother takes the stairs 10 times a day | A washing machine and clothes lines on the studio terrace (the north-west, beside the upstairs toilets' wet wall), so the laundry stays upstairs near the studio; and she bathes first thing before going down |
| Day 3: the family hall is walked through 62 times a day | **Left by design:** the courtyard hall is meant to be the hub of the house. The walk lines between its doors are kept clear of furniture and rugs, and the red-oxide floor is re-polished along them when it dulls (added to the maintenance calendar) |
| Damp 1: work studio under the terrace garden | Planters raised on pedestals over a root-barrier membrane and a drainage mat; no soil laid straight on the slab |
| Damp 2, 11, 12: upper lounge, master bedroom and dressing room under the roof service room's wet floor | A waterproofing membrane under the service room floor turned 1' up the walls, tested with 48 hours of standing water before tiling; the same in every bath |
| Damp 3 to 10, 13: the rooms under the porch, studio and roof terraces | A membrane over every terrace slab with a screed sloped 1:100 to the outlets and coved up the parapets; plus, where the room has a west or north wall, a damp-proof course at the plinth and a 3' sloped apron outside |
| Damp 14: thinnai: eave splash and timber pillars at floor level | Cleared in F2 by the pebble splash bed; the spec adds granite bases with a DPC sheet under the pillars |

These construction details (membranes, DPC, apron, root barrier) are written into `plan.js` as a `SPEC`; the damp
simulation counts a cause as handled when its detail is in the spec, and the maintenance calendar keeps the upkeep
that keeps it working.

## After F4

All six simulations run again; `ISSUES.md` lists what is still open and, separately, everything fixed in this round
with its milestone.
