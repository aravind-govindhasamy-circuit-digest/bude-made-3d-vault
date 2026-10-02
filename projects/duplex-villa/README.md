# Duplex Villa — H-shaped concrete duplex for a rural Tamil Nadu site

An east-facing duplex on a walled rural plot (103' × 140' = 14,420 sq.ft ≈ 33 cents), drawn as an interactive black & white 3D plan with a ground floor, a first floor, a roof terrace, and the complete site around them. Open [`index.html`](index.html) through a local server (ES modules do not load from `file://`):

```bash
npm start            # from the repo root, then open /projects/duplex-villa/
# or with VS Code Live Server at http://127.0.0.1:5500/projects/duplex-villa/
```

![Duplex Villa — Ground Floor 3D Plan](assets/images/duplex-villa-g-plan3d.png)

> **See also:** the [Compact Duplex Villa](../compact-duplex-villa/) — every room of this house on the same plot, each
> sized to its furniture and the NBC minimums: 2,958 sq.ft carpet (−36%), about ₹42–60 lakh cheaper.

---

## 🏛️ The 5 Core Architectural Pillars

The design balances modern RCC architecture, rural Tamil Nadu living patterns, and strict Vastu Shastra compliance:

1. **H-Shaped House & Central OTS Courtyard (Brahmasthan)**
   - Two wings joined by a central bar create two open courts: the arrival sit-out court in front and a tranquil courtyard garden with a lotus pond at the rear.
   - The ground floor keeps an enclosed family hall ceiling; directly above on the first floor sits an **open-to-sky (OTS) courtyard** with sliding glass walls, a tulsi maadam, and a protective roof-level MS grill.
2. **Two En-Suite Master Wings with Identical 4-Division Spa Baths**
   - **Suite 2 (Ground Floor)** for parents sits in the south-west (Nairutya); the **Master Suite (First Floor)** stacks directly above it on identical walls and plumbing lines.
   - Both feature a 16'-0" × 16'-0" bedroom, a 27'-4½" walk-in wardrobe gallery, and an identical **4-division luxury bath** (1 tub · 2 wet shower · 3 WC · 4 dry vanity).
3. **Screened Privacy Foyer with Jali Screen (Item 5 in the Brief)**
   - There is exactly **one front entrance door** to the house.
   - Standing 3'-6" inside the doorway, an ornate four-petal **wood jali screen** completely blocks direct sightlines from visitors into the private family hall while preserving natural airflow.
4. **Clockwise Square Open-Well Staircase**
   - An open-well staircase with 4 flights of 4 treads surrounding a 3'-9" well climbs **strictly clockwise** from the family hall through the first-floor lounge up to the roof stair cabin.
5. **Self-Sustaining Rural Compound & North-East Sump Corner**
   - **Outbuilding (South-East / Agni):** Car garage with rolling shutter, tools store, and a worker room with separated kitchen and bath.
   - **Sump Corner (North-East / Ishanya):** Road-facing counter window shop, motor room beside the 10,000 L rainwater/borewell sump, wash store, and dog room opening south onto a private yard.
   - **Yard & Children's Play Area:** Dedicated clothes-washing station with washing stone, tap, and **5+ banana trees** to absorb wash water, plus a 38' × 14' equipped play park (swings, slide, see-saw, sandpit) fronting the living room window.
   - **Outside Bath & Septic (North-West / Vayavya):** Outdoor guest/worker toilet positioned 118' away from the north-east borewell (safely exceeding the 15 m sanitation minimum).

---

## 🖥️ What the Viewer Shows

The WebGL viewer (`app.js` with Three.js r160) renders architectural 3D plans, CAD drawings, and real-time lighting straight from a single parametric definition (`plan.js`).

| View | Hotkey | Camera | Description |
| --- | :---: | :---: | --- |
| **3D plan** | `1` | Perspective | Clean 4'-6" sliced cutaway with room labels, clear ft-in sizes, furniture, and floor textures. |
| **Top** | `2` | Orthographic | Straight-down technical plan with dynamic real-world scale bar (`5'`–`80'`). |
| **CAD drawing** | `3` | Orthographic | Crisp black & white line drawing with solid black cut poché, door swings, window symbols, and dimensions. |
| **Isometric** | `4` | Axonometric | 3D angled model view to evaluate ceiling clearances, furniture volumes, and stair climbs. |
| **Street** | `5` | Perspective | Eye-level perspective of the compound, front gate, facade, and trees. |
| **Site** | `6` | Perspective | Complete aerial perspective of the 14,420 sq.ft plot, outbuildings, and driveway. |

### The 5 Interactive Controls

- **1. Interactive Room Inspector & Live Schedule:**
  - Click any room in the 3D scene or select from the sidebar schedule to inspect clear dimensions (`ft-in` & `m`), carpet area (`sq.ft` & `m²`), accessible doorways, window orientations, structural stack (rooms above/below), Vastu quadrant, and Tamil room name (`i-local`). Double-click or click **Zoom to room** to smoothly orbit directly into that space.
- **2. Multi-Storey Floor Switcher & Exploded Stack (`G` / `F` / `T` / `E`):**
  - Switch between **Ground (`G`)**, **First (`F`)**, and **Terrace (`T`)**.
  - Activate **Stack (`E` or `B`)** to lift floors 14' apart in mid-air, visually proving that upper-storey walls and RCC columns sit exactly on the load-bearing grid below.
- **3. Continuous Wall Cut Slider:**
  - Slice walls from 0.5' up to 10.0' (full height). Lower it to view low thresholds and paver textures; raise it to reveal window glazing, mirrors, and TV displays.
- **4. Layer Toggles & Vastu Mandala Grid:**
  - Independently toggle **Room names & sizes**, **Furniture & fittings**, **Doors & windows**, **Dimensions & North arrow**, **Vastu Purusha Mandala 9-zone grid**, and **Site gardens & palms**.
- **5. Three Real-Time Lighting Modes & High-Res PNG Export:**
  - Switch lighting environments between **Studio** (neutral diffuse ambient), **Morning Sun** (warm east solar angles with directional cast shadows), and **Night** (dark twilight with warm glowing interior ceiling lamps in all active rooms).
  - Click **Save PNG** to export a clean, high-resolution 2×–3× print snapshot of the current view with labels and dimensions preserved.
  - Press `Esc` to clear room selection or close modals.

---

## 📸 Architectural Visual Showcase

### Ground Floor — Arrival, Living, Pooja & Parents' Suite

| 3D Cutaway Plan (`1`) | Orthographic Top Blueprint (`2`) |
| :---: | :---: |
| ![Ground Floor 3D Plan](assets/images/duplex-villa-g-plan3d.png) | ![Ground Floor Top](assets/images/duplex-villa-g-top.png) |
| **CAD Line Drawing (`3`)** | **Isometric Projection (`4`)** |
| ![Ground Floor CAD](assets/images/duplex-villa-g-cad.png) | ![Ground Floor Isometric](assets/images/duplex-villa-g-iso.png) |

---

### First Floor — Master Suite, Work Studio, Game Lounge & OTS Courtyard

| 3D Cutaway Plan (`1`) | Orthographic Top Blueprint (`2`) |
| :---: | :---: |
| ![First Floor 3D Plan](assets/images/duplex-villa-f-plan3d.png) | ![First Floor Top](assets/images/duplex-villa-f-top.png) |
| **CAD Line Drawing (`3`)** | **Isometric Projection (`4`)** |
| ![First Floor CAD](assets/images/duplex-villa-f-cad.png) | ![First Floor Isometric](assets/images/duplex-villa-f-iso.png) |

---

### Roof Terrace — Solar Array, Utility Deck, Light Garden & Yoga Deck

| 3D Cutaway Plan (`1`) | Orthographic Top Blueprint (`2`) |
| :---: | :---: |
| ![Roof Terrace 3D Plan](assets/images/duplex-villa-t-plan3d.png) | ![Roof Terrace Top](assets/images/duplex-villa-t-top.png) |
| **CAD Line Drawing (`3`)** | **Isometric Projection (`4`)** |
| ![Roof Terrace CAD](assets/images/duplex-villa-t-cad.png) | ![Roof Terrace Isometric](assets/images/duplex-villa-t-iso.png) |

---

### Vertical Alignment & Exploded Stacks

The exploded stack lifts the floors 14' apart to inspect column continuity, plumbing shafts, and vertical stairwell alignment:

| Exploded 3D Cutaway Stack | Exploded Isometric Stack | Exploded CAD Stack |
| :---: | :---: | :---: |
| ![All Floors 3D Plan](assets/images/duplex-villa-all-plan3d.png) | ![All Floors Isometric](assets/images/duplex-villa-all-iso.png) | ![All Floors CAD](assets/images/duplex-villa-all-cad.png) |

---

### Site, Street Perspectives & Lighting Environments

| Daytime Street View (Morning Sun) | Nighttime Street View (Twilight Lamps) |
| :---: | :---: |
| ![Day Street View](assets/images/duplex-villa-day-street.png) | ![Night Street View](assets/images/duplex-villa-night-street.png) |
| **Ground Floor Site Context (`6`)** | **Terrace Site Context (`6`)** |
| ![Ground Site View](assets/images/duplex-villa-g-site.png) | ![Terrace Site View](assets/images/duplex-villa-t-site.png) |

---

### Key Architectural Details

| Screened Foyer & Jali Screen | Clockwise Square Staircase |
| :---: | :---: |
| ![Detail: Entrance Foyer and Jali](assets/images/duplex-villa-detail-foyer.png)<br>*(One main entrance door with 4-petal wood jali screen blocking view into family hall)* | ![Detail: Clockwise Square Stair](assets/images/duplex-villa-detail-stair.png)<br>*(4 flights of 4 treads round a 3'-9" central open well rising from family hall)* |
| **Courtyard Lotus Pond & Rear Garden** | **North-East Sump Corner, Shop & Yard** |
| ![Detail: Courtyard Garden](assets/images/duplex-villa-detail-courtyard.png)<br>*(Rear west court with lotus pond, stone bench, and picture window)* | ![Detail: Sump Corner](assets/images/duplex-villa-detail-sump-corner.png)<br>*(Street-facing counter shop, motor room, wash store, dog room & water tank)* |
| **Work Studio & Terrace Garden** | **Roof Terrace Garden & Pergola** |
| ![Detail: Work Studio](assets/images/duplex-villa-detail-studio.png)<br>*(North-facing desk, French doors opening to private studio terrace)* | ![Detail: Terrace Garden](assets/images/duplex-villa-detail-terrace-garden.png)<br>*(Lightweight turf, wooden pergola, seating and planters over the studio)* |
| **Solar Deck & 2,000 L Water Tanks** | **Children's Play Area & Banana Screening** |
| ![Detail: Solar Deck](assets/images/duplex-villa-detail-solar-deck.png)<br>*(South-west Nairutya heavy load: 14 solar panels, solar water heater, dual tanks)* | ![Detail: Play Area](assets/images/duplex-villa-detail-play-area.png)<br>*(Rubber tile playground with swings, slide, see-saw, sandpit & banana trees)* |

---

### Vastu Purusha Mandala 9-Zone Alignment

Overlaying the 9 sacred astrological quadrants directly over the floor plan confirms all major placements:

![Vastu Purusha Mandala Overlay](assets/images/duplex-villa-g-vastu.png)

---

## 📐 Layout Details

### Ground Floor
- **Left Wing (South):** Car porch at the front. Behind it, the bedroom lobby (wash basin) and common bath. At the rear, **Suite 2** (parents' suite): 16'-0" × 16'-0" bedroom in the south-west corner, walk-in wardrobe gallery, and 4-division bath. The traditional thinnai verandah runs along the full left side.
- **Centre:** Sit-out → **Entrance Foyer** (with privacy jali) → **Family Hall**. The square stair, pooja room, and bedroom lobby open off it, alongside the 13' wide dining opening.
- **Right Wing (North):** **Formal Living** at the front (entered solely from the foyer). Behind it sits the dining room, open kitchen (10' opening, island hob), closed galley work kitchen (hob on east wall), dry food store, and utility/wash with the service door.
- **Courtyard Garden:** Lotus pond, flower bed, and stone bench, framed through the family hall's full-height picture window.

### First Floor
- **Master Suite:** Directly stacked over ground-floor Suite 2 (sharing one continuous plumbing and drainage stack), linen store, upper lobby.
- **OTS Courtyard:** Open-to-sky courtyard at the centre (Brahmasthan), surrounded by the upper lounge and library.
- **Work Studio:** Positioned over the dining room (Kubera north zone) with north-facing desk and French doors opening onto the studio terrace (kitchen-garden grow beds).
- **Game & Theatre Room:** Positioned over the formal living with an office desk, front balcony, and direct access to the porch terrace.

### Roof Terrace
- **Stair Cabin:** Protects the open well.
- **Solar Deck (South-West):** Two 2,000 L overhead tanks, 14 monocrystalline solar PV panels (≈ 7.5 kW) angled south, and a solar water heater.
- **Utility Deck:** Clothes drying lines, wash sink, rainwater harvesting (RWH) filter. The central OTS opening features a concrete curb and a safety MS grill.
- **Terrace Garden & Yoga Deck:** Lightweight turf and wooden pergola over the studio; lightweight open yoga deck in the north-east.

### Site Plan (103' × 140' = 14,420 sq.ft ≈ 0.33 acre ≈ 33 cents)

| Area Type | sq.ft | acre |
| --- | :---: | :---: |
| **Total Plot** | 14,420 | 0.331 |
| **Ground Covered (House + Porch + Thinnai + Outbuildings)** | ≈ 4,680 | ≈ 0.107 (32%) |
| **Open Land (Gardens, courts, driveways, washing yard)** | ≈ 9,740 | ≈ 0.224 (68%) |
| **Total Built-Up Area (House ≈ 5,060 + Outbuildings ≈ 970)** | ≈ 6,030 | ≈ 0.138 |

- **Compound Wall & Main Gate:** 4th pada (Mahendra) of the east wall. Forecourt driveway leads to the car porch and garage.
- **Outbuilding (South-East / Agni):** Car garage with rolling shutter, store room, and worker room with detached kitchen and bath.
- **Sump Corner (North-East / Ishanya):**
  - **Shop** (8'-3" × 8'-3"): Road counter window for milk, parcels, or daily retail.
  - **Motor Room** (3'-10½" × 8'-3"): Entered from the shop with 10,000 L sump right outside.
  - **Wash Store** (3'-10½" × 8'-3"): Buckets, detergents, and gardening equipment.
  - **Dog Room** (8'-3" × 8'-3"): Built with steel grille gates and ventilated openings on three sides.
  - **Open Yard** (766 sq.ft): Clothes washing stone, tap, drain, and **5+ banana trees** screening the space.
- **Children's Play Area** (38' × 14'): Rubber safety tiles, sandpit, swing, slide, see-saw, hedge, and bench fronting the formal living window.
- **Sanitary & Water Separation:** North-west outside bath and septic tank located 118' away from the north-east borewell.

---

## 🧭 Vastu Shastra Compliance Matrix

| Rule | Location in Plan | Vastu Rationale |
| --- | --- | --- |
| **Main Door & Gate** | East, 4th pada (Mahendra) | Auspicious solar alignment brings positive morning prana. |
| **Centre (Brahmasthan)** | Open OTS Courtyard (First Floor up) | Keeps the cosmic centre open, light, and ventilated without ground-level footprint penalty. |
| **Master & Suite 2** | South-West (Nairutya) | Earth element; heaviest zone provides stability; beds positioned head-to-south. |
| **Kitchens** | North-West (House) & South-East (Worker) | Cook faces east towards the morning sun at all cooking ranges. |
| **Pooja Room** | East Zone off Family Hall | You face east towards the deity while praying. |
| **Bathrooms** | South and West wings | No bathroom is ever placed in the sacred South-West or North-East corners. |
| **Staircase** | Square open-well, clockwise climb | Turns clockwise (Pradakshina) as you ascend towards the light. |
| **North-East (Ishanya)** | Formal Living, Yoga deck, Sump, Borewell | Kept light and open; corner ground is never built over. |
| **Water Body** | Rear Courtyard Lotus Pond | West zone pond provides micro-climate cooling to the family hall (Vastu trade-off clearly documented). |
| **Outside Toilet** | North-West (Vayavya) | Air element quadrant; zero toilets anywhere in the North-East quadrant. |

---

## 📊 Complete Room Schedule

### Ground Floor (House Carpet: 2,535 sq.ft)

| Room | Group | Clear Size | sq.ft | Vastu Zone |
| --- | --- | :---: | :---: | :---: |
| **Car Porch** | Arrival | 22'-7½" × 19'-7½" | 444 | SE · Agni |
| **Thinnai Verandah** | Arrival | 5'-7½" × 56'-0" | 315 | S · Yama |
| **Sit-out** | Arrival | 24'-7½" × 5'-7½" | 139 | E · Indra |
| **Entrance Foyer** | Arrival | 9'-6" × 7'-4½" | 70 | E · Indra |
| **Formal Living** | Living | 22'-3" × 17'-4½" | 387 | NE · Ishanya |
| **Family Hall** | Living | 13'-3" × 17'-4½" | 348 | C · Brahmasthan |
| **Pooja Room** | Living | 7'-4½" × 7'-4½" | 54 | E · Indra |
| **Dining** | Living | 22'-4½" × 15'-6" | 347 | N · Kubera |
| **Open Kitchen** | Kitchen | 13'-4½" × 11'-6" | 154 | NW · Vayavya |
| **Closed Kitchen** | Kitchen | 14'-4½" × 9'-4½" | 135 | NW · Vayavya |
| **Store** | Kitchen | 8'-4½" × 11'-6" | 96 | NW · Vayavya |
| **Utility & Wash** | Kitchen | 7'-4½" × 9'-4½" | 69 | NW · Vayavya |
| **Common Bath** | Service | 7'-4½" × 7'-4½" | 54 | S · Yama |
| **Bedroom Lobby** | Service | 14'-6" × 7'-4½" | 107 | S · Yama |
| **Staircase** | Service | 11'-3" × 11'-3" | 127 | C · Brahmasthan |
| **Bedroom 2** | Suite 2 | 16'-0" × 16'-0" | 256 | SW · Nairutya |
| **Suite 2 Wardrobe** | Suite 2 | 5'-9" × 27'-4½" | 157 | SW · Nairutya |
| **Suite 2 Bath** | Suite 2 | 16'-0" × 10'-10½" | 174 | S · Yama |

### Outbuildings & Site Structures (Carpet: 925 sq.ft)

| Structure | Area | Clear Size | sq.ft | Vastu Zone |
| --- | --- | :---: | :---: | :---: |
| **Car Garage** | Outbuilding | 19'-4½" × 13'-4½" | 259 | SE · Agni |
| **Store Room** | Outbuilding | 7'-4½" × 13'-4½" | 99 | SE · Agni |
| **Worker Room** | Outbuilding | 12'-6" × 11'-4½" | 142 | SE · Agni |
| **Worker Kitchen** | Outbuilding | 8'-4½" × 11'-4½" | 95 | SE · Agni |
| **Worker Bath** | Outbuilding | 5'-4½" × 11'-4½" | 61 | SE · Agni |
| **Shop (Street Window)** | Sump Corner | 8'-3" × 8'-3" | 68 | NE · Ishanya |
| **Motor Room** | Sump Corner | 3'-10½" × 8'-3" | 32 | NE · Ishanya |
| **Wash Store** | Sump Corner | 3'-10½" × 8'-3" | 32 | NE · Ishanya |
| **Dog Room** | Sump Corner | 8'-3" × 8'-3" | 68 | NE · Ishanya |
| **Outside Bath** | Sanitary NW | 8'-3" × 8'-3" | 68 | NW · Vayavya |
| *Open Yard* | Sump Corner | 31'-0" × 9'-1½" | 766 | NE · Ishanya |
| *Children's Play Area* | Sump Corner | 38'-0" × 14'-0" | 532 | NE · Ishanya |

### First Floor (House Carpet: 1,999 sq.ft)

| Room | Group | Clear Size | sq.ft | Vastu Zone |
| --- | --- | :---: | :---: | :---: |
| **Master Bedroom** | Master Suite | 16'-0" × 16'-0" | 256 | SW · Nairutya |
| **Walk-in Wardrobe** | Master Suite | 5'-9" × 27'-4½" | 157 | SW · Nairutya |
| **Master Bath** | Master Suite | 16'-0" × 10'-10½" | 174 | S · Yama |
| **Linen Store** | Circulation | 7'-4½" × 7'-4½" | 54 | S · Yama |
| **Upper Lobby** | Circulation | 14'-6" × 7'-4½" | 107 | S · Yama |
| **Stairwell** | Circulation | 11'-3" × 11'-3" | 127 | C · Brahmasthan |
| **OTS Courtyard (Open Sky)** | Circulation | 10'-0" × 9'-7½" | 96 | C · Brahmasthan |
| **Upper Lounge & Library** | Work & Leisure | 13'-3" × 15'-7½" | 393 | C · Brahmasthan |
| **Work Studio** | Work & Leisure | 22'-4½" × 15'-4½" | 344 | N · Kubera |
| **Game & Theatre** | Work & Leisure | 22'-3" × 17'-4½" | 387 | NE · Ishanya |
| **Front Balcony** | Terrace | 24'-7½" × 5'-7½" | 139 | E · Indra |
| **Porch Terrace** | Terrace | 22'-7½" × 19'-7½" | 444 | SE · Agni |
| **Studio Terrace** | Terrace | 22'-7½" × 21'-7½" | 489 | NW · Vayavya |

### Roof Terrace (Enclosed Carpet: 117 sq.ft)

| Area | Function | Clear Size | sq.ft | Vastu Zone |
| --- | --- | :---: | :---: | :---: |
| **Stair Cabin** | Stair enclosure | 10'-9" × 10'-10½" | 117 | C · Brahmasthan |
| **OTS Void Opening** | Safety curb & grill | 9'-7½" × 10'-0" | void | C · Brahmasthan |
| **Solar Deck** | 14 PV panels, tanks | 22'-7½" × 36'-0" | 815 | SW · Nairutya |
| **Utility Deck** | Clothes drying & RWH | 11'-6" × 14'-0" | 406 | C · Brahmasthan |
| **Terrace Garden** | Lightweight turf & pergola | 23'-0" × 16'-0" | 368 | N · Kubera |
| **Yoga Deck** | Open morning meditation | 23'-0" × 18'-0" | 414 | NE · Ishanya |

**Total House Carpet Area (Indoor rooms, all floors): 4,651 sq.ft · 432.1 m²**  
**Outbuildings Total: 925 sq.ft**  
**Total Structural Columns: 67 ground-floor RCC columns (12" × 12"), 28 carried up to first floor, 5 carried to roof cabin.**

---

## ✅ Before You Build — the 5 Review Points

Open items from the design review, marked so they can be ticked off with the architect and contractor.

1. **Confirm the plot**
   - [ ] Real dimensions, road side, true north, slope and soil type. The 103' × 140' plot is an assumption, and the
     compound, outbuildings and Vastu zones all depend on it.
2. **Safety**
   - [ ] Raise the terrace and roof parapets from 3' to 3'-6". NBC 2016 asks for at least 1.0 m, and children will
     use the roof garden and yoga deck. (Done in the compact version.)
   - [ ] Keep the lotus pond to about 1'-6" deep, or fit a grille just below the water.
   - [ ] Full-height balustrade or a safety net round the 3'-9" stair well on every floor.
3. **Services the drawings don't show yet**
   - [ ] EB meter board on the compound wall by the gate (readable from the road).
   - [ ] LPG cylinder cage outside the closed kitchen on the north side, piped through the wall.
   - [ ] Rain-water recharge pit by the sump: mandatory in Tamil Nadu (the roof filter has nowhere to drain yet).
   - [ ] Keep the north-side path clear for the septic tanker; a removable wall section by the borewell for a
     drilling rig.
   - [ ] Lightning arrester on the water-tank stand, and earthing pits.
4. **Comfort**
   - [ ] Step-free 1:12 ramp to the sit-out. The 2' porch ramp over 7'-6" is too steep for a wheelchair or walker.
   - [ ] Parents' bath (suite 2): walk-in shower with a seat and grab bars in place of the tub.
   - [ ] Pedestrian door within the main gate.
5. **Approvals and the next stage**
   - [ ] Check the front setback for the garage block and the shop with the panchayat (DTCP / TNCDBR 2019).
   - [ ] Shop: trade licence and a commercial power connection.
   - [ ] Accept or fix the Vastu trade-offs: the stair in the centre zone, the pond in the west.
   - [ ] Soil test, structural design, plumbing and electrical drawings, BOQ and approval drawings by a local
     architect or engineer; decide the build phases.

---

## 🧪 Changing the Layout & Automated Plan Verification

All geometry, dimensions, columns, wall apertures, openings, and furniture are parametrically compiled from [`plan.js`](plan.js). To verify layout integrity and validate all architectural rules, run:

```bash
node projects/duplex-villa/check-plan.mjs
```

The script automatically fails and throws an error if:
- Any room overlaps another or exceeds the plot boundary;
- The ground floor has anything other than exactly one bedroom, or either bedroom deviates from 16'-0" × 16'-0";
- A kitchen (house or worker) or the pooja touches or sits directly beneath any bathroom;
- The house gains a third exterior entrance door, the foyer exceeds 80 sq.ft, or the jali screen fails to occlude the direct line of sight into the family hall;
- The formal living opens directly into private zones, or the pooja opens off anything other than the family hall;
- Any void pierces down to the ground floor, the OTS courtyard shifts away from the centre, or is roofed over;
- The work studio fails to match the game room's footprint within ±15% or fails to open from the first-floor lounge;
- The staircase deviates from a square, fails to climb clockwise, or fails to connect all three levels;
- A bathroom moves to the south-west, a cooking hob faces away from the east, a bed's headboard points away from the south, or water tanks leave the south-west;
- An upper wall sits without a ground-floor wall beneath it, or a roof wall lacks beam support;
- The septic tank leaves the north-west or encroaches within 15 m of the north-east borewell;
- The sump corner block shifts, the shop loses its road counter window, the motor room gets an exterior door or loses its interior shop door, anything touches the north-east corner, or there are fewer than five banana trees in the wash yard.

---

## 📁 File Structure

| File | Purpose |
| --- | --- |
| [`index.html`](index.html) | Main HTML5 interactive viewer interface with viewbar, layers drawer, inspector, and reference dialog |
| [`style.css`](style.css) | Minimalist black & white architectural UI styling, glass cards, HUD elements, and responsive layout |
| [`app.js`](app.js) | Three.js (r160) viewer engine: procedural textures, materials, camera fit solver, lighting, and raycaster |
| [`plan.js`](plan.js) | Single source of truth: 2D/3D coordinates, room definitions, doors, windows, furniture, and Vastu zones |
| [`check-plan.mjs`](check-plan.mjs) | Automated architectural rule checker and schedule compiler (Node.js ES module) |
| [`budget-and-10year-investment-plan.md`](budget-and-10year-investment-plan.md) | Per-sq.ft construction budget estimation (2026 baseline), 10-year inflation projection (2036), and Step-up SIP investment roadmap |
| [`assets/images/`](assets/images/) | High-resolution architectural snapshots covering all levels, CAD drawings, isometric views, night/day street views, exploded stacks, and detail close-ups |
