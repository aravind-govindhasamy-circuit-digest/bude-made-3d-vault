# First Home: a more modern farm, and which finish costs less

Aravind's ask (15 Dec 2026, 16:40): "all looks good, then focus on the farm please what we can do better and modern
please, like automated, the same go through the home, which is cost less current or modern finish".

**Built (15 Dec 2026):** Aravind picked the mixed finish and farm options 1 to 8; they are now in the plan, the 3D model,
SERVICES.md and BUDGET.md. Options 9 to 11 were left out. Costs marked **sourced** link to a
page; everything else is **my estimate** from typical Indian maker and farm-supply prices, to check with a local
supplier.

## 1. The farm: what to automate

The farm is small (1 cow and calf, 3 goats, 10 hens, a dog, fodder beds, a kitchen garden) and is often left with only
the part-time caretaker. So the useful automation is anything that removes a daily trip or warns you when something goes
wrong. What it already has: float-valve troughs fed from the shed tank, drip lines, a chaff cutter, a 1 m³ biogas plant,
a farm board that the AWAY switch never cuts.

| # | Option | What it saves | Rough cost | Fits this farm? |
|---|---|---|---|---|
| 1 | **One farm controller:** an ESP32 board in the feed store on the farm board, running everything below, with phone alerts over Wi-Fi (it could report to CD Cloud) | The caretaker's checking rounds; you see the farm from anywhere | ₹3–5k for the board, a relay module, a box and a small UPS (my estimate) | Yes. The base for the rest |
| 2 | **Tank levels and the pumps:** ultrasonic level sensors in the sump, the house tank and the shed tank; the controller starts and stops the sump pump and the borewell, with the dry-run cut-out already planned | No overflowing tanks, no one switching motors, an alert if the borewell runs dry | ₹4–8k (my estimate) | Yes, the biggest daily saving |
| 3 | **Drip on a timer with soil-moisture sensors:** four solenoid valves (fodder beds, kitchen garden, trees, banana circle) and four capacitive sensors | Water only goes on when the soil is dry; no one turns valves; less water and pumping | ₹8–15k on top of the drip lines already budgeted (my estimate) | Yes |
| 4 | **Automatic drinking bowls** for the cow, the calf and the goats, off the shed tank | Cleaner water than an open trough, less spilt water, no bucket filling | About ₹1,300 a bowl ([sourced](https://agri-route.com/products/cow-automatic-water-bowl)), so ₹5–8k for four with fittings | Yes |
| 5 | **Automatic coop door:** opens at first light and shuts at dusk, on a light sensor and a timer, driven by the controller | The dawn and dusk trips; hens are shut in before dogs, mongooses or snakes come | ₹4–7k built with a small linear motor (my estimate); ready-made units are imported | Yes |
| 6 | **Hen feeder and nipple drinkers:** a gravity feeder that holds a few days' feed | Daily feeding and water changes for the hens | ₹1.5–3k (my estimate) | Yes |
| 7 | **Cow-shed fan and mister on a thermostat:** switches on when the shed passes about 32°C | Heat stress in the Salem summer, which cuts milk | ₹8–15k (my estimate) | Yes, for the one cow |
| 8 | **Two shed cameras** on the farm board, night vision, on the same recorder as the house | Checking the animals from your phone when the caretaker is off | ₹6–10k (my estimate) | Yes |
| 9 | Bulk milk cooler | Not needed: one cow gives a few litres a day, the shop fridge is enough | ₹50k and up (my estimate) | No |
| 10 | Hydroponic fodder unit | Not worth it for one cow and three goats; the Napier beds and fodder trees do the job | ₹30k and up, plus power and seed (my estimate) | No |
| 11 | Separate solar pump (PM-KUSUM) | The 5 kW roof solar already covers the pumps on net metering | ₹1.5 lakh and up (my estimate) | No |

**My pick:** 1 to 8 together, about ₹40–70k (my estimate), roughly 0.3% of the all-in budget. Do 1, 2 and 3 first,
because they save the most daily work and water; the rest bolt onto the same controller.

## 2. The house: current finish or modern finish

The current finish (PLAN.md) is red-oxide floors downstairs, lime-white walls with a blue band, Athangudi tiles only
at the sit-out and the pooja, and on the first floor a wood-look floor with a false ceiling in the suite. Areas below are
from plan.js (wall centre-lines, so a little more than you lay). Floor rates are from a
[Tamil Nadu 2025 flooring guide](https://community.verified.realestate/article/best-flooring-options-for-houses-flats-in-tamil-nadu-2025-guide-with-prices/);
window and door rates from a [2026 India doors and windows guide](https://www.houseyog.com/blog/doors-and-windows-cost-india/).

| Item | Area | Current finish | Modern finish | Which costs less |
|---|---|---|---|---|
| Ground-floor rooms | 854 sq.ft | Red oxide, ₹60–120 a sq.ft: ₹0.51–1.02 lakh | Vitrified tiles, ₹100–170: ₹0.85–1.45 lakh | **Current**, by about ₹0.35–0.45 lakh |
| First-floor suite, lounge, work space | 958 sq.ft | Wood-look laminate, ₹150–350: ₹1.44–3.35 lakh | Vitrified (wood-look plank tiles), ₹100–170: ₹0.96–1.63 lakh | **Modern**, by about ₹0.5–1.7 lakh. Red oxide here too would be cheapest, ₹0.57–1.15 lakh |
| Sit-out and pooja | 108 sq.ft | Athangudi, ₹180–350: ₹0.19–0.38 lakh | Vitrified: ₹0.11–0.18 lakh | Modern, by under ₹0.2 lakh |
| Windows | about 333 sq.ft of opening | Not named in the house rate; done the traditional way, wooden frames, ₹1,000–3,000 a sq.ft: ₹3.3–10 lakh | uPVC, ₹450–850: ₹1.5–2.8 lakh | **Modern**, by about ₹1.8–7 lakh, and no termites or warping |
| Doors | 18 doors | Not named in the house rate; done the traditional way, teak all through | A teak main door (₹1,500–4,500 a sq.ft) and flush doors inside (₹100–250 a sq.ft) | Modern inside doors, by about ₹1–2 lakh (my estimate) |
| Walls | whole house | Lime wash: cheapest to apply, recoat every year or two | Putty and emulsion paint: more up front, lasts 5 to 7 years | Lime is cheaper to put on, about the same over ten years (my estimate) |
| Ceilings | whole house | Plain plaster, with a false ceiling and cove lights only in the suite and the living (already planned) | Gypsum false ceiling in every room | **Current**: a false ceiling all through adds about ₹1–1.5 lakh (my estimate) and loses height |

**Verdict:** neither style is cheaper on every line. The traditional pieces (red oxide, lime, plain ceilings) are the
cheapest floors, walls and ceilings. The modern pieces that save money are uPVC windows instead of wood, flush doors
inside, and tiles instead of laminate upstairs.

**My pick, the cheapest mix that still looks good:** red oxide on both floors (or vitrified upstairs if you'd rather
have the look), Athangudi kept at the sit-out and pooja for character, lime-white walls, plain ceilings with the false
ceiling kept only in the suite, uPVC windows with the grills, a teak main door and flush doors inside. Against the current plan,
that saves roughly ₹1–2.5 lakh on floors and ceilings, and ₹3–9 lakh more if the windows and doors would otherwise be
wood (my estimate). One caution: good red-oxide work needs a skilled mason, who can be hard to find; if you can't find
one, vitrified downstairs costs only ₹0.35–0.45 lakh more.

## 3. Next step

If you pick any of these, they go into the plan, the 3D model, SERVICES.md (the farm controller and its sensors) and
BUDGET.md.
