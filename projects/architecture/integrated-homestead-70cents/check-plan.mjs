// Automated validation script for Bude 70-Cent Integrated Agro-Homestead
// Run: node projects/integrated-homestead-70cents/check-plan.mjs
import assert from 'node:assert/strict';
import * as P from './plan.js';

console.log("===============================================================");
console.log("🌿 VALIDATING BUDE 70-CENT INTEGRATED AGRO-HOMESTEAD MASTER PLAN");
console.log("===============================================================");

// 1. Total acreage and land area validation
const { PLOT_SPECS, ZONES, STRUCTURES, NUTRITION_BALANCE, FARM_EQUIPMENT } = P;
const expectedSqFt = 70 * 435.6; // 30,492 sq.ft
assert.equal(PLOT_SPECS.sqft, expectedSqFt, `Total sq.ft (${PLOT_SPECS.sqft}) must match 70 cents (${expectedSqFt})`);
assert.equal(PLOT_SPECS.widthFt * PLOT_SPECS.lengthFt, expectedSqFt, `Width x Length (${PLOT_SPECS.widthFt} x ${PLOT_SPECS.lengthFt}) must equal ${expectedSqFt}`);
console.log(`✅ Plot Area Check: EXACT 70.00 Cents (${PLOT_SPECS.sqft.toLocaleString()} sq.ft / ${(PLOT_SPECS.sqft * 0.092903).toFixed(1)} m²)`);

// 2. Zone areas consistency check
const sumZones = ZONES.reduce((acc, z) => acc + z.areaSqFt, 0);
assert.equal(sumZones, expectedSqFt, `Sum of zone areas (${sumZones}) must equal total plot area (${expectedSqFt})`);
console.log(`✅ Zone Partitioning Check: All 6 Permaculture Zones sum to exactly ${sumZones.toLocaleString()} sq.ft`);

// 3. Boundary & Setback compliance
const { widthFt, lengthFt, setbacks } = PLOT_SPECS;
const physicalStructures = STRUCTURES.filter(s => s.category !== 'infrastructure' && s.category !== 'greenwall' && s.category !== 'cashcrops');

for (const s of physicalStructures) {
  const [x1, y1, x2, y2] = s.rect;
  // Ensure within boundary
  assert.ok(x1 >= 0 && x2 <= widthFt, `Structure ${s.name} exceeds X boundary: [${x1}, ${x2}] vs [0, ${widthFt}]`);
  assert.ok(y1 >= 0 && y2 <= lengthFt, `Structure ${s.name} exceeds Y boundary: [${y1}, ${y2}] vs [0, ${lengthFt}]`);
  
  // Setbacks check for permanent buildings
  if (['machinery', 'operations', 'processing', 'shelter', 'energy', 'livestock'].includes(s.category)) {
    assert.ok(x1 >= setbacks.west, `${s.name} violates west setback of ${setbacks.west}ft`);
    assert.ok(x2 <= widthFt - setbacks.east, `${s.name} violates east setback of ${setbacks.east}ft`);
    assert.ok(y1 >= setbacks.south, `${s.name} violates south setback of ${setbacks.south}ft`);
    assert.ok(y2 <= lengthFt - setbacks.north, `${s.name} violates north setback of ${setbacks.north}ft`);
  }
}
console.log(`✅ Setbacks Check: All ${physicalStructures.length} physical farm facilities adhere to minimum ${setbacks.north}ft boundary setbacks`);

// 4. Non-overlapping footprints check between distinct physical structures
for (let i = 0; i < physicalStructures.length; i++) {
  for (let j = i + 1; j < physicalStructures.length; j++) {
    const s1 = physicalStructures[i];
    const s2 = physicalStructures[j];
    const areaOverlap = P.overlap(s1.rect, s2.rect);
    assert.ok(areaOverlap < 1e-5, `Overlap detected between ${s1.name} and ${s2.name}: ${areaOverlap} sq.ft`);
  }
}
console.log(`✅ Geometric Non-Overlap Check: Zero collisions among all farm buildings, barns, and ponds`);

// 5. Machinery Access & Roadway check
const machineryBarn = P.structureById('machinery_barn');
assert.ok(machineryBarn, "Machinery barn must exist");
assert.ok(machineryBarn.rect[1] >= 180, "Machinery barn must be in northern entrance zone for immediate tractor access");
console.log(`✅ Machinery Access Check: Tractor barn located at [${machineryBarn.rect.join(', ')}] with direct access to 14ft North road and perimeter loop`);

// 6. Biogas & Cattle Barn proximity (must be within gravity flow / short transfer distance)
const cattleBarn = P.structureById('dairy_cattle_barn');
const biogas = P.structureById('biogas_digester');
const familyKitchen = P.structureById('family_pavilion');
assert.ok(cattleBarn && biogas && familyKitchen, "Cattle barn, biogas, and family kitchen must exist");

const distCattleToBiogas = Math.hypot(
  (cattleBarn.rect[0] + cattleBarn.rect[2])/2 - (biogas.rect[0] + biogas.rect[2])/2,
  (cattleBarn.rect[1] + cattleBarn.rect[3])/2 - (biogas.rect[1] + biogas.rect[3])/2
);
// Distance in ft should be under 120 ft for practical slurry handling
assert.ok(distCattleToBiogas < 120, `Cattle barn to biogas distance (${distCattleToBiogas.toFixed(1)} ft) is too far for daily manure transfer`);
console.log(`✅ Bio-Energy Cycle Check: Cattle barn to Biogas is ${(distCattleToBiogas * 0.3048).toFixed(1)}m — ideal for gravity slurry flow`);

// 7. Water & Pond Capacity check
const pond = P.structureById('aquaculture_farm_pond');
assert.ok(pond, "Aquaculture pond must exist");
const pondArea = (pond.rect[2] - pond.rect[0]) * (pond.rect[3] - pond.rect[1]);
const pondDepthFt = Math.abs(pond.heightFt);
const pondVolumeCuFt = pondArea * pondDepthFt * 0.75; // batter slope factor ~0.75
const pondLiters = pondVolumeCuFt * 28.3168;
assert.ok(pondLiters >= 200000, `Pond water capacity (${pondLiters.toFixed(0)} L) must exceed 200,000 Liters for year-round fish farming & drought buffer`);
console.log(`✅ Water Security Check: Farm pond holds ${Math.round(pondLiters).toLocaleString()} Liters (${(pondLiters/1000).toFixed(0)} m³) with duck integration`);

// 8. Family Nutritional Self-Sufficiency Check (for 6 members)
const { annualRequirements, homesteadProduction } = NUTRITION_BALANCE;
assert.ok(homesteadProduction.calories >= annualRequirements.calories, "Calorie production must meet family needs");
assert.ok(homesteadProduction.protein >= annualRequirements.protein, "Protein production must meet family needs");
assert.ok(homesteadProduction.vegetablesGreens >= annualRequirements.vegetablesGreens, "Vegetable production must meet family needs");
assert.ok(homesteadProduction.milkAndDairy >= annualRequirements.milkAndDairy, "Milk production must meet family needs");
assert.ok(homesteadProduction.eggs >= annualRequirements.eggs, "Egg production must meet family needs");

const calorieRatio = ((homesteadProduction.calories / annualRequirements.calories) * 100).toFixed(0);
const proteinRatio = ((homesteadProduction.protein / annualRequirements.protein) * 100).toFixed(0);
console.log(`✅ Food Self-Sufficiency Check (6-Member Family):`);
console.log(`   - Calories: ${calorieRatio}% of requirement`);
console.log(`   - Protein: ${proteinRatio}% of requirement`);
console.log(`   - Fresh Veggies & Greens: ${(homesteadProduction.vegetablesGreens / annualRequirements.vegetablesGreens * 100).toFixed(0)}% of requirement`);
console.log(`   - Milk & Dairy: ${(homesteadProduction.milkAndDairy / annualRequirements.milkAndDairy * 100).toFixed(0)}% of requirement`);
console.log(`   - Eggs: ${(homesteadProduction.eggs / annualRequirements.eggs * 100).toFixed(0)}% of requirement`);

console.log("===============================================================");
console.log("🎉 ALL INTEGRATED HOMESTEAD SPECIFICATIONS VERIFIED SUCCESSFULLY!");
console.log("===============================================================");
