// Writes ISSUES.md next to this plan from the simulations in sim.js — run: npm run sim:issues
// check-plan.mjs fails if ISSUES.md no longer matches, so run this after changing plan.js or sim.js.
import { writeFileSync } from 'node:fs';
import { issuesMarkdown } from './sim.js';

const out = new URL('./ISSUES.md', import.meta.url);
writeFileSync(out, issuesMarkdown());
console.log(`Wrote ${out.pathname}`);
