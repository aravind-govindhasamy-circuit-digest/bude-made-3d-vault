// Writes BUDGET.md from budget.js: `npm run budget:second-home`
import { writeFileSync } from 'node:fs';
import { budgetMarkdown } from './budget.js';
const url = new URL('./BUDGET.md', import.meta.url);
writeFileSync(url, budgetMarkdown() + '\n');
console.log('wrote', url.pathname);
