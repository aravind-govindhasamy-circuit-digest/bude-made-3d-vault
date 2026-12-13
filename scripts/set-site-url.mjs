#!/usr/bin/env node
// Swap the SEO placeholder address for the real one once the vault is hosted.
//   npm run seo:url -- https://your-name.github.io/bude-made-3d-vault/
// Rewrites canonical links, Open Graph / Twitter image URLs, JSON-LD, robots.txt and sitemap.xml.
import { readFileSync, writeFileSync, readdirSync, statSync } from 'node:fs';
import { join, extname, relative } from 'node:path';
import { fileURLToPath } from 'node:url';

const PLACEHOLDER = 'https://SITE-URL.example/';
const root = fileURLToPath(new URL('..', import.meta.url));
let url = process.argv[2];

if (!url || !/^https?:\/\/[^\s"'<>]+$/.test(url)) {
  console.error('Usage: npm run seo:url -- https://example.com/path/');
  process.exit(1);
}
if (!url.endsWith('/')) url += '/';

const exts = new Set(['.html', '.xml', '.txt']);
const skip = new Set(['node_modules', '.git']);
const changed = [];

function walk(dir) {
  for (const name of readdirSync(dir)) {
    if (skip.has(name)) continue;
    const p = join(dir, name);
    if (statSync(p).isDirectory()) walk(p);
    else if (exts.has(extname(name))) {
      const text = readFileSync(p, 'utf8');
      if (text.includes(PLACEHOLDER)) {
        writeFileSync(p, text.split(PLACEHOLDER).join(url));
        changed.push(relative(root, p));
      }
    }
  }
}

walk(root);
console.log(changed.length ? `Set the site address to ${url} in:\n  ${changed.join('\n  ')}` : 'No placeholder left to replace.');
