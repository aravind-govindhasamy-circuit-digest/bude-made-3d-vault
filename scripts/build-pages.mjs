// Writes the homepage, the 404 page, one page per house and sitemap.xml. Room sizes come from each house's plan.js.
//   npm run pages            write them
//   npm run pages -- --check fail if a page no longer matches (part of npm test)
import { readFileSync, writeFileSync } from 'node:fs';
import assert from 'node:assert/strict';

export const SITE = 'https://homestead.budeglobal.in/';
const REPO = 'https://github.com/BUDEGlobalEnterprise/bude-made-3d-vault';
const ARCH = 'projects/architecture/';
const root = new URL('../', import.meta.url);
const UPDATED = '2026-12-22';   // change when the pages' content changes
const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');

const HOUSES = [
  { id: 'compact-duplex-lite', name: 'Compact Duplex Lite', spec: '4 bedrooms · courtyard',
    title: 'Compact Duplex Lite: 4-Bedroom Courtyard House Plan in 3D',
    desc: 'A 4-bedroom courtyard duplex plan for Tamil Nadu with a south-east kitchen and an oonjal hall. See every room size and walk through it in 3D.',
    card: 'A central courtyard, an oonjal hall and a south-east kitchen, in a Chettinad blue-and-white finish.',
    alt: 'Street view of the Compact Duplex Lite, a blue-and-white courtyard duplex with a tiled portico',
    text: ['This duplex is planned around a central courtyard, with an oonjal hall beside it. The kitchen is in the south-east, and the stair is inside the house.',
      'Upstairs there is a skylit reading nook. The finish follows Chettinad houses, in blue and white under a tiled portico.'],
    docs: [['Budget plan', 'BUDGET-PLAN.md'], ['Plumbing and wiring', 'SERVICES.md']] },
  { id: 'first-home', name: 'First Home', spec: '3 bedrooms · village farm',
    title: 'First Home: 3-Bedroom G+1 Farmhouse Plan in 3D',
    desc: 'A 3-bedroom G+1 farmhouse plan for a village farm in Tamil Nadu, with cattle, goats, hens and biogas. See every room size and walk through it in 3D.',
    card: 'Two bedrooms downstairs and a master suite upstairs, on a working farm with a cow, goats, hens and biogas.',
    alt: 'Street view of the First Home, a two-storey farmhouse with a stone-clad stair hall and a tiled car shed',
    text: ['First Home is a G+1 house on a working village farm. Two bedrooms are downstairs and a master suite is upstairs, with a portico, a kitchen yard and a laundry court.',
      'Around it are a cow, goats, hens and a dog, a fodder plot, a biogas plant, a farm shop and the worker\'s home.'],
    docs: [['Farm plan', 'FARM-PLAN.md'], ['Budget', 'BUDGET.md'], ['Plumbing and wiring', 'SERVICES.md']] },
  { id: 'second-home', name: 'Second Home', spec: '3 bedrooms · 2 acres',
    title: 'Second Home: 2-Acre Farmhouse and Farm Layout in 3D',
    desc: 'A 2-acre farm layout for Tamil Nadu with a 3-bedroom farmhouse, dairy, goat shed, duck pond, apiary and food forest. Explore the plan in 3D.',
    card: 'The First Home on a 2-acre farm with a dairy, goats, ducks on a pond, bees and a food forest.',
    alt: 'View from above of the 2-acre Second Home farm: the house, animal yards, fodder fields, food forest and pond',
    text: ['Second Home puts the First Home, unchanged, in the south-west corner of a 2-acre farm with roads on the north and east.',
      'The farm has a dairy for four cows, a goat shed, country chickens, ducks on a farm pond, an apiary, a food forest, fodder fields and a biogas plant. Internal roads link a main gate and a farm gate.'],
    docs: [['Farm plan', 'PLAN.md'], ['Budget', 'BUDGET.md'], ['Site plan (SVG)', 'site-plan.svg']] },
  { id: 'compact-duplex-villa', name: 'Compact Duplex Villa', spec: 'Courtyard · lotus pond',
    title: 'Compact Duplex Villa: Courtyard Duplex House Plan in 3D',
    desc: 'A courtyard duplex house plan with a lotus pond, sized room by room to its furniture and NBC 2016 minimums. See every room size and walk it in 3D.',
    card: 'Every room sized to its furniture and to NBC 2016 minimums, around an open courtyard with a lotus pond.',
    alt: 'Street view of the Compact Duplex Villa',
    text: ['Every room in this duplex is sized to the furniture it holds and to the minimums in the National Building Code of India (NBC 2016).',
      'The rooms sit around an open-to-sky courtyard with a lotus pond.'], docs: [] },
  { id: 'duplex-villa', name: 'Duplex Villa', spec: 'H-plan · 33-cent plot',
    title: 'Duplex Villa: H-Shaped Luxury House Plan in 3D',
    desc: 'An H-shaped duplex villa plan on a 33-cent rural plot in Tamil Nadu, with grand suites, a home theatre and a games lounge. Walk through it in 3D.',
    card: 'An H-shaped concrete duplex with grand suites, a home theatre and a games lounge.',
    alt: 'Isometric 3D view of the Duplex Villa with its floors stacked',
    text: ['The Duplex Villa is an H-shaped concrete house on a walled 33-cent rural plot. It has grand suites, a home theatre and a games lounge.',
      'It comes with a budget roadmap that spreads the work over 10 years.'],
    docs: [['Budget and 10-year plan', 'budget-and-10year-investment-plan.md']] },
];
const FARMS = [
  { id: 'salem-dharmapuri-farm-5acres', name: '5-Acre Salem–Dharmapuri Farm', spec: '5 acres · 3D and 2D',
    card: 'A dry red-soil farm with a roadside shop, a lined rain pond, goats, a food forest and 32 bee colonies.',
    alt: 'Isometric 3D view of the 5-acre Salem–Dharmapuri farm plan' },
  { id: 'integrated-homestead-70cents', name: '70-Cent Integrated Homestead', spec: '30,492 sq.ft · homestead',
    card: 'A homestead for a family of six: dairy, goats, poultry, a fish pond, a polyhouse, solar and biogas.',
    alt: 'Isometric 3D view of the 70-cent homestead: sheds, crop beds, fish pond and food forest' },
];
const FAQ = [
  ['Are these house plans free?', 'Yes. Every plan opens in your browser with no sign-up, and the source is on GitHub.'],
  ['Can I build a house straight from these plans?', 'No. Treat them as concept plans. Scripts check the house plans for room sizes, overlaps, Vastu zones, setbacks and carpet area, but a licensed architect and a structural engineer must check and approve drawings for your plot before you build.'],
  ['Do the plans follow Vastu?', 'Each house has a Vastu grid you can switch on in the viewer, and its rooms are checked against Vastu zones.'],
  ['Can I 3D print a house plan?', 'Yes. The viewer exports a 1:100 STL for each floor, and a GLB file for other 3D tools.'],
  ['What do I need to open the plans?', 'A current web browser with JavaScript and WebGL, on a computer or a phone. There is nothing to install.'],
];

const ORG = {
  '@type': 'Organization', '@id': `${SITE}#org`, name: 'BUDE MADE', url: SITE,
  logo: { '@type': 'ImageObject', url: `${SITE}assets/icons/icon-512.png`, width: 512, height: 512 },
  parentOrganization: { '@type': 'Organization', name: 'Bude Global Enterprise', url: 'https://www.budeglobal.in/',
    sameAs: ['https://github.com/BUDEGlobalEnterprise', 'https://linkedin.com/company/budeglobal', 'https://www.instagram.com/budeglobal', 'https://www.youtube.com/@BudeGlobalEnterprise', 'https://x.com/budeglobalerp'] },
};
const WEBSITE = { '@type': 'WebSite', '@id': `${SITE}#website`, name: 'BUDE MADE Homestead', url: SITE, inLanguage: 'en-IN', publisher: { '@id': ORG['@id'] } };
const AUTHOR = { '@type': 'Person', name: 'Aravind Govindhasamy' };

const lockup = (up, mark) => `<a class="lockup" href="${up || './'}" aria-label="BUDE MADE Homestead, home page"><img src="${up}assets/brand/mark-${mark}.png" alt="" width="${mark === 'royal' ? 149 : 148}" height="160"><span class="wordmark"><span>Bude</span><span>Made</span></span><span class="product">Homestead</span></a>`;

// `up` is the path back to the site root, '' on the homepage and '/' on the 404 page (which is served at any depth)
function page({ up, path, title, desc, image, alt, graph, body, noindex }) {
  const full = `${title} | BUDE MADE Homestead`, url = SITE + path, img = `${SITE}assets/og/${image}`;
  return `<!DOCTYPE html>
<html lang="en-IN">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <!-- Written by scripts/build-pages.mjs (npm run pages): edit that file, not this one. -->
  <title>${esc(full)}</title>
  <meta name="description" content="${esc(desc)}">
${noindex ? '  <meta name="robots" content="noindex">' : `  <meta name="robots" content="index, follow, max-image-preview:large">
  <link rel="canonical" href="${url}">
  <meta property="og:site_name" content="BUDE MADE Homestead">
  <meta property="og:type" content="website">
  <meta property="og:locale" content="en_IN">
  <meta property="og:title" content="${esc(title)}">
  <meta property="og:description" content="${esc(desc)}">
  <meta property="og:url" content="${url}">
  <meta property="og:image" content="${img}">
  <meta property="og:image:width" content="1200">
  <meta property="og:image:height" content="630">
  <meta property="og:image:alt" content="${esc(alt)}">
  <meta name="twitter:card" content="summary_large_image">`}
  <meta name="theme-color" content="#4169e1">
  <link rel="icon" href="${up}favicon.ico" sizes="any">
  <link rel="apple-touch-icon" href="${up}assets/icons/apple-touch-icon.png">
  <link rel="manifest" href="${up}site.webmanifest">
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600&family=JetBrains+Mono:wght@500&family=Poppins:wght@500;600;700&display=swap">
  <link rel="stylesheet" href="${up}style.css">
${graph ? `  <script type="application/ld+json">
${JSON.stringify({ '@context': 'https://schema.org', '@graph': graph }, null, 1).replace(/</g, '\\u003c')}
  </script>
` : ''}</head>
<body>
  <a class="skip" href="#main">Skip to content</a>
  <header class="site-header">
    <div class="wrap">
      ${lockup(up, 'royal')}
      <nav class="nav" aria-label="Main"><a href="${up}#houses">Houses</a><a href="${up}#farms">Farms</a><a href="${up}play/">Game</a><a href="${up}#faq">FAQ</a></nav>
      <a class="btn" href="${up}${ARCH}viewer/">Open the planner</a>
    </div>
  </header>
  <main id="main">
${body}
  </main>
  <footer class="site-footer">
    <div class="wrap">
      <div class="foot">
        <div>${lockup(up, 'white')}<p>3D house and farm plans for Tamil Nadu, open in your browser.</p></div>
        <nav aria-label="Houses"><h2>Houses</h2>${HOUSES.map(h => `<a href="${up}${ARCH}${h.id}/">${h.name}</a>`).join('')}</nav>
        <nav aria-label="Farms"><h2>Farms</h2>${FARMS.map(f => `<a href="${up}${ARCH}${f.id}/">${f.name}</a>`).join('')}</nav>
        <nav aria-label="More"><h2>More</h2><a href="${up}${ARCH}viewer/">Home planner</a><a href="${up}play/">Homestead game</a><a href="${REPO}">Source on GitHub</a><a href="https://github.com/BUDEGlobalEnterprise/bude-made-3d-prints">3D print projects</a><a href="https://www.budeglobal.in/">Bude Global</a></nav>
      </div>
      <div class="legal"><span>BUDE MADE — A Bude Global project</span><span>Concept plans, not construction drawings. © 2026 Bude Global Enterprise</span></div>
    </div>
  </footer>
</body>
</html>
`;
}

const card = (up, p) => `<a class="card" href="${up}${ARCH}${p.id}/"><img src="${up}assets/img/${p.id}.webp" alt="${esc(p.alt)}" width="1200" height="675" loading="lazy" decoding="async"><div><p class="spec">${p.spec}</p><h3>${p.name}</h3><p>${p.card}</p><span class="more">${HOUSES.includes(p) ? 'See the plan' : 'Open in 3D'}</span></div></a>`;

function home() {
  const hero = HOUSES[0];
  const body = `    <div class="hero"><div class="wrap">
      <div>
        <h1><span>Walk through</span><span class="cobalt">your house plan</span><span class="electric">before you build.</span></h1>
        <p class="lede">Free 3D house and farm plans for Tamil Nadu. Check every room size, switch on the Vastu grid and walk inside at eye level, all in your browser.</p>
        <div class="btns"><a class="btn" href="${ARCH}viewer/">Open the planner</a><a class="btn btn-line" href="#houses">Browse the houses</a></div>
      </div>
      <a class="shot" href="${ARCH}${hero.id}/"><img src="assets/img/${hero.id}.webp" alt="${esc(hero.alt)}" width="1200" height="675" fetchpriority="high"><span><strong>${hero.name}</strong>, 4 bedrooms around a courtyard</span></a>
    </div></div>
    <section id="houses"><div class="wrap">
      <div class="head"><h2>House plans</h2><p>Each page lists the rooms with their sizes, and opens the same house in 3D.</p></div>
      <div class="cards">${HOUSES.map(h => card('', h)).join('\n')}</div>
    </div></section>
    <section id="farms" class="soft"><div class="wrap">
      <div class="head"><h2>Farm and homestead plans</h2><p>Whole-site layouts with animals, water, crops and buildings in place.</p></div>
      <div class="cards">${FARMS.map(f => card('', f)).join('\n')}</div>
    </div></section>
    <section id="game"><div class="wrap split">
      <div>
        <h2>Play the Homestead game</h2>
        <p class="lede">Grow crops, look after cows and hens, and walk through every room of the Compact Duplex Lite while your neighbours go about their day.</p>
        <p class="note">Free in your browser, with a keyboard, a gamepad or a phone’s touch screen.</p>
        <div class="btns"><a class="btn" href="play/">Play the game</a></div>
      </div>
      <a class="shot" href="play/"><img src="assets/img/play.webp" alt="The Homestead game from above: crop beds, a stream with a wooden bridge, a red-roofed house and the Compact Duplex Lite behind its compound wall" width="1200" height="675" loading="lazy" decoding="async"></a>
    </div></section>
    <section class="royal"><div class="wrap">
      <div class="head"><h2>What you can do in the planner</h2></div>
      <ul class="points">
        <li><h3>Walk inside</h3><p>Move through the rooms as a 5'6" person, with a keyboard or a gamepad.</p></li>
        <li><h3>Check Vastu and room sizes</h3><p>Switch on the Vastu grid and read each room's zone, size and area.</p></li>
        <li><h3>Go floor by floor</h3><p>See one floor, stack them all, or switch to a CAD line drawing.</p></li>
        <li><h3>Trust the numbers</h3><p>Scripts check the plans for overlapping rooms, undersized rooms and setbacks.</p></li>
        <li><h3>Print a scale model</h3><p>Export one STL per floor at 1:100 for a 3D printer.</p></li>
        <li><h3>Use it elsewhere</h3><p>Download the house as a GLB for Blender or a phone's AR viewer.</p></li>
      </ul>
    </div></section>
    <section id="faq"><div class="wrap">
      <div class="head"><h2>Questions</h2></div>
      <div class="faq">${FAQ.map(([q, a]) => `<details><summary>${q}</summary><p>${a}</p></details>`).join('\n')}</div>
    </div></section>`;
  return page({ up: '', path: '', title: '3D House and Farm Plans for Tamil Nadu', image: 'home.jpg', alt: 'BUDE MADE Homestead: 3D house and farm plans',
    desc: 'Free 3D house and farm plans for Tamil Nadu. Check room sizes, switch on the Vastu grid and walk through each home at eye level in your browser.',
    graph: [ORG, WEBSITE,
      { '@type': 'ItemList', name: 'House and farm plans', itemListElement: [...HOUSES, ...FARMS].map((p, i) => ({ '@type': 'ListItem', position: i + 1, name: p.name, url: `${SITE}${ARCH}${p.id}/` })) },
      { '@type': 'FAQPage', mainEntity: FAQ.map(([name, text]) => ({ '@type': 'Question', name, acceptedAnswer: { '@type': 'Answer', text } })) }],
    body });
}

async function house(h) {
  const P = await import(new URL(`${ARCH}${h.id}/plan.js`, root)), up = '../../../', url = `${SITE}${ARCH}${h.id}/`;
  const indoor = L => P.ROOMS.filter(r => r.level === L.id && !r.outdoor && !r.void && !r.annex);
  const total = P.LEVELS.reduce((s, L) => s + P.carpet(L.id), 0);
  const [x0, y0, x1, y1] = P.PLOT, out = P.ROOMS.filter(r => r.annex && !r.outdoor);
  const facts = [['Carpet area, house', `${P.sqft(total)} sq.ft`], ...P.LEVELS.map(L => [L.name, `${P.sqft(P.carpet(L.id))} sq.ft`]),
    ['Plot', `${Math.round(x1 - x0)}' × ${Math.round(y1 - y0)}'`], ['Facing', P.FACING]];
  const table = (name, rooms) => `<table><caption>${name}</caption><thead><tr><th scope="col">Room</th><th scope="col">Size</th><th scope="col">Area</th></tr></thead><tbody>${rooms.map(r => { const s = P.roomSize(r); return `<tr><th scope="row">${esc(r.name)}</th><td>${esc(P.ftIn(s.w))} × ${esc(P.ftIn(s.d))}</td><td>${P.sqft(P.roomArea(r))} sq.ft</td></tr>`; }).join('')}</tbody></table>`;
  const others = [...HOUSES.filter(o => o !== h), ...FARMS].slice(0, 3);
  const open = `../viewer/?plan=${h.id}`;
  const body = `    <div class="hero"><div class="wrap">
      <div>
        <h1>${h.name}</h1>
        <p class="lede">${h.card}</p>
        <div class="btns"><a class="btn" href="${open}">Open in 3D</a><a class="btn btn-line" href="${open}&amp;view=cad">See the floor plan</a></div>
      </div>
      <a class="shot" href="${open}"><img src="${up}assets/img/${h.id}.webp" alt="${esc(h.alt)}" width="1200" height="675" fetchpriority="high"></a>
    </div></div>
    <nav class="wrap crumbs" aria-label="Breadcrumb"><a href="${up}">Home</a> / <a href="${up}#houses">House plans</a> / ${h.name}</nav>
    <section><div class="wrap">
      <div class="head prose"><h2>About this plan</h2>${h.text.map(t => `<p>${t}</p>`).join('')}</div>
      <dl class="facts">${facts.map(([k, v]) => `<div><dt>${k}</dt><dd>${v}</dd></div>`).join('')}</dl>
${h.docs.length ? `      <p class="note">More detail: ${h.docs.map(([n, f]) => `<a class="more" href="${REPO}/blob/main/${ARCH}${h.id}/${f}">${n}</a>`).join(', ')}</p>\n` : ''}    </div></section>
    <section class="soft"><div class="wrap">
      <div class="head"><h2>Room sizes</h2><p>Clear sizes inside the walls, in feet and inches, taken from the 3D model.</p></div>
      <div class="floors">${P.LEVELS.map(L => table(L.name, indoor(L))).join('\n')}
${out.length ? table('Outbuildings', out) : ''}</div>
      <p class="note">This is a concept plan. A licensed architect and a structural engineer must approve drawings for your plot before you build.</p>
    </div></section>
    <section><div class="wrap">
      <div class="head"><h2>More plans</h2></div>
      <div class="cards">${others.map(o => card(up, o)).join('\n')}</div>
    </div></section>
    <script>/* old links such as ?floor=1 meant the viewer */ if (location.search.match(/[?&](floor|view|room|services|sim|years)=/)) location.replace('${open}&' + location.search.slice(1));</script>`;
  return page({ up, path: `${ARCH}${h.id}/`, title: h.title, desc: h.desc, image: `${h.id}.jpg`, alt: h.alt, body,
    graph: [ORG, WEBSITE,
      { '@type': 'CreativeWork', '@id': `${url}#plan`, name: h.name, headline: h.title, description: h.desc, url, image: `${SITE}assets/og/${h.id}.jpg`, genre: 'Architectural house plan',
        dateModified: UPDATED, inLanguage: 'en-IN', isAccessibleForFree: true, author: AUTHOR, publisher: { '@id': ORG['@id'] }, isPartOf: { '@id': WEBSITE['@id'] } },
      { '@type': 'BreadcrumbList', itemListElement: [['Home', SITE], [h.name, url]].map(([name, item], i) => ({ '@type': 'ListItem', position: i + 1, name, item })) }] });
}

const notFound = () => page({ up: '/', path: '', title: 'Page not found', desc: 'This page is not here.', noindex: true,
  body: `    <section><div class="wrap"><h1>This page isn't here</h1><p class="lede">The link may be old. The 3D print projects moved to their own site, and every house and farm plan is on the home page.</p><div class="btns"><a class="btn" href="/">See all plans</a></div></div></section>` });

const sitemap = () => `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">
${[['', 'home.jpg'], [`${ARCH}viewer/`, 'compact-duplex-lite.jpg'], ['play/', 'play.jpg'], ...[...HOUSES, ...FARMS].map(p => [`${ARCH}${p.id}/`, `${p.id}.jpg`])]
    .map(([u, i]) => `  <url><loc>${SITE}${u}</loc><lastmod>${UPDATED}</lastmod><image:image><image:loc>${SITE}assets/og/${i}</image:loc></image:image></url>`).join('\n')}
</urlset>
`;

const out = { 'index.html': home(), '404.html': notFound(), 'sitemap.xml': sitemap() };
for (const h of HOUSES) out[`${ARCH}${h.id}/index.html`] = await house(h);
const check = process.argv.includes('--check');
for (const [f, html] of Object.entries(out)) {
  if (check) assert.ok(readFileSync(new URL(f, root), 'utf8').replace(/\r\n/g, '\n') === html, `${f} is out of date: run npm run pages`);
  else writeFileSync(new URL(f, root), html);
}
console.log(`${Object.keys(out).length} pages ${check ? 'match their plans' : 'written'}`);
