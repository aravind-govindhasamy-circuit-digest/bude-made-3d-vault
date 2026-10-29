# 🥭 Bude 5-Acre Salem–Dharmapuri Integrated Farm
> **A 5-acre master plan for the semi-arid red-soil belt of Salem and Dharmapuri, Tamil Nadu: a roadside farm shop, a lined rainwater pond, goats and country chickens, a polyhouse and drip-fed vegetables, a 14-guild multi-strata food forest with 32 Indian bee colonies, and a timber windbreak on the whole boundary. It comes as a colour 3D model and a drafted 2D site plan.**

[![Live WebGL 3D Viewer](https://img.shields.io/badge/WebGL_3D_Viewer-Live_Interactive-00e5a3?style=for-the-badge&logo=three.js)](index.html)
[![2D Site Plan](https://img.shields.io/badge/2D_Site_Plan-SVG-555555?style=for-the-badge)](site-plan-2d.svg)
[![Land Area](https://img.shields.io/badge/Land_Area-5_Acres_(217%2C800_sq.ft)-f2cc8f?style=for-the-badge)](check-plan.mjs)
[![Food Forest](https://img.shields.io/badge/Food_Forest-14_guilds_·_47_species-38b000?style=for-the-badge)](plan.js)
[![Water](https://img.shields.io/badge/Farm_Pond-2%2C070_m³_HDPE-38bdf8?style=for-the-badge)](plan.js)
[![Bees](https://img.shields.io/badge/Apiary-32_Apis_cerana_colonies-e07a5f?style=for-the-badge)](plan.js)

![Isometric view of the 5-acre farm: shop, polyhouse and pond at the front, the food forest behind](assets/images/salem-farm-iso.png)

---

## 🌟 Why this layout

The belt gets roughly **850–950 mm of rain a year**, most of it in a few heavy spells, and summers are hot and dry. Three ideas drive the plan:

1. **Catch the rain.** Contour swales across the food forest slow the runoff and soak it in. What gets past them drains to one HDPE-lined pond at the lowest contour, and the pond's overflow recharges the borewell instead of leaving the plot.
2. **Shade the ground.** The south half is a **food forest**, not orchard rows. Every patch is planted in up to eight layers, from tall trees down to groundcover and root crops, so no soil is left bare to bake. A timber windbreak shields the forest and the bees from the hot west wind.
3. **Close the loops.** Bees pollinate the forest. Goats feed the vermicompost pits right beside their shed. Nitrogen-fixing trees in every guild feed the soil, and their prunings feed the goats.

The plot is modelled as a **330 ft × 660 ft rectangle (exactly 5.00 acres)** with the village road on the north and a gentle fall toward the pond. Your land will differ: keep the relationships (pond at the low point, swales on the contour, shop and parking at the gate, livestock downwind) and move the blocks to fit.

---

## 🗺️ Site plan (2D layout)

![2D site plan of the 5-acre farm with zones, guild patches, every tree, legend and title block](site-plan-2d.svg)

The 2D plan is drawn from [plan.js](plan.js), using the same data and the same tree-by-tree layout as the 3D model. It shows:
- every building outlined in its zone colour
- the 14 guild patches with the mulch paths between them
- the three contour swales (blue trench, brown berm)
- every tree and shrub, with its crown drawn to scale

Ways to use it:
- **Full size or print:** open [site-plan-2d.svg](site-plan-2d.svg). It is a vector file, so it scales cleanly to A2 or A1.
- **Explore:** use the viewer's **2D plan** view. Drag to pan, scroll to zoom, click a building or guild to inspect it, and use **Save SVG** to download.
- **Update it:** after changing `plan.js`, run `node projects/architecture/salem-dharmapuri-farm-5acres/site-plan-2d.js`. `npm run check:plans` fails until the drawing matches the data.

| Zone | Allocation | Built / planted | Key components | Location |
| :--- | ---: | ---: | :--- | :--- |
| **1 · Farm shop & storage** | 0.25 ac · 10,890 sq.ft | 8,800 sq.ft | Farm shop with a solar roof, customer parking, honey house, tool and feed store with the solar pump room, farmhouse | Front, by the gate; upwind of the livestock |
| **2 · Water harvesting** | 0.35 ac · 15,246 sq.ft | 12,652 sq.ft | Lined farm pond (*Pannai Kuttai*), borewell recharge pit, fertigation tank, Azolla beds, 5 kWp solar pump array | Lowest contour (assumed centre-east) |
| **3 · Goats & country chickens** | 0.65 ac · 28,314 sq.ft | 21,395 sq.ft | Elevated slatted goat shed, vermicompost pits beside it, 0.4 ac fodder plot in 4 strips, Nattu Kozhi night shelter beside the forest's mulberry run | East, downwind of the shop and house |
| **4 · Polyhouse & vegetables** | 0.75 ac · 32,670 sq.ft | 21,334 sq.ft | Naturally ventilated polyhouse with 4 × 10 kL rainwater tanks, shade-net house, raised beds on a 4-block rotation with automated drip | Centre, next to the pond |
| **5 · Food forest, apiary & timber belt** | 3.00 ac · 130,680 sq.ft | 63,560 sq.ft | 14 guild patches (61,500 sq.ft), 2 apiary clearings, coconut avenue, windbreak | South half and the whole boundary |

The unallocated balance in each zone is paths, turning space, the belt, the service lane and the roads. In the forest, 10,952 sq.ft of it is winding mulch paths and swale trenches. The check script recomputes all of these numbers from [plan.js](plan.js).

### 🚪 Entrance, services & energy

![The entrance: arch gate, farm shop with solar roof, parking, farmhouse, polyhouse with rainwater tanks](assets/images/salem-farm-entrance.png)

- **Entrance arch** over the 30 ft gate, with the farm name on it.
- **Customer parking** for 10 cars beside the shop, so buyers never drive into the working farm.
- **Farmhouse** by the gate: 2 bedrooms and a thinnai verandah. It overlooks everything that comes in and sits upwind of the goats and the compost.
- **10 ft service lane** round the whole plot inside the timber belt. It gives tractor access to every block and doubles as a firebreak.
- **Energy:** a 5 kWp ground-mounted solar array beside the pond runs the 5 HP pump, and the farm shop's roof carries its own panels.
- **Polyhouse rainwater tanks** (4 × 10 kL): the polyhouse roof sheds about 470 m³ of rain a year. The tanks keep the cleanest of it for the foggers, which clog on pond water.
- **Vermicompost pits** sit beside the goat shed, so droppings swept from under the slats go straight in.

---

## 🌳 The food forest

![Close-up of the food forest: layered guild patches, winding paths, coconut avenue and apiary clearings](assets/images/salem-farm-food-forest.png)

### How it is laid out

The south half (about 72,000 sq.ft inside the setback) is split into **14 guild patches**:

- **Patches.** Each patch grows from a seed point and claims the land nearest to it. A gentle wobble makes the borders wavy instead of straight.
- **Paths.** The 8 ft strip where two patches meet becomes a **winding mulch path**, so every tree can be reached on foot without trampling the beds.
- **Swales.** Three **contour swales** cross the forest. Each has a trench on the contour and a planted berm on its downhill (north) side, toward the pond, which holds back runoff long enough for it to soak in.
- **Clearings.** The two apiaries and the chicken shelter sit in clearings the forest leaves open.
- **Planting.** In the 3D viewer each patch is planted layer by layer, tallest first, at each species' spacing. Sub-canopy trees go at the canopy's drip line, and herbs and root crops fill the gaps between shrubs.

Every guild has to pass four rules, and the check script enforces them:

- it fills **at least 6 of the 8 layers**
- it has its **own nitrogen fixer** (gliricidia, agathi, subabul, pungam, pigeon pea, hedge lucerne, cowpea or horsegram)
- it has **a tree or shrub that gives nectar** for the bees
- it covers **at least 2,500 sq.ft**

### The eight layers

| Layer | Height | On this farm |
| :--- | :--- | :--- |
| Emergent | 30–40 ft | Coconut, tamarind; teak, red sanders, Malabar neem, mahogany in the belt |
| Canopy | 18–28 ft | Mango, jamun, sapota, neem, pungam, vilvam (bael), vilam (wood apple), soapnut, poovarasu |
| Sub-canopy | 8–18 ft | Guava, pomegranate, amla, custard apple, acid lime, curry leaf, ber, moringa, papaya, banana, mulberry, agathi, gliricidia, subabul |
| Shrub | 4–6 ft | Karonda, pigeon pea (thuvarai), adathoda, hedge lucerne |
| Herbaceous | 2–5 ft | Lemongrass, tulsi, marigold, aloe, vetiver |
| Groundcover | creeping | Sweet potato, cowpea, horsegram (kollu), pumpkin |
| Root & rhizome | below ground | Turmeric, elephant foot yam, tapioca |
| Climber | on trunks | Ivy gourd (kovakkai), passion fruit |

### The 14 guilds

| Guild | Area (sq.ft) | Tall trees | Understorey (sub-canopy · shrub · herb) | Ground · root · climber | Why it's there |
| :--- | ---: | :--- | :--- | :--- | :--- |
| **Bangalora Mango** | 3,956 | Mango | Moringa, curry leaf, gliricidia · pigeon pea, karonda · lemongrass, tulsi | Sweet potato · turmeric · ivy gourd | Main mango patch for pulp units and the shop |
| **Sapota & Lime** | 3,440 | Sapota | Acid lime, curry leaf, agathi · adathoda · tulsi, aloe | Pumpkin · turmeric · passion fruit | Daily-sale lime and curry leaf; sapota twice a year |
| **Imam Pasand** | 3,972 | Mango | Custard apple, moringa, gliricidia · pigeon pea · marigold, lemongrass | Horsegram · elephant foot yam · ivy gourd | Premium table mango |
| **Coconut–Banana** | 3,888 | Coconut | Banana, papaya · adathoda · lemongrass | Sweet potato, cowpea · yam, tapioca · passion fruit | Thirsty crops on the swale berm; cash in years 1–2 |
| **Bee Grove** | 3,748 | Neem, pungam, poovarasu | Moringa, curry leaf · adathoda, karonda · tulsi | Horsegram · — · ivy gourd | Summer nectar beside Apiary W; neem and pungam pest sprays |
| **Alphonso** | 4,632 | Mango | Guava, agathi · pigeon pea · tulsi, marigold | Cowpea · tapioca · ivy gourd | Premium boxes for the shop |
| **Tamarind Grove** | 3,244 | Tamarind, vilvam | Amla · adathoda, karonda · aloe, vetiver | Horsegram · turmeric · — | South-west sun and wind shield; medicinal corner |
| **Ber & Vilam** | 3,812 | Wood apple | Ber, gliricidia · karonda · aloe, lemongrass | Horsegram · tapioca · ivy gourd | Hardiest fruit; ber feeds bees in August–October |
| **Mulberry Run** | 5,456 | Neem | Mulberry, papaya, agathi · pigeon pea · marigold | Cowpea, sweet potato · tapioca · ivy gourd | Chickens' home range beside their shelter |
| **Guava & Pomegranate** | 4,988 | Jamun | Guava, pomegranate, moringa · pigeon pea · tulsi, marigold | Cowpea · turmeric · passion fruit | Multi-bloom fruit and steady pollen |
| **Fodder Bank** | 4,212 | Pungam | Subabul, gliricidia, agathi · hedge lucerne · vetiver | Horsegram · — · ivy gourd | Nearest the goat shed; coppiced every 6–8 weeks |
| **Jamun & Amla** | 5,148 | Jamun | Amla, curry leaf · karonda, pigeon pea · lemongrass | Pumpkin · turmeric · passion fruit | Premium jamun honey (sold June–July) |
| **Dryland Fruit** | 5,196 | Soapnut | Custard apple, ber, amla · karonda · aloe | Horsegram · tapioca · — | No irrigation after year three |
| **Lime & Pomegranate** | 5,808 | Neem | Pomegranate, acid lime, gliricidia · pigeon pea · tulsi | Cowpea · elephant foot yam · ivy gourd | Fruit for the shop almost every month |

Click any patch in the 3D viewer to see its guild layer by layer, with how many of each plant were drawn. The viewer plants at **mature spacing**. When establishing, plant the support species (gliricidia, agathi, subabul, pigeon pea) 3–4 times denser, then chop and drop them as the fruit trees fill in.

### Other planting

- **Coconut avenue** (dwarf × tall) on both sides of the spine through the forest: year-round pollen and upper-canopy shade.
- **Fodder rows** of agathi, gliricidia, subabul and moringa along the cross road and the spine in the north half.
- **Timber windbreak:** teak, red sanders, Malabar neem (*Melia dubia*) and mahogany in rotation every 9 ft, with a karonda hedge on the outside.
- **Fodder plot**, in 4 strips: CO-4 / CO-5 Napier 45%, fodder sorghum CO-FS 29 20%, hedge lucerne 20%, and a cowpea and horsegram legume strip 15%.
- **Raised beds**, in 4 rotation blocks that each move one block east every season:
  1. tomato, brinjal, chilli
  2. gourds and cucumber on trellis
  3. greens, coriander, onion
  4. beans and cowpea to rebuild nitrogen

### Planting schedule

This is how many of each plant the model places at **mature spacing**, counted by the check script from the same layout the 3D and 2D views draw:

| Layer | Plants |
| :--- | :--- |
| Emergent | Teak 53, red sanders 53, Malabar neem 52, mahogany 52, coconut 30, tamarind 3 |
| Canopy | Mango 15, neem 13, jamun 12, pungam 9, vilam 6, soapnut 6, sapota 5, vilvam 5, poovarasu 1 |
| Sub-canopy | Agathi 63, gliricidia 62, curry leaf 57, moringa 37, papaya 31, pomegranate 18, subabul 17, guava 16, amla 16, mulberry 15, custard apple 14, ber 13, acid lime 12, banana 8 |
| Shrub | Karonda 720 (forest and boundary hedge), pigeon pea 559, hedge lucerne 212, adathoda 199 |
| Herbaceous (clumps) | Tulsi 618, lemongrass 534, marigold 427, aloe 368, vetiver 214 |
| Root & rhizome (clumps) | Turmeric 548, tapioca 318, elephant foot yam 178 |
| Climber | Ivy gourd 105, passion fruit 29 |

That makes 5,589 plants and 134 climbers. The food forest trades orchard density for diversity: only 15 mangoes fit at 7 m among the layers. If mango is the main income, plant the three mango guilds at 5 m (high density) and prune hard each year after harvest. To establish the forest, buy the support species (gliricidia, agathi, subabul, pigeon pea) at 3–4 times these numbers, then thin them as the fruit trees fill in.

### 🐝 Bee forage calendar

These are the **trees and shrubs actually planted** that give honey-bee nectar each month. The check fails if any month has fewer than 3, which is what keeps the bees off sugar syrup.

| Month | In nectar |
| :--- | :--- |
| Jan | Mango, gliricidia, pigeon pea, acid lime, agathi, adathoda, banana, pomegranate |
| Feb | Mango, moringa, gliricidia, karonda, acid lime, adathoda, banana, vilam, pomegranate, Malabar neem |
| Mar | Mango, moringa, curry leaf, gliricidia, karonda, banana, neem, pungam, poovarasu, amla, vilam, jamun, Malabar neem |
| Apr | Moringa, curry leaf, karonda, banana, neem, pungam, poovarasu, guava, vilvam, amla, vilam, jamun, red sanders |
| May | Banana, neem, pungam, poovarasu, guava, tamarind, vilvam, amla, red sanders |
| Jun | Acid lime, banana, poovarasu, guava, tamarind, pomegranate, teak |
| Jul | Acid lime, banana, poovarasu, guava, tamarind, pomegranate, hedge lucerne, teak |
| Aug | Moringa, banana, ber, hedge lucerne, teak |
| Sep | Moringa, acid lime, agathi, banana, ber, pomegranate, hedge lucerne, soapnut |
| Oct | Acid lime, agathi, banana, guava, ber, pomegranate, hedge lucerne, soapnut |
| **Nov** | **Pigeon pea, agathi, banana, soapnut: the thinnest month.** Add a sunflower or niger strip if colonies weaken |
| Dec | Mango, gliricidia, pigeon pea, agathi, adathoda, banana |

On top of these, tulsi flowers all year, the groundcover legumes and pumpkin flower after the monsoon, and coconut and subabul give pollen all year. Bloom months are typical for the belt and shift by about a month with the season.

---

## 🐐 Livestock, bees & water

- **Goats (Salem Black or Boer cross, 50 head).** The 70 × 25 ft shed stands on pillars 5 ft off the ground with a slatted floor, giving 35 sq.ft per head including the kid pen and feed alley. Droppings fall through and are swept to the vermicompost pits.
- **Fodder.** At TNAU's quoted yields, the 0.4 acre fodder plot on drip gives roughly 150 kg of green fodder a day. That is most of what 50 goats eat. The forest's Fodder Bank and the fodder rows close the gap with high-protein tree leaf.
- **Country chickens (*Siruvidai* / *Peruvidai Nattu Kozhi*, about 200 birds).** They roost in a night shelter at the forest edge and range by day through the Mulberry Run. Portable nets then rotate them through the other guilds, where they eat fallen fruit, ticks and weeds and manure the trees.
- **Azolla.** Shallow troughs beside the pond, fed to the goats and chickens, can cut bought feed by up to a quarter.
- **Bees (*Apis cerana indica*, 32 colonies).** That is 10.7 per acre of the food-forest zone, inside the usual 10–15 range. Hives sit in two shaded clearings on ant-proof stands, entrances facing east so the morning sun starts foraging early. Use **Newton / ISI hive boxes**: Langstroth boxes are sized for the larger *A. mellifera*. Keep clay water bowls with pebbles near the hives so bees don't drown in the summer heat.
- **Farm pond.** The pond is 30 m × 30 m at the top and 3 m deep, with 1:1.5 side slopes, lined with 500-micron HDPE geomembrane because the red soil is porous. It holds about **2,070 m³**, not the 2,700 m³ a straight-sided box would. The plot's own runoff (about 2,580 m³ a year at 850 mm and a runoff coefficient of 0.15) can fill it. The check script fails if the pond is ever made bigger than that.
- **Solar pump & smart drip.** A 5 HP solar pump (eligible under PM-KUSUM) feeds an automated IoT drip and fertigation system. Mulch every tree basin and bed: drip plus mulch uses up to 60% less water than flood irrigation.

> **Red sanders** can be grown on private land in Tamil Nadu, but felling and transport need Forest Department permits. Register the trees early.

---

## 🎨 AI render prompts

**Isometric master-plan render** (Midjourney, DALL·E 3, SketchUp AI or an architectural renderer):

> "Isometric 3D architectural master plan cutaway of a lush 5-acre modern integrated permaculture farm in Tamil Nadu, India, red soil terrain with distant rocky hills of Dharmapuri. Divided into clear zones: a front roadside rustic-modern farm shop and storage barn with solar panels on the roof; a large lined rainwater harvesting farm pond with lotus and ducks; an elevated wooden slatted goat shed and free-range country chicken coop under shady neem and moringa trees; a dense multi-layer mango, guava, and coconut orchard with colorful wooden beehive boxes scattered among flowering trees; a modern polyhouse and drip-irrigated raised vegetable beds; surrounded by a perimeter boundary of tall silver oak, teak, and red sandalwood trees. Labeled zones, sunny golden hour lighting, ultra-detailed, Unreal Engine 5 architectural visualization style, bird's-eye isometric view, 8k resolution."

**Photorealistic drone view:**

> "Photorealistic aerial drone shot looking down at a thriving 5-acre sustainable modern farm in Salem, Tamil Nadu. In the foreground, a welcoming eco-friendly farm store and equipment shed next to the main gate. In the center, a blue rainwater harvesting pond feeding a solar-powered drip irrigation network. Left side features an elevated commercial goat shed and fenced country chicken pasture. Right and back sections feature lush rows of Alphonso mango trees, coconut palms, banana, and flowering drumstick trees with white Langstroth bee boxes placed in shaded clearings. Crisp sunny tropical morning, hyper-realistic, architectural digest style."

**Food-forest close-up** (matches this plan):

> "Low aerial view of a young multi-strata food forest on red laterite soil near Salem, Tamil Nadu, divided into irregular guild patches by winding straw-mulched footpaths and curved contour swales with vetiver-lined berms. Each patch is layered: mango and jamun canopy, guava, moringa, papaya and banana below, pigeon pea and karonda shrubs, lemongrass, tulsi and marigold, sweet-potato groundcover, ivy gourd climbing the trunks. Wooden Newton bee boxes on stands in a shaded clearing, country chickens foraging under mulberry, a coconut-lined farm road through the middle, dry rocky hills on the horizon. Late-afternoon light, photorealistic, 8k."

---

## 💻 3D viewer, 2D plan & checks

```bash
npm run dev
# open http://localhost:3000/projects/architecture/salem-dharmapuri-farm-5acres/
```

- **Views:** 3D plan, top, isometric, site and **2D plan**. Studio, morning and night light. Save a high-res PNG of the 3D view, or the 2D plan as SVG.
- **Inspect:**
  - Click a building, pond or bed for its materials, planting and purpose.
  - Click any **food-forest patch** for its guild, layer by layer, with plant counts.
  - Click a row in the zone schedule for the zone summary.
- **Layers:** shop and roads, livestock and water, polyhouse, beds and food forest, windbreak and avenues, labels.

```bash
node projects/architecture/salem-dharmapuri-farm-5acres/check-plan.mjs   # this plan
npm run check:plans                                                     # every plan
```

The check confirms:
- the plot is exactly 5 acres and the zones match the brief
- every zone's footprints and forest patches fit its allocation
- nothing overlaps, and all buildings keep a 20 ft setback
- every guild fills at least 6 layers, fixes its own nitrogen, feeds the bees and covers at least 2,500 sq.ft
- the swales clear every building, apiary and shelter
- the pond holds at least 1,800 m³ and the runoff can fill it
- at least 3 planted trees or shrubs are in nectar every month
- there are 25–40 hives at 10–15 per acre
- the sheds have enough floor space, and the goats are downwind of the shop
- every species a guild lists actually fits in it, and it prints the planting schedule
- `site-plan-2d.svg` is up to date with `plan.js`
