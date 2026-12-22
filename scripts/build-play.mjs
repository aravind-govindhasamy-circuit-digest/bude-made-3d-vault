// npm run play [path to the homestead repo]: builds the game from its own repo into /play/, then adds this site's
// title, search tags, icon and a link back to the plans. The game's source stays in that repo; don't edit play/ by hand.
import { execFileSync } from 'node:child_process';
import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('..', import.meta.url)), game = resolve(process.argv[2] || resolve(root, '../homestead')), out = resolve(root, 'play');
execFileSync(process.execPath, [resolve(game, 'node_modules/vite/bin/vite.js'), 'build', '--base=./', `--outDir=${out}`, '--emptyOutDir', '--logLevel=warn'], { cwd: game, stdio: 'inherit' });

const SITE = 'https://homestead.budeglobal.in/', url = `${SITE}play/`, title = 'Homestead, a 3D Farm Life Game', img = `${SITE}assets/og/play.jpg`;
const desc = 'A free 3D game in your browser. Grow crops, look after cows and hens, and walk through every room of a real house plan. Nothing to install.';
const head = `<title>${title} | BUDE MADE Homestead</title>
  <meta name="description" content="${desc}">
  <meta name="robots" content="index, follow, max-image-preview:large">
  <link rel="canonical" href="${url}">
  <meta property="og:site_name" content="BUDE MADE Homestead">
  <meta property="og:type" content="website">
  <meta property="og:title" content="${title}">
  <meta property="og:description" content="${desc}">
  <meta property="og:url" content="${url}">
  <meta property="og:image" content="${img}">
  <meta property="og:image:width" content="1200">
  <meta property="og:image:height" content="630">
  <meta property="og:image:alt" content="The Homestead game from above: crop beds, a stream with a wooden bridge, a red-roofed house and the Compact Duplex Lite behind its compound wall">
  <meta name="twitter:card" content="summary_large_image">
  <link rel="icon" href="../favicon.ico" sizes="any">
  <link rel="apple-touch-icon" href="../assets/icons/apple-touch-icon.png">
  <script type="application/ld+json">
${JSON.stringify({ '@context': 'https://schema.org', '@type': 'VideoGame', name: 'Homestead', url, description: desc, image: img, genre: 'Farm life simulation', gamePlatform: 'Web browser', inLanguage: 'en', isAccessibleForFree: true, author: { '@type': 'Person', name: 'Aravind Govindhasamy' }, publisher: { '@type': 'Organization', '@id': `${SITE}#org`, name: 'BUDE MADE' } }, null, 1)}
  </script>`;

let html = readFileSync(resolve(out, 'index.html'), 'utf8');
// each piece must be found exactly once, so a change in the game's page stops the build instead of dropping a tag
for (const [from, to] of [
  [/<title>[^<]*<\/title>/g, head],
  [/\s*<link rel="icon" href="data:,"\s*\/?>/g, ''],
  [/<p>Your farm saves itself every 20 seconds, in this browser\.<\/p>/g, '$&\n    <p><a href="../">← House and farm plans</a></p>'],
  [/<p id="loading-text">[^<]*<\/p>/g, '$&\n  <p><a href="../">House and farm plans</a></p>'],
]) {
  const n = (html.match(from) || []).length;
  if (n !== 1) throw new Error(`play/index.html: expected ${from} once, found ${n}`);
  html = html.replace(from, to);
}
writeFileSync(resolve(out, 'index.html'), html);
console.log(`play/ built from ${game}`);
