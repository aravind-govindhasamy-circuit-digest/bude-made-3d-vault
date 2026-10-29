// Automated validation script for the Bude 5-Acre Salem–Dharmapuri Integrated Farm
// Run: node projects/architecture/salem-dharmapuri-farm-5acres/check-plan.mjs
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import * as P from './plan.js';
import { sitePlanSVG } from './site-plan-2d.js';

const { PLOT_SPECS: S, ZONES, STRUCTURES, PLANTS, LAYERS, FOREST, SWALES, AVENUES, BELT } = P;
const ACRE = 43560, SQM = 0.092903, M = 0.3048;
const area = ([x1, y1, x2, y2]) => (x2 - x1) * (y2 - y1);
const centre = ([x1, y1, x2, y2]) => [(x1 + x2) / 2, (y1 + y2) / 2];

console.log("===============================================================");
console.log("🥭 VALIDATING BUDE 5-ACRE SALEM–DHARMAPURI INTEGRATED FARM PLAN");
console.log("===============================================================");

// 1. Plot area
assert.equal(S.sqft, 5 * ACRE, `Plot sq.ft (${S.sqft}) must be 5 acres (${5 * ACRE})`);
assert.equal(S.widthFt * S.lengthFt, S.sqft, `Width x Length (${S.widthFt} x ${S.lengthFt}) must equal ${S.sqft}`);
console.log(`✅ Plot Area Check: EXACT 5.00 acres (${S.sqft.toLocaleString()} sq.ft / ${(S.sqft * SQM).toFixed(0)} m²)`);

// 2. Zone allocations match the brief and fill the plot
const BRIEF = { zone1: 0.25, zone2: 0.35, zone3: 0.65, zone4: 0.75, zone5: 3.00 };
for (const z of ZONES) assert.equal(z.areaSqFt, Math.round(BRIEF[z.id] * ACRE), `${z.name} must be ${BRIEF[z.id]} acre`);
const sumZones = ZONES.reduce((a, z) => a + z.areaSqFt, 0);
assert.equal(sumZones, S.sqft, `Sum of zone areas (${sumZones}) must equal the plot (${S.sqft})`);
console.log(`✅ Zone Partitioning Check: 0.25 + 0.35 + 0.65 + 0.75 + 3.00 acres = ${sumZones.toLocaleString()} sq.ft`);

// 3. Each zone's footprints (and the forest's planted patches) fit inside its allocation
const physical = STRUCTURES.filter(s => !P.isLinear(s));
const { patches, pathSqFt } = P.forestStats();
const forestSqFt = [...patches.values()].reduce((a, p) => a + p.areaSqFt, 0);
for (const z of ZONES) {
  const used = physical.filter(s => s.zone === z.id).reduce((a, s) => a + area(s.rect), 0) + (z.id === 'zone5' ? forestSqFt : 0);
  assert.ok(used <= z.areaSqFt, `${z.name}: footprints ${used} sq.ft exceed its ${z.areaSqFt} sq.ft allocation`);
  console.log(`✅ ${z.name.padEnd(42)} ${used.toLocaleString().padStart(7)} of ${z.areaSqFt.toLocaleString().padStart(7)} sq.ft built/planted`);
}

// 4. Boundary & setback (timber belt + service lane stay clear)
const sb = S.setbackFt;
for (const s of physical) {
  const [x1, y1, x2, y2] = s.rect;
  assert.ok(x1 < x2 && y1 < y2, `${s.name} rect must be [x1, y1, x2, y2] with x1 < x2, y1 < y2`);
  assert.ok(x1 >= sb && x2 <= S.widthFt - sb && y1 >= sb && y2 <= S.lengthFt - sb,
    `${s.name} [${s.rect}] breaks the ${sb} ft setback`);
}
console.log(`✅ Setbacks Check: All ${physical.length} facilities and blocks sit ${sb} ft inside the boundary`);

// 5. No overlaps
for (let i = 0; i < physical.length; i++)
  for (let j = i + 1; j < physical.length; j++) {
    const o = P.overlap(physical[i].rect, physical[j].rect);
    assert.ok(o === 0, `Overlap between ${physical[i].name} and ${physical[j].name}: ${o} sq.ft`);
  }
console.log(`✅ Geometric Non-Overlap Check: Zero collisions among sheds, pond, beds and clearings`);

// 5b. Food forest: every guild is a real multi-strata guild, not a monoculture
const LAYER_IDS = LAYERS.map(([id]) => id);
for (const f of FOREST) {
  const a = patches.get(f.id).areaSqFt;
  assert.ok(a >= 2500, `${f.name} is only ${a} sq.ft; merge it or move its seed`);
  const species = Object.entries(f.layers).flatMap(([layer, ids]) => ids.map(id => {
    assert.ok(PLANTS[id], `${f.name}: unknown plant '${id}'`);
    assert.equal(PLANTS[id].layer, layer, `${f.name}: ${id} is a ${PLANTS[id].layer} plant, listed as ${layer}`);
    return PLANTS[id];
  }));
  const layers = LAYER_IDS.filter(l => f.layers[l]?.length);
  assert.ok(layers.length >= 6, `${f.name} fills ${layers.length} of 8 layers; a food forest guild needs ≥ 6`);
  assert.ok(species.some(p => p.nfix), `${f.name} has no nitrogen fixer`);
  assert.ok(species.some(p => p.nectar && p.layer !== 'herb' && p.layer !== 'ground'), `${f.name} has no woody nectar plant for the bees`);
}
for (const sw of SWALES)
  for (let x = P.FOREST_BOUNDS[0]; x <= P.FOREST_BOUNDS[2]; x += 2) {
    const y = P.swaleY(sw, x);
    for (const s of physical) {
      const [a, b, c, d] = s.rect;
      assert.ok(!(x > a - 4 && x < c + 4 && y > b - 4 && y < d + 4), `${sw.id} runs through ${s.name} at x=${x}`);
    }
  }
const planted = new Set([...FOREST.flatMap(f => Object.values(f.layers).flat()), ...AVENUES.flatMap(a => a.plants), ...BELT.trees, ...BELT.hedge]);
console.log(`✅ Food Forest Check: ${FOREST.length} guild patches, ${forestSqFt.toLocaleString()} sq.ft planted + ${pathSqFt.toLocaleString()} sq.ft of winding paths & swales`);
console.log(`   - every guild fills ≥ 6 of 8 layers, fixes its own nitrogen and feeds the bees; ${planted.size} species on the farm`);
for (const f of FOREST) {
  const p = patches.get(f.id);
  console.log(`   - ${f.label.padEnd(20)} ${p.areaSqFt.toLocaleString().padStart(5)} sq.ft  ${LAYER_IDS.filter(l => f.layers[l]?.length).length} layers  ${f.sub}`);
}
console.log(`✅ Swale Check: ${SWALES.length} contour swales clear every building, apiary and shelter`);

// 5c. Planting: every species a guild lists actually fits in it, and the nursery order it adds up to
const { plants, vines } = P.plantings();
for (const f of FOREST)
  for (const [layer, ids] of Object.entries(f.layers)) {
    if (layer === 'ground' || layer === 'vine') continue; // drawn as ground / grown up the trees
    for (const id of ids) assert.ok(plants.some(p => p.patch === f.id && p.id === id), `${f.name}: no room was found for any ${PLANTS[id].name}; lower its spacing or drop it`);
  }
const order = new Map();
for (const p of plants) order.set(p.id, (order.get(p.id) || 0) + 1);
for (const v of vines) order.set(v.id, (order.get(v.id) || 0) + 1);
const sched = LAYER_IDS.filter(l => l !== 'ground').map(l => [l, [...order].filter(([id]) => PLANTS[id].layer === l).sort((a, b) => b[1] - a[1])]);
console.log(`✅ Planting Check: every guild species placed; ${plants.length.toLocaleString()} plants + ${vines.length} climbers at mature spacing`);
for (const [l, list] of sched) console.log(`   - ${LAYERS.find(([id]) => id === l)[1].padEnd(15)} ${list.map(([id, n]) => `${PLANTS[id].name.split(' (')[0]} ${n}`).join(', ')}`);

// 5d. The committed 2D site plan matches plan.js
const svgFile = new URL('./site-plan-2d.svg', import.meta.url);
assert.equal(readFileSync(svgFile, 'utf8').replace(/\r\n/g, '\n'), sitePlanSVG() + '\n',
  'site-plan-2d.svg is out of date: run node projects/architecture/salem-dharmapuri-farm-5acres/site-plan-2d.js');
console.log(`✅ 2D Plan Check: site-plan-2d.svg is up to date with plan.js`);

// 6. Pond: big enough to matter, small enough that the plot's runoff can fill it
const pond = P.structureById('farm_pond');
const [px1, py1, px2, py2] = pond.rect;
assert.equal(px2 - px1, py2 - py1, 'Pond must be square for the frustum volume below');
const top = (px2 - px1) * M, depth = pond.depthFt * M, bottom = top - 2 * pond.batter * depth;
assert.ok(bottom > 0, 'Pond side slopes meet before the bottom; reduce depth or batter');
const A1 = top ** 2, A2 = bottom ** 2;
const pondM3 = depth / 3 * (A1 + A2 + Math.sqrt(A1 * A2));
const runoffM3 = S.sqft * SQM * S.rainfallMm / 1000 * S.runoffCoeff;
assert.ok(pondM3 >= 1800, `Pond holds ${pondM3.toFixed(0)} m³; needs ≥ 1,800 m³ to carry drip through summer`);
assert.ok(pondM3 <= runoffM3, `Pond (${pondM3.toFixed(0)} m³) is bigger than the plot's yearly runoff (${runoffM3.toFixed(0)} m³) and will never fill`);
console.log(`✅ Water Check: Pond ${top.toFixed(1)} m square × ${depth.toFixed(1)} m holds ${Math.round(pondM3).toLocaleString()} m³; plot runoff ${Math.round(runoffM3).toLocaleString()} m³/yr can fill it`);

// 7. Bee forage: at least 3 planted trees or shrubs in nectar every month, so no sugar feeding
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const WOODY = ['emergent', 'canopy', 'subcanopy', 'shrub'];
const inBloom = MONTHS.map((_, i) => [...planted].map(id => PLANTS[id]).filter(p => p.nectar && WOODY.includes(p.layer) && p.bloom.includes(i + 1)));
inBloom.forEach((list, i) => assert.ok(list.length >= 3, `Only ${list.length} woody nectar plants flower in ${MONTHS[i]}; bees would need sugar syrup`));
const thin = Math.min(...inBloom.map(l => l.length));
console.log(`✅ Bee Forage Check: ≥ 3 planted trees/shrubs in nectar every month (thinnest: ${MONTHS.filter((_, i) => inBloom[i].length === thin).join(', ')} with ${thin})`);
inBloom.forEach((list, i) => console.log(`   - ${MONTHS[i]}: ${list.map(p => p.name.split(' (')[0]).join(', ')}`));

// 8. Hive count and density
const hives = STRUCTURES.reduce((a, s) => a + (s.hives || 0), 0);
const orchardAcres = ZONES.find(z => z.id === 'zone5').areaSqFt / ACRE;
const perAcre = hives / orchardAcres;
assert.ok(hives >= 25 && hives <= 40, `Hive count ${hives} must be 25–40`);
assert.ok(perAcre >= 10 && perAcre <= 15, `Hive density ${perAcre.toFixed(1)}/acre must be 10–15`);
console.log(`✅ Apiary Check: ${hives} Apis cerana indica colonies, ${perAcre.toFixed(1)} per acre of food-forest zone`);

// 9. Livestock floor space
for (const s of STRUCTURES.filter(s => s.capacity)) {
  const per = area(s.rect) / s.capacity;
  assert.ok(per >= s.minSqFtPerHead, `${s.name}: ${per.toFixed(1)} sq.ft/head is below ${s.minSqFtPerHead}`);
  console.log(`✅ Housing Check: ${s.name} gives ${per.toFixed(1)} sq.ft per head for ${s.capacity} (min ${s.minSqFtPerHead})`);
}

// 10. Livestock downwind (east) of the shop: prevailing wind is W/SW
const [shopX] = centre(P.structureById('farm_shop').rect);
const [goatX] = centre(P.structureById('goat_shed').rect);
assert.ok(goatX > shopX, `Goat shed (x=${goatX}) must be east of / downwind from the farm shop (x=${shopX})`);
console.log(`✅ Odour Check: Goat shed sits ${goatX - shopX} ft east (downwind) of the farm shop`);

console.log("===============================================================");
console.log("🎉 ALL 5-ACRE FARM SPECIFICATIONS VERIFIED SUCCESSFULLY!");
console.log("===============================================================");
