// Writes SERVICES.md next to this plan from the plumbing and wiring model in services.js — run: npm run services
// check-plan.mjs fails if SERVICES.md no longer matches, so run this after changing plan.js or services.js.
import { writeFileSync } from 'node:fs';
import { servicesMarkdown } from './services.js';

const out = new URL('./SERVICES.md', import.meta.url);
writeFileSync(out, servicesMarkdown());
console.log(`Wrote ${out.pathname}`);
