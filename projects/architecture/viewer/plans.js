// Every home plan in the vault, newest first. The viewer loads ../<id>/plan.js;
// a plan with its own viewer (href) is opened there instead.
export const PLANS = [
  { id: 'first-home', name: 'First Home', eyebrow: 'Project 07 · First Home', form: 'single storey' },
  { id: 'compact-duplex-lite', name: 'Compact Duplex Lite', eyebrow: 'Project 04 · Duplex Lite', form: 'H-plan' },
  { id: 'compact-duplex-villa', name: 'Compact Duplex Villa', eyebrow: 'Project 03 · Compact Duplex', form: 'H-plan' },
  { id: 'duplex-villa', name: 'Duplex Villa', eyebrow: 'Project 02 · Duplex', form: 'H-plan' },
  { id: 'tropical-courtyard-villa', name: 'Tropical Courtyard Villa', eyebrow: 'Project 01 · Ground floor', form: '2 suites' },
  { id: 'integrated-homestead-70cents', name: '70-Cent Integrated Homestead', eyebrow: 'Project 05 · Homestead', href: '../integrated-homestead-70cents/' },
  { id: 'salem-dharmapuri-farm-5acres', name: '5-Acre Salem–Dharmapuri Farm', eyebrow: 'Project 06 · Farm', href: '../salem-dharmapuri-farm-5acres/' },
];


