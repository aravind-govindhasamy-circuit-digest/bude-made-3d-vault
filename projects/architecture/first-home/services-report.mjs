// Writes SERVICES.md from services.js: `npm run services:first-home`
import { writeFileSync } from 'node:fs';
import { servicesMarkdown } from './services.js';
const url = new URL('./SERVICES.md', import.meta.url);
writeFileSync(url, servicesMarkdown() + '\n');
console.log('wrote', url.pathname);
