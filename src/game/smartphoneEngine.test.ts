import test from 'node:test';
import assert from 'node:assert/strict';
import { createInitialEmpireState } from './economy.ts';
import {
  SMARTPHONE_MODELS,
  SMARTPHONE_THEMES,
  SLOT_SYMBOLS,
  buildPhoneContacts,
  calculateHandlePrice,
  getRouletteNumberColor,
  getSmartphoneState,
  normalizeRawHandle,
  playPhoneRouletteSpin,
  playPhoneSlotSpin,
  purchaseOrEquipHandle,
  purchaseOrEquipPhoneModel,
  purchaseOrEquipPhoneTheme,
  recordSmartphoneCall,
  sendSmartphoneDirectMessage,
  validateHandleInput,
} from './smartphoneEngine.ts';
import type { RemoteBusinessRecord } from '../types/game.ts';

function makeRngSequence(values: number[]): () => number {
  let idx = 0;
  return () => {
    const val = values[idx % values.length];
    idx += 1;
    return val;
  };
}

test('v1.8.0 Smartphone initializes with TurkaPhone Nova 1, Gece Arduvaz theme, default @handle, and starter ledger entry', () => {
  const state = createInitialEmpireState(1_700_000_000_000, 34);
  const phone = getSmartphoneState(state);

  assert.equal(SMARTPHONE_MODELS.length, 4);
  assert.equal(SMARTPHONE_THEMES.length, 5);
  assert.equal(phone.modelId, 'turka_nova');
  assert.deepEqual(phone.ownedModelIds, ['turka_nova']);
  assert.equal(phone.themeId, 'slate_classic');
  assert.deepEqual(phone.ownedThemeIds, ['slate_classic']);
  assert.ok(phone.handle.startsWith('@'));
  assert.ok((state.accountLedger?.length ?? 0) >= 1);
  assert.equal(state.accountLedger?.[0]?.category, 'finans');
});

test('v1.8.0 Smartphone model and theme purchases debit cash, log to accountLedger, and allow free re-equipping', () => {
  let state = { ...createInitialEmpireState(1_700_000_000_000, 34), cash: 30_000 };

  // Cannot buy expensive flagship with ₺30.000
  const failFlagship = purchaseOrEquipPhoneModel(state, 'lumina_fold', 1_700_000_010_000);
  assert.equal(failFlagship.ok, false);
  assert.equal(failFlagship.state.cash, 30_000);

  // Buy Bosphorus Edge Pro (₺18.000)
  const buyEdge = purchaseOrEquipPhoneModel(state, 'bosphorus_edge', 1_700_000_020_000);
  assert.equal(buyEdge.ok, true);
  assert.equal(buyEdge.pricePaid, 18_000);
  assert.equal(buyEdge.state.cash, 12_000);
  assert.equal(buyEdge.state.smartphone?.modelId, 'bosphorus_edge');
  assert.equal(buyEdge.state.accountLedger?.[0]?.category, 'telefon');
  assert.equal(buyEdge.state.accountLedger?.[0]?.amount, 18_000);
  state = buyEdge.state;

  // Switch back to TurkaPhone Nova 1 for free
  const equipOld = purchaseOrEquipPhoneModel(state, 'turka_nova', 1_700_000_030_000);
  assert.equal(equipOld.ok, true);
  assert.equal(equipOld.pricePaid, 0);
  assert.equal(equipOld.state.cash, 12_000);
  state = equipOld.state;

  // Buy Zümrüt Kasa theme (₺3.500)
  const buyTheme = purchaseOrEquipPhoneTheme(state, 'emerald_vault', 1_700_000_040_000);
  assert.equal(buyTheme.ok, true);
  assert.equal(buyTheme.pricePaid, 3_500);
  assert.equal(buyTheme.state.cash, 8_500);
  assert.equal(buyTheme.state.smartphone?.themeId, 'emerald_vault');
  assert.equal(buyTheme.state.accountLedger?.[0]?.title.includes('Zümrüt Kasa'), true);
});

test('v1.8.0 @Kullanıcı Adı store normalizes Turkish characters, validates length, applies tiered pricing, and logs purchase', () => {
  assert.equal(normalizeRawHandle('@Şahin_Gül!'), 'sahin_gul');
  assert.equal(validateHandleInput('ab').valid, false);
  assert.equal(validateHandleInput('patron_tr').valid, true);

  // Tiered pricing check
  assert.equal(calculateHandlePrice('ceo').price, 25_000); // 3-char VIP
  assert.equal(calculateHandlePrice('holding').price, 12_500); // VIP keyword
  assert.equal(calculateHandlePrice('kafe').price, 12_500); // 4-char
  assert.equal(calculateHandlePrice('deniz1').price, 4_500); // 5-6 chars
  assert.equal(calculateHandlePrice('patron_tr').price, 1_500); // standard >=7 chars

  let state = { ...createInitialEmpireState(1_700_000_000_000, 34), cash: 2_500 };

  // Too expensive for ₺2.500
  const failVip = purchaseOrEquipHandle(state, 'ceo', 1_700_000_050_000);
  assert.equal(failVip.ok, false);
  assert.equal(failVip.state.cash, 2_500);

  // Buy standard handle @patron_tr for ₺1.500
  const bought = purchaseOrEquipHandle(state, '@Patron_TR', 1_700_000_060_000);
  assert.equal(bought.ok, true);
  assert.equal(bought.handle, '@patron_tr');
  assert.equal(bought.pricePaid, 1_500);
  assert.equal(bought.state.cash, 1_000);
  assert.equal(bought.state.smartphone?.handle, '@patron_tr');
  assert.equal(bought.state.accountLedger?.[0]?.category, 'telefon');
  state = bought.state;

  // Re-equipping owned handle costs ₺0
  const reEquip = purchaseOrEquipHandle(state, 'patron_tr', 1_700_000_070_000);
  assert.equal(reEquip.ok, true);
  assert.equal(reEquip.pricePaid, 0);
  assert.equal(reEquip.state.cash, 1_000);
});

test('v1.8.0 Smartphone contacts merge rival players with executives and persist DMs and call logs', () => {
  const rivals: RemoteBusinessRecord[] = [
    {
      id: 'rb-1',
      owner_id: 'player-99',
      owner_name: 'Kaan Holding',
      business_name: 'Boğaz Kahve',
      business_type: 'kafe',
      city_plate: 34,
      city_name: 'İstanbul',
      district: 'Beşiktaş',
      lat: 41.04,
      lng: 29.0,
      level: 3,
      hourly_income: 1200,
      valuation: 250000,
      created_at: new Date().toISOString(),
    },
  ];
  const contacts = buildPhoneContacts(rivals);
  assert.equal(contacts[0].isPlayer, true);
  assert.equal(contacts[0].name, 'Kaan Holding');
  assert.ok(contacts.length >= 5, 'Should include rival patron plus 4 executive advisors');

  let state = createInitialEmpireState(1_700_000_000_000, 34);
  const initialDmCount = getSmartphoneState(state).dmHistory.length;

  state = sendSmartphoneDirectMessage(state, contacts[0], 'Merhaba, ortaklık düşünelim mi?', 1_700_000_080_000);
  assert.equal(getSmartphoneState(state).dmHistory.length, initialDmCount + 2);

  state = recordSmartphoneCall(state, contacts[0], 18, 'Boğaz piyasası konuşuldu', 1_700_000_090_000);
  assert.equal(getSmartphoneState(state).callLog.length, 1);
  assert.equal(getSmartphoneState(state).callLog[0].durationSec, 18);
});

test('v1.8.0 Smartphone Slot Machine settles triple jackpot, double match, loss, and logs to accountLedger', () => {
  let state = { ...createInitialEmpireState(1_700_000_000_000, 34), cash: 5_000 };

  // Insufficient cash guard
  const tooMuch = playPhoneSlotSpin(state, 10_000, 1_700_000_100_000);
  assert.equal(tooMuch.ok, false);
  assert.equal(tooMuch.state.cash, 5_000);

  // Triple Crown jackpot (index 0 => 0.01) => 15x payout on ₺500 = ₺7.500 (+₺7.000 net)
  const jackpot = playPhoneSlotSpin(state, 500, 1_700_000_110_000, makeRngSequence([0.01, 0.02, 0.03]));
  assert.equal(jackpot.ok, true);
  assert.equal(jackpot.isJackpot, true);
  assert.equal(jackpot.reels[0].id, SLOT_SYMBOLS[0].id);
  assert.equal(jackpot.payout, 7_500);
  assert.equal(jackpot.netDelta, 7_000);
  assert.equal(jackpot.state.cash, 12_000);
  assert.equal(jackpot.state.smartphone?.slotSpins, 1);
  assert.equal(jackpot.state.smartphone?.totalCasinoNet, 7_000);
  assert.equal(jackpot.state.accountLedger?.[0]?.type, 'income');
  assert.equal(jackpot.state.accountLedger?.[0]?.category, 'oyun');
  assert.equal(jackpot.state.accountLedger?.[1]?.type, 'expense');
  state = jackpot.state;

  // Double match (indices 0, 0, 5) => 1.8x payout on ₺1.000 = ₺1.800 (+₺800 net)
  const dbl = playPhoneSlotSpin(state, 1_000, 1_700_000_120_000, makeRngSequence([0.01, 0.01, 0.95]));
  assert.equal(dbl.ok, true);
  assert.equal(dbl.payout, 1_800);
  assert.equal(dbl.netDelta, 800);
  assert.equal(dbl.state.cash, 12_800);
  state = dbl.state;

  // No match (indices 0, 2, 5) => ₺0 payout (-₺500 net)
  const loss = playPhoneSlotSpin(state, 500, 1_700_000_130_000, makeRngSequence([0.01, 0.40, 0.95]));
  assert.equal(loss.ok, true);
  assert.equal(loss.payout, 0);
  assert.equal(loss.netDelta, -500);
  assert.equal(loss.state.cash, 12_300);
  assert.equal(loss.state.smartphone?.slotSpins, 3);
});

test('v1.8.0 Smartphone European Roulette settles red/black 2x, green 0 14x, loss, and logs to accountLedger', () => {
  assert.equal(getRouletteNumberColor(0), 'green');
  assert.equal(getRouletteNumberColor(1), 'red');
  assert.equal(getRouletteNumberColor(2), 'black');

  let state = { ...createInitialEmpireState(1_700_000_000_000, 34), cash: 4_000 };

  // Land on 0 (0 / 37 = 0.0) with green bet => 14x payout on ₺250 = ₺3.500 (+₺3.250 net)
  const greenWin = playPhoneRouletteSpin(state, 250, 'green', 1_700_000_200_000, makeRngSequence([0.0]));
  assert.equal(greenWin.ok, true);
  assert.equal(greenWin.won, true);
  assert.equal(greenWin.landedNumber, 0);
  assert.equal(greenWin.landedColor, 'green');
  assert.equal(greenWin.payout, 3_500);
  assert.equal(greenWin.state.cash, 7_250);
  assert.equal(greenWin.state.accountLedger?.[0]?.category, 'oyun');
  state = greenWin.state;

  // Land on 1 (red) with red bet (1/37 ≈ 0.03) => 2x payout on ₺1.000 = ₺2.000 (+₺1.000 net)
  const redWin = playPhoneRouletteSpin(state, 1_000, 'red', 1_700_000_210_000, makeRngSequence([0.03]));
  assert.equal(redWin.ok, true);
  assert.equal(redWin.won, true);
  assert.equal(redWin.landedNumber, 1);
  assert.equal(redWin.payout, 2_000);
  assert.equal(redWin.state.cash, 8_250);
  state = redWin.state;

  // Land on 2 (black) with red bet (2/37 ≈ 0.06) => loss (-₺500 net)
  const redLoss = playPhoneRouletteSpin(state, 500, 'red', 1_700_000_220_000, makeRngSequence([0.06]));
  assert.equal(redLoss.ok, true);
  assert.equal(redLoss.won, false);
  assert.equal(redLoss.landedNumber, 2);
  assert.equal(redLoss.payout, 0);
  assert.equal(redLoss.state.cash, 7_750);
  assert.equal(redLoss.state.smartphone?.rouletteSpins, 3);
});
