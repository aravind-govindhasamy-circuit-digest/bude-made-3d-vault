# First Home

A small first home on a working village farm. The house is one storey with two bedrooms, and on the terrace only the
stair cabin and a closed service room. Around it the whole 33-cent plot is a small farm for a family with children:
one native cow and her calf, three goats, ten country hens, a dog, a fodder plot that grows about half their
feed, a small biogas plant, a kitchen garden and fruit trees,
a play area, a worker's home and a farm shop on the street.

**Open it in 3D:** [viewer/?plan=first-home](../viewer/?plan=first-home) · the farm plan: [FARM-PLAN.md](FARM-PLAN.md) ·
the house's brief: [PLAN.md](PLAN.md) · plumbing, wiring and biogas: [SERVICES.md](SERVICES.md) · budget and farm
income: [BUDGET.md](BUDGET.md)

## The house

- **Size:** 28' × 34', 952 sq.ft built-up on the ground floor, plus 256 sq.ft on the terrace (stair cabin and service
  room). 856 sq.ft carpet downstairs.
- **Rooms:** sit-out and a portico with steps down to the forecourt, living and dining as one hall, pooja in the
  north-east, kitchen in the south-east, the master bedroom in the south-west with its bath, bedroom 2 in the
  north-west, a common bath, and an inside stair on the south side.
- **Kitchen utility yard:** outside the kitchen's service door, the Compact Duplex Lite's yard moved here: dish sink
  and cleaning trough under a tiled lean-to, grinding stone, vessel rack, a locked gas cage, a jali screen to the
  front, the grease trap before the banana circle.
- **Laundry court:** straight behind the house, on its west side: washing stone under a lean-to, a bucket rack,
  clothes lines, low walls; reached by the paved path round the south side.
- **Terrace:** a 12' × 12' service room over the master bedroom (washing machine point, sink, jali windows), the
  1,500 L tank on its roof.
- **Bare inside:** only the kitchen counter, the bath fittings and the pooja shelf. Grills and mesh on every window.
  The house's AWAY switch cuts everything but a night lamp, the terrace and the yard lights.

## The farm around it

| Zone | Where | What |
| --- | --- | --- |
| Animal yard | North-west | Cow shed and paddock, feed store, goat shed with a raised deck and a run, hen coop and run, all sized for the smaller herd |
| Fodder plot | North | Four long Napier beds on drip (two more on the north lawn), fodder trees on the north wall, two bee boxes |
| Kitchen garden | South, by the kitchen | Raised beds, curry leaf, drumstick, lemon, banana circle, compost bin, firewood stove, drying platform |
| Play area | South-east of the portico | Sandpit, swing, slide, see-saw, a bench, a hedge to the forecourt |
| Orchard and lawns | East and north of the house | Mango, jamun, sapota, guava, amla, lemon, pomegranate; coconut palms on the south and west walls |
| Back strip | West, behind the laundry court | The house septic tank, the biogas plant, the vermicompost shed, a neem |
| Worker's home | South-east, on the south wall | For a live-in caretaker: room, kitchen and bath, its own tank and septic tank |
| Shop and pump room | On the street beside the gate | A street window for milk, curd, eggs and vegetables; the pump over the sump; the farm board |
| Dog kennel | Beside the gate | The dog watches the gate |

The farm's wiring is on its own board, never cut by the house's AWAY switch, because the animals need water and light
every day. The 1 m³ biogas plant runs on the cow's dung and the kitchen waste and pipes gas to a second hob in the kitchen.

## Budget and income

All in about ₹66–93 lakh (₹73–102 lakh with a 10% contingency): the house with its additions, services and approvals
₹35.7–46.6 lakh, the farm ₹8.1–12.5 lakh, the worker's home, shop and kennel ₹9.3–12.5 lakh, the site ₹13.3–21.1
lakh. The farm earns an estimated ₹0.8–1.4 lakh a year gross; after feed, the vet and a part-time live-in caretaker
it runs at a small loss (₹0.1–1.3 lakh a year), about what the family's own milk, eggs and vegetables are worth.
Every line is in [BUDGET.md](BUDGET.md), and every animal and income figure is an estimate to check locally.

## To confirm

- The worker's home on the south wall by the gate, or beside the sheds.
- The shop on the street beside the gate; the car on the open forecourt (no garage).
- The laundry court reached round the south side (no back door); no solar.

## Checks

`npm test` runs [check-plan.mjs](check-plan.mjs): room sizes against NBC 2016, the stair, every room reachable from the
main door, the wet walls, the bare rule, the farm's rules (space per animal, sheds 25' from the house and 30' from the
play area, every septic tank and the biogas plant 15 m from the borewell, the shop on the street, trees' root
clearance from every plinth, pit and buried pipe), and that SERVICES.md and BUDGET.md are current
(`npm run services:first-home`, `npm run budget:first-home`).
