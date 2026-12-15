// =============================================================================
// FIRST HOME — LOW–HIGH BUDGET (₹ lakh, rural Tamil Nadu, December 2026)
// Areas come from plan.js; `npm run budget:first-home` writes BUDGET.md, and the checks fail if it is stale.
// src: 'sourced' (a published 2026 rate), 'scaled' (a published rate times this plan's quantity), 'assumed' (my figure).
// =============================================================================
import * as P from './plan.js';
import * as S from './services.js';

const area = ids => P.ROOMS.filter(r => ids.includes(r.id)).reduce((s, r) => s + r.rects.reduce((t, [a, b, c, d]) => t + (c - a) * (d - b), 0), 0);
export const AREAS = {
  ground: area(P.ROOMS.filter(r => r.level === 0 && !r.outdoor && !r.outer).map(r => r.id)),   // indoor rooms, wall centre-lines
  roof: area(['stair_roof', 'service_room']),
  sitout: area(['sitout']),
};
AREAS.house = AREAS.ground + AREAS.roof;
const L = n => Math.round(n * 10) / 10;                     // lakh to one decimal
const rate = (q, lo, hi) => [L(q * lo / 1e5), L(q * hi / 1e5)];
const m = sys => S.schedule().filter(s => s.sys === sys).reduce((t, s) => t + s.m, 0);
const sqft = a => Math.round(a).toLocaleString('en-IN');

export const RATES = [
  ['House, standard finish', '₹2,153–2,573 per sq.ft', '[Infralens, Coimbatore 2026](https://infralens.in/knowledge/construction-cost-coimbatore-2026): standard band. Used because the brief is small and on a budget; red oxide and lime wash cost no more than the standard tile and paint.'],
  ['House, premium finish (for comparison)', '₹2,625–3,780 per sq.ft', 'Same source, premium band (the Compact Duplex Lite is priced at ₹2,700–3,400)'],
  ['Compound wall', '₹900–1,400 per running ft, typical national range', '[HouseYog, 2026](https://www.houseyog.com/blog/boundary-wall-construction-cost-india/); the Lite uses ₹1,300–1,900 for its 7 ft wall with pillars'],
];

export const PARTS = [
  { part: 'The house', note: `Ground floor ${sqft(AREAS.ground)} sq.ft and the terrace's stair cabin and service room ${sqft(AREAS.roof)} sq.ft, wall centre-lines: ${sqft(AREAS.house)} sq.ft built-up. The house rate covers structure, masonry, plaster, red-oxide and tile floors, doors and windows, the two baths and the kitchen counter, ordinary plumbing and wiring, the terrace waterproofing and the contractor's margin.`,
    lines: [
      [`Civil, finishes, basic plumbing and wiring, ${sqft(AREAS.house)} sq.ft × ₹2,153–2,573`, rate(AREAS.house, 2153, 2573), 'scaled'],
      [`Sit-out under its RCC canopy (${sqft(AREAS.sitout)} sq.ft × ₹1,400–1,800)`, rate(AREAS.sitout, 1400, 1800), 'assumed'],
      ['Grills on every window, two grill safety doors, insect mesh, the stair cabin and terrace locks', [1.0, 1.6], 'assumed'],
      ['Athangudi tiles at the sit-out and the pooja, the blue dado band', [0.3, 0.6], 'assumed'],
      ['Anti-termite treatment, drip edges on the slabs, weathering tiles on the terrace', [0.6, 1.0], 'assumed'],
    ] },
  { part: 'Its services and links to the outer space', note: 'What the house needs beyond the house rate, from services.js: the tank, the links to the sump corner, the septic tank and the grease trap, the recharge pit, the service cable from the gate and the away switch.',
    lines: [
      ['1,500 L tank on the service room roof, stand, stop valve, float switch', [0.2, 0.35], 'assumed'],
      [`Rising main from the motor room (${m('rising')} m, buried) and the house's share of the corporation line`, [0.3, 0.5], 'assumed'],
      [`Soil line to the septic tank (${m('soil')} m with chambers) and the grey line to the grease trap`, [0.3, 0.5], 'assumed'],
      ['Rain-water outlets, four downpipes and the recharge pit', [0.2, 0.35], 'assumed'],
      [`Service cable from the gate (${m('mains')} m armoured), meter board, the away isolator, two earth pits, empty conduits for a camera, Wi-Fi and TV`, [0.6, 1.0], 'assumed'],
    ] },
  { part: 'Approvals and design', note: 'For the house: plan approval, structural design, soil test, a quantity estimate (BOQ) and site supervision.',
    lines: [['Plan approval, structural design, soil test, BOQ, supervision', [1.0, 2.0], 'assumed']] },
  { part: 'The outer space, as in the Compact Duplex Lite', outer: true,
    note: 'Only if it is not built yet. The figures are the Lite\'s own budget lines (BUDGET-PLAN.md there), with the lawn where the big house stood added.',
    lines: [
      ['Outbuildings: garage block, outside bath, sump corner, shutters', [21.4, 27.5], 'assumed'],
      ['Compound wall (486 running ft), gate, forecourt and drive, lawn, planting, play area, open yard, garden lights', [14.7, 23.3], 'scaled'],
      ['Borewell, 10,000 L sump, septic tank and soak pit, drain network', [5.9, 8.8], 'assumed'],
      ['Lawn and pebble strip where the big house stood (about 2,000 sq.ft more)', [0.3, 0.6], 'assumed'],
    ] },
];

const sum = (ls, i) => L(ls.reduce((t, l) => t + l[1][i], 0));
for (const p of PARTS) p.total = [sum(p.lines, 0), sum(p.lines, 1)];
const tot = ps => [L(ps.reduce((t, p) => t + p.total[0], 0)), L(ps.reduce((t, p) => t + p.total[1], 0))];
export const HOUSE = tot(PARTS.filter(p => !p.outer));
export const OUTER = PARTS.find(p => p.outer).total;
export const BOTH = [L(HOUSE[0] + OUTER[0]), L(HOUSE[1] + OUTER[1])];
const plus10 = ([a, b]) => [L(a * 1.1), L(b * 1.1)];
const f = ([a, b]) => `${a}–${b}`;

export function budgetMarkdown() {
  const out = [
    '# First Home: budget', '',
    'Generated from [budget.js](budget.js) by `npm run budget:first-home`. Do not edit by hand: the checks fail if it is stale.', '',
    'All figures are **₹ lakh, low to high, for rural Tamil Nadu**, December 2026. The low end is a careful contractor with mid-range brands; the high end is city labour and better brands. **These are planning figures, not quotes.** Most lines are my assumptions: get a BOQ from a local engineer and two contractor quotes before you commit.', '',
    '## The answer', '',
    `- **The house you asked for (ground floor, terrace service room, bare):** ₹${f(HOUSE)} lakh, or ₹${f(plus10(HOUSE))} lakh with a 10% contingency.`,
    `- **The outer space, if it still has to be built:** ₹${f(OUTER)} lakh more. The outbuildings alone are ₹21.4–27.5 lakh of that, so they are the easiest place to save or to put off.`,
    `- **Both together:** ₹${f(BOTH)} lakh, or ₹${f(plus10(BOTH))} lakh with a 10% contingency.`, '',
    '| Part | ₹ lakh |', '| --- | --- |', ...PARTS.map(p => `| ${p.part} | ${f(p.total)} |`),
    `| **The house, all in** | **${f(HOUSE)}** |`, `| **With the outer space** | **${f(BOTH)}** |`, '',
    '## Rates and sources', '', '| Rate | Figure used | Source |', '| --- | --- | --- |', ...RATES.map(r => `| ${r.join(' | ')} |`), '',
  ];
  for (const p of PARTS) out.push(`## ${p.part}`, '', p.note, '', '| Item | ₹ lakh | Rate |', '| --- | --- | --- |',
    ...p.lines.map(([t, v, s]) => `| ${t} | ${f(v)} | ${s} |`), `| **Subtotal** | **${f(p.total)}** | |`, '');
  out.push('## Left out', '', '- Land, loan interest, the TNEB connection deposit and price rises during the build.',
    '- Furniture, appliances, ACs and geysers: only their points and cables are in, as the brief asked.',
    '- Solar, a smart home, an inverter: none of these are in this plan.', '');
  return out.join('\n');
}
