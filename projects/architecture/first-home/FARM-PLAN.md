# First Home: the village farm plan

> **Later changes (Dec 16–17):** a kinaru (open well) by the sump as the first water source (section 5); no pump room (submersible pumps; the farm board is in the gate building's utility room), the dog in its own kennel by the drive, a 7' compound wall, and the veranda under a steel roof. See [NEXT-CHANGES.md](NEXT-CHANGES.md); the plan code is the source.

The brief, in the owner's words: "here need portico and steps outside please and the same kitchen outer utility please
and the laundry court straight back side of the home. Make the whole plot as like a farm house in the village with
children, cow and dog and goat shed which make money and self sufficient. First make a full plan then execute, the
worker home and shop stay but budgeted. Not same as old please."

Then, on the fodder question: "Keep fewer animals." So the herd below is cut to one native cow and her calf, three does
and ten hens, the sheds are smaller, and the space they free goes to fodder, so the plot grows about half of what the
animals eat instead of a tenth.

So the house stays as it is (small, one storey, the service room on the terrace; it later grew a first floor, see
[FIRST-FLOOR-PLAN.md](FIRST-FLOOR-PLAN.md)), with three additions, and the whole
plot around it is redrawn as a small working farm for a family with children. It no longer copies the Compact Duplex
Lite's outer space. This file is the plan; [plan.js](plan.js), [services.js](services.js) and [budget.js](budget.js)
carry it out, and [check-plan.mjs](check-plan.mjs) holds it to the rules below.

**Every animal, yield, price and income figure here is my estimate, not a sourced number.** They are typical-looking
figures for western Tamil Nadu that I picked to plan with. Check them with the local veterinary hospital, the milk
society and the KVK (farm science centre) before buying animals.

## 1. The house: its additions

| Addition | Where | What |
| --- | --- | --- |
| Portico and steps | In front of the sit-out, 16' × 7' at plinth level | One flat RCC canopy over the sit-out and the portico on four pillars; three steps (6" risers, 12" treads) down to the forecourt across its full 16' width |
| Thinnai | On the sit-out, one each side of the main door | Red-oxide platforms 1'-6" high and 3' deep with a sloped backrest on the house wall, 5' and 4'-3" long |
| Side veranda | South side and the front of the kitchen, 5' wide, [-5, 0, 0, 34] and [-5, 34, 12, 39] | At plinth level under an RCC canopy on seven pillars, red-oxide floor; steps down to the kitchen yard halfway along and to the laundry court path at the back |
| Kitchen utility yard | South of the kitchen, beside the side veranda, 8'-7" × 16' | The Compact Duplex Lite's kitchen yard, moved here as it was: dish sink and cleaning trough under a tiled lean-to, grinding stone, vessel rack, the gas cylinders in a locked cage, a yard wall on the south, a terracotta jali screen on the street side, the grease trap before the garden |
| Laundry court | Straight behind the house (west), 24'-7" × 11'-7" | The Lite's laundry court, moved here: washing stone and its tank under a lean-to on the house's back wall behind the baths, a bucket rack, clothes lines in the afternoon sun, low walls with a gap for the path |

The house has one outside door, the main door: the kitchen has no second door. The side veranda takes you from the
sit-out round to the kitchen yard and on to the laundry court, under cover all the way to the back steps. The old wash
yard at the kitchen door goes; its washing stone moves to the laundry court.

## 2. Layout of the plot

Same plot, 103' (north–south) × 140' (east–west), about 33 cents, the road and the gate on the east. Plan feet,
x south → north, y west → east; the house is [0, 0, 28, 34].

| Zone | Where (x0, y0, x1, y1) | Why there |
| --- | --- | --- |
| House, portico, forecourt | House as before; forecourt [10, 46.5, 56, 66.5] | The portico steps land on the forecourt |
| Car and bike shed | [28.5, 47, 44.5, 66], on the forecourt beside the portico steps | Open tiled shed on steel posts for one car (nose to the gate) and two scooters and the cycles; a light and a socket on the farm board |
| Kitchen garden | South strip [-17.6, -12, -13.6, 46] and round the kitchen yard, beside the master bedroom | Kitchen side (Agni); beds, curry leaf, drumstick, lemon, banana pit on the kitchen's grey water, adupu, drying platform, compost bin |
| Children's play area | [-8, 52, 8, 74], south-east of the portico | Seen from the kitchen window and the portico, far from the animals and off the drive; a hedge on the forecourt side |
| Fruit trees | South-east orchard and the lawn north of the house | Mango, jamun, sapota, guava, lemon, pomegranate, amla, two bee boxes; coconut palms on the south and west walls |
| Animal yard | North-west, [57, -30, 85, 6] | Vastu puts the cattle shed in the north-west (Vayavya); the sheds stand 28' or more from the house and downwind of it for the south-west wind of most of the year; the back corner keeps the smell and the flies off the road |
| Fodder plot | North, [57, 6, 85, 90], and two beds on the north lawn | CO-5 Napier in six beds, fodder trees along the north wall; next to the sheds and the farm track |
| Farm track | [46, -16, 56, 46.5], off the forecourt | Fodder, straw and feed come in by tempo or tractor straight to the sheds without crossing the garden |
| Worker's home | South-east corner on the south wall, [-18, 82, -6, 103] | By the gate side and the orchard; its own septic tank; watches the gate with the dog |
| Shop and pump room | On the street north of the gate, [54, 100, 69, 110] | A street window sells the farm's milk, curd, eggs and vegetables; the pump room beside it over the sump |
| Dog kennel | Beside the gate on the south, [26, 103, 34, 110] | The dog guards the gate by day and runs the compound at night |
| Borewell and sump | North-east, by the pump room | Water in the north-east (Vastu); 15 m or more from every septic tank and the biogas plant |
| Kinaru (open well), pumpset room, thanni thotti | The fodder plot's east end, the well centred at (64, 77), the room and the thotti between it and the sump | Dec 17: the first water source, its pump filling the sump; 15 m or more from every pit and animal shed; parapet and lockable cover |
| Back strip | West wall, behind the laundry court | The house septic tank and soak pit, the vermicompost shed, the biogas plant, a neem and coconut palms |

## 3. Animals

Kept small enough for a part-time caretaker and the family, and so the 33 cents can grow about half their fodder.

| Animal | How many | Shelter | Space used (design norm I used) |
| --- | --- | --- | --- |
| Cow | 1 native cow (a local Tamil Nadu breed: smaller, hardier and eats less than a crossbred) and her calf | Cow shed 14' × 12' (168 sq.ft): open front on the paddock, tiled lean-to roof, manger along the north wall, sloped floor to a dung channel | 3.5 m² covered and 7 m² open for the cow, 2 m² covered and 3 m² open for the calf: 59 sq.ft covered and 108 sq.ft open needed; 168 sq.ft each given |
| Paddock | for the cow and calf | 14' × 12' (168 sq.ft), earth floor, trough, fenced, gate to the passage | as above |
| Goats | 3 does (Kanni or Tellicherry type) and their kids; no buck (a neighbour's buck or AI) | Goat shed 14' × 10' with a slatted deck 3' off the ground and a ramp; run 14' × 10' in front | 1 m² covered per doe and 0.4 m² per kid, 1.5 m² open per doe and 0.6 m² per kid: about 54 sq.ft covered and 81 sq.ft open for 3 does and 5 kids; 140 sq.ft each given |
| Country hens | 10 hens and a rooster | Raised coop 5' × 4' with nest boxes; run 28' × 6' beside the fodder plot | 1.5 sq.ft a bird at night (17 sq.ft for 11), about 15 sq.ft a bird in the run |
| Dog | 1 (a desi breed adopted locally) | Kennel 8' × 7' by the gate | — |
| Bees | 2 boxes of Indian bees | In the orchard | — |
| Feed store | — | Closed 14' × 8' room between the cow shed and the goat shed: concentrate and bran in bins, straw, the chaff cutter, milk cans; the 500 L shed tank on its roof | — |

## 4. Fodder: what the plot can and cannot grow

- **Need:** about 15 kg of green fodder a day for a native cow, about 2 kg a day for her calf averaged over the year
  (it is sold or weaned young), 4 kg for each doe and about 5 kg a day for the kids: about 33 kg a day, or 12 tonnes
  a year, plus dry straw and 1–2 kg of concentrate a day while the cow is in milk.
- **Grown here:** four Napier beds 5' wide in the fodder plot (the two west ones stop short of the kinaru) and two of
  4' wide on the north lawn, about 1,700 sq.ft (0.016 ha); first cut 75–90 days after planting, then every 45–60 days.
  At an assumed 200–300 tonnes per hectare a year that is 3.2–4.7 tonnes. Thirteen fodder trees on the north wall (agathi, subabul, gliricidia) add
  perhaps 1.5–2.5 tonnes of leaf, mostly for the goats.
- **So:** the plot grows about 4.7–7.2 tonnes, roughly half of the green fodder (it was a tenth with the bigger herd).
  The rest is bought green fodder and paddy straw, with a little concentrate. Leasing land nearby would still close
  the gap; it is not in this plan.

## 5. Water, gas and the dung loop

- **Water:** two sources fill the 10,000 L sump by the gate. The **kinaru** (open well) in the fodder plot's east end
  comes first: 8' across inside, stone-lined, about 35' deep until the water (a local well digger finds the real depth),
  a 3' stone parapet, a lockable steel mesh cover and a pulley frame. A 1 HP pumpset in a small **pumpset room** (6' × 6',
  between the well and the sump, with its starter and dry-run cut-out) fills the sump through a short pipe, and a small
  **thanni thotti** beside the room (4' × 5', 2'-6" high, about 850 L) for washing tools, vessels and feet, with a tap; its
  overflow runs in a short channel to the fodder beds. The **borewell** in the north-east corner tops the sump up only when the well runs low; a
  relay node runs the two pumps one at a time from level sensors in the well and the sump. A submersible pump in the
  sump lifts the water to the house's 1,500 L tank on the stair room and service room roof and to the 500 L shed tank
  on the feed store, which feeds the troughs and a wash tap. Drip lines water the fodder beds, the kitchen garden and
  the fruit trees, rain water first from the 10,000 L tank under the north lawn. The overflow goes to the recharge pit.
- **Why the kinaru sits there:** more than 15 m (49') from every septic tank, soak pit and the biogas plant, and from the
  cow shed, the goat shed and runs, the hen run and the compost shed, so dung and soil water stay away from it; next
  to the sump, so its pipe is short; inside the fenced fodder plot, away from the play area, and covered, so a child
  or an animal cannot fall in. A well that is open to the sky collects leaves, so keep the cover on and clean it out
  before the monsoon.
- **Daily water (assumed):** the cow and shed washing about 120 L, goats and hens about 35 L, the house about 400 L,
  drip watering 700–1,100 L in the dry months: 1,250–1,650 L a day at the peak.
- **Biogas:** one native cow's dung, about 10–12 kg a day, with the kitchen waste, feeds a 1 m³ fixed-dome plant
  between the paddock and the back garden. That gives roughly 0.4–0.6 m³ of gas a day, about 40–60 minutes on one
  burner: part of the daily cooking (estimate). A buried gas pipe runs to the kitchen; the LPG stays as the main fuel.
- **Slurry and compost:** the plant's slurry and the goat and hen droppings go to two vermicompost beds under a
  lean-to; the compost feeds the fodder beds, the kitchen garden and the trees, and the surplus is sold.
- **Kitchen and dish water** go through the grease trap to the banana pit, as before. Soil water goes to septic tanks
  only: one for the house behind the laundry court, one for the worker's home.

## 6. What it earns (estimates)

All figures ₹ lakh a year, low–high, once everything is running (the second year on). Coconuts start only in year five
or six.

| Line | How I worked it out | Gross |
| --- | --- | --- |
| Milk | A native cow gives about 4–6 L a day in milk and is dry 2–3 months a year; after the family's 1.5–2 L, about 1.5–2 L a day sold through the shop and to neighbours at ₹50–70 | 0.3–0.5 |
| Calves | About one every 15 months; a bull calf sold young, a heifer kept to replace the cow later | 0.05–0.1 |
| Goats | About 5 kids raised a year from 3 does, sold at 6–8 months for ₹5,000–8,000 each | 0.25–0.4 |
| Eggs and birds | About 350 eggs a year sold at ₹12–15 after the family's share, cockerels and old hens | 0.05–0.1 |
| Vermicompost | 0.4–0.7 tonnes sold at ₹8–12 a kilo | 0.05–0.1 |
| Coconuts, honey, fruit surplus | 5 palms from year five or six, 2 bee boxes | 0.1–0.2 |
| **Gross** | | **0.8–1.4** |

| Running cost | | ₹ lakh a year |
| --- | --- | --- |
| Cow feed: concentrate, straw, and the half of the green fodder the plot does not grow | | 0.3–0.5 |
| Goat and hen feed | | 0.08–0.15 |
| Vet, vaccines, insurance, AI | | 0.08–0.12 |
| Electricity for the farm, repairs | | 0.08–0.12 |
| **Running costs** | | **0.54–0.89** |
| A live-in caretaker, part-time on the farm (2–3 hours a day) with the room free, at ₹8,000–10,000 a month | | 0.96–1.2 |

**The worker:** with one cow, three goats and ten hens the animals take about 2–3 hours a day (milking twice,
feeding, cleaning, cutting fodder), so a full-time farm hand is no longer needed. But the house is often empty and the
animals need someone every day, so someone still lives in the worker's home: a caretaker who does the farm work, keeps
an eye on the house and the gate, and is free to take other work in the village for the rest of the day, paid a part
wage with the room free.

**The honest answer:** before the caretaker's wage the farm comes to between losing ₹0.1 lakh and making ₹0.9 lakh a
year; after it, between losing ₹1.3 lakh and losing ₹0.1 lakh, a small loss. The family's own milk, eggs,
vegetables, fruit and some of its cooking gas are worth about ₹0.6–0.8 lakh a year at shop prices, so in food the
farm roughly pays its way. It will not repay what it costs to set up. If the family did the farm work themselves, it
would clear up to about ₹0.9 lakh a year.

## 7. Self-sufficiency

| Need | From the farm | Still bought |
| --- | --- | --- |
| Milk, curd, ghee | Most of the year | Milk for the 2–3 months the cow is dry |
| Eggs | Most of it | — |
| Vegetables and greens | Most of the year, from the kitchen garden | Onions, potatoes, out-of-season vegetables |
| Fruit | Mango, guava, sapota, banana, lemon, pomegranate, coconut in season | The rest |
| Cooking fuel | Part of it, from biogas | LPG, still the main fuel |
| Compost | All of it | — |
| Water | Borewell and rain recharge | — |
| Fodder | About half | The other half, straw and concentrate (see section 4) |
| Electricity | — | All of it (no solar in this plan, to keep the budget down) |

## 8. Animals need someone every day

The house was planned to be locked up and empty for long spells. The animals change that: cows are milked twice a day
and every animal is fed and watered every day. So the caretaker lives on site, and the farm's wiring is on its own board
(in the pump room) that the house's AWAY switch does not cut: the shed lights, the pump, the shop and the worker's
home stay on while the family's house is shut.

**Automation (15 Dec 2026, Aravind's pick from MODERN-OPTIONS.md):** to take the daily rounds off the caretaker, one
ESP32 farm controller in the feed store, on the farm board, with phone alerts over Wi-Fi:

- **Water:** ultrasonic level sensors in the sump, the house tank and the shed tank; a relay node in the pump room
  starts and stops the sump pump and the borewell from them (the dry-run cut-out stays). Automatic drinking bowls for
  the cow, the calf and the goats.
- **Drip:** four solenoid valves in a box on the feed store wall (fodder beds, kitchen garden, fruit trees, north lawn
  beds), each opened when its soil-moisture sensor says the bed is dry.
- **Hens:** an automatic coop door that opens at first light and shuts at dusk, a hanging feeder and nipple drinkers.
- **Cow shed:** a fan and a misting line on a thermostat, on above 32°C.
- **Cameras:** two Wi-Fi cameras on the feed store wall, on the house recorder.
- **Alerts:** a tank low or overflowing, the borewell dry, the coop door stuck, the shed too hot.

About ₹0.4–0.7 lakh in all (my estimate; the drinking bowls are a shop price). It cuts the trips, but the cow still needs
milking and the animals a daily look, so the caretaker stays.

## 9. Phases

1. **Build:** compound wall and gate, borewell and sump, the house with the portico, kitchen yard and laundry court,
   the house septic tank, the worker's home and the shop shell, the pump room.
2. **Plant (first monsoon):** coconut palms, fruit trees, fodder trees on the north wall, the Napier beds, the kitchen
   garden. Napier needs about three months before the first cut.
3. **Animals, one kind at a time:** feed store, coop and hens first (cheapest to learn on); then the goat shed and the
   does; then the cow shed, biogas plant and vermicompost beds, and the cow once the fodder is growing and the
   caretaker is in.
4. **Sell:** open the shop when the milk is steady; bee boxes when the trees flower.

## 10. Rules the checks hold the plan to

- The house's portico, kitchen yard and laundry court are new (the first floor and the fit-out came later, in
  [FIRST-FLOOR-PLAN.md](FIRST-FLOOR-PLAN.md)).
- Each shelter gives at least the space per animal in section 3.
- Animal pens and sheds are at least 25' from the house's plinth and 30' from the play area; the biogas plant and the
  compost beds at least 15' from the house.
- Every septic tank and soak pit, and the biogas plant, at least 15 m (49') from the borewell.
- The kinaru at least 15 m (49') from every septic tank, soak pit and the biogas plant, and from the animal sheds,
  runs and the compost shed; a 3' parapet and a cover; its pump, its pipe to the sump and its level sensor all drawn.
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
