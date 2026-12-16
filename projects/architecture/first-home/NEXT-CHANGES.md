# First Home: next changes (plan, Dec 16)

> **Built (Dec 16):** items 1 to 6 are now in the plan, the 3D model, SERVICES.md and BUDGET.md, and the print kit
> (item 7) is in [print-kit/](print-kit/ASSEMBLY.md). What came out differently from this plan:
> - **Stair hall:** its walls are real 9" outer walls, so the stair inside moved and the hall grew 2' north into the
>   portico (15' × 12' on centre-lines). The portico, the sit-out, the balcony and the service room are each 2' narrower
>   (16' wide). Closing it came to ₹2.0–3.0 lakh on its own line, more than the ₹1.7–2.5 lakh planned, because the walls
>   run up two floors and the hall is bigger.
> - **Lightning:** six air terminals, not four: two more on the terrace's back corners so the far end of the house is covered.
> - **Gate building:** 39' × 12' from just south of the gate; the common bathroom is 5' × 7' with a small store for the
>   shop behind it; its door has a short ramp. The mango and the sapota moved into the old worker corner to keep their
>   roots clear of the new building.
> - **Print kit:** 125 parts, not 60–90: the slabs are cut into 39 tiles so each fits 100 mm with its tabs. Walls stand
>   in grooves instead of on pegs, because the 6" inner walls are only 3 mm thick at 1:50, too thin for a 3 mm peg; so
>   there are no L-keys either. The part codes are in the file names and on the assembly drawings, not printed on the
>   parts. No viewer button yet.
> - **New total:** all in ₹133.1–186.6 lakh (₹146.4–205.3 lakh with 10%), up ₹4.3–6.1 lakh.

Plan only (as written on Dec 16, before the build). It comes from the owner's answer to
the 8-point review: merge the shop, the worker's home and the dog's shed and add a common bathroom there; one
common bathroom on the ground floor with seating and elder care; the stair as a fully closed, secure building with
its own main gate; no second door; solar stays as it is; a rain-water tank; lightning protection; and the 3D model
as small parts that print and join like Lego. Every cost here is my estimate.

His rules stay: the U stair easy for elders (6" risers, 12" treads, two flat landings, rails both sides), the
house, the portico and the stair one rectangle, nothing past the kitchen-side wall, the mixed finish, fewer animals.

## 1. One gate building: shop, common bathroom, dog's shed, worker's home

"Do shet" is read as the dog's shed (the kennel). If he meant the goat shed, that stays with the cow and the hens.

- One building on the street, just south of the gate, 39' × 12', under one roof, its outer wall on the compound
  wall line. From the gate: the **shop** (9', street window, as now), a **common bathroom** (5' × 7', WC, basin,
  3' door, a grab bar, its door on the compound side for the shop, farm hands and visitors), the **dog's shed**
  (7', the dog next to the caretaker and in sight of the gate), the **worker's home** (18': a 11' × 12' room, a
  kitchen and a bath).
- The pump room stays where it is, north of the gate, on its own beside the borewell and the sump (moving it would
  move the borewell and the sump too).
- The worker's septic tank stays by the street at the building's south end; the new bathroom drains to it.
- The old worker's corner in the south-east goes back to the orchard.
- Cost: about **+₹1.2–2.0 lakh** (the new bathroom and a slightly longer roof; sharing walls saves a little).
- Touches: the outbuilding rooms, doors, windows and fittings in plan.js, the worker's water and drain lines and the
  farm board circuit in services.js, the outbuildings section of budget.js, check-plan, README.

## 2. Ground floor: one common bathroom with elder care

- Bath 1 and the common bath become one bathroom, about 6' × 11'4" clear, off the dining only. Bedroom 1 loses its
  attached bath; its door to the bath is walled up.
- Elder care: a 3' door that opens outward with no threshold, a level shower floor falling to a linear drain, a
  fold-down shower seat, grab bars at the WC and the shower, anti-skid tiles, a comfort-height WC, a lever tap,
  a night light and a call bell to the hall.
- Two geysers instead of three (this bathroom and the master bath).
- Cost: about **+₹0.2–0.4 lakh** (the elder fittings, less one geyser; the house rate already covers the baths).
- Touches: rooms, doors and fittings in plan.js, the bath plumbing and the geyser circuit in services.js, budget.js,
  check-plan (bath count, wet walls).

## 3. The stair as a closed, secure stair building

- The same compact U, same place, same steps, now inside walls: walls on its south, east and north faces from the
  ground to the stair room (which is already closed), so the house, the portico and the stair stay one rectangle
  and nothing goes past the kitchen side.
- A **main gate** at the foot: a lockable steel door on the portico, where the stair starts now (it replaces the
  grill gate).
- At the first floor a **door from the top landing straight into the lounge**, so going up to the master bedroom
  never crosses the balcony; the lounge's front window moves a little to make room. The door from the landing to
  the balcony stays.
- Jali windows with grills on each face and each floor for light and air, wall rails on both sides, a light at
  every landing.
- Cost: about **+₹1.7–2.5 lakh** (about 700 sq.ft of wall, two doors, the jali windows, less the grill gate).
  The closed stair adds to the built-up area on the drawings, so approval fees may move a little.
- Touches: the stair rooms and their notes, doors and windows in plan.js, the stair drawing in the viewer only if
  its walls need it, budget.js, check-plan (the one-door-to-outside check, the stair is no longer outdoor), README.

## 4. No second door; solar as it is

No change to either.

## 5. Rain water: keep it, then recharge

What is planned now: four terrace outlets and the balcony outlet, five downpipes, buried to a recharge pit on the
north lawn. Nothing is stored.

- Add a **10,000 L underground rain tank** on the north lawn before the recharge pit: a first-flush diverter and a
  mesh filter on the way in, the overflow to the recharge pit, a small pump to the garden drip and the shed tank.
- A level sensor on the farm's ESP32 controller (the same as the other tanks), so the drip uses rain water first.
- For gardens, animals and washing, not drinking.
- The roof is about 132 m²; at about 950 mm of rain a year (not checked for this site) that is about 1 lakh litres a
  year, and one 75 mm storm fills the tank.
- Cost: about **+₹1.2–1.8 lakh**.
- Touches: the site (tank, filter, pump) in plan.js, the rain lines, the pump and the sensor in services.js,
  budget.js, check-plan, SERVICES.md.

## 6. Lightning protection

- Four air terminals on the corners of the stair room and service room roof, standing above the panels, a roof
  conductor between them, two down conductors on the outside walls to two earth pits of their own (bonded to the
  house earth), the panel frames bonded, and surge protectors at the house DB, the inverter and the farm board.
- Designed to IS/IEC 62305 by the electrician; the sizes are mine.
- Cost: about **+₹0.3–0.5 lakh**.
- Touches: the terrace roof fittings in plan.js, a lightning layer in services.js, budget.js, check-plan.

## 7. The 3D model as small parts that print and join

### Why it may not open in Blender

I rebuilt both downloads here, without a browser: the "3D model" button's .glb is 12.6 MB with 2,064 pieces, 129
materials and no broken numbers, and the three "3D print" STLs are valid binary files. So I could not make it fail,
and I cannot run Blender here. Two likely causes:
- The STLs are in millimetres. Blender reads STL numbers as metres, so a 19 cm model arrives 190 m wide and out of
  view.
- The .glb is the whole farm as 2,000 loose pieces, which is slow and confusing to open.

The kit below gives Blender clean, named parts in metres either way.

### The kit

- **Scale 1:50.** The house with its front is about 19 × 28 cm, a floor about 6 cm tall, the outer walls 4.6 mm
  thick: strong enough to print and handle. 1:100 is too small for joints.
- **Parts:** each floor slab cut into tiles of at most 10 × 10 cm that lock with puzzle edges; every wall a separate
  panel of at most 10 cm with its door and window openings cut through; the next slab sits on the walls; the stair
  building, the portico with its pillars, the terrace block with its roof, the tank and the solar rows as their own
  parts. About 60–90 parts for the house. Furniture is left out at first (most of it is under 1 cm at 1:50); a
  small pack of the big pieces can come later.
- **Joints:** 3 mm round pegs into holes with 0.2 mm clearance (one setting, so it can be tuned to a printer), two
  pegs under every wall panel into the slab and two on top into the slab above, L-keys at the corners.
- **Labels:** each part carries its code on the underside (G-W03 = ground floor, wall 3), and an assembly sheet
  shows where each code goes.
- **Print bed:** every part fits 10 × 10 × 7 cm, so a 180 or 220 mm bed takes many at once.
- **Files:** one STL per part (each a closed solid), a 3MF per print plate with the parts laid out, and a .glb of the
  assembled kit with every part a named object in metres for Blender.
- **How:** a Node script that reads plan.js (the rooms, walls, doors and windows) and writes the parts, so a change
  to the plan gives a new kit; nothing new to install. A "Print kit" button in the viewer can come after.
- The house first; the farm buildings as a second kit if he wants them.
- Touches: a new print-kit script and folder in first-home, README, and the viewer only for the button.

## Totals

About **+₹4.6–7.2 lakh**: all in about ₹133–188 lakh (₹147–207 lakh with a 10% contingency), from ₹128.8–180.5 lakh.

## Order of work

1. Items 1, 2, 3, 5 and 6 in the plan, model, services, budget and checks, in one go.
2. The print kit (item 7) after it, so it is cut from the final plan.

## Can't check here

Rainfall and soil at the site, local rates, TNEB and approval rules, and how the files behave in his Blender.
