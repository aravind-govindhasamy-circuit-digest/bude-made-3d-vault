# Compact Duplex Lite: fixes, outer utilities, a lived-in house and day-to-day simulations

Plan only. Nothing here is built yet. Each milestone below lands on `main` with `npm test` passing.

The brief, in the owner's words: fix review issues 1 to 4, plan the outer utilities with the kitchen on one side and
the bathroom and washroom on the other, place every household item in the rooms and round the house as if it were
already 10 years old, run simulations to find the regular issues, and follow best practice for the long run.

Plan coordinates as in `plan.js`: X runs south → north (0 to 57.5 for the house), Y runs west (rear) → east (front,
0 to 46). The plot is 103' × 140' (`PLOT = [-18, -30, 85, 110]`): an 18' strip on the south side, 27.5' on the north,
30' at the back and 64' of forecourt at the front.

---

## 1. The four fixes

### 1.1 Courtyard: a raised skylight with open, meshed sides (replaces the tiled rain funnel)

- **What:** a clear polycarbonate or toughened-glass cap on four posts, raised 1'-6" above the roof curb, overhanging the
  8' × 8' opening by 2' on every side. The gap between curb and cap is open all round, closed only with stainless
  insect mesh and a bird guard.
- **Why:** rain is kept out by the cap and its overhang, not by a funnel neck 19' up. Hot air still leaves through the
  open sides (stack effect from the courtyard), so the house keeps its airflow. Mesh stops mosquitoes and pigeons. The
  full 64 sq.ft of sky comes back (the funnel let in 16 sq.ft), so the hall and lounge are brighter at midday.
- **Ground floor:** the courtyard becomes a dry indoor court: pebble bed, uruli and plants stay; the kerbed drain bed
  shrinks to a cleaning drain. The lounge and family hall floors no longer need to fall to the void.
- **Upkeep:** the cat ladder on the service room reaches the roof; a walkway grating beside the cap lets you wash it.
  The rule check gets a new rule: cap overhang ≥ the gap height (keeps rain driven at up to 45° out), and the open sides must be at least half the opening's area so hot air can leave.
- **Trade-off:** the lounge still can't be closed off for air-conditioning; I'll say so in the README.

### 1.2 Dish wash moved round to the south side, behind a jali

- **What:** the open outside wash leaves the front end of the thinnai. A walled **kitchen yard** on the south side strip
  takes its place (see 2.1), reached through the kitchen's service door turned to face south. Its east (front) face is
  a full-height terracotta jali with a planter, so from the gate it reads as a screen and plants, not dishes.
- **Why:** dishes, mops and buckets stop showing from the car shed and the entrance, hard rain from the east no longer
  blows onto the sinks, and the thinnai runs clean to the front.

### 1.3 Bedroom 3 gets its own door off the family hall

- **What:** a 3' door in bedroom 3's east wall onto the family hall strip behind the courtyard. The door from the suite 2
  wardrobe closes, so the parents' dressing lobby is private again and gets its full wardrobe run back.
- **Check:** `access('bed3_bed')` must reach the family hall without passing through any Suite 2 room.

### 1.4 Covered walk to the upstairs toilets and studio

- **What:** a 4'-wide covered walkway (steel frame, clay-tile or polycarbonate roof to match the house) along the studio
  terrace from the lounge door to both toilet doors and the work studio's French doors, with the shared handwash moved
  under it. The rest of the terrace stays open.
- **Check:** every first-floor room that opens only from the terrace has a covered route from the lounge.

---

## 2. Outer utilities: kitchen side and bath side

| Side | Where | What goes there |
| --- | --- | --- |
| **Kitchen side** | South strip and the south-east, beside the kitchen and dining | Dish wash and cleaning trough, LPG cylinder cage, firewood adupu for big vessels, grinding stone and wet grinder bay, vessel rack, kitchen garden (curry leaf, drumstick, herbs), compost bin, grease trap, kitchen greywater to a banana and coconut pit, drying platform for vadam, chillies and grain |
| **Bath side** | North-west, behind the common bath and utility, out to the septic tank | Outside bath and outside WC (moved in from the far corner to beside the house), washing stone and laundry sinks, clothes drying lines, bucket and detergent store, hot water (solar plus a backup boiler), septic tank, soak pit, inspection chambers on every drain |

### Why this way round

- **Plumbing:** every wet room in the house is on the west half (suite 2 bath, bedroom 3 bath, utility, wash area, common
  bath, the upstairs toilets and master bath over them), and the septic tank and soak pit already sit in the
  north-west. Putting the bath side there keeps the soil and bath drains short and straight. The kitchen is the only
  wet room in the south-east, so its greywater stays on its own side, through a grease trap to the garden, and never
  shares a line with toilets.
- **Hygiene:** kitchen and toilets end up at opposite corners, with the whole house between them.
- **Vastu:** fire in the south-east (Agni) for the kitchen, adupu and cylinders; water out, toilets and laundry in the
  north-west (Vayu), the usual choice for both.
- **Sun at about 11–12° N:** the south strip gets the most sun from October to March for drying food, and the tiled eave
  and a drumstick tree shade the work area. The north-west gets afternoon sun for clothes and dries the wet floors;
  the north side stays cooler in the morning for bathing.
- **The front gets cleaner:** today the washing place and drying lines stand in the north-east yard at the front. They
  move to the bath side, so the north-east (which Vastu wants open and clean) becomes plain lawn, and nothing wet shows
  from the gate. The wash store in the sump corner becomes the garden tool store.
- **Septic to borewell:** the septic tank stays about 36 m from the borewell at the front gate, over the 15 m usually
  required. The check will enforce ≥ 15 m.

---

## 3. A house 10 years lived in

A **"10 years later"** switch in the viewer, off by default, so the clean plan stays as it is.

**Household items** (new furniture builders, placed per room in `plan.js` under a `lived` flag):

- **Every room:** ceiling fans, tube lights, switch boards, wall clock, calendar, photo frames, curtains, mosquito mesh
  on windows, extension boards.
- **Living and family hall:** larger TV on the wall with the old unit below, set-top box, inverter and battery, plastic
  chairs stacked in a corner, newspaper pile, school bags, kolam powder tin by the door.
- **Kitchen:** wet grinder, mixie, RO purifier on the wall, steel vessel rack, pressure cookers, rice drum, 25 kg rice
  bags, spice box, second fridge or freezer added later, chimney with grease stains, gas stove on the counter.
- **Bedrooms:** Godrej-style steel almirah added beside the wardrobe, kids' study table, cot, AC indoor unit, clothes on a
  chair, suitcases on the wardrobe loft.
- **Baths:** buckets and mugs, water heater (geyser) added over the WC, shelves of bottles, exhaust fan.
- **Outside:** two-wheeler and a cycle in the car shed, AC outdoor units on the west and south walls, black water tanks on
  the service room roof, DTH dish, extra drying lines, potted plants on the balcony, a chair on the thinnai, a dog bed.

**Ageing** (material and decal overlays, data-driven so each mark has a cause in a rule):

- Faded blue band and doors, worn paths in the red oxide floor at doors and the stair, chipped Athangudi at the door.
- Damp and efflorescence at the plinth on the north and west, under the upstairs toilets' outer walls and below
  terrace parapets, moss on north-facing parapet tops.
- Rust streaks under the MS railings and grilles, stained sunshades, algae on the water tanks, dust on the solar panels.
- Termite marks at the base of timber pillars where they meet the floor.

---

## 4. Simulations (in the browser viewer)

| Simulation | What it shows | How |
| --- | --- | --- |
| **Sun and heat** | Shadows and sun patches by month and hour; a heat map of solar gain per room | Real sun position for the site latitude (default 11.7° N, 78.1° E, about Salem; changeable). Gain from window area, facing, sunshade depth and hour |
| **Day in the life** | A family of six moving through a weekday, 5 am to 11 pm; footfall heat map; queues and clashes | Scripted routines on a walk grid through the doors: bath queue at 7–8 am, kitchen and dining pinch, stair trips, kids' study, guests |
| **Monsoon rain and drainage** | Wet zones for a given storm and wind angle; litres off each roof per hour; whether downpipes and the RWH sump keep up | Rain angle traced past eaves and the skylight; roof catchment × intensity (up to 100 mm/hr) |
| **Airflow** | Arrows and a ventilation score per room for summer (S–SW) and north-east monsoon winds | Inlet and outlet windows on opposite or adjacent walls, plus the courtyard stack effect. A rule of thumb, not CFD |
| **Water and plumbing load** | Daily use, peak flow, how long the 2 × 2,000 L tanks last, pump runs, hot water vs the solar heater, load on the septic | 135 L per person per day (NBC), fixture use timed by the day-in-the-life run |
| **Ageing and damp risk** | A map of where problems show first by year 10, with the maintenance step for each | Rules: wet over dry, weather-exposed walls, splash zones, low terrace points, timber at floor level |

**Out:** real CFD, structural analysis, an EnergyPlus-grade thermal model, daylight in lux and acoustics. The results are
for spotting problems, not engineering sign-off.

Every simulation ends in an **"Issues found"** list in the viewer and a generated `ISSUES.md` next to this plan, so the
regular problems are written down, each with a fix.

---

## 5. Best practice and the long run

- **Repairs:** a plumbing shaft with an access panel behind each wet stack, inspection chambers at every drain bend,
  valves per bathroom, conduits with spare capacity and a junction box per room, a labelled distribution board.
- **Water:** separate black, grey and kitchen lines; grease trap; non-return valve on the sump line; floor slopes 1:60
  to drains; overflow from the tanks led to the RWH pit.
- **Damp and termites:** DPC at plinth, anti-termite treatment, 3' plinth protection apron, drip edges on every sunshade
  and coping, timber pillars on stone bases.
- **Ageing in place:** the ground-floor parents' suite stays step-free; add a 1:12 ramp option to the thinnai, lever
  handles, switches at about 1 m, a second handrail on the stair and room for a chair lift on its straight flight.
- **Maintenance calendar** in the README: tank cleaning every 6 months, septic emptying every 2–3 years, terrace
  waterproofing every 8–10 years, repaint outside every 5–6 years, termite check yearly.

---

## 6. Milestones

| | Milestone | Lands as |
| --- | --- | --- |
| **M1** | Fixes 1–4 in `plan.js`, the skylight and covered walk in the viewer, new rule checks, README updated | plan data + viewer + checks |
| **M2** | Outer utilities: kitchen yard on the south, bath and laundry court in the north-west, drains, grease trap, septic and soak pit drawn, NE yard cleared | plan data + checks |
| **M3** | Every room and the outside furnished with everyday household items | new furniture builders |
| **M4** | "10 years later" switch: lived-in clutter and ageing overlays | viewer |
| **M5** | Sun and heat, rain and drainage, airflow, and water load simulations with their issue lists | viewer simulation panel |
| **M6** | Day-in-the-life movement run, ageing and damp risk map, `ISSUES.md`, maintenance calendar | viewer + docs |

All six are built (README sections 14 to 18, the Simulate panel in the viewer, [`ISSUES.md`](ISSUES.md)).

Not in scope: re-pricing the budget (review item 5) and approvals; both need a local engineer.
