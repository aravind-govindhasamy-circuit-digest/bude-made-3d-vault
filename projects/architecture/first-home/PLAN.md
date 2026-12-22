# First Home: the plan before the build

> **Later (Dec 15):** the owner asked for a first floor with a grand master suite, solar, ACs, a fitted kitchen and
> household items. That reverses the "bare, ground floor only" brief below. The first floor, the terrace moved up and the
> fit-out are in [FIRST-FLOOR-PLAN.md](FIRST-FLOOR-PLAN.md); this file is kept as the record of the first brief.

The brief, in the owner's words: "it's my first home so let's make it as small and beautiful and budget of just
ground floor and terrace service room, a new home so remove everything, is fully empty a lot of times."

So this is a new, separate plan. The Compact Duplex Lite stays as it is.

Then: "make a new plan but the outer space is same please." So the plot, compound wall, gate, garden and trees,
forecourt, car shed, outbuildings, play area, sump corner and septic tank are the Compact Duplex Lite's, read straight
from its plan.js so the two stay the same outside. Only the house is new, standing where the big house's back corner
was; the rest of the big house's footprint becomes lawn.

**Since then (Dec 15):** the owner asked for a portico, the Lite's kitchen utility yard and a laundry court behind the
house, and for the whole plot to become a self-sufficient village farm, "not same as old". The outer space below is
replaced by [FARM-PLAN.md](FARM-PLAN.md); the house itself is as this file describes, with those three additions.

## Defaults I picked (to confirm)

| Choice | Default | Why |
| --- | --- | --- |
| Plot | The Lite's: 103' × 140' (about 33 cents), road and gate on the east | Your follow-up: the outer space stays the same |
| Where the house stands | On the Lite's back wall line, at its south-west corner | The back garden, kitchen garden, soil line and septic tank all stay where they were |
| Bedrooms | 2: master in the south-west with its own bath, bedroom 2 in the north-west | Smallest home that still has a room for parents or guests |
| Baths | 2: the master's and a common bath, 6' × 5'-6" clear (3 m², over the NBC 2.8 m² for a bath with a WC) | One for guests, so no one walks through the master |
| House | One storey, about 28' × 34' (952 sq.ft built-up) | Small, one slab, one set of foundations |
| Terrace | An inside stair to a stair cabin and a closed service room (12' × 12') over the master | Washing, rainy-day drying, storage; the water tanks sit on its roof (south-west, Vastu) |
| Finish | Light floors mixed by room (since 17 Dec): light vitrified in the living, dining, lobby and bedrooms, light granite in the kitchen, pantry, portico and stair, cream oxide in the store, red oxide on the thinnais, veranda and terrace stair room, anti-skid ceramic in the baths, yard and service room, Athangudi at the sit-out and the pooja; lime-white walls with the blue band on outside faces only; uPVC windows with grills, a teak main door, flush doors inside, a false ceiling only in the master bedroom (MODERN-OPTIONS.md) | Beautiful and cheap to keep; nothing to polish |
| Parking | A tiled car and bike shed on the forecourt (the farmhouse plan, 15 Dec) | See FARM-PLAN.md |
| Water | From the Lite's sump corner: the motor room pumps the 10,000 L sump to a 1,500 L tank on the service room | The sump and borewell are part of the outer space |

## Bare, because it is often empty

- No furniture, appliances, smart home, solar or workshop. Only what is built in: the kitchen counter and sink, the
  bath fittings, the pooja shelf and the washing stone.
- One door to the outside, the main door, with a grill safety door (the kitchen's service door gave way to a side
  veranda on 15 Dec).
  Grills and insect mesh on every window. The terrace door and the stair cabin lock.
- One main switch at the board cuts everything but a lamp circuit, the gate light and the tank's float switch.
  One stop valve at the tank shuts the house's water when nobody is in.
- Conduits laid now, empty, for a camera, Wi-Fi and an AC in each bedroom later, so nothing is chased into finished
  walls.
- A pebble strip round the plinth so rain does not splash the walls; lawn beyond it, as in the rest of the garden.
- Termite treatment under the floor, sloped sills and a drip edge on every slab, so an empty house does not rot.

## What the outer space keeps and leaves behind

- Kept: everything outdoors and every outbuilding, with their fixed fittings (baths, the worker kitchen's counter, the
  pump set, the play things, covers, trees, palms and hedges).
- Left with the big house: its kitchen yard by the thinnai (this house has a wash yard at its own kitchen door), the
  boiler, and every loose thing (cars, the workshop's machines, the worker's furniture, the dog's bed, the smart-home
  kit). The maker workshop is an empty store room here.

## Steps

1. Plan doc (this file).
2. plan.js: rooms, doors, windows, the stair, the terrace service room, the fixed fittings, the site; a viewer page.
3. services.js: plumbing and wiring basics drawn in the viewer, SERVICES.md from it.
4. BUDGET.md: low to high, line by line, at the same 2026 Tamil Nadu rates as the Compact Duplex Lite.
5. check-plan.mjs in npm test: areas, room sizes against NBC 2016, reach, the stair, the wet walls, the budget sum.
