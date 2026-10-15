# Compact Duplex Villa — the same house, every room sized to fit

The [Duplex Villa](../duplex-villa/) brief on the same plot, with **every room kept** and each one reduced to the
smallest size that still holds its furniture with working clearances and clears the NBC 2016 minimums. The plot,
gate, outbuilding, sump corner, gardens and outside bath are unchanged. The H shape, zoning, structure and Vastu fixes
are the same. The result is 36% less carpet area and about ₹42–60 lakh less to build.

Open [`index.html`](index.html) through a local server (ES modules do not load from `file://`):

```bash
npm start            # from the repo root, then open /projects/compact-duplex-villa/
# or with VS Code Live Server: http://127.0.0.1:5500/projects/compact-duplex-villa/
```

![Compact Duplex Villa — ground floor 3D plan](assets/images/compact-duplex-villa-g-plan3d.png)

## Compact vs duplex at a glance

| | Duplex Villa | Compact Duplex | Change |
| --- | --- | --- | --- |
| Plot | 103' × 140' (0.33 acre) | same | — |
| Outbuilding, sump corner, outside bath, gardens | 925 sq.ft of outbuildings | same | — |
| House footprint (without the thinnai) | 71'-9" × 56'-9" | 58'-3" × 46'-9" | −33% |
| House carpet area, all floors | 4,651 sq.ft | **2,958 sq.ft** | **−36%** |
| House built-up area, all floors | 5,060 sq.ft | **3,285 sq.ft** | **−35%** |
| Ground covered by buildings | 4,760 sq.ft (33%) | 3,526 sq.ft (24%) | +1,234 sq.ft of garden |
| Rooms | 31 house rooms | **the same 31** | none dropped |
| Budget, standard finish | ₹1.82–2.21 Cr | **₹1.39–1.73 Cr** | **−₹42–48 L** |
| Budget, as drawn | ₹2.12–2.56 Cr | **₹1.61–1.96 Cr** | **−₹51–60 L** |

## How the rooms were sized

The duplex sized rooms generously. Here each room is sized from what it has to hold:

- **Furniture first.** The furniture the room is planned for, plus working clearances: 2' beside a bed and 2'-6" at
  its foot, 2'-6" to pull a dining chair out, a 3'-6" galley aisle, and a 2'-6" wardrobe aisle.
- **Code minimums.** The room must clear the NBC 2016 (Part 3) minimums for its type.
- **Daylight.** Window area must be at least 1/10 of the floor.
- **Checked automatically.** Every one of these numbers is tested by
  [`check-plan.mjs`](check-plan.mjs), so a later edit can't quietly shrink a room below what works.

NBC 2016 (Part 3) minimums used:

| Room type | Minimum area | Minimum width |
| --- | --- | --- |
| Habitable room | 9.5 m² (102 sq.ft) | 2.4 m (7'-10") |
| Kitchen | 5.0 m² (54 sq.ft) | 1.8 m (5'-11") |
| Bath + WC | 2.8 m² (30 sq.ft) | 1.2 m (3'-11") |
| Store | 3.0 m² (32 sq.ft) | — |
| Corridor | — | 1.0 m |

Building-wide minimums: 2.75 m room height, 450 mm plinth, 1.0 m parapet. The stair needs 0.9 m flights, 250 mm
treads and risers no higher than 190 mm.

### Ground floor (carpet 1,587 sq.ft, was 2,535)

| Room | Compact | Duplex | Sized for |
| --- | --- | --- | --- |
| Entrance Foyer | 7'-9" × 6'-4½" · 49 | 9'-6" × 7'-4½" · 70 | 3'-6" double door, jali 3'-3" inside it, 3' passages behind and beside the jali. The jali still blocks every sight line into the family hall. |
| Formal Living | 15'-6" × 13'-1½" · 203 | 22'-3" × 17'-4½" · 387 | 8' sofa, two armchairs and a round table: seats six, 4' clear path from the arch |
| Family Hall | 11'-1½" × 14'-7½" + alcoves · 251 | 13'-3" × 17'-4½" + alcoves · 348 | TV corner by the pond window (5'-6" sofa, armchair); reading nook in the alcove |
| Pooja Room | 5'-10½" × 6'-4½" · 37 | 7'-4½" × 7'-4½" · 54 | 3'-7" altar on the east wall, two lamps, space to sit facing east |
| Dining | 15'-7½" × 13'-3" · 207 | 22'-4½" × 15'-6" · 347 | 8-seater table (6'-6" × 3'-6") with 2'-6" pull-out on every side, sideboard, hand-wash basin |
| Open Kitchen | 11'-1½" × 9'-6" · 106 | 13'-4½" × 11'-6" · 154 | L-counter with the sink under the window, fridge, hob on a breakfast counter facing east |
| Closed Kitchen | 9'-1½" × 7'-10½" · 72 | 14'-4½" × 9'-4½" · 135 | Galley: 2' counters on both sides, 3'-10" aisle, hob on the east wall |
| Store | 3'-10½" × 9'-6" · 37 | 8'-4½" × 11'-6" · 96 | 9' of racks and a row of grain sacks |
| Utility & Wash | 5'-10½" × 7'-10½" · 46 | 7'-4½" × 9'-4½" · 69 | Washer, dryer, utility sink, shelves; service door clears the washer |
| Common Bath | 5'-10½" × 5'-10½" · 35 | 7'-4½" × 7'-4½" · 54 | WC, basin and a 3'-2" shower; the door swings clear of the shower glass |
| Bedroom Lobby | 12'-6" × 5'-10½" · 73 | 14'-6" × 7'-4½" · 107 | Corridor wider than 1.0 m, wash basin, shoe cabinet |
| Staircase | 10'-1½" × 10'-1½" · 103 | 11'-3" × 11'-3" · 127 | 3'-4½" flights, 10⅛" treads, 6.6" risers; same square, clockwise, open-well stair |
| Bedroom 2 | 13'-6" × 12'-0" · 162 | 16'-0" × 16'-0" · 256 | King bed with 2' each side and 6' to the TV wall; side tables, TV, reading chair |
| Suite 2 Wardrobe | 4'-9" × 20'-6" · 97 | 5'-9" × 27'-4½" · 157 | 17' of 2'-deep wardrobes and a 2'-9" aisle; full-length mirror |
| Suite 2 Bath | 13'-6" × 8'-0" · 108 | 16'-0" × 10'-10½" · 174 | Still 4 divisions: 5'-7" tub · 3' wet shower · 3' WC cubicle · 3'-11" twin-basin vanity |
| Car Porch | 19'-1½" × 18'-0" · 344 | 22'-7½" × 19'-7½" · 444 | One car with doors open and 2' to spare, plus two-wheelers; the second car is in the garage, as before |
| Thinnai · Sit-out | 4'-7½" × 46' · 213 / 21'-4½" × 5'-1½" · 110 | 5'-7½" × 56' · 315 / 24'-7½" × 5'-7½" · 139 | Bench and pillars along the whole south side / two chairs and the shoe cabinet by the main door |

### First floor (carpet 1,277 sq.ft, was 1,999)

| Room | Compact | Duplex | Sized for |
| --- | --- | --- | --- |
| Master Bedroom · Wardrobe · Bath | as suite 2 | as suite 2 | Stacked on suite 2: same walls, one wet stack |
| Linen Store · Upper Lobby | 35 · 73 | 54 · 107 | Shelving; corridor to the master suite and the porch terrace |
| OTS Courtyard | 8'-0" × 7'-7½" · 61 | 10'-0" × 9'-7½" · 96 | Tulsi maadam and a planter, open to the sky at the centre (Brahmasthan) |
| Upper Lounge | 11'-1½" × 13'-10½" + wings · 291 | 13'-3" × 15'-7½" + wings · 393 | 7' sofa facing the courtyard glass, bookshelf, study desk |
| Work Studio | 15'-7½" × 13'-1½" · 205 | 22'-4½" × 15'-4½" · 344 | North-facing desk, table for four, sofa, 8' bookshelf; still matches the game room |
| Game & Theatre | 15'-6" × 13'-1½" · 203 | 22'-3" × 17'-4½" · 387 | 4 recliners on two rows (was 6), foosball with room to play, office desk |
| Balcony · Porch Terrace · Studio Terrace | 110 · 344 · 288 | 139 · 444 · 489 | Same terraces over the sit-out, porch and kitchens |

### Roof terrace (stair cabin 94 sq.ft, was 117)

Same layout on a smaller roof:

- Solar deck: 528 sq.ft (was 815), with ≈ 5 kW of panels instead of 7.5 kW. The two rows are spaced so the front row
  doesn't shade the back row at winter noon.
- Utility deck: 302 sq.ft. Terrace garden: 223 sq.ft. Yoga deck: 223 sq.ft.

### What the compact version gives up

Nothing on the room list. These are the real differences:

- The **island** becomes a **breakfast counter** with the hob on it.
- The **theatre** seats 4 instead of 6.
- The **solar** array is ≈ 5 kW instead of 7.5 kW. That's still about 20 units a day, enough for most homes.
- The **OTS courtyard** is 8' × 7'-7" instead of 10' × 9'-7".
- The **openings** between the family hall, dining and kitchen are 9' wide (were 13' and 10').
- **Rooms are close to their limits.** The pooja, store, common bath and closed kitchen sit near their minimums. They
  work, but a bigger fridge, a larger altar or a full-size wardrobe would need checking.

## Budget (rough estimate, rural Tamil Nadu 2025–26 rates, ±15%)

Same per-sq.ft method as the duplex estimate. The compact rate is set about 5% higher: the same three bathrooms and
two kitchens, the most expensive parts of a house, now sit in less area.

| ₹ lakh | Duplex | Compact |
| --- | --- | --- |
| House: built-up × rate, standard finish (₹2,300–2,600 / ₹2,400–2,750 per sq.ft) | 116–132 | 79–90 |
| House: built-up × rate, as drawn (₹2,900–3,300 / ₹3,050–3,450 per sq.ft) | 147–167 | 100–113 |
| Porch, sit-out and thinnai (₹1,400–1,650 per sq.ft) | 13–16 | 10–12 |
| Solar PV, after the PM Surya Ghar subsidy | 3.7–4.7 | 2.3–2.8 |
| OTS courtyard waterproofing and grill | 1–2 | 0.8–1.5 |
| Site works (identical for both)¹ | 47.5–67 | 47.5–67 |
| **Total, standard finish** | **182–221 (₹1.82–2.21 Cr)** | **139–173 (₹1.39–1.73 Cr)** |
| **Total, as drawn** | **212–256 (₹2.12–2.56 Cr)** | **161–196 (₹1.61–1.96 Cr)** |

¹ Site works, the same for both:

| Item | ₹ lakh |
| --- | --- |
| Garage and worker block | 13–16 |
| Sump-corner block | 3.5–4.5 |
| Outside bath | 2–3 |
| Compound wall | 9–12 |
| Borewell, sump, tanks, septic tank, rain-water harvesting, solar water heater | 7–10 |
| Pond, lawns, play area, yard | 9–14 |
| Power connection, earthing | 1–1.5 |
| Approvals, design, soil test | 3–6 |

**Saving: ₹42–48 lakh at a standard finish, ₹51–60 lakh as drawn, about 23%.**

- The house itself costs about 35% less, in line with its area.
- The site works (₹47–67 L) stay the same, which is why the total falls by less.
- Interiors come on top: about ₹12–25 L here, against ₹18–35 L for the duplex.
- Get a quantity estimate (BOQ) from a local engineer before committing.

## Views

### Floors

| Ground floor | First floor |
| :---: | :---: |
| ![Ground floor](assets/images/compact-duplex-villa-g-plan3d.png) | ![First floor](assets/images/compact-duplex-villa-f-plan3d.png) |
| **Ground floor, CAD** | **First floor, CAD** |
| ![Ground floor CAD](assets/images/compact-duplex-villa-g-cad.png) | ![First floor CAD](assets/images/compact-duplex-villa-f-cad.png) |
| **Roof terrace** | **Roof: tanks, solar, stair cabin** |
| ![Roof terrace](assets/images/compact-duplex-villa-t-plan3d.png) | ![Roof detail](assets/images/compact-duplex-villa-t-roof.png) |

### Stack, site and street

| Floors lifted apart | Floors lifted apart, CAD |
| :---: | :---: |
| ![Exploded stack](assets/images/compact-duplex-villa-all-iso.png) | ![Exploded stack CAD](assets/images/compact-duplex-villa-all-cad.png) |
| **Site** | **Street, morning** |
| ![Site](assets/images/compact-duplex-villa-g-site.png) | ![Street by day](assets/images/compact-duplex-villa-day-street.png) |
| **Street, night** | |
| ![Street at night](assets/images/compact-duplex-villa-night-street.png) | |

### Room details

| Foyer and jali | Square clockwise stair |
| :---: | :---: |
| ![Foyer](assets/images/compact-duplex-villa-detail-foyer.png) | ![Stair](assets/images/compact-duplex-villa-detail-stair.png) |
| **Kitchen, breakfast counter and dining** | **Suite: bedroom, wardrobe, 4-division bath** |
| ![Kitchen](assets/images/compact-duplex-villa-detail-kitchen.png) | ![Suite](assets/images/compact-duplex-villa-detail-suite.png) |
| **Work studio** | **Game & theatre** |
| ![Studio](assets/images/compact-duplex-villa-detail-studio.png) | ![Game room](assets/images/compact-duplex-villa-detail-game.png) |
| **OTS courtyard** | |
| ![Courtyard](assets/images/compact-duplex-villa-detail-courtyard.png) | |

## Vastu

Everything from the duplex carries over:

- **Entrance:** main door and gate in the east (Mahendra pada).
- **Centre:** the OTS courtyard keeps it open.
- **South-west:** bedrooms (beds head-to-south) and water tanks.
- **Kitchens:** north-west, with the cook facing east at every hob.
- **Pooja:** in the east, facing east.
- **Bathrooms:** none in the south-west or north-east.
- **North-east:** kept light.
- **Outside toilet:** in the plot's north-west.

The same two trade-offs remain: the stair sits in the centre zone, and the lotus pond is in the west.

## Before you build: the 5 review points

These carry over from the duplex review. Ticked items are already done in this plan.

1. **Confirm the plot.**
   - [ ] Real dimensions, the road side, true north, the slope and the soil type. The 103' × 140' plot is an
     assumption.
2. **Safety.**
   - [x] Terrace and roof parapets at 3'-6" (1.07 m), above the NBC 1.0 m minimum. The duplex drawing still shows 3'.
   - [ ] Lotus pond no deeper than 1'-6", or a grille just below the water.
   - [ ] Full-height balustrade or a safety net round the stair well on every floor.
3. **Services the drawings don't show yet.**
   - [ ] EB meter board on the gate wall.
   - [ ] LPG cylinder cage outside the closed kitchen.
   - [ ] Rain-water recharge pit by the sump (mandatory in Tamil Nadu).
   - [ ] Clear access for the septic tanker and a future borewell rig.
   - [ ] Lightning arrester on the tank stand, and earthing pits.
4. **Comfort.**
   - [ ] Step-free 1:12 ramp to the sit-out.
   - [ ] Walk-in shower with a seat and grab bars in the parents' bath (suite 2).
   - [ ] Pedestrian door in the main gate.
5. **Approvals and the next stage.**
   - [ ] Front setback for the garage block and the shop.
   - [ ] Shop trade licence and commercial power connection.
   - [ ] Soil test, structural design, plumbing and electrical drawings, BOQ and approval drawings by a local
     architect or engineer.
   - [ ] Decide the build phases.

## The viewer

The viewer is the same as the duplex's:

| Control | Options |
| --- | --- |
| Floors (`G` `F` `T`, `E` for the stack) | Ground, First, Terrace, Stack |
| Views (`1`–`6`) | 3D plan, top, CAD drawing, isometric, street, site |
| Other | Wall-cut slider, layers, three light presets, Save PNG |

Click any room for its clear size, area, access, windows, Vastu zone, and the rooms above and below it.

## Changing the layout

Everything is generated from [`plan.js`](plan.js). Run the rule check after any change:

```bash
node projects/compact-duplex-villa/check-plan.mjs
```

It runs every duplex rule except the fixed 16' × 16' bedrooms:

- H shape, one bedroom on the ground floor with the master stacked on it;
- two outside doors, the jali sight line, the pooja off the family hall;
- no bath beside or above a kitchen or the pooja;
- OTS at the centre, the square clockwise stair;
- walls over walls;
- the site layout and the Vastu fixes.

It then adds the compact rules:

- **Room list:** the same rooms as the duplex, each no bigger than before.
- **Site:** the plot, gate, outbuilding and sump corner are unchanged.
- **Area:** carpet and built-up area at least 30% below the duplex.
- **Code:** every NBC minimum above, plus the stair geometry and 1/10 daylight in each habitable room and kitchen.
- **Furniture fit:**
  - king bed, dining chairs, the porch car, the galley aisle and the wardrobe aisle with their clearances;
  - 3' passages round the jali.

The check prints the room schedule side by side with the duplex.

## Files

| File | |
| --- | --- |
| `index.html` | Opens this plan in the shared viewer, [`viewer/?plan=compact-duplex-villa`](../../viewer/?plan=compact-duplex-villa) |
| `plan.js` | Plot, rooms, doors, windows, furniture and derived geometry for all three levels, and the viewer's `SITE` block |
| `check-plan.mjs` | Rule check, NBC and furniture-fit checks, and the side-by-side schedule |
| `assets/images/` | The renders above |
