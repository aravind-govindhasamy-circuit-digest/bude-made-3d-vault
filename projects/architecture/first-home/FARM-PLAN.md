# First Home: the village farm plan

The brief, in the owner's words: "here need portico and steps outside please and the same kitchen outer utility please
and the laundry court straight back side of the home. Make the whole plot as like a farm house in the village with
children, cow and dog and goat shed which make money and self sufficient. First make a full plan then execute, the
worker home and shop stay but budgeted. Not same as old please."

So the house stays as it is (small, one storey, the service room on the terrace), with three additions, and the whole
plot around it is redrawn as a small working farm for a family with children. It no longer copies the Compact Duplex
Lite's outer space. This file is the plan; [plan.js](plan.js), [services.js](services.js) and [budget.js](budget.js)
carry it out, and [check-plan.mjs](check-plan.mjs) holds it to the rules below.

**Every animal, yield, price and income figure here is my estimate, not a sourced number.** They are typical-looking
figures for western Tamil Nadu that I picked to plan with. Check them with the local veterinary hospital, the milk
society and the KVK (farm science centre) before buying animals.

## 1. The house: three additions

| Addition | Where | What |
| --- | --- | --- |
| Portico and steps | In front of the sit-out, 16' × 7' at plinth level | One flat RCC canopy over the sit-out and the portico on four pillars; three steps down to the forecourt, 8' wide |
| Kitchen utility yard | South of the kitchen, outside its service door, 8'-7" × 16' | The Compact Duplex Lite's kitchen yard, moved here as it was: dish sink and cleaning trough under a tiled lean-to, grinding stone, vessel rack, the gas cylinders in a locked cage, a yard wall on the south, a terracotta jali screen on the street side, the grease trap before the garden |
| Laundry court | Straight behind the house (west), 24'-7" × 11'-7" | The Lite's laundry court, moved here: washing stone and its tank under a lean-to on the house's back wall behind the baths, a bucket rack, clothes lines in the afternoon sun, low walls with a gap for the path |

The house keeps only its two outside doors (main door and kitchen service door), so the laundry court is reached by the
paved path round the south side, past the kitchen garden. The old wash yard at the kitchen door goes; its washing stone
moves to the laundry court.

## 2. Layout of the plot

Same plot, 103' (north–south) × 140' (east–west), about 33 cents, the road and the gate on the east. Plan feet,
x south → north, y west → east; the house is [0, 0, 28, 34].

| Zone | Where (x0, y0, x1, y1) | Why there |
| --- | --- | --- |
| House, portico, forecourt | House as before; forecourt [10, 46.5, 56, 64] | The car stands on the forecourt; no garage, to keep the budget down |
| Kitchen garden | South strip [-17.6, -12, -8.6, 46] and [-8.6, -12, -0.4, 18], beside the master bedroom | Kitchen side (Agni); beds, curry leaf, drumstick, lemon, banana pit on the kitchen's grey water, adupu, drying platform, compost bin |
| Children's play area | [-8, 52, 8, 74], south-east of the portico | Seen from the kitchen window and the portico, far from the animals and off the drive; a hedge on the forecourt side |
| Fruit trees | South-east orchard and the lawn north of the house | Mango, jamun, sapota, guava, lemon, pomegranate, amla, two bee boxes; coconut palms on the south and west walls |
| Animal yard | North-west, [57, -30, 85, 22] | Vastu puts the cattle shed in the north-west (Vayavya); the sheds stand 28' or more from the house and downwind of it for the south-west wind of most of the year; the back corner keeps the smell and the flies off the road |
| Fodder plot | North, [57, 24, 85, 90] | CO-5 Napier in four beds, fodder trees along the north wall; next to the sheds and the farm track |
| Farm track | [46, -8, 56, 47], off the forecourt | Fodder, straw and feed come in by tempo or tractor straight to the sheds without crossing the garden |
| Worker's home | South-east corner on the south wall, [-18, 82, -6, 103] | By the gate side and the orchard; its own septic tank; watches the gate with the dog |
| Shop and pump room | On the street north of the gate, [54, 100, 69, 110] | A street window sells the farm's milk, curd, eggs and vegetables; the pump room beside it over the sump |
| Dog kennel | Beside the gate on the south, [26, 103, 34, 110] | The dog guards the gate by day and runs the compound at night |
| Borewell and sump | North-east, by the pump room | Water in the north-east (Vastu); 15 m or more from every septic tank and the biogas plant |
| Back strip | West wall, behind the laundry court | The house septic tank and soak pit, the vermicompost shed, the biogas plant, a neem and coconut palms |

## 3. Animals

Kept small enough for one worker and the family, and for 33 cents.

| Animal | How many | Shelter | Space used (design norm I used) |
| --- | --- | --- | --- |
| Cows | 2 crossbred cows, calving about six months apart so there is always milk, and their calf | Cow shed 14' × 22' (308 sq.ft): open front on the paddock, tiled lean-to roof, manger along the north wall, sloped floor to a dung channel, calf corner | 3.5 m² covered and 7 m² open per cow, 2 m² per calf: 97 sq.ft covered and 183 sq.ft open needed; 308 sq.ft each given |
| Paddock | for the cows | 14' × 22' (308 sq.ft), earth floor, trough, fenced, gate to the track | as above |
| Goats | 6 does (Kanni or Tellicherry type) and their kids; no buck (a neighbour's buck or AI) | Goat shed 14' × 14' with a slatted deck 3' off the ground and a ramp; run 14' × 14' in front | 1 m² covered per doe and 0.4 m² per kid, 1.5 m² open per doe and 0.6 m² per kid: about 108 sq.ft covered and 161 sq.ft open for 6 does and 10 kids; 196 sq.ft each given |
| Country hens | 20 hens and a rooster | Raised coop 7' × 5' with nest boxes; run 28' × 8' along the fodder plot | 1.5 sq.ft a bird at night (35 sq.ft for 21), about 10 sq.ft a bird in the run |
| Dog | 1 (a desi breed adopted locally) | Kennel 8' × 7' by the gate | — |
| Bees | 2 boxes of Indian bees | In the orchard | — |
| Feed store | — | Closed 14' × 8' room between the cow shed and the goat shed: concentrate and bran in bins, straw, the chaff cutter, milk cans; the 1,000 L shed tank on its roof | — |

## 4. Fodder: what the plot can and cannot grow

- **Need:** about 25 kg of green fodder a day for each cow, 10 kg for the calf and about 4 kg for each doe, with
  kids at half: about 90 kg a day, or 33 tonnes a year, plus dry straw and 2–3 kg of concentrate a day for a cow in milk.
- **Grown here:** four Napier beds of 60' × 5' (1,200 sq.ft, about 0.011 ha), first cut 75–90 days after planting,
  then every 45–60 days. At an assumed 200–300 tonnes per hectare a year that is 2–3 tonnes. The fodder trees on the
  north wall (agathi, subabul, gliricidia) add perhaps 1–2 tonnes of leaf, mostly for the goats.
- **So:** the plot grows only about a tenth of the fodder. The rest is bought green fodder, paddy straw and
  concentrate, and it is the farm's biggest running cost. Leasing half an acre to an acre nearby for fodder would
  change the numbers more than anything else in this plan.

## 5. Water, gas and the dung loop

- **Water:** the borewell fills a 10,000 L sump; the pump room lifts it to the house's 1,500 L tank on the service
  room and to the 1,000 L shed tank on the feed store, which feeds the troughs and a wash tap. Drip lines water the
  fodder beds, the kitchen garden and the fruit trees. The house's terrace rain goes to its recharge pit, as before.
- **Daily water (assumed):** cows and shed washing about 250 L, goats and hens about 70 L, the house about 400 L,
  drip watering 600–1,000 L in the dry months: 1,300–1,700 L a day at the peak.
- **Biogas:** the dung of two cows, about 40 kg a day, feeds a 2 m³ fixed-dome plant between the paddock and the
  back garden. That gives roughly 1.5–2 m³ of gas a day, about two to three hours on one burner: most of the daily
  cooking. A buried gas pipe runs to the kitchen; the LPG cylinders stay as backup.
- **Slurry and compost:** the plant's slurry and the goat and hen droppings go to two vermicompost beds under a
  lean-to; the compost feeds the fodder beds, the kitchen garden and the trees, and the surplus is sold.
- **Kitchen and dish water** go through the grease trap to the banana pit, as before. Soil water goes to septic tanks
  only: one for the house behind the laundry court, one for the worker's home.

## 6. What it earns (estimates)

All figures ₹ lakh a year, low–high, once everything is running (the second year on). Coconuts start only in year five
or six.

| Line | How I worked it out | Gross |
| --- | --- | --- |
| Milk | About 10 L a day sold (two cows staggered, minus 2 L for the family), half to the milk society at ₹35–40 a litre and half through the shop at ₹50–60 | 1.1–2.2 |
| Calves | About two a year; bull calves sold young, heifers kept or sold | 0.1–0.3 |
| Goats | About 10 kids raised a year from 6 does, sold at 6–8 months for ₹5,000–8,000 each | 0.5–0.8 |
| Eggs and birds | About 700 eggs a year sold at ₹12–15 after the family's share, cockerels and old hens | 0.1–0.2 |
| Vermicompost | 1–1.5 tonnes sold at ₹8–12 a kilo | 0.1–0.2 |
| Coconuts, honey, fruit surplus | 5 palms from year five or six, 2 bee boxes | 0.1–0.2 |
| **Gross** | | **2.0–3.9** |

| Running cost | | ₹ lakh a year |
| --- | --- | --- |
| Cow feed: concentrate, bought green fodder and straw | | 1.0–1.5 |
| Goat and hen feed | | 0.25–0.4 |
| Vet, vaccines, insurance, AI | | 0.2–0.3 |
| Electricity for the farm, repairs | | 0.1–0.15 |
| **Running costs** | | **1.55–2.35** |
| A full-time live-in worker at ₹12,000–18,000 a month | | 1.45–2.15 |

**The honest answer:** before the worker's wage the farm clears somewhere between losing ₹0.3 lakh and making ₹2.3
lakh a year; with a full-time worker it comes to between losing ₹2.4 lakh and making ₹0.8 lakh, so more likely a small
loss than a profit. What the family gains for certain is its
own food: about 2 L of milk a day, eggs, vegetables, fruit, coconuts, honey and most of the cooking gas, worth about
₹0.8–1.1 lakh a year at shop prices. It will not repay what the farm costs to set up. Three things move it most:
leasing land for fodder, selling more milk through the shop at retail, and the family doing some of the work.

## 7. Self-sufficiency

| Need | From the farm | Still bought |
| --- | --- | --- |
| Milk, curd, ghee | All of it | — |
| Eggs | Most of it | — |
| Vegetables and greens | Most of the year, from the kitchen garden | Onions, potatoes, out-of-season vegetables |
| Fruit | Mango, guava, sapota, banana, lemon, pomegranate, coconut in season | The rest |
| Cooking fuel | Most of it, from biogas | LPG as backup |
| Compost | All of it | — |
| Water | Borewell and rain recharge | — |
| Fodder | About a tenth | Most of it (see section 4) |
| Electricity | — | All of it (no solar in this plan, to keep the budget down) |

## 8. Animals need someone every day

The house was planned to be locked up and empty for long spells. The animals change that: cows are milked twice a day
and every animal is fed and watered every day. So the worker lives on site, and the farm's wiring is on its own board
(in the pump room) that the house's AWAY switch does not cut: the shed lights, the pump, the shop and the worker's
home stay on while the family's house is shut.

## 9. Phases

1. **Build:** compound wall and gate, borewell and sump, the house with the portico, kitchen yard and laundry court,
   the house septic tank, the worker's home and the shop shell, the pump room.
2. **Plant (first monsoon):** coconut palms, fruit trees, fodder trees on the north wall, the Napier beds, the kitchen
   garden. Napier needs about three months before the first cut.
3. **Animals, one kind at a time:** feed store, coop and hens first (cheapest to learn on); then the goat shed and the
   does; then the cow shed, biogas plant and vermicompost beds, and the first cow once the fodder is growing and the
   worker is in. The second cow about six months later, so the milk never stops.
4. **Sell:** open the shop when the milk is steady; bee boxes when the trees flower.

## 10. Rules the checks hold the plan to

- The house is unchanged inside and stays bare; only its portico, kitchen yard and laundry court are new.
- Each shelter gives at least the space per animal in section 3.
- Animal pens and sheds are at least 25' from the house's plinth and 30' from the play area; the biogas plant and the
  compost beds at least 15' from the house.
- Every septic tank and soak pit, and the biogas plant, at least 15 m (49') from the borewell.
- The shop is on the street, beside the gate, with a street window.
- Trees keep the root clearance the Compact Duplex Lite uses: from every building's plinth, every pit and tank, and
  every buried pipe.
- Every animal kind in section 3 is drawn.

## 11. Budget approach

Low–high, line by line, at the same 2026 rates as before (the house at the standard Coimbatore band), split into:
the house with its three additions; its services; the farm (sheds, feed store, biogas, compost, fences, fodder,
drip, animals, equipment); the outbuildings kept modest (the worker's home, the shop and pump room, the kennel); the
site (compound wall, gate, paving, play area, borewell, sump, septic tanks); and approvals. A 10% contingency on top.
The income above goes in the same file as an estimate, separate from the build cost. Results in
[BUDGET.md](BUDGET.md).
