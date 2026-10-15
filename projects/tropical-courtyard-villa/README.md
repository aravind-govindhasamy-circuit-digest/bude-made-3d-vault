# Tropical Courtyard Villa — ground floor plan

An east-facing Kerala villa drawn as an interactive black & white 3D plan. Open
[`index.html`](index.html) through a local server (ES modules do not load from `file://`):

```bash
npm start            # from the repo root, then open /projects/tropical-courtyard-villa/
```

![Reference placements](ref-images/ref_plan_3.png)

## What the viewer shows

| View | What it is for |
| --- | --- |
| **3D plan** | Clean top-down cutaway, like reference plan 3: walls sliced at 4'-6", every room labelled with its clear size |
| **Top** | Straight-down orthographic plan with a live scale bar |
| **CAD drawing** | Pure black & white line drawing, like reference plan 4 (walls poché, door swings, window symbols, dimensions) |
| **Isometric** | 3D model view to read heights, furniture and the stair |
| **Street** | Eye-level view of the east facade: hip roof, Kerala entrance gable, thinnai pillars |

- **Click a room** (or a row in the room schedule): clear size in ft-in and metres, area, which rooms it opens from, windows and the way they face, Vastu zone, and notes.
- **Wall cut** slider: raise it to see window glass, mirrors and the TV screens; switch on **Roof** for the full house.
- **Vastu grid** overlays the nine mandala zones on the plan.
- **Save PNG** exports the current view at 2–3× resolution, labels included.
- Keys `1`–`5` switch views, `Esc` clears the selection.

## Layout (all rules from the brief)

- **Arrival:** car porch with gate at the front-left, side door straight into the foyer; sit-out and steps to the main door on the east face; thinnai verandah with charupadi bench along the full left side.
- **Centre:** grand hall on the brahmasthan. The pooja room sits centred on its rear wall with carved double doors. The dog-legged stair opens off the hall, directly behind the porch.
- **Kitchen suite (rear-right):** open kitchen with island, closed work kitchen, store, and utility/wash with a service door. The dining is open to the kitchen and to **family living**.
- **Master suite (south-west):** 16'-0" × 16'-0" bedroom → walk-in wardrobe → **4-division bath** (1 tub · 2 wet shower · 3 WC · 4 dry vanity with two mirrors for a couple).
- **Suite 2 (north-east):** entered from the hall through its own wardrobe lobby, with the **same 4-division bath**.
- **Game & theatre room** next to the foyer; the suite 2 wardrobe wall separates it from the bedroom.
- **Common bath & toilet** off the hall, on the south side.
- **Kitchen and pooja never share a wall with any bathroom.**

## Room schedule

| Room | Group | Clear size | sq.ft | Vastu zone |
| --- | --- | --- | --- | --- |
| Car Porch | Arrival | 12'-7½" × 19'-7½" | 248 | SE · Agni |
| Thinnai Verandah | Arrival | 6'-7½" × 72'-0" | 477 | S · Yama |
| Sit-out | Arrival | 12'-0" × 3'-7½" | 44 | SE · Agni |
| Entrance Foyer | Arrival | 11'-4½" × 19'-4½" | 220 | SE · Agni |
| Grand Hall | Living | 26'-6" × 23'-6" | 645 | C · Brahmasthan |
| Pooja Room | Living | 7'-6" × 9'-6" | 71 | W · Varuna |
| Family Living | Living | 23'-4½" × 17'-9" | 415 | N · Kubera |
| Dining | Living | 15'-7½" × 16'-3" | 254 | NW · Vayavya |
| Game & Theatre | Living | 14'-6" × 19'-4½" | 281 | E · Indra |
| Open Kitchen | Kitchen | 16'-9" × 16'-0" | 268 | W · Varuna |
| Closed Kitchen | Kitchen | 16'-6" × 10'-10½" | 179 | W · Varuna |
| Store | Kitchen | 7'-6" × 17'-4½" | 130 | W · Varuna |
| Utility & Wash | Kitchen | 15'-4½" × 10'-10½" | 167 | NW · Vayavya |
| Master Bedroom | Master Suite | 16'-0" × 16'-0" | 256 | SW · Nairutya |
| Walk-in Wardrobe | Master Suite | 5'-10½" × 27'-4½" | 161 | SW · Nairutya |
| Master Bath | Master Suite | 16'-0" × 10'-10½" | 174 | SW · Nairutya |
| Suite 2 Wardrobe | Suite 2 | 5'-10½" × 25'-4½" | 149 | NE · Ishanya |
| Bedroom 2 | Suite 2 | 17'-0" × 14'-0" | 238 | NE · Ishanya |
| Suite 2 Bath | Suite 2 | 17'-0" × 10'-10½" | 185 | NE · Ishanya |
| Common Bath | Service | 9'-4½" × 8'-0" | 75 | S · Yama |
| Staircase | Service | 12'-4½" × 14'-10½" | 184 | S · Yama |

**Carpet area (indoor rooms): 4,053 sq.ft · 376.5 m²** — building footprint 64'-9" × 72'-9", plus a 6'-7½" thinnai.

Clear sizes are measured inside the walls: 9" outer walls, 6" partitions. The viewer and the table are computed from the same data, so they always match.

## Changing the layout

Everything is generated from [`plan.js`](plan.js): room rectangles (wall centre-lines, in feet), doors, windows,
furniture and label positions. Walls, openings, clear sizes and areas are derived — nothing is typed twice.

After an edit, check the rules and print a fresh schedule:

```bash
node projects/tropical-courtyard-villa/check-plan.mjs
```

It fails if rooms overlap or leave gaps, if a kitchen or the pooja touches a bathroom, if a room cannot be reached
from the foyer, if the master stops being 16'-0" × 16'-0", or if the two suites stop having the same 4-division bath.

## Files

| File | |
| --- | --- |
| `index.html` | Opens this plan in the shared viewer, [`viewer/?plan=tropical-courtyard-villa`](../../viewer/?plan=tropical-courtyard-villa) |
| `plan.js` | Layout data + derived geometry, the dog-leg stair, and the viewer's `SITE` block (incl. the hip roof) |
| `check-plan.mjs` | Rule check and schedule |
| `ref-images/` | The four reference images from the brief |
| `tropical_villa_floorplan.scad`, `*.stl`, `floorplan_blueprint.svg`, `renders/` | Earlier layout. They do not match the current plan |
