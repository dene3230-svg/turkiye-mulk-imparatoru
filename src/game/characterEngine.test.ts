import { describe, it } from 'node:test';
import assert from 'node:assert/strict';

import {
  BOTTOM_OPTIONS,
  HAIR_COLOR_SWATCHES,
  SHOES_OPTIONS,
  SKIN_TONE_SWATCHES,
  STARTING_TRAITS,
  TOP_OPTIONS,
  createDefaultCharacterProfile,
  getCharacterTraitModifiers,
  getHairStylesForGender,
  getSelectedTraitsForProfile,
  resolveCharacterAccessories,
  resolveCharacterClothing,
  resolveEffectiveCharacterOutfit,
  sanitizeCharacterForGender,
  shouldWearExecutiveSuit,
} from './characterEngine';
import {
  collectShiftTip,
  completeCareerShift,
  generateCityJobListings,
  getEffectiveEstablishmentCost,
  unlockProvinceLicense,
} from './careerEngine';
import {
  calculateBusinessIncomePerSec,
  createInitialEmpireState,
  purchaseBusiness,
  tickEconomy,
} from './economy';
import { DEFAULT_SYSTEM_BANKS, evaluateLoanEligibility } from './bankingEngine';
import { computeExecutiveDashboardMetrics } from './dashboardMetrics';
import { BUSINESS_BLUEPRINTS, STARTING_BRAND_RECOGNITION, STARTING_CREDIT_SCORE } from './catalog';
import { resolvePinLocation } from './provinces81';

describe('characterEngine — v1.8.0 Detailed Character Creator & Trait Mechanics', () => {
  it('provides expanded gender-specific hair styles, palettes, and sanitizes accessories/skirts on gender switch', () => {
    const maleHairIds = getHairStylesForGender('male').map((h) => h.id);
    const femaleHairIds = getHairStylesForGender('female').map((h) => h.id);

    assert.equal(maleHairIds.length, 8);
    assert.equal(femaleHairIds.length, 8);
    assert.ok(HAIR_COLOR_SWATCHES.length >= 12);
    assert.ok(SKIN_TONE_SWATCHES.length >= 8);
    assert.ok(TOP_OPTIONS.length >= 7);
    assert.ok(BOTTOM_OPTIONS.length >= 5);
    assert.ok(SHOES_OPTIONS.length >= 4);

    assert.ok(maleHairIds.includes('kisa'));
    assert.ok(maleHairIds.includes('modern'));
    assert.ok(maleHairIds.includes('daginik'));
    assert.ok(femaleHairIds.includes('uzun_topuz'));
    assert.ok(femaleHairIds.includes('dalgali'));
    assert.ok(femaleHairIds.includes('orgulu'));

    // Multi-slot combinable accessories + facial hair cleared when switching male -> female
    const maleProfile = {
      ...createDefaultCharacterProfile('Kerem', 'male'),
      hairStyle: 'yan_ayrik' as const,
      accessories: {
        eyewear: 'yuvarlak_gozluk' as const,
        earring: 'altin_halka' as const,
        hat: 'fotr' as const,
        facialHair: 'bakimli_sakal' as const,
      },
    };

    const switchedToFemale = sanitizeCharacterForGender(maleProfile, 'female');
    assert.equal(switchedToFemale.gender, 'female');
    assert.ok(femaleHairIds.includes(switchedToFemale.hairStyle));
    const femaleAcc = resolveCharacterAccessories(switchedToFemale);
    assert.equal(femaleAcc.eyewear, 'yuvarlak_gozluk');
    assert.equal(femaleAcc.earring, 'altin_halka');
    assert.equal(femaleAcc.hat, 'fotr');
    assert.equal(femaleAcc.facialHair, 'yok');

    // Skirt switches cleanly to klasik_pantolon when switching female -> male
    const femaleSkirt = {
      ...switchedToFemale,
      hairStyle: 'uzun_topuz' as const,
      clothing: {
        top: 'blazer_ceket' as const,
        topColor: '#3A4B63',
        bottom: 'pileli_etek' as const,
        bottomColor: '#7A545E',
        shoes: 'babet' as const,
        shoesColor: '#252E3B',
      },
    };
    const switchedToMale = sanitizeCharacterForGender(femaleSkirt, 'male');
    assert.equal(switchedToMale.gender, 'male');
    assert.ok(maleHairIds.includes(switchedToMale.hairStyle));
    const maleClothing = resolveCharacterClothing(switchedToMale);
    assert.equal(maleClothing.top, 'blazer_ceket');
    assert.equal(maleClothing.bottom, 'klasik_pantolon');
    assert.equal(maleClothing.shoes, 'babet');
  });

  it('defines all 8 starting traits, supports combining 2 complementary traits, and stays neutral when absent', () => {
    assert.equal(STARTING_TRAITS.length, 8);
    const neutral = getCharacterTraitModifiers(undefined);
    assert.equal(neutral.tipMultiplier, 1);
    assert.equal(neutral.shiftWageMultiplier, 1);
    assert.equal(neutral.xpMultiplier, 1);
    assert.equal(neutral.rentDiscountRate, 0);
    assert.equal(neutral.expenseDiscountRate, 0);
    assert.equal(neutral.revenueMultiplier, 1);
    assert.equal(neutral.loanInterestDiscount, 0);
    assert.equal(neutral.startingCreditScoreBonus, 0);
    assert.equal(neutral.startingBrandRecognitionBonus, 0);
    assert.equal(neutral.marketingBoostMultiplier, 1);

    // Combine 2 complementary traits: Sosyal + Çalışkan
    const dualProfile = {
      ...createDefaultCharacterProfile('Zeynep', 'female'),
      traitId: 'sosyal' as const,
      secondaryTraitId: 'caliskan' as const,
    };
    assert.equal(getSelectedTraitsForProfile(dualProfile).length, 2);
    const dualMods = getCharacterTraitModifiers({ character: dualProfile });
    assert.equal(dualMods.tipMultiplier, 1.2);
    assert.equal(dualMods.shiftWageMultiplier, 1.15);
  });

  it('applies Sosyal (+20% tips) and Çalışkan (+15% shift wage) in shift payouts', () => {
    const now = 1_700_000_000_000;
    const baseState = createInitialEmpireState(now, 32);
    const dualProfile = {
      ...createDefaultCharacterProfile('Zeynep', 'female'),
      traitId: 'sosyal' as const,
      secondaryTraitId: 'caliskan' as const,
    };
    const dualState = createInitialEmpireState(now, 32, dualProfile);

    const afterBaseTip = collectShiftTip(baseState, 100, now);
    const afterDualTip = collectShiftTip(dualState, 100, now);

    assert.equal(afterBaseTip.cash - baseState.cash, 100);
    assert.equal(afterDualTip.cash - dualState.cash, 120);

    const job = generateCityJobListings(32)[0];
    const baseShift = completeCareerShift(baseState, job, 200, now);
    const dualShift = completeCareerShift(dualState, job, 200, now);

    assert.equal(baseShift.tipsIncluded, 200);
    assert.equal(dualShift.tipsIncluded, 240);
    assert.equal(dualShift.wagePaid, Math.round(job.dailyWage * 1.15));
    assert.ok(dualShift.wagePaid > baseShift.wagePaid);
  });

  it('applies Hızlı Öğrenen (+15% XP) in completeCareerShift and unlockProvinceLicense', () => {
    const now = 1_700_000_000_000;
    const baseState = createInitialEmpireState(now, 32);
    const fastProfile = {
      ...createDefaultCharacterProfile('Emre', 'male'),
      traitId: 'hizli_ogrenen' as const,
    };
    const fastState = createInitialEmpireState(now, 32, fastProfile);

    const job = generateCityJobListings(32)[0];
    const baseShift = completeCareerShift(baseState, job, 0, now);
    const fastShift = completeCareerShift(fastState, job, 0, now);

    assert.equal(fastShift.xpEarned, Math.round(job.xpReward * 1.15));
    assert.ok(fastShift.xpEarned > baseShift.xpEarned);

    const richBase = { ...baseState, cash: 5_000_000 };
    const richFast = { ...fastState, cash: 5_000_000 };
    const unlockBase = unlockProvinceLicense(richBase, 7, 5, now);
    const unlockFast = unlockProvinceLicense(richFast, 7, 5, now);

    assert.equal(unlockBase.ok, true);
    assert.equal(unlockFast.ok, true);
    assert.equal(unlockBase.state.companyXp - richBase.companyXp, 120);
    assert.equal(unlockFast.state.companyXp - richFast.companyXp, Math.round(120 * 1.15));
  });

  it('applies Pazarlıkçı, Hesap Uzmanı, Girişimci, Kredi Uzmanı, and Marka Mimarı genuinely across engines', () => {
    const now = 1_700_000_000_000;
    const location = resolvePinLocation(37.7648, 30.5566); // Isparta
    const kafeBp = BUSINESS_BLUEPRINTS.find((b) => b.id === 'kafe')!;

    const normalFirstCost = getEffectiveEstablishmentCost(kafeBp, location, 0, 0);
    const pazarlikFirstCost = getEffectiveEstablishmentCost(kafeBp, location, 0, 0.1);
    assert.equal(pazarlikFirstCost, Math.round(normalFirstCost * 0.9));

    const owner = { id: 'u1', name: 'Test Patron' };
    const setupState = (
      traitId?: 'pazarlikci' | 'hesap_uzmani' | 'girisimci' | 'kredi_uzmani' | 'marka_mimari'
    ) => {
      const profile = traitId
        ? { ...createDefaultCharacterProfile('Test Patron', 'male'), traitId }
        : undefined;
      let st = createInitialEmpireState(now, 32, profile);
      st = { ...st, cash: 500_000 };
      const bought = purchaseBusiness(st, kafeBp.id, location, 'Test Kafe', owner, [], now);
      assert.equal(bought.ok, true);
      const readyBiz = {
        ...bought.state.businesses[0],
        constructionDaysRemaining: 0,
      };
      return {
        ...bought.state,
        businesses: [readyBiz],
        gameMinutes: 23 * 60 + 50,
      };
    };

    const baseline = setupState(undefined);
    const pazarlikci = setupState('pazarlikci');
    const hesapUzmani = setupState('hesap_uzmani');
    const girisimci = setupState('girisimci');
    const krediUzmani = setupState('kredi_uzmani');
    const markaMimari = setupState('marka_mimari');

    // Kredi Uzmanı: +50 starting credit score & lower loan interest rate
    assert.equal(krediUzmani.creditScore, STARTING_CREDIT_SCORE + 50);
    const baseLoanEval = evaluateLoanEligibility(
      { ...baseline, creditScore: 1200 },
      DEFAULT_SYSTEM_BANKS[0],
      500_000,
      baseline.businesses[0],
      1_000_000
    );
    const expertLoanEval = evaluateLoanEligibility(
      { ...krediUzmani, creditScore: 1200 },
      DEFAULT_SYSTEM_BANKS[0],
      500_000,
      krediUzmani.businesses[0],
      1_000_000
    );
    assert.ok(expertLoanEval.effectiveInterestRate < baseLoanEval.effectiveInterestRate);

    // Marka Mimarı: +12 starting brand recognition & stronger ad boost
    assert.equal(markaMimari.brandRecognition, STARTING_BRAND_RECOGNITION + 12);
    const adCampaign = {
      tierId: 'social' as const,
      label: 'Sosyal Medya',
      cost: 10_000,
      revenueBoost: 0.4,
      customerBoost: 0.25,
      startedAtGameMin: 0,
      endsAtGameMin: 100_000,
    };
    const baseWithAd = calculateBusinessIncomePerSec(
      { ...baseline.businesses[0], activeAdCampaign: adCampaign },
      null,
      now,
      baseline.businesses,
      { ...baseline, brandRecognition: 20 }
    );
    const brandArchWithAd = calculateBusinessIncomePerSec(
      { ...markaMimari.businesses[0], activeAdCampaign: adCampaign },
      null,
      now,
      markaMimari.businesses,
      { ...markaMimari, brandRecognition: 20 }
    );
    assert.ok(brandArchWithAd > baseWithAd);

    // Girişimci: +10% branch revenue
    const baseInc = calculateBusinessIncomePerSec(
      baseline.businesses[0],
      null,
      now,
      baseline.businesses,
      baseline
    );
    const girisimciInc = calculateBusinessIncomePerSec(
      girisimci.businesses[0],
      null,
      now,
      girisimci.businesses,
      girisimci
    );
    assert.ok(girisimciInc > baseInc);

    // Pazarlıkçı & Hesap Uzmanı in dashboard & midnight settlement
    const baseMetrics = computeExecutiveDashboardMetrics(baseline, [], now);
    const pazarlikMetrics = computeExecutiveDashboardMetrics(pazarlikci, [], now);
    const hesapMetrics = computeExecutiveDashboardMetrics(hesapUzmani, [], now);

    assert.ok(pazarlikMetrics.dailyRentUtilities < baseMetrics.dailyRentUtilities);
    assert.ok(hesapMetrics.dailyOperatingExpenses < baseMetrics.dailyOperatingExpenses);

    const baseTick = tickEconomy(baseline, 10, now + 10_000);
    const pazarlikTick = tickEconomy(pazarlikci, 10, now + 10_000);
    const hesapTick = tickEconomy(hesapUzmani, 10, now + 10_000);

    const baseReport = (baseTick.state.pendingDayEndReports ?? [])[0];
    const pazarlikReport = (pazarlikTick.state.pendingDayEndReports ?? [])[0];
    const hesapReport = (hesapTick.state.pendingDayEndReports ?? [])[0];

    assert.ok(baseReport && pazarlikReport && hesapReport);
    assert.ok(pazarlikReport.dailyUtilitiesAndRent < baseReport.dailyUtilitiesAndRent);
    assert.ok(
      hesapReport.dailyUtilitiesAndRent + hesapReport.dailySupplyCost <
        baseReport.dailyUtilitiesAndRent + baseReport.dailySupplyCost
    );
  });

  it('automatically transitions outfit to Takım Elbise when promoted to Şube Müdürü or Holding stage', () => {
    const now = 1_700_000_000_000;
    const profile = {
      ...createDefaultCharacterProfile('Zeynep', 'female'),
      outfit: 'barista_onlugu' as const,
    };
    const starterState = createInitialEmpireState(now, 32, profile);

    assert.equal(shouldWearExecutiveSuit(starterState), false);
    assert.equal(resolveEffectiveCharacterOutfit(profile, starterState), 'barista_onlugu');

    const promotedState = {
      ...starterState,
      career: {
        ...starterState.career!,
        rankId: 'sube_muduru' as const,
      },
    };
    assert.equal(shouldWearExecutiveSuit(promotedState), true);
    assert.equal(resolveEffectiveCharacterOutfit(profile, promotedState), 'takim_elbise');

    const holdingOfficeState = {
      ...starterState,
      officeTierId: 'plaza_floor' as const,
    };
    assert.equal(shouldWearExecutiveSuit(holdingOfficeState), true);
    assert.equal(resolveEffectiveCharacterOutfit(profile, holdingOfficeState), 'takim_elbise');
  });
});
