import test from 'node:test';
import assert from 'node:assert/strict';
import {
  generateNpcPortraitSpec,
  resolveBusinessVisualSpec,
  resolveDashboardSceneSpec,
  resolveEventVisualKey,
  resolveFinanceSectorSpec,
  resolveJobSceneVariant,
} from './visualScenesEngine';
import type { EmpireState } from '../types/game';

function mockState(overrides: Partial<EmpireState> = {}): EmpireState {
  return {
    businesses: [],
    cash: 2500,
    companyXp: 0,
    hq: { cityPlate: 34, cityName: 'İstanbul', lat: 41.01, lng: 28.97, zoom: 11 },
    ...overrides,
  } as EmpireState;
}

test('resolveDashboardSceneSpec distinguishes employee, shopkeeper, and holding stages + wealth moods', () => {
  const empTight = resolveDashboardSceneSpec(mockState({ cash: 900 }), 900);
  assert.equal(empTight.stage, 'employee');
  assert.equal(empTight.wealthMood, 'tight');
  assert.equal(empTight.cashLabelTone, 'danger');

  const empReady = resolveDashboardSceneSpec(mockState({ cash: 25_000 }), 25_000);
  assert.equal(empReady.stage, 'employee');
  assert.equal(empReady.wealthMood, 'prosperous');
  assert.equal(empReady.cashLabelTone, 'emerald');

  const shop = resolveDashboardSceneSpec(
    mockState({ businesses: [{ id: 'b1' } as never], cash: 180_000 }),
    1_200_000
  );
  assert.equal(shop.stage, 'shopkeeper');
  assert.equal(shop.wealthMood, 'steady');

  const holding = resolveDashboardSceneSpec(
    mockState({
      businesses: [{ id: 'b1' }, { id: 'b2' }, { id: 'b3' }, { id: 'b4' }] as never,
      cash: 20_000_000,
      companyXp: 8_500,
    }),
    65_000_000
  );
  assert.equal(holding.stage, 'holding');
  assert.equal(holding.wealthMood, 'tycoon');
  assert.equal(holding.showCoinStacks, 4);
});

test('resolveJobSceneVariant maps all workplace categories accurately', () => {
  assert.equal(
    resolveJobSceneVariant({ id: 'j1', category: 'kafe_restoran', title: 'Barista', workplaceName: 'Moda Kahve' }),
    'espresso_bar'
  );
  assert.equal(
    resolveJobSceneVariant({ id: 'j2', category: 'kafe_restoran', title: 'Garson', workplaceName: 'Boğaz Restoran' }),
    'gourmet_restaurant'
  );
  assert.equal(
    resolveJobSceneVariant({ id: 'j3', category: 'magaza', title: 'Satış Danışmanı', workplaceName: 'Nişantaşı Butik' }),
    'fashion_boutique'
  );
  assert.equal(
    resolveJobSceneVariant({ id: 'j4', category: 'magaza', title: 'Kasiyer', workplaceName: 'Süpermarket' }),
    'supermarket_aisle'
  );
  assert.equal(
    resolveJobSceneVariant({ id: 'j5', category: 'ofis', title: 'Ofis Asistanı', workplaceName: 'Levent Plaza' }),
    'corporate_office'
  );
  assert.equal(
    resolveJobSceneVariant({ id: 'j6', category: 'otel_turizm', title: 'Resepsiyonist', workplaceName: 'Grand Otel' }),
    'grand_hotel'
  );
  assert.equal(
    resolveJobSceneVariant({ id: 'j7', category: 'ofis', title: 'Depo Sorumlusu', workplaceName: 'Lojistik Merkezi' }),
    'logistics_factory'
  );
});

test('resolveBusinessVisualSpec covers business blueprints and rental types', () => {
  assert.equal(resolveBusinessVisualSpec('kafe').key, 'cafe');
  assert.equal(resolveBusinessVisualSpec('restoran').key, 'restaurant');
  assert.equal(resolveBusinessVisualSpec('otopark').key, 'parking');
  assert.equal(resolveBusinessVisualSpec('ps_salonu').key, 'gaming');
  assert.equal(resolveBusinessVisualSpec('supermarket').key, 'supermarket');
  assert.equal(resolveBusinessVisualSpec('otel').key, 'hotel');
  assert.equal(resolveBusinessVisualSpec('avm').key, 'mall');
  assert.equal(resolveBusinessVisualSpec('gida_fabrikasi').key, 'factory');
  assert.equal(resolveBusinessVisualSpec('enerji_santrali').key, 'energy');
  assert.equal(resolveBusinessVisualSpec('daire').key, 'apartment_rental');
  assert.equal(resolveBusinessVisualSpec('ofis').key, 'office_rental');
  assert.equal(resolveBusinessVisualSpec('dukkan').key, 'shop_rental');
});

test('resolveFinanceSectorSpec covers BIST sectors, banking, and tax categories', () => {
  assert.equal(resolveFinanceSectorSpec('Havacılık & Lojistik').key, 'aviation');
  assert.equal(resolveFinanceSectorSpec('Savunma & Teknoloji').key, 'tech');
  assert.equal(resolveFinanceSectorSpec('Enerji & Petrokimya').key, 'energy');
  assert.equal(resolveFinanceSectorSpec('Bankacılık & Finans').key, 'credit_vault');
  assert.equal(resolveFinanceSectorSpec('Demir Çelik & Sanayi').key, 'industry');
  assert.equal(resolveFinanceSectorSpec('tax_ledger').key, 'tax_ledger');
});

test('generateNpcPortraitSpec is deterministic and role-aware', () => {
  const a1 = generateNpcPortraitSpec('staff-42', 'calisan', 'Zeynep Kaya');
  const a2 = generateNpcPortraitSpec('staff-42', 'calisan', 'Zeynep Kaya');
  assert.deepEqual(a1, a2);
  assert.equal(a1.gender, 'female');
  assert.equal(a1.attireKind, 'apron');

  const acct = generateNpcPortraitSpec('acc-7', 'accountant', 'Murat Demir');
  assert.equal(acct.hasGlasses, true);
  assert.equal(acct.attireKind, 'accountant');

  const rival = generateNpcPortraitSpec('riv-1', 'rival_ai', 'Demirhan Holding');
  assert.equal(rival.attireKind, 'suit');
});

test('resolveEventVisualKey routes offers, promos, and operational crises properly', () => {
  assert.equal(resolveEventVisualKey('supply_discount'), 'supply_discount');
  assert.equal(resolveEventVisualKey('partnership_bonus'), 'partnership_bonus');
  assert.equal(resolveEventVisualKey('discount_property'), 'discount_property');
  assert.equal(resolveEventVisualKey('Vergi Denetimi'), 'crisis_audit');
  assert.equal(resolveEventVisualKey('Elektrik Kesintisi & Arıza'), 'crisis_breakdown');
  assert.equal(resolveEventVisualKey('Personel Grev Riski'), 'crisis_labor');
});
