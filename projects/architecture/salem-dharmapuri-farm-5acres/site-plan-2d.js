// 2D site plan of the 5-acre farm as an SVG drawing, built from plan.js: the same zones,
// buildings, forest guilds and plant-by-plant layout the 3D viewer draws.
// The viewer's "2D plan" view shows it live; to refresh the printable copy beside it run:
//   node projects/architecture/salem-dharmapuri-farm-5acres/site-plan-2d.js
import {
  PLOT_SPECS, ZONES, STRUCTURES, PLANTS, FOREST, FOREST_BOUNDS, FOREST_SPINE, SWALES, GATE,
  forestCell, swaleY, plantings, isLinear
} from './plan.js';

const W = PLOT_SPECS.widthFt, L = PLOT_SPECS.lengthFt;
const S = 2;                       // px per foot
const OX = 90, OY = 120;           // the plot's north-west corner on the sheet
const LEG = OX + W * S + 90;       // legend column
const SW = LEG + 470, SH = OY + L * S + 120;
const FONT = "'Plus Jakarta Sans','Segoe UI',Arial,sans-serif", MONO = "'JetBrains Mono',Consolas,monospace";

const n = v => +v.toFixed(1);
const X = x => n(OX + x * S), Y = y => n(OY + (L - y) * S);
const esc = t => String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const rect = ([x1, y1, x2, y2], a) => `<rect x="${X(x1)}" y="${Y(y2)}" width="${n((x2 - x1) * S)}" height="${n((y2 - y1) * S)}" ${a}/>`;
const line = (x1, y1, x2, y2, a) => `<line x1="${X(x1)}" y1="${Y(y1)}" x2="${X(x2)}" y2="${Y(y2)}" ${a}/>`;
const circle = (x, y, r, a) => `<circle cx="${X(x)}" cy="${Y(y)}" r="${n(r * S)}" ${a}/>`;
const path = (pts, a) => `<path d="M${pts.map(([x, y]) => `${X(x)},${Y(y)}`).join('L')}Z" ${a}/>`;
const polyline = (pts, a) => `<polyline points="${pts.map(([x, y]) => `${X(x)},${Y(y)}`).join(' ')}" fill="none" ${a}/>`;

const ROOF = { metal: '#a9bccb', tile: '#cf7c55', pv: '#24456e', edge: '#3d4a52' };
const HIVES = ['#f2c94c', '#6fa8dc', '#f5efe0'];
const CARS = ['#c0392b', '#f5f5f5', '#2d3436', '#2e86de', '#bdc3c7'];
const layerOf = s => ['commerce', 'storage', 'soil', 'residence', 'energy'].includes(s.category) ? 'buildings'
  : ['livestock', 'water', 'fodder'].includes(s.category) ? 'livestock' : 'crops';
const zoneColor = id => ZONES.find(z => z.id === id).color;

// White tag label, like the reference renders: bold name over a grey mono sub-line.
function tag(px, py, title, sub, size = 10) {
  const w = n(Math.max(title.length * size * 0.6, (sub || '').length * size * 0.5) + 12), h = n(sub ? size * 2.35 : size * 1.5);
  return `<g transform="translate(${n(px)},${n(py)})"><rect x="${n(-w / 2)}" y="${n(-h / 2)}" width="${w}" height="${h}" rx="3" fill="#fff" fill-opacity="0.94" stroke="#2b2b2b" stroke-width="0.6"/>`
    + `<text y="${n(sub ? -h / 2 + size * 1.05 : size * 0.36)}" text-anchor="middle" font-size="${size}" font-weight="700" fill="#151515">${esc(title)}</text>`
    + (sub ? `<text y="${n(h / 2 - size * 0.45)}" text-anchor="middle" font-size="${n(size * 0.78)}" font-family="${MONO}" fill="#666">${esc(sub)}</text>` : '')
    + '</g>';
}

// Hip roof seen from above: outline, ridge and the four hips.
function hipRoof([x1, y1, x2, y2], fill) {
  const w = x2 - x1, l = y2 - y1, i = Math.min(w, l) / 2, cx = (x1 + x2) / 2, cy = (y1 + y2) / 2;
  const [a, b] = w >= l ? [[x1 + i, cy], [x2 - i, cy]] : [[cx, y1 + i], [cx, y2 - i]];
  const hips = w >= l
    ? [[x1, y1, ...a], [x1, y2, ...a], [x2, y1, ...b], [x2, y2, ...b]]
    : [[x1, y1, ...a], [x2, y1, ...a], [x1, y2, ...b], [x2, y2, ...b]];
  return rect([x1, y1, x2, y2], `fill="${fill}" stroke="${ROOF.edge}" stroke-width="1"`)
    + [[...a, ...b], ...hips].map(([p, q, r, t]) => line(p, q, r, t, `stroke="${ROOF.edge}" stroke-width="0.6" opacity="0.7"`)).join('');
}

// One structure in plan view, by kind.
function structure(s) {
  const [x1, y1, x2, y2] = s.rect, w = x2 - x1, l = y2 - y1, cx = (x1 + x2) / 2, cy = (y1 + y2) / 2;
  const parts = (draw) => { let acc = 0; return s.parts.map(p => { const a = x1 + acc * w; acc += p.share; return draw(p, a, x1 + acc * w); }).join(''); };
  switch (s.kind) {
    case 'shed': {
      if (!s.solarRoof) return hipRoof(s.rect, ROOF.metal);
      let pv = rect(s.rect, `fill="#d9d4ca" stroke="${ROOF.edge}" stroke-width="1"`);
      for (let x = x1 + 2; x < x2 - 6; x += 7) for (let y = y1 + 2; y < y2 - 5; y += 5.5) pv += rect([x, y, x + 6, y + 4.5], `fill="${ROOF.pv}" stroke="#9fb6d0" stroke-width="0.4"`);
      return pv;
    }
    case 'house':
      return rect(s.rect, `fill="#efe6d4" stroke="${ROOF.edge}" stroke-width="0.8"`) + hipRoof([x1, y1 + 2, x2 - 9, y2 - 2], ROOF.tile)
        + [y1 + 4, cy, y2 - 4].map(y => circle(x2 - 4, y, 0.7, `fill="#7a5a3a"`)).join('');
    case 'parking': {
      let g = rect(s.rect, `fill="#e8d8bf" stroke="#b9a587" stroke-width="0.8"`);
      for (let i = 0; i <= 5; i++) g += line(x1 + i * w / 5, y1, x1 + i * w / 5, y1 + 15, 'stroke="#fff" stroke-width="1"') + line(x1 + i * w / 5, y2 - 15, x1 + i * w / 5, y2, 'stroke="#fff" stroke-width="1"');
      for (let i = 0; i < s.cars; i++) {
        if (i === 3 || i === 8) continue; // two free bays
        const bx = x1 + (i % 5 + 0.5) * w / 5, by = i < 5 ? y1 + 7.5 : y2 - 7.5;
        g += rect([bx - 3, by - 6.5, bx + 3, by + 6.5], `rx="2" fill="${CARS[i % CARS.length]}" stroke="#333" stroke-width="0.6"`);
      }
      return g;
    }
    case 'pits': {
      const k = s.pits, bw = w / k;
      return rect(s.rect, `fill="#e9e1d1" stroke="${ROOF.edge}" stroke-width="0.8" stroke-dasharray="4 2"`)
        + Array.from({ length: k }, (_, i) => rect([x1 + i * bw + 1, y1 + 2, x1 + (i + 1) * bw - 1, y2 - 2], `fill="#6b4a33" stroke="#c27a55" stroke-width="1.4"`)).join('');
    }
    case 'polyhouse': {
      const spans = Math.round(w / 27), sw = w / spans;
      let g = rect(s.rect, `fill="#f4f8f9" stroke="#7d8f96" stroke-width="1.2"`);
      for (let i = 1; i < spans; i++) g += line(x1 + i * sw, y1, x1 + i * sw, y2, 'stroke="#9fb0b6" stroke-width="1"');
      for (let i = 0; i < spans; i++) g += line(x1 + (i + 0.5) * sw, y1, x1 + (i + 0.5) * sw, y2, 'stroke="#c9d6da" stroke-width="0.6" stroke-dasharray="3 2"');
      return g;
    }
    case 'shadeNet': {
      let g = rect(s.rect, `fill="#6f9a5c" fill-opacity="0.75" stroke="#3f6b35" stroke-width="1"`);
      for (let x = x1 + 6; x < x2; x += 6) g += line(x, y1, x, y2, 'stroke="#4e7d40" stroke-width="0.4"');
      return g;
    }
    case 'beds':
      return rect(s.rect, `fill="#9c7a54"`) + parts((p, a, b) => {
        let g = '';
        for (let x = a + 1; x + 4 <= b + 0.01; x += 6) g += rect([x, y1 + 3, x + 4, y2 - 3], `fill="${p.color}" stroke="#55703a" stroke-width="0.3"`);
        return g;
      });
    case 'fodder':
      return parts((p, a, b) => {
        let g = rect([a, y1, b, y2], `fill="${p.color}" stroke="#55703a" stroke-width="0.4"`);
        for (let x = a + 2; x < b; x += 3) g += line(x, y1 + 1, x, y2 - 1, 'stroke="#2f5a25" stroke-width="0.3" opacity="0.5"');
        return g;
      });
    case 'pond': {
      const b = s.batter * s.depthFt;
      let g = rect(s.rect, `fill="#7fb6d1" stroke="#1d2328" stroke-width="2"`)
        + rect([x1 + b, y1 + b, x2 - b, y2 - b], `fill="#3c87b4" stroke="#2a6a90" stroke-width="0.6" stroke-dasharray="4 3"`);
      for (const [dx, dy] of [[0.18, 0.2], [0.3, 0.75], [0.8, 0.82], [0.72, 0.25]]) g += circle(x1 + dx * w, y1 + dy * l, 2.2, 'fill="#e8a0b4" stroke="#5f8a36" stroke-width="0.8"'); // lotus
      return g;
    }
    case 'azolla': {
      let g = '';
      for (let i = 0; i < 5; i++) g += rect([x1 + i * w / 5 + 1.5, y1 + 1.5, x1 + (i + 1) * w / 5 - 1.5, y2 - 1.5], `fill="#7bb04a" stroke="#8a8a8a" stroke-width="1"`);
      return g;
    }
    case 'tank': return rect(s.rect, `fill="#d8d4cc" stroke="#999" stroke-width="0.6"`) + circle(cx, cy, w / 2 - 2, `fill="#2b6cb0" stroke="#1d4f86" stroke-width="1"`);
    case 'tanks': {
      let g = rect(s.rect, `fill="#d8d4cc" stroke="#999" stroke-width="0.6"`);
      for (let i = 0; i < s.count; i++) g += circle(cx, y1 + l / s.count * (i + 0.5), 4.4, `fill="#2b6cb0" stroke="#1d4f86" stroke-width="1"`);
      return g;
    }
    case 'pit': return circle(cx, cy, w / 2, 'fill="#c9c4bb" stroke="#777" stroke-width="1"') + circle(cx, cy, w / 3.2, 'fill="#9a948a" stroke="#777" stroke-width="0.6"');
    case 'solar': {
      let g = rect(s.rect, `fill="#e3e0d8" stroke="#aaa" stroke-width="0.5"`);
      for (let k = 0; k < 6; k++) { const y = y1 + 2 + k * 12; g += rect([x1 + 1, y, cx - 0.2, y + 7.3], `fill="${ROOF.pv}" stroke="#9fb6d0" stroke-width="0.4"`) + rect([cx + 0.2, y, x2 - 1, y + 7.3], `fill="${ROOF.pv}" stroke="#9fb6d0" stroke-width="0.4"`); }
      return g;
    }
    case 'elevatedShed': {
      let g = hipRoof(s.rect, ROOF.metal);
      return g + line(x1 + 6, y1 - 1, x1 + 6, y1 - 12, 'stroke="#7a5a3a" stroke-width="5"'); // ramp
    }
    case 'coop': return hipRoof(s.rect, ROOF.tile);
    case 'hives': {
      let g = rect(s.rect, `fill="#e3dccb" stroke="#b9a587" stroke-width="0.6"`);
      const step = w / s.hives;
      for (let i = 0; i < s.hives; i++) { const x = x1 + step * (i + 0.5); g += rect([x - 1, cy - 1.2, x + 1, cy + 1.2], `fill="${HIVES[i % 3]}" stroke="#333" stroke-width="0.5"`); }
      return g;
    }
    default: return rect(s.rect, 'fill="#ddd" stroke="#555"');
  }
}

// A guild patch traced as a polygon: rays from its seed stop at the path, the forest edge or a clearing.
function outline(f) {
  const [sx, sy] = f.seed, pts = [];
  const inside = (x, y) => { const c = forestCell(x, y); return !!c && c.patch === f && !c.path; };
  for (let a = 0; a < 360; a += 2) {
    const dx = Math.cos(a * Math.PI / 180), dy = Math.sin(a * Math.PI / 180);
    let r = 0;
    while (r < 220 && inside(sx + dx * (r + 1), sy + dy * (r + 1))) r += 1;
    let lo = r, hi = r + 1;
    for (let k = 0; k < 5; k++) { const m = (lo + hi) / 2; if (inside(sx + dx * m, sy + dy * m)) lo = m; else hi = m; }
    pts.push([sx + dx * lo, sy + dy * lo]);
  }
  return pts;
}

export function sitePlanSVG() {
  const { plants, patches } = plantings();
  const out = [];
  const layer = (name, body) => out.push(`<g data-layer="${name}">${body}</g>`);

  out.push(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${SW} ${SH}" width="${SW}" height="${SH}" font-family="${FONT}">`);
  out.push(`<defs>
<symbol id="palm" viewBox="-10 -10 20 20"><g stroke="#5f8a36" stroke-width="1.7" stroke-linecap="round">${[0, 45, 90, 135, 180, 225, 270, 315].map(d => `<line x1="0" y1="0" x2="${n(9 * Math.cos(d * Math.PI / 180))}" y2="${n(9 * Math.sin(d * Math.PI / 180))}"/>`).join('')}</g><circle r="1.8" fill="#6e5440"/></symbol>
<symbol id="leafy" viewBox="-10 -10 20 20"><g stroke="#8cc152" stroke-width="2.6" stroke-linecap="round">${[20, 80, 140, 200, 260, 320].map(d => `<line x1="0" y1="0" x2="${n(9 * Math.cos(d * Math.PI / 180))}" y2="${n(9 * Math.sin(d * Math.PI / 180))}"/>`).join('')}</g></symbol>
</defs>`);

  // sheet, surroundings, village road
  out.push(`<rect width="${SW}" height="${SH}" fill="#fbfaf6"/><rect x="12" y="12" width="${SW - 24}" height="${SH - 24}" fill="none" stroke="#222" stroke-width="1.5"/>`);
  out.push(rect([-25, -25, W + 25, L + 5], 'fill="#e9eedb"'));
  out.push(rect([-25, L + 6, W + 25, L + 24], 'fill="#8f8f8b"') + line(-25, L + 15, W + 25, L + 15, 'stroke="#fff" stroke-width="1.2" stroke-dasharray="10 8"'));
  out.push(`<text x="${X(W / 2)}" y="${Y(L + 24) - 8}" text-anchor="middle" font-size="11" font-weight="700" letter-spacing="2" fill="#555">VILLAGE ROAD</text>`);

  // plot, timber belt band, service lane, setback line
  const ring = (a, b, fill) => `<path d="M${X(a)},${Y(a)}H${X(W - a)}V${Y(L - a)}H${X(a)}Z M${X(b)},${Y(b)}V${Y(L - b)}H${X(W - b)}V${Y(b)}Z" fill="${fill}" fill-rule="evenodd"/>`;
  out.push(rect([0, 0, W, L], 'fill="#e2e9cf"') + ring(0, 10, '#c9dbb0') + ring(10, 20, '#eadbc2'));
  out.push(rect([20, 20, W - 20, L - 20], 'fill="none" stroke="#999" stroke-width="0.8" stroke-dasharray="6 4"'));

  // roads
  const road = (r) => rect(r, 'fill="#e6d3b3" stroke="#c8b08a" stroke-width="0.6"');
  out.push(road([158, 10, 172, L]) + road([10, 324, 320, 336]) + road([156, L, 174, L + 6]));
  out.push(line(165, 14, 165, L, 'stroke="#fff" stroke-width="1" stroke-dasharray="8 6"') + line(14, 330, 316, 330, 'stroke="#fff" stroke-width="1" stroke-dasharray="8 6"'));
  out.push(GATE.map(x => rect([x - 1.5, L - 1.5, x + 1.5, L + 1.5], 'fill="#b4633e" stroke="#333" stroke-width="0.6"')).join(''));
  out.push(rect([0, 0, W, L], 'fill="none" stroke="#1d1d1d" stroke-width="2.2"'));

  // food forest: mulch paths underneath, guild patches, swales
  const [fx1, fy1, fx2, fy2] = FOREST_BOUNDS;
  let forest = rect([fx1, fy1, FOREST_SPINE[0], fy2], 'fill="#efe2c4"') + rect([FOREST_SPINE[1], fy1, fx2, fy2], 'fill="#efe2c4"');
  for (const f of FOREST) forest += path(outline(f), `data-patch="${f.id}" fill="${f.color}" stroke="#7a8f5a" stroke-width="0.9"`);
  for (const sw of SWALES)
    for (const [a, b] of [[fx1, FOREST_SPINE[0]], [FOREST_SPINE[1], fx2]]) {
      const xs = []; for (let x = a + 1; x <= b - 1; x += 3) xs.push(x);
      forest += polyline(xs.map(x => [x, swaleY(sw, x) + 3.5]), 'stroke="#a77a52" stroke-width="5" stroke-linecap="round" opacity="0.8"')
        + polyline(xs.map(x => [x, swaleY(sw, x)]), 'stroke="#4f8fb8" stroke-width="2.4" stroke-dasharray="7 4" stroke-linecap="round"');
    }
  layer('crops', forest);

  // structures, outlined in their zone colour
  const byLayer = { buildings: '', livestock: '', crops: '' };
  for (const s of STRUCTURES) {
    if (isLinear(s)) continue;
    const [x1, y1, x2, y2] = s.rect;
    byLayer[layerOf(s)] += `<g data-spec="${s.id}">${rect([x1 - 1.5, y1 - 1.5, x2 + 1.5, y2 + 1.5], `fill="none" stroke="${zoneColor(s.zone)}" stroke-width="2.5" opacity="0.85"`)}${structure(s)}</g>`;
  }
  for (const [k, body] of Object.entries(byLayer)) layer(k, body);

  // plants, low to high so canopies sit on top; herbs, roots and groundcover read as the patch fill
  const ORDER = ['hedge', 'shrub', 'subcanopy', 'canopy', 'emergent'];
  const rank = p => p.where === 'hedge' ? 0 : ORDER.indexOf(PLANTS[p.id].layer);
  const shown = plants.filter(p => !['herb', 'root'].includes(PLANTS[p.id].layer)).sort((a, b) => rank(a) - rank(b));
  const groups = { crops: [], perimeter: [] };
  for (const p of shown) {
    const sp = PLANTS[p.id], r = sp.r * p.j, g = p.where === 'forest' ? groups.crops : groups.perimeter;
    if (sp.shape === 'palm' || sp.shape === 'banana' || sp.shape === 'papaya') {
      const sym = sp.shape === 'palm' ? 'palm' : 'leafy';
      g.push(`<use href="#${sym}" x="${n(X(p.x) - r * S)}" y="${n(Y(p.y) - r * S)}" width="${n(2 * r * S)}" height="${n(2 * r * S)}"/>`);
    } else if (sp.layer === 'shrub' || p.where === 'hedge') {
      g.push(circle(p.x, p.y, r * 0.8, `fill="${sp.color}" opacity="0.95"`));
    } else {
      const big = sp.layer !== 'subcanopy';
      g.push(circle(p.x, p.y, r, `fill="${sp.color}" fill-opacity="${big ? 0.86 : 0.92}" stroke="#1f3d1f" stroke-opacity="0.55" stroke-width="${big ? 0.8 : 0.5}"`));
      if (big) g.push(circle(p.x, p.y, 0.6, 'fill="#5b4632"'));
    }
  }
  layer('crops', groups.crops.join(''));
  layer('perimeter', groups.perimeter.join(''));

  // labels
  let tags = '';
  for (const s of STRUCTURES) if (s.label) { const [x1, y1, x2, y2] = s.rect; tags += tag(X((x1 + x2) / 2), Y((y1 + y2) / 2), s.label, s.sub); }
  for (const f of FOREST) { const st = patches.get(f.id); tags += tag(X(st.cx), Y(st.cy), f.label, `${st.areaSqFt.toLocaleString('en-US')} sq.ft`, 9); }
  tags += tag(X(165), Y(515), 'Spine road', "14' murrum", 8.5) + tag(X(240), Y(330), 'Cross road', 'fodder tree row', 8.5);
  layer('labels', tags);

  // dimensions, north arrow, scale bar
  const dimY = Y(0) + 34, dimX = X(0) - 34;
  out.push(`<g stroke="#333" stroke-width="0.9" fill="none">`
    + `<line x1="${X(0)}" y1="${dimY}" x2="${X(W)}" y2="${dimY}"/><line x1="${X(0)}" y1="${dimY - 6}" x2="${X(0)}" y2="${dimY + 6}"/><line x1="${X(W)}" y1="${dimY - 6}" x2="${X(W)}" y2="${dimY + 6}"/>`
    + `<line x1="${dimX}" y1="${Y(0)}" x2="${dimX}" y2="${Y(L)}"/><line x1="${dimX - 6}" y1="${Y(0)}" x2="${dimX + 6}" y2="${Y(0)}"/><line x1="${dimX - 6}" y1="${Y(L)}" x2="${dimX + 6}" y2="${Y(L)}"/></g>`);
  out.push(`<text x="${X(W / 2)}" y="${dimY - 5}" text-anchor="middle" font-size="11" font-family="${MONO}" fill="#222">330'-0" (100.6 m)</text>`);
  out.push(`<text transform="translate(${dimX - 6},${Y(L / 2)}) rotate(-90)" text-anchor="middle" font-size="11" font-family="${MONO}" fill="#222">660'-0" (201.2 m)</text>`);
  const nx = X(W) + 48, ny = OY + 30;
  out.push(`<g transform="translate(${nx},${ny})"><circle r="20" fill="#fff" stroke="#222" stroke-width="1"/><path d="M0,-17 L7,8 L0,3 L-7,8Z" fill="#222"/><text y="-24" text-anchor="middle" font-size="12" font-weight="800">N</text></g>`);
  const sx = X(0), sy = Y(0) + 72;
  out.push(`<g font-size="9" font-family="${MONO}" fill="#222">${[0, 25, 50, 100].map((v, i, a) => {
    const t = `<text x="${sx + v * S}" y="${sy - 6}" text-anchor="middle">${v}</text>`;
    return i < a.length - 1 ? t + `<rect x="${sx + v * S}" y="${sy}" width="${(a[i + 1] - v) * S}" height="6" fill="${i % 2 ? '#fff' : '#222'}" stroke="#222" stroke-width="0.8"/>` : t;
  }).join('')}<text x="${sx + 100 * S + 10}" y="${sy + 6}">feet</text></g>`);

  out.push(legend(plants, patches));
  out.push('</svg>');
  return out.join('\n');
}

// Title block, zone and guild schedules, symbol key and planting totals.
function legend(plants, patches) {
  let y = 50, g = '';
  const x = LEG, w = 440, row = (h) => { const top = y; y += h; return top; };
  const title = t => { const top = row(26); g += `<text x="${x}" y="${top + 16}" font-size="11" font-weight="800" letter-spacing="1.5" fill="#222">${esc(t)}</text><line x1="${x}" y1="${top + 21}" x2="${x + w}" y2="${top + 21}" stroke="#222" stroke-width="0.8"/>`; };

  g += `<rect x="${x - 14}" y="30" width="${w + 28}" height="128" fill="#fff" stroke="#222" stroke-width="1.2"/>`;
  g += `<text x="${x}" y="62" font-size="18" font-weight="800" fill="#111">5-Acre Salem–Dharmapuri Farm</text>`;
  g += `<text x="${x}" y="84" font-size="12" fill="#333">Integrated farm &amp; food forest · Site plan (2D layout)</text>`;
  g += `<text x="${x}" y="106" font-size="10" font-family="${MONO}" fill="#555">5.00 acres · 217,800 sq.ft · 330' × 660' · road on the north</text>`;
  g += `<text x="${x}" y="124" font-size="10" font-family="${MONO}" fill="#555">Salem–Dharmapuri belt, Tamil Nadu · red loam · 850–950 mm rain</text>`;
  g += `<text x="${x}" y="144" font-size="9" font-family="${MONO}" fill="#888">BUDE MADE Homestead · Project 06 · drawn from plan.js</text>`;
  y = 180;

  title('ZONES');
  for (const z of ZONES) {
    const top = row(22);
    g += `<rect x="${x}" y="${top + 4}" width="14" height="14" fill="none" stroke="${z.color}" stroke-width="3"/>`
      + `<text x="${x + 24}" y="${top + 15}" font-size="11" fill="#222">${esc(z.name.split(' · ')[1])}</text>`
      + `<text x="${x + w}" y="${top + 15}" text-anchor="end" font-size="10" font-family="${MONO}" fill="#444">${(z.areaSqFt / 43560).toFixed(2)} ac · ${z.areaSqFt.toLocaleString('en-US')}</text>`;
  }
  y += 10;

  title('FOOD FOREST GUILDS');
  for (const f of FOREST) {
    const top = row(21), a = patches.get(f.id).areaSqFt;
    g += `<rect x="${x}" y="${top + 3}" width="14" height="14" fill="${f.color}" stroke="#7a8f5a"/>`
      + `<text x="${x + 24}" y="${top + 14}" font-size="10.5" font-weight="700" fill="#222">${esc(f.label)}</text>`
      + `<text x="${x + 152}" y="${top + 14}" font-size="9.5" fill="#555">${esc(f.sub)}</text>`
      + `<text x="${x + w}" y="${top + 14}" text-anchor="end" font-size="9.5" font-family="${MONO}" fill="#444">${a.toLocaleString('en-US')}</text>`;
  }
  y += 10;

  title('KEY');
  const keys = [
    [`<circle cx="7" cy="9" r="7" fill="${PLANTS.mango.color}" fill-opacity="0.86" stroke="#1f3d1f" stroke-opacity="0.55"/><circle cx="7" cy="9" r="1.2" fill="#5b4632"/>`, 'Canopy / emergent tree (crown to scale)'],
    [`<circle cx="7" cy="9" r="5" fill="${PLANTS.guava.color}" stroke="#1f3d1f" stroke-opacity="0.55" stroke-width="0.5"/>`, 'Sub-canopy tree'],
    [`<circle cx="7" cy="9" r="3" fill="${PLANTS.pigeon_pea.color}"/>`, 'Shrub · hedge'],
    [`<use href="#palm" x="-2" y="0" width="18" height="18"/>`, 'Coconut palm'],
    [`<use href="#leafy" x="-2" y="0" width="18" height="18"/>`, 'Banana · papaya'],
    [`<rect x="0" y="3" width="16" height="12" fill="#efe2c4"/>`, 'Mulch footpath between guilds'],
    [`<line x1="0" y1="5" x2="16" y2="5" stroke="#a77a52" stroke-width="4"/><line x1="0" y1="12" x2="16" y2="12" stroke="#4f8fb8" stroke-width="2.4" stroke-dasharray="5 3"/>`, 'Contour swale: trench (blue) and planted berm (brown)'],
    [`<rect x="0" y="2" width="16" height="14" fill="${ROOF.metal}" stroke="${ROOF.edge}"/><line x1="0" y1="2" x2="8" y2="9" stroke="${ROOF.edge}" stroke-width="0.6"/><line x1="16" y1="2" x2="8" y2="9" stroke="${ROOF.edge}" stroke-width="0.6"/>`, 'Metal roof (tile roofs in terracotta)'],
    [`<rect x="0" y="2" width="16" height="14" fill="${ROOF.pv}"/>`, 'Solar PV'],
    [`<rect x="0" y="2" width="16" height="14" fill="#3c87b4" stroke="#1d2328" stroke-width="2"/>`, 'Water: HDPE-lined pond, tanks'],
    [`<rect x="0" y="5" width="16" height="8" fill="#c9dbb0"/><rect x="0" y="13" width="16" height="4" fill="#eadbc2"/>`, 'Timber belt (10 ft) and service lane (10 ft)'],
    [`<line x1="0" y1="9" x2="16" y2="9" stroke="#999" stroke-dasharray="4 3"/>`, '20 ft setback line'],
  ];
  for (const [sym, text] of keys) {
    const top = row(21);
    g += `<g transform="translate(${x},${top})">${sym}</g><text x="${x + 26}" y="${top + 13}" font-size="10" fill="#333">${esc(text)}</text>`;
  }
  y += 10;

  title('PLANTING (as drawn, at mature spacing)');
  const count = test => plants.filter(test).length;
  const lay = p => PLANTS[p.id].layer;
  const totals = [
    ['Trees: forest emergent, canopy, sub-canopy', count(p => p.where === 'forest' && ['emergent', 'canopy', 'subcanopy'].includes(lay(p)))],
    ['Shrubs in the forest', count(p => p.where === 'forest' && lay(p) === 'shrub')],
    ['Herb and root-crop clumps', count(p => p.where === 'forest' && ['herb', 'root'].includes(lay(p)))],
    ['Timber belt trees · hedge plants', `${count(p => p.where === 'belt')} · ${count(p => p.where === 'hedge')}`],
    ['Avenue trees (coconut, fodder rows)', count(p => p.where === 'avenue')],
    ['Species on the farm', new Set(plants.map(p => p.id)).size + FOREST.flatMap(f => [...(f.layers.ground || []), ...(f.layers.vine || [])]).filter((v, i, a) => a.indexOf(v) === i).length],
  ];
  for (const [label, v] of totals) {
    const top = row(19);
    g += `<text x="${x}" y="${top + 12}" font-size="10" fill="#333">${esc(label)}</text><text x="${x + w}" y="${top + 12}" text-anchor="end" font-size="10" font-family="${MONO}" fill="#222">${typeof v === 'number' ? v.toLocaleString('en-US') : v}</text>`;
  }
  return g;
}

// node site-plan-2d.js → writes site-plan-2d.svg next to this file
if (globalThis.process?.argv?.[1]?.replace(/\\/g, '/').endsWith('/site-plan-2d.js')) {
  const { writeFileSync } = await import('node:fs');
  writeFileSync(new URL('./site-plan-2d.svg', import.meta.url), sitePlanSVG() + '\n');
  console.log('wrote site-plan-2d.svg');
}
