// =============================================================================
// SECOND HOME — LOW–HIGH BUDGET (₹ lakh, rural Tamil Nadu, December 2026)
// The First Home is built as it is, so its whole budget (../first-home/budget.js) comes in as one part; this file adds the
// 2-acre extension. Quantities come from plan.js; `npm run budget:second-home` writes BUDGET.md, and the checks fail if
// it is stale. Every rate here is the First Home's where it has one; the rest, and every animal, yield, price and income
// figure, is my planning estimate (src 'assumed'), not a sourced number.
// =============================================================================
import * as P from './plan.js';
import * as F from '../first-home/plan.js';
import * as FB from '../first-home/budget.js';

const L = n => Math.round(n * 10) / 10;
const rate = (q, lo, hi) => [L(q * lo / 1e5), L(q * hi / 1e5)];
const sqft = a => Math.round(a).toLocaleString('en-IN');
const area = ids => P.ROOMS.filter(r => ids.includes(r.id)).reduce((s, r) => s + r.rects.reduce((t, [a, b, c, d]) => t + (c - a) * (d - b), 0), 0);
const fenceLen = list => list.filter(f => f.t === 'fence').reduce((s, f) => s + f.len, 0);
const homeFence = P.FURNITURE.filter(f => f.t === 'fence' && (f.x === 85 || f.y === 110)).reduce((s, f) => s + f.len, 0);
const roadArea = fin => P.ROADS.filter(r => r.finish === fin).reduce((s, { rect: [a, b, c, d] }) => s + (c - a) * (d - b), 0);

export const AREAS = {
  wall: P.compoundWalls().reduce((s, w) => s + w.b - w.a, 0),
  homeFence,
  farmFence: fenceLen(P.FURNITURE) - fenceLen(F.FURNITURE) - homeFence,
  paver: roadArea('paver'), gravel: roadArea('sand'),
  dairyShed: area(['dairy_shed']), dairyStore: area(['dairy_store']), hay: area(['hay_shed']), goatShed: area(['goat_shed2']),
  chicken: area(['chicken_house']), chickenRun: area(['chicken_run']), duck: area(['duck_house']),
  compost: P.FURNITURE.filter(f => f.t === 'leanTo' && f.x === 185).reduce((s, f) => s + f.w * f.d, 0),
  fodder: area(['fodder_n', 'fodder_w']), fodderAll: area(['fodder_n', 'fodder_w', 'fodder_plot']), forest: area(['forest_main', 'forest_west']),
  forestTrees: P.PLANTING.slice(F.PLANTING.length).filter(t => !t.shade).length,
  shadeTrees: P.PLANTING.filter(t => t.shade),
  azolla: area(['azolla_beds']), azollaBeds: P.FURNITURE.filter(f => f.t === 'azollaBed').length,
  rainRoof: area(P.FARM.rainRoofs),
};

const P_FIRST = 'first', P_SITE = 'site', P_SHEDS = 'sheds', P_ANIMALS = 'animals', P_CROPS = 'crops';
export const PARTS = [
  { part: 'The First Home, as it is', kind: P_FIRST,
    note: 'The house, its fit-out, its farm, the gate building and its site, priced in ../first-home/BUDGET.md, built the same. Its 7\' compound wall line is priced there; here the plot\'s wall takes over (next part).',
    lines: [['The First Home all in (house, facade, services, fit-out, its farm, the gate building, its site, approvals)', FB.ALL, 'first-home']] },
  { part: 'The bigger plot: wall, gates, roads, water', kind: P_SITE,
    note: 'The 7\' wall moves out to the 2-acre line, the First Home\'s old line becomes a farm fence, a farm gate on the north road, the internal roads and the farm\'s own borewell.',
    lines: [
      [`Compound wall on the 2-acre line, 7' with pillars (${sqft(AREAS.wall)} running ft against the First Home's ${sqft(FB.AREAS.wall)}; the extra ${sqft(AREAS.wall - FB.AREAS.wall)} ft × ₹1,150–1,800)`, rate(AREAS.wall - FB.AREAS.wall, 1150, 1800), 'scaled'],
      [`Home compound fence on the First Home's old line (${sqft(AREAS.homeFence)} running ft × ₹250–450) and the home gate`, [L(AREAS.homeFence * 250 / 1e5 + 0.6), L(AREAS.homeFence * 450 / 1e5 + 1.0)], 'assumed'],
      ['Farm gate on the north road, 16\' wide, on stone pillars with lamps', [1.0, 1.8], 'assumed'],
      [`Paved main drive, home approach and junction (${sqft(AREAS.paver)} sq.ft × ₹80–130)`, rate(AREAS.paver, 80, 130), 'assumed'],
      [`Gravel (WBM) farm road, fodder lane and yard paths (${sqft(AREAS.gravel)} sq.ft × ₹40–70)`, rate(AREAS.gravel, 40, 70), 'assumed'],
      ['Farm borewell in the north-east corner with a 3 HP submersible pump', [1.8, 3.0], 'assumed'],
      ['Farm pipelines: borewell to the pond, the dairy tank, the troughs and the drip mains', [1.0, 2.0], 'assumed'],
      [`Gutters, downpipes and first-flush filters on the dairy, dairy store, hay, goat and duck roofs (${sqft(AREAS.rainRoof)} sq.ft of roof)`, [0.4, 0.7], 'assumed'],
      [`${P.FARM.rainTank2.litres.toLocaleString('en-IN')} L underground rain tank beside the goat shed (RCC or ferrocement, 12' × 8' × 7'-6" inside), a manhole, a 0.5 hp pump to the dairy tank, the overflow pipe to the pond (about 145 ft)`, [1.8, 2.8], 'scaled'],
    ] },
  { part: 'Livestock buildings', kind: P_SHEDS,
    note: 'Open sheds under tiled lean-to roofs at the First Home\'s rate (₹500–900 per sq.ft), the dairy store at its small-outbuilding rate (₹1,800–2,300).',
    lines: [
      [`Dairy cow shed (${sqft(AREAS.dairyShed)} sq.ft × ₹500–900)`, rate(AREAS.dairyShed, 500, 900), 'assumed'],
      ['Its manger, dung channel and drinking bowls, two fans, a misting line, a camera', [0.8, 1.4], 'assumed'],
      [`Dairy store, closed (${sqft(AREAS.dairyStore)} sq.ft × ₹1,800–2,300)`, rate(AREAS.dairyStore, 1800, 2300), 'scaled'],
      [`Hay and straw shed (${sqft(AREAS.hay)} sq.ft × ₹500–900)`, rate(AREAS.hay, 500, 900), 'assumed'],
      [`Goat shed (${sqft(AREAS.goatShed)} sq.ft × ₹500–900) and two slatted decks`, [L(AREAS.goatShed * 500 / 1e5 + 0.5), L(AREAS.goatShed * 900 / 1e5 + 0.9)], 'assumed'],
      [`Country chicken house (${sqft(AREAS.chicken)} sq.ft × ₹500–900), three coops with automatic doors, feeders`, [L(AREAS.chicken * 500 / 1e5 + 0.3), L(AREAS.chicken * 900 / 1e5 + 0.5)], 'assumed'],
      [`Duck house (${sqft(AREAS.duck)} sq.ft × ₹500–900)`, rate(AREAS.duck, 500, 900), 'assumed'],
      [`Compost shed (${sqft(AREAS.compost)} sq.ft × ₹500–900) and three vermicompost beds`, [L(AREAS.compost * 500 / 1e5 + 0.2), L(AREAS.compost * 900 / 1e5 + 0.4)], 'assumed'],
      [`${P.FARM.biogas2.m3} m³ fixed-dome biogas plant on the dairy\'s dung, the gas line and a two-burner stove in the dairy store`, [0.7, 1.2], 'assumed'],
      [`Fences round the paddock and the runs (${sqft(AREAS.farmFence)} running ft × ₹250–450)`, rate(AREAS.farmFence, 250, 450), 'assumed'],
      [`Shade in the yards: ${AREAS.shadeTrees.filter(t => t.name === 'Neem').length} neem and ${AREAS.shadeTrees.filter(t => t.name === 'Mulberry').length} mulberry saplings in steel tree guards, 3 banana clumps in the duck run`, [0.15, 0.3], 'assumed'],
    ] },
  { part: 'Animals and their kit', kind: P_ANIMALS,
    note: 'The business herd on top of the First Home\'s own cow, goats and hens. Animal prices vary a great deal by breed and market.',
    lines: [
      [`${P.HERD.cows.n} milking cows, native or native-cross, at ₹50,000–1,00,000`, [L(P.HERD.cows.n * 0.5), L(P.HERD.cows.n * 1.0)], 'assumed'],
      [`${P.HERD.goats.n} goats (12 does and a buck) at ₹8,000–15,000`, [L(P.HERD.goats.n * 0.08), L(P.HERD.goats.n * 0.15)], 'assumed'],
      [`${P.HERD.chickens.n} country chicken pullets and ${P.HERD.ducks.n} ducklings at ₹300–500, fish seed for the pond`, [0.25, 0.43], 'assumed'],
      ['Chaff cutter, milk cans, a 2,000 L tank on a stand, troughs, the second farm controller node', [1.0, 1.9], 'assumed'],
      ['Silage bags for about 3 t and a tarpaulin (the first season; later seasons\' bags are in the feed line)', [0.1, 0.2], 'assumed'],
    ] },
  { part: 'Food forest, fodder, bees and the pond', kind: P_CROPS,
    note: 'Planting and setting up; the trees take three to five years to bear.',
    lines: [
      ['Lined farm pond, about 46\' × 56\' × 8\', with its bund and a duck ramp', [2.5, 4.5], 'assumed'],
      [`Fodder: Napier slips, beds and drip (${sqft(AREAS.fodder)} sq.ft)`, [1.0, 1.8], 'assumed'],
      [`${AREAS.azollaBeds} azolla beds, 2 m × 2 m, lined, under a shade net on a pipe frame (${sqft(AREAS.azolla)} sq.ft)`, [0.3, 0.6], 'assumed'],
      [`Food forest and west orchard: ${AREAS.forestTrees} trees and palms, bananas, pits, mulch, drip (${sqft(AREAS.forest)} sq.ft)`, [1.5, 3.0], 'assumed'],
      [`Apiary: ${P.HERD.bees.indian} Indian bee boxes with colonies, ${P.HERD.bees.stingless} stingless bee boxes, stands, suits, an extractor`, [1.6, 2.5], 'assumed'],
      ['Bee-flower beds and the sapling nursery', [0.2, 0.4], 'assumed'],
      ['ESP32 farm automation for the extension: soil sensors and drip valves, pond level, hive scales, the dairy fans', [0.6, 1.2], 'assumed'],
      ['Approvals for the farm buildings, a food licence (FSSAI) to sell milk, eggs and honey', [0.3, 0.6], 'assumed'],
    ] },
];
const sum = (ls, i) => L(ls.reduce((t, l) => t + l[1][i], 0));
for (const p of PARTS) p.total = [sum(p.lines, 0), sum(p.lines, 1)];
const tot = ps => [L(ps.reduce((t, p) => t + p.total[0], 0)), L(ps.reduce((t, p) => t + p.total[1], 0))];
export const EXTENSION = tot(PARTS.filter(p => p.kind !== P_FIRST));
export const ALL = tot(PARTS);
export const plus10 = ([a, b]) => [L(a * 1.1), L(b * 1.1)];
const f = ([a, b]) => `${a}–${b}`;

// What the whole farm earns and costs to run, ₹ lakh a year from year four or five (the trees bearing). All estimates.
export const INCOME = [
  ['Milk: 4 cows, about 3 in milk at 5–8 L a day, the family\'s share taken out, about 4,700–8,000 L a year sold direct at ₹60–80', [2.8, 6.4]],
  ['Calves: about three a year, the bull calves sold young', [0.15, 0.4]],
  ['Goats: about 18–22 kids a year from 12 does, sold at 6–9 months for ₹6,000–9,000', [1.1, 2.0]],
  ['Country chicken: 4,000–6,000 eggs at ₹12–15 and 40–60 birds at ₹400–600', [0.6, 1.2]],
  ['Duck eggs: 25 ducks at 150–220 eggs a year, ₹10–14 each', [0.4, 0.8]],
  ['Pond fish: 100–200 kg at ₹180–250', [0.2, 0.5]],
  ['Honey: 30 Indian bee boxes at 4–8 kg (₹450–700 a kg) and 10 stingless bee boxes at 0.3–0.5 kg (₹2,000–3,500 a kg), sold direct', [0.6, 1.9]],
  ['Food forest fruit, bananas and coconuts', [1.0, 3.0]],
  ['Vermicompost: 3–6 tonnes at ₹8–12 a kilo', [0.25, 0.7]],
  ['The First Home\'s own small farm (its BUDGET.md)', FB.NET.gross],
];
export const RUNNING = [
  ['Dairy feed: concentrate (2–3 kg a cow a day), bought straw, and the green fodder the plot does not grow (about 40–50 tonnes a year, part of it bought in the monsoon for silage), silage bags', [2.0, 3.6]],
  ['Goat feed and minerals', [0.3, 0.6]],
  ['Chicken and duck feed', [0.6, 1.1]],
  ['Vet, vaccines, insurance, AI', [0.3, 0.6]],
  ['The First Home\'s own small farm running costs (its BUDGET.md)', FB.NET.running],
  ['Jars, labels, packing, the food licence, transport to buyers', [0.3, 0.6]],
  ['Power, repairs, the pond liner and fence upkeep', [0.3, 0.6]],
];
export const WAGES = [
  ['A full-time farm worker living in the worker\'s home, at ₹12,000–18,000 a month (in place of the First Home\'s part-time caretaker)', [1.44, 2.16]],
  ['A part-time helper at milking time, at ₹5,000–10,000 a month', [0.6, 1.2]],
];
const gross = [sum(INCOME, 0), sum(INCOME, 1)], run = [sum(RUNNING, 0), sum(RUNNING, 1)], wage = [sum(WAGES, 0), sum(WAGES, 1)];
export const NET = { gross, running: run, wage, net: [L(gross[0] - run[1] - wage[1]), L(gross[1] - run[0] - wage[0])],
  middle: L((gross[0] + gross[1]) / 2 - (run[0] + run[1]) / 2 - (wage[0] + wage[1]) / 2) };

// Fodder: how much of the herd's green fodder the plot grows (my planning figures)
export const FODDER = (() => {
  const ha = AREAS.fodderAll / 107639, yieldT = [120, 180];           // CO-5 Napier, tonnes a hectare a year as I'd plan it on drip
  const grown = yieldT.map(y => L(ha * y));                         // tonnes a year
  const needKgDay = (P.HERD.cows.n + 1) * 20 + (P.HERD.cows.young + 1) * 8 + (P.HERD.goats.n + 3) * 3;   // green fodder a day, with the First Home's cow, calf and 3 does; straw and concentrate on top
  const need = L(needKgDay * 365 / 1000);
  return { ha: Math.round(ha * 1000) / 1000, grown, need, share: grown.map(g => Math.round(g / need * 100)) };
})();

// Rain off the shed roofs, against the animals' water (my planning figures: about 900 mm of rain a year, which is
// roughly Tamil Nadu's average, so check the district's; 80% of it off a tiled roof; 900–1,300 L a day for the animals)
export const RAIN = (() => {
  const mm = 900, runoff = 0.8, needL = [900, 1300];
  const m3 = Math.round(AREAS.rainRoof * 0.09290304 * mm / 1000 * runoff);
  const needM3 = needL.map(l => Math.round(l * 365 / 1000));
  return { mm, m3, needM3, share: [Math.round(m3 / needM3[1] * 100), Math.round(m3 / needM3[0] * 100)] };
})();

export function budgetMarkdown() {
  const sign = v => (v < 0 ? `minus ${-v}` : `${v}`);
  const out = [
    '# Second Home: budget', '',
    'Generated from [budget.js](budget.js) by `npm run budget:second-home`. Do not edit by hand: the checks fail if it is stale.', '',
    'All figures are **₹ lakh, low to high, for rural Tamil Nadu**, December 2026. **These are planning figures, not quotes**, and the land is not included. The First Home part uses that plan\'s rates; the extension\'s lines are mostly my assumptions, and every animal, yield, price and income figure is an estimate. Check them with a local engineer, the veterinary hospital, the milk society, the KVK and TNAU before you commit.', '',
    '## The answer', '',
    `- **The First Home, built as it is (house, fit-out, its farm, the gate building, its site):** ₹${f(FB.ALL)} lakh.`,
    `- **The 2-acre extension (wall, gates, roads, the livestock sheds, the animals, the pond, the food forest, the bees):** ₹${f(EXTENSION)} lakh.`,
    `- **All of it:** ₹${f(ALL)} lakh, or ₹${f(plus10(ALL))} lakh with a 10% contingency.`, '',
    '| Part | ₹ lakh |', '| --- | --- |', ...PARTS.map(p => `| ${p.part} | ${f(p.total)} |`),
    `| **All in** | **${f(ALL)}** |`, `| **With 10% contingency** | **${f(plus10(ALL))}** |`, '',
    '## What the farm earns (estimates)', '',
    '₹ lakh a year from year four or five, once the trees bear. Years one to three earn less: little fruit, the herd still growing.', '',
    '| Line | ₹ lakh a year |', '| --- | --- |', ...INCOME.map(([t, v]) => `| ${t} | ${f(v)} |`), `| **Gross** | **${f(gross)}** |`, '',
    '| Running cost | ₹ lakh a year |', '| --- | --- |', ...RUNNING.map(([t, v]) => `| ${t} | ${f(v)} |`), `| **Running costs** | **${f(run)}** |`,
    ...WAGES.map(([t, v]) => `| ${t} | ${f(v)} |`), `| **Wages** | **${f(wage)}** |`, '',
    `After feed, running costs and wages the farm comes to about ₹${sign(NET.net[0])} to ${sign(NET.net[1])} lakh a year; the middle case is about ₹${NET.middle} lakh. At that rate the ₹${f(EXTENSION)} lakh extension pays back in roughly ${Math.round(EXTENSION[0] / NET.middle)}–${Math.round(EXTENSION[1] / NET.middle)} years, before any subsidy and not counting the land or the family\'s own milk, eggs and fruit. Milk sold direct is the biggest line, so where the milk is sold matters more than anything else here.`, '',
    `**Fodder.** The fodder field and beds with the First Home's fodder plot (${sqft(AREAS.fodderAll)} sq.ft, about ${FODDER.ha} ha) grow about ${f(FODDER.grown)} tonnes of green fodder a year at 120–180 tonnes a hectare (my planning yield for CO-5 Napier on drip), against about ${FODDER.need} tonnes a year that the cows, young stock and goats eat (20 kg a cow a day, 8 kg a calf, 3 kg a goat, with straw and concentrate on top). That is about ${FODDER.share[0]}–${FODDER.share[1]}%; the rest is bought green fodder, priced in the dairy feed line with the straw and the concentrate. Buying it is the plan (their call, 22 Dec): growing it all would take about ${L(FODDER.need / 180)}–${L(FODDER.need / 120)} ha of Napier against the ${FODDER.ha} ha it has, so the whole food forest and more. Some is bought or cut cheap in the monsoon and kept as silage for the dry months, and ${AREAS.azollaBeds} azolla beds add a protein top-up; neither saving is counted.`, '',
    `**Rain.** The dairy, dairy store, hay, goat and duck roofs (${sqft(AREAS.rainRoof)} sq.ft) shed about ${RAIN.m3} m³ of rain a year at ${RAIN.mm} mm (my assumption; check the district's average), against about ${RAIN.needM3[0]}–${RAIN.needM3[1]} m³ the animals drink and their sheds use: about ${RAIN.share[0]}–${RAIN.share[1]}%. The rain tank feeds the troughs first; what it cannot hold goes to the pond. The water saved is not counted.`, '',
  ];
  for (const p of PARTS) out.push(`## ${p.part}`, '', p.note, '', '| Item | ₹ lakh | Rate |', '| --- | --- | --- |',
    ...p.lines.map(([t, v, s]) => `| ${t} | ${f(v)} | ${s} |`), `| **Subtotal** | **${f(p.total)}** | |`, '');
  out.push('## Left out', '', '- Land, loan interest, the TNEB connection deposit and price rises during the build.',
    '- Any subsidy for drip, the pond, solar or the sheds: every line is the full price.',
    '- The first year\'s bought feed before the fodder beds yield, and losses while the herd settles in.',
    '- What silage, the azolla, the roof rain and the bigger biogas plant save: the running costs are not lowered for them.', '');
  return out.join('\n');
}
