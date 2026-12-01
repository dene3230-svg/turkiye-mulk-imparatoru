import test from 'node:test';
import assert from 'node:assert/strict';
import { createInitialEmpireState } from './economy';
import {
  OFFICE_EQUIPMENT_ITEMS,
  PERSONAL_ASSETS,
  PERSONAL_ASSET_CATEGORIES,
  buyPersonalAsset,
  calculateOfficeBenefits,
  calculatePersonalAssetsValuation,
  getEquipmentVisualLabel,
  getOfficeVisualStage,
  upgradeOfficeEquipment,
} from './officeEngine';

test('v1.8.0 Personal Assets Storefront: expanded multi-brand, multi-segment catalog preserves legacy IDs', () => {
  assert.equal(PERSONAL_ASSETS.length, 15);
  assert.equal(PERSONAL_ASSET_CATEGORIES.length, 6);

  // Backward compatibility with pre-v1.8.0 saves
  const legacyIds = [
    'classic_watch',
    'luxury_sedan',
    'bosphorus_residence',
    'private_yacht',
    'private_jet',
  ];
  for (const id of legacyIds) {
    assert.ok(
      PERSONAL_ASSETS.some((a) => a.id === id),
      `Legacy asset ID ${id} must remain in PERSONAL_ASSETS`
    );
  }

  // Distinct multi-model coverage in vehicles, marine, and aviation
  const vehicles = PERSONAL_ASSETS.filter((a) => a.categoryId === 'vehicles');
  const marine = PERSONAL_ASSETS.filter((a) => a.categoryId === 'marine');
  const aviation = PERSONAL_ASSETS.filter((a) => a.categoryId === 'aviation');
  assert.ok(vehicles.length >= 4, 'Must have at least 4 luxury vehicles');
  assert.ok(marine.length >= 4, 'Must have at least 4 marine vessels');
  assert.ok(aviation.length >= 4, 'Must have at least 4 aircraft');

  // Every asset has rich metadata (brand, model, segment, illustrationKey, specs)
  const uniqueIds = new Set<string>();
  const uniqueIllustrations = new Set<string>();
  for (const asset of PERSONAL_ASSETS) {
    assert.ok(!uniqueIds.has(asset.id), `Duplicate asset id ${asset.id}`);
    uniqueIds.add(asset.id);
    assert.ok(!uniqueIllustrations.has(asset.illustrationKey), `Duplicate illustration ${asset.illustrationKey}`);
    uniqueIllustrations.add(asset.illustrationKey);
    assert.ok(asset.brand.length > 0);
    assert.ok(asset.model.length > 0);
    assert.ok(asset.specs.length >= 2);
    assert.ok(asset.cost > 0);
  }
});

test('v1.8.0 Dynamic 2D Office Preview: visual stages (1..4) and Turkish furniture labels progress cleanly across levels 1..10', () => {
  assert.equal(getOfficeVisualStage(1), 1);
  assert.equal(getOfficeVisualStage(2), 2);
  assert.equal(getOfficeVisualStage(4), 2);
  assert.equal(getOfficeVisualStage(5), 3);
  assert.equal(getOfficeVisualStage(7), 3);
  assert.equal(getOfficeVisualStage(8), 4);
  assert.equal(getOfficeVisualStage(10), 4);

  for (const item of OFFICE_EQUIPMENT_ITEMS) {
    const labels = new Set([1, 2, 5, 8].map((lv) => getEquipmentVisualLabel(item.id, lv)));
    assert.equal(labels.size, 4, `${item.id} should have 4 distinct visual stage labels`);
  }
});

test('v1.8.0 Office Equipment & Personal Asset purchases update prestige, valuation, and accountLedger', () => {
  const now = 4_000_000;
  let state = createInitialEmpireState(now, 34);
  state.cash = 250_000_000;

  const beforePrestige = calculateOfficeBenefits(state).officePrestige;
  const equipRes = upgradeOfficeEquipment(state, 'meeting_room', now + 100);
  assert.equal(equipRes.ok, true);
  assert.equal(equipRes.newLevel, 2);
  assert.ok(calculateOfficeBenefits(equipRes.state).officePrestige > beforePrestige);
  assert.ok(
    (equipRes.state.accountLedger ?? []).some((tx) => tx.title.includes('Toplantı Salonu')),
    'Equipment upgrade should log a transaction in accountLedger'
  );

  // Buy a new v1.8.0 multi-brand aviation model (HeliCraft Viper-X)
  const heliRes = buyPersonalAsset(equipRes.state, 'city_helicopter', now + 200);
  assert.equal(heliRes.ok, true);
  assert.equal(calculatePersonalAssetsValuation(heliRes.state), 78_000_000);
  assert.ok(
    (heliRes.state.accountLedger ?? []).some((tx) => tx.title.includes('HeliCraft')),
    'Personal asset purchase should log a transaction in accountLedger'
  );
});
