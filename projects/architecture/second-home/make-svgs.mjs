// Draws site-plan.svg and house-plan.svg from plan.js: `node projects/architecture/second-home/make-svgs.mjs`
// Site: north up (plan +x), east right (plan +y), feet. House: the First Home's ground and first floors, as built.
import { writeFileSync } from 'node:fs';
import * as P from './plan.js';
import * as F from '../first-home/plan.js';

const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/'/g, '&#39;');
const [X0, Y0, X1, Y1] = P.PLOT;
const FILL = { Farm: '#f3e3c3', 'Food Forest': '#cfe8c0', Garden: '#e3f1d4', Arrival: '#eeeeee', Outbuildings: '#f0dcc0', Living: '#f8ead2', Kitchen: '#f8e1c8',
  Bedrooms: '#fbf3e4', 'Master Suite': '#f6e6d6', Circulation: '#f0f0f0', Terrace: '#ececec' };
const roomFill = r => r.id === 'farm_pond' ? '#e6efe0' : /fodder/.test(r.id) ? '#e5f0c8' : r.floor === 'pebble' && r.group === 'Farm' ? '#efe6d2' : FILL[r.group] || '#f4f4f4';

function site() {
  const s = 2.6, ox = 70, oy = 90, W = Math.round(ox + (Y1 - Y0) * s + 300), H = Math.round(oy + (X1 - X0) * s + 70);
  const X = y => (ox + (y - Y0) * s).toFixed(1), Y = x => (oy + (X1 - x) * s).toFixed(1);
  const rect = ([a, b, c, d], fill, st = '#777', sw = 0.8, extra = '') => `<rect x="${X(b)}" y="${Y(c)}" width="${((d - b) * s).toFixed(1)}" height="${((c - a) * s).toFixed(1)}" fill="${fill}" stroke="${st}" stroke-width="${sw}" ${extra}/>`;
  const text = (x, y, t, size = 8, extra = '') => `<text x="${X(y)}" y="${Y(x)}" font-size="${size}" text-anchor="middle" dominant-baseline="middle" ${extra}>${esc(t)}</text>`;
  const o = [`<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" font-family="Arial, sans-serif">`, `<rect width="${W}" height="${H}" fill="#fff"/>`,
    `<text x="${ox}" y="26" font-size="17" font-weight="bold">Second Home: site plan</text>`,
    `<text x="${ox}" y="44" font-size="11">The First Home unchanged in the south-west of a 2-acre farm (264' × 330'), roads assumed on the north and east. Feet. Drawn from plan.js; not to be built from.</text>`,
    `<rect x="${ox - 2}" y="${oy - 24}" width="${((Y1 - Y0) * s + 28).toFixed(0)}" height="20" fill="#cfcfcf"/>`,
    `<text x="${X((Y0 + Y1) / 2)}" y="${oy - 10}" font-size="10" text-anchor="middle">NORTH ROAD</text>`,
    `<rect x="${(+X(Y1) + 4).toFixed(1)}" y="${oy - 24}" width="22" height="${((X1 - X0) * s + 24).toFixed(0)}" fill="#cfcfcf"/>`,
    `<text x="${(+X(Y1) + 15).toFixed(1)}" y="${Y((X0 + X1) / 2)}" font-size="10" text-anchor="middle" transform="rotate(90 ${(+X(Y1) + 15).toFixed(1)} ${Y((X0 + X1) / 2)})">EAST ROAD</text>`,
    rect(P.PLOT, '#f7f9f2', '#333', 2.5)];
  // home compound
  o.push(rect(P.HOME, '#fbf8f0', '#9a7b47', 1.5, 'stroke-dasharray="6 3"'));
  for (const r of P.ROADS) o.push(rect(r.rect, r.finish === 'paver' ? '#d6d0c2' : '#e6dcc4', '#a89c80', 0.6));
  const rooms = P.ROOMS.filter(r => r.level === 0);
  for (const r of rooms) for (const q of r.rects) o.push(rect(q, r.outer ? roomFill(r) : '#f6d7a7', r.outer ? '#888' : '#7a5c2e', r.outer ? 0.6 : 0.4));
  // the house footprint drawn solid over its rooms
  o.push(rect([F.BLOCK[0], F.BLOCK[1], F.BLOCK[2], 49], 'none', '#5b4320', 1.6));
  // pond water, kinaru, trees, bee boxes, gates
  const pd = P.FARM.pond; o.push(rect([pd.x - pd.w / 2, pd.y - pd.d / 2, pd.x + pd.w / 2, pd.y + pd.d / 2], '#a9d3ec', '#5d8fb0', 0.8));
  const rt = P.FARM.rainTank2; o.push(rect([rt.x - rt.w / 2, rt.y - rt.d / 2, rt.x + rt.w / 2, rt.y + rt.d / 2], '#a9d3ec', '#5d8fb0', 0.8, 'stroke-dasharray="3 2"'));
  const circ = (x, y, r, fill, st = 'none') => `<circle cx="${X(y)}" cy="${Y(x)}" r="${(r * s).toFixed(1)}" fill="${fill}" stroke="${st}"/>`;
  o.push(circ(F.FARM.kinaru.x, F.FARM.kinaru.y, 4, '#a9d3ec', '#555'));
  for (const t of P.PLANTING) o.push(circ(t.x, t.y, Math.min(t.r, 6) * 0.8, t.cls === 'L' ? '#4f8f4f' : '#79b36a', '#3d6d3d'));
  for (const [x, y] of P.PALMS) o.push(circ(x, y, 1.6, '#2f6f3f'));
  for (const f of P.FURNITURE.filter(f => f.t === 'beeBox')) o.push(rect([f.x - 0.9, f.y - 0.9, f.x + 0.9, f.y + 0.9], '#f2b705', '#7a5a00', 0.5));
  for (const f of P.FURNITURE.filter(f => f.t === 'fence')) {
    const h = !f.rot; const a = h ? [f.x - f.len / 2, f.y, f.x + f.len / 2, f.y] : [f.x, f.y - f.len / 2, f.x, f.y + f.len / 2];
    o.push(`<line x1="${X(a[1])}" y1="${Y(a[0])}" x2="${X(a[3])}" y2="${Y(a[2])}" stroke="#8a6a3a" stroke-width="1" stroke-dasharray="3 2"/>`);
  }
  const gates = [{ axis: 'h', c: Y1, a: P.GATE.a, b: P.GATE.b, name: 'Main gate' }, ...P.EXTRA_GATES, { axis: 'h', c: 110, a: P.HOME_GATE.a, b: P.HOME_GATE.b, name: 'Home gate' }];
  for (const g of gates) {
    const q = g.axis === 'h' ? [g.a, g.c - 1.2, g.b, g.c + 1.2] : [g.c - 1.2, g.a, g.c + 1.2, g.b];
    o.push(rect(q, '#2d6a2d', '#2d6a2d', 1));
    const [lx, ly] = g.axis === 'h' ? [(g.a + g.b) / 2, g.c - (g.c === Y1 ? 14 : 7)] : [g.c - 7, (g.a + g.b) / 2 + 16];
    o.push(text(lx, ly, g.name, 8, 'font-weight="bold" fill="#2d6a2d"'));
  }
  // labels
  for (const r of rooms.filter(r => r.outer && r.label && r.rects.reduce((t, [a, b, c, d]) => t + (c - a) * (d - b), 0) > 120)) o.push(text(r.label[0], r.label[1], r.name, r.rects.length > 2 || (r.label && r.labelScale >= 1) ? 9 : 7));
  o.push(text((F.BLOCK[0] + F.BLOCK[2]) / 2, (F.BLOCK[1] + F.BLOCK[3]) / 2, 'HOUSE', 10, 'font-weight="bold"'));
  o.push(text(5, 70, 'FIRST HOME (unchanged)', 9, 'fill="#7a5c2e" font-weight="bold"'));
  // quadrant lines (whole-plot vastu)
  const MX = (X0 + X1) / 2, MY = (Y0 + Y1) / 2;
  o.push(`<line x1="${X(Y0)}" y1="${Y(MX)}" x2="${X(Y1)}" y2="${Y(MX)}" stroke="#c9a227" stroke-dasharray="2 4"/>`, `<line x1="${X(MY)}" y1="${Y(X0)}" x2="${X(MY)}" y2="${Y(X1)}" stroke="#c9a227" stroke-dasharray="2 4"/>`);
  for (const [x, y, t] of [[X1 - 6, Y0 + 30, 'NW · Vayavya'], [X1 - 6, Y1 - 30, 'NE · Ishanya'], [X0 + 5, Y0 + 30, 'SW · Nairutya'], [X0 + 5, Y1 - 40, 'SE · Agni']]) o.push(text(x, y, t, 8, 'fill="#9a7a10"'));
  // legend, north arrow, scale
  const lx = +X(Y1) + 50;
  o.push(`<g transform="translate(${lx + 30},${oy + 20})"><path d="M0,-18 L8,10 L0,4 L-8,10 Z" fill="#333"/><text x="0" y="26" font-size="12" text-anchor="middle" font-weight="bold">N</text></g>`);
  const leg = [['#f6d7a7', 'The First Home\'s house'], ['#f3e3c3', 'Animal sheds'], ['#efe6d2', 'Paddock and runs'], ['#e5f0c8', 'Fodder'], ['#cfe8c0', 'Food forest, apiary'],
    ['#a9d3ec', 'Water: pond, kinaru, rain tank (dashed: underground)'], ['#d6d0c2', 'Paved drive'], ['#e6dcc4', 'Gravel farm roads'], ['#f2b705', 'Bee boxes'], ['#4f8f4f', 'Trees (darker: tall)']];
  leg.forEach(([c, t], i) => o.push(`<rect x="${lx}" y="${oy + 60 + i * 20}" width="14" height="12" fill="${c}" stroke="#555"/><text x="${lx + 20}" y="${oy + 70 + i * 20}" font-size="10">${esc(t)}</text>`));
  [`Herd (extra to the First Home's):`, `${P.HERD.cows.n} cows + young stock`, `${P.HERD.goats.n} goats`, `${P.HERD.chickens.n} country chickens`, `${P.HERD.ducks.n} ducks`, `${P.HERD.bees.indian} + ${P.HERD.bees.stingless} bee boxes`].forEach((t, i) =>
    o.push(`<text x="${lx}" y="${oy + 290 + i * 15}" font-size="10"${i ? '' : ' font-weight="bold"'}>${esc(t)}</text>`));
  o.push(`<line x1="${ox}" y1="${H - 30}" x2="${ox + 50 * s}" y2="${H - 30}" stroke="#333" stroke-width="3"/><text x="${ox + 50 * s + 6}" y="${H - 26}" font-size="10">50 ft</text>`, '</svg>');
  return o.join('\n');
}

function house() {
  const s = 11, top = 70, bx = [-16, -13, 30, 51];     // the house with its veranda, steps and portico
  const fw = (bx[3] - bx[1]) * s, W = 2 * fw + 140, H = top + (bx[2] - bx[0]) * s + 70;
  const o = [`<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" font-family="Arial, sans-serif">`, `<rect width="${W}" height="${H}" fill="#fff"/>`,
    '<text x="30" y="26" font-size="16" font-weight="bold">Second Home: the house (the First Home\'s, unchanged)</text>',
    '<text x="30" y="44" font-size="11">Faces east. Wall centre-lines in feet, drawn from plan.js. See ../first-home for the full plan, services and budget.</text>'];
  [0, 1].forEach((lv, k) => {
    const ox = 30 + k * (fw + 80), oy = top + 18;
    const X = y => (ox + (y - bx[1]) * s).toFixed(1), Y = x => (oy + (bx[2] - x) * s).toFixed(1);
    o.push(`<text x="${ox + fw / 2}" y="${top + 6}" font-size="13" text-anchor="middle" font-weight="bold">${lv ? 'FIRST FLOOR' : 'GROUND FLOOR'}</text>`);
    for (const r of F.ROOMS.filter(r => r.level === lv && !r.outer)) for (const [a, b, c, d] of r.rects) {
      if (c < bx[0] || a > bx[2] || d < bx[1] || b > bx[3]) continue;
      o.push(`<rect x="${X(b)}" y="${Y(c)}" width="${((d - b) * s).toFixed(1)}" height="${((c - a) * s).toFixed(1)}" fill="${r.outdoor ? '#f1e8d6' : roomFill(r)}" stroke="#444" stroke-width="1.2"/>`);
    }
    for (const r of F.ROOMS.filter(r => r.level === lv && !r.outer)) {
      const [a, b, c, d] = r.rects[0]; if (c < bx[0] || a > bx[2] || d < bx[1] || b > bx[3]) continue;
      const [lx, ly] = r.label ?? [(a + c) / 2, (b + d) / 2], w = d - b, h = c - a;
      if (w * h < 20) continue;
      const size = Math.max(6.5, Math.min(10, Math.min(w, h) * 0.9));
      o.push(`<text x="${X(ly)}" y="${Y(lx)}" font-size="${size}" text-anchor="middle" dominant-baseline="middle">${esc(r.name)}</text>`);
    }
    o.push(`<text x="${ox + fw / 2}" y="${H - 20}" font-size="10" text-anchor="middle">WEST (back) ← → EAST (front)</text>`);
  });
  o.push(`<g transform="translate(${W - 40},${top + 30})"><path d="M0,-18 L8,10 L0,4 L-8,10 Z" fill="#333"/><text x="0" y="26" font-size="12" text-anchor="middle" font-weight="bold">N</text></g>`, '</svg>');
  return o.join('\n');
}

for (const [name, body] of [['site-plan.svg', site()], ['house-plan.svg', house()]]) {
  writeFileSync(new URL('./' + name, import.meta.url), body + '\n');
  console.log('wrote', name);
}
