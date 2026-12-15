# First Home

A small, bare first home for someone who will often be away: one storey with two bedrooms, and on the terrace only
the stair cabin and a closed service room. It stands on the [Compact Duplex Lite](../compact-duplex-lite/)'s plot,
inside the same outer space: the compound wall and gate, the garden and its trees, the forecourt and car shed, the
outbuildings, the play area, the sump corner and the septic tank. Only the house is new.

**Open it in 3D:** [viewer/?plan=first-home](../viewer/?plan=first-home) · the plan before the build: [PLAN.md](PLAN.md) ·
plumbing and wiring: [SERVICES.md](SERVICES.md) · budget: [BUDGET.md](BUDGET.md)

## The house

- **Size:** 28' × 34', 952 sq.ft built-up on the ground floor, plus 256 sq.ft on the terrace (stair cabin and service
  room). 856 sq.ft carpet downstairs.
- **Rooms:** sit-out, living and dining as one hall, pooja in the north-east, kitchen in the south-east with a wash yard
  outside its service door, the master bedroom in the south-west with its bath, bedroom 2 in the north-west, a common
  bath, and an inside stair on the south side.
- **Terrace:** a 12' × 12' service room over the master bedroom (washing machine point, sink, drying lines, jali
  windows so clothes dry with it locked), the 1,500 L tank on its roof, and the open terrace with a 3'-6" parapet.
- **Finish:** red-oxide floors, lime-white walls with a blue band, Athangudi tiles only at the sit-out and the pooja.

## Bare, because it is often locked

- No furniture, appliances, smart home or solar: only the kitchen counter, the bath fittings, the pooja shelf and the
  washing stone. The checks fail if anything loose is added inside.
- Two doors to the outside, each with a grill safety door; grills and insect mesh on every window; the stair cabin and
  terrace lock.
- An AWAY switch on the board cuts everything but the gate light, a night lamp, the terrace light and the pump with its
  float switch. A stop valve at the tank shuts the water.
- Empty conduits for a camera, Wi-Fi, a TV and an AC in each bedroom, so nothing is chased into finished walls later.

## Budget

₹31.3–40.1 lakh for the house (₹34.4–44.1 lakh with a 10% contingency), at the standard 2026 Coimbatore rate. The
outer space, if it still has to be built, is ₹42.3–60.2 lakh more, with the outbuildings the biggest part. Every line
is in [BUDGET.md](BUDGET.md).

## To confirm

- Whether the outer space is already built or still to build, and whether the outbuildings are needed now.
- Two bedrooms, and the house's place on the plot (on the Lite's back wall line, at its south-west corner).
- The 1,500 L tank fed from the sump corner, and the shared septic tank at the north-west.
- Athangudi tiles at the sit-out and pooja, or plain oxide everywhere to save a little more.

## Checks

`npm test` runs [check-plan.mjs](check-plan.mjs): room sizes against NBC 2016, the stair, every room reachable from the
main door, the wet walls, the bare rule, the outer space still matching the Lite's, the trees' root clearance from
the house, and that SERVICES.md and BUDGET.md are current (`npm run services:first-home`, `npm run budget:first-home`).
