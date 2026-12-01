import test from 'node:test';
import assert from 'node:assert/strict';
import { FIRST_SHOP_ENTRY_COST, STARTING_CASH, getBlueprintById } from './catalog.ts';
import { createInitialEmpireState, purchaseBusiness } from './economy.ts';
import {
  CAREER_RANKS,
  DAILY_SHIFT_LIMIT,
  JOB_CATEGORIES,
  calculateShiftPerformanceMultiplier,
  canApplyForJob,
  canStartShiftToday,
  collectShiftTip,
  completeCareerShift,
  computeEmployeeOverviewSummary,
  createInitialCareerState,
  generateCityJobListings,
  getCareerRankDef,
  getCareerStatusBadgeLabel,
  getDailyShiftStatus,
  getEffectiveEstablishmentCost,
  getProvinceUnlockRequirement,
  getShiftActionsForCategory,
  getUnlockedCityPlates,
  isProvinceUnlocked,
  unlockProvinceLicense,
} from './careerEngine.ts';
import {
  SVG_MAP_HEIGHT,
  SVG_MAP_WIDTH,
  getAllProvinceVectorShapes,
  getDistrictProfile,
  getProvinceDistrictShapes,
  getProvinceVectorShape,
  getTotalOfficialDistrictCount,
  getTurkeyOutlinePathD,
  projectLatLngToSvg,
  svgPointToLatLng,
} from './turkeyVectorGeo.ts';
import {
  createGuestProfile,
  upgradeGuestToAccountWithAdapter,
  type PlayerAccountRow,
  type PlayerAccountsDbAdapter,
} from '../lib/playerAuth.ts';
import { APP_VERSION, compareSemver } from '../services/otaUpdate.ts';
import { getProvinceByPlate, resolvePinLocation } from './provinces81.ts';

function makeInMemoryAdapter(): PlayerAccountsDbAdapter {
  const rows = new Map<string, PlayerAccountRow>();
  return {
    async findByUsername(normalizedUsername: string) {
      return { row: rows.get(normalizedUsername) ?? null, error: undefined };
    },
    async createAccount(row: Omit<PlayerAccountRow, 'created_at'>) {
      if (rows.has(row.username)) {
        return { row: null, error: { code: '23505', message: 'unique constraint violation' } };
      }
      const inserted: PlayerAccountRow = {
        ...row,
        created_at: new Date().toISOString(),
      };
      rows.set(row.username, inserted);
      return { row: inserted, error: undefined };
    },
  };
}

test('v1.8.0 starts new players with ₺2.500 cash, 1 unlocked starting province (80 locked), and Çalışan career status', () => {
  assert.equal(STARTING_CASH, 2_500);
  assert.equal(FIRST_SHOP_ENTRY_COST, 20_000);
  assert.equal(APP_VERSION, '1.8.0');
  assert.equal(compareSemver('1.7.3', '1.8.0'), 1);

  const state = createInitialEmpireState(10_000, 32); // Isparta
  assert.equal(state.cash, 2_500);
  assert.deepEqual(getUnlockedCityPlates(state), [32]);
  assert.equal(isProvinceUnlocked(state, 32), true);
  assert.equal(isProvinceUnlocked(state, 34), false);
  assert.equal(state.career?.rankId, 'barista_kasiyer');
  assert.equal(getCareerStatusBadgeLabel(state), 'Çalışan');
});

test('v1.8.0 career job listings, tip collection, shift completion, automatic promotion, and first-shop capital progression work', () => {
  let state = createInitialEmpireState(20_000, 34); // İstanbul
  const listings = generateCityJobListings(34, undefined, 'barista_kasiyer');
  assert.ok(listings.length >= 4, 'Must generate listings across categories');
  assert.equal(JOB_CATEGORIES.length, 5);
  assert.equal(CAREER_RANKS.length, 3);

  const entryJob = listings.find((j) => j.requiredLevel === 1 && !j.requiredRank);
  assert.ok(entryJob, 'Must include at least one Level 1 starter job');
  assert.equal(canApplyForJob(entryJob, 1, 'barista_kasiyer').eligible, true);

  // Collect tips during shift -> immediately credits cash & career tip counter
  const cashBeforeTip = state.cash;
  state = collectShiftTip(state, 240, 20_100);
  assert.equal(state.cash, cashBeforeTip + 240);
  assert.equal(state.career?.totalTipsEarned, 240);

  // Complete 3 shifts -> automatically promotes Barista / Kasiyer -> Vardiya Amiri!
  let promotedToTitle: string | null = null;
  for (let i = 0; i < 3; i += 1) {
    const out = completeCareerShift(state, entryJob, 150, 20_500 + i * 100);
    assert.ok(out.wagePaid > 0);
    assert.ok(out.xpEarned > 0);
    state = out.state;
    if (out.promotedTo) {
      promotedToTitle = out.promotedTo.title;
    }
  }
  assert.equal(state.career?.shiftsCompleted, 3);
  assert.equal(state.career?.rankId, 'vardiya_amiri');
  assert.equal(promotedToTitle, 'Vardiya Amiri');
  assert.ok(state.cash > 2_500 + 3 * entryJob.dailyWage);

  // First-shop grant reduces starter Kafe cost to ₺20.000
  const kafeBp = getBlueprintById('kafe')!;
  const effectiveFirstKafeCost = getEffectiveEstablishmentCost(
    kafeBp,
    { landMultiplier: 1.2 },
    state.businesses.length
  );
  assert.equal(effectiveFirstKafeCost, FIRST_SHOP_ENTRY_COST);

  // Once cash reaches ₺20.000, player can open their first Kafe and transitions out of pure Çalışan status
  state = { ...state, cash: FIRST_SHOP_ENTRY_COST };
  const pin = {
    ...resolvePinLocation(41.0422, 29.0067, 34),
    isWithinTurkey: true,
    landStatus: 'valid' as const,
  };
  const bought = purchaseBusiness(state, 'kafe', pin, 'İlk Kafe', { id: 'g1', name: 'Deniz' }, [], 25_000);
  assert.equal(bought.ok, true);
  assert.equal(bought.state.businesses.length, 1);
  assert.equal(bought.state.cash, 0);
  assert.notEqual(getCareerStatusBadgeLabel(bought.state), 'Çalışan');
});

test('v1.8.0 81-province unlocking enforces level + license fee and unlocks city cleanly', () => {
  let state = createInitialEmpireState(30_000, 32); // Isparta unlocked, 80 locked
  const unlocked = getUnlockedCityPlates(state);
  const istReq = getProvinceUnlockRequirement(34, unlocked); // İstanbul (metropolis)
  const burdurReq = getProvinceUnlockRequirement(15, unlocked); // Burdur (smaller province)
  assert.ok(istReq.licenseCost > burdurReq.licenseCost);
  assert.ok(istReq.requiredLevel >= burdurReq.requiredLevel);

  // Fails if cash or level is insufficient
  const failTooLow = unlockProvinceLicense(state, 34, 1, 30_100);
  assert.equal(failTooLow.ok, false);

  // Succeeds when level & cash meet requirement
  state = { ...state, cash: istReq.licenseCost + 50_000 };
  const okUnlock = unlockProvinceLicense(state, 34, istReq.requiredLevel, 30_200);
  assert.equal(okUnlock.ok, true);
  assert.equal(isProvinceUnlocked(okUnlock.state, 34), true);
  assert.equal(okUnlock.state.cash, 50_000);
  assert.equal(getUnlockedCityPlates(okUnlock.state).length, 2);
});

test('v1.8.0 Vector SVG Turkey map generates valid clipped polygons for all 81 provinces and real districts', () => {
  const outline = getTurkeyOutlinePathD();
  assert.ok(outline.startsWith('M') && outline.endsWith('Z'));

  const shapes = getAllProvinceVectorShapes();
  assert.equal(shapes.length, 81);
  const plates = new Set<number>();
  for (const s of shapes) {
    plates.add(s.plate);
    assert.ok(s.polygon.length >= 3, `Province ${s.plate} (${s.name}) must have >= 3 polygon vertices`);
    assert.ok(s.pathD.startsWith('M') && s.pathD.endsWith('Z'));
    assert.ok(s.labelX >= 0 && s.labelX <= SVG_MAP_WIDTH);
    assert.ok(s.labelY >= 0 && s.labelY <= SVG_MAP_HEIGHT);
  }
  assert.equal(plates.size, 81, 'All 81 distinct plates 1..81 must exist');

  // Check real district subdivision for İstanbul (34), Ankara (6), Isparta (32)
  for (const plate of [34, 6, 32]) {
    const prov = getProvinceByPlate(plate);
    const districts = getProvinceDistrictShapes(plate);
    assert.equal(districts.length, prov.districts.length);
    for (const d of districts) {
      assert.ok(d.polygon.length >= 3, `District ${d.name} in ${prov.name} must have >= 3 vertices`);
      assert.ok(d.pathD.startsWith('M') && d.pathD.endsWith('Z'));
    }
  }

  // Projection round-trip accuracy
  const istShape = getProvinceVectorShape(34);
  assert.equal(istShape.plate, 34);
  const ist = getProvinceByPlate(34);
  const projected = projectLatLngToSvg(ist.lat, ist.lng);
  const back = svgPointToLatLng(projected.x, projected.y);
  assert.ok(Math.abs(back.lat - ist.lat) < 0.05);
  assert.ok(Math.abs(back.lng - ist.lng) < 0.05);
});

test('v1.8.0 Guest mode and seamless Guest -> Permanent Account upgrade preserve exact player UUID', async () => {
  const guestRes = createGuestProfile('Ege Yılmaz', false);
  assert.equal(guestRes.ok, true);
  assert.ok(guestRes.user);
  const guest = guestRes.user;
  assert.equal(guest.provider, 'guest');
  assert.equal(guest.name, 'Ege Yılmaz');
  assert.ok(guest.id.length >= 16);

  const adapter = makeInMemoryAdapter();
  const upgraded = await upgradeGuestToAccountWithAdapter(
    guest,
    {
      username: 'ege_patron',
      password: 'Password123',
      displayName: 'Ege Yılmaz Holding',
    },
    adapter,
    false
  );

  assert.equal(upgraded.ok, true);
  assert.ok(upgraded.user);
  assert.equal(upgraded.user.provider, 'account');
  assert.equal(
    upgraded.user.id,
    guest.id,
    'Upgraded account MUST retain the exact guest UUID so progress & Supabase records stay intact'
  );
  assert.equal(upgraded.user.username, 'ege_patron');
  assert.equal(getCareerRankDef(createInitialCareerState().rankId).id, 'barista_kasiyer');
});

test('v1.8.0 Employee Genel Bakış summary computes ₺2.500 capital, ₺20.000 goal remaining, live shift clock, and career progress', () => {
  const baseState = createInitialEmpireState(1_700_000_000_000, 32);
  // Default clock is 09:00 (540 min), within Barista 08:00 - 16:00 shift window
  const initial = computeEmployeeOverviewSummary(baseState);
  assert.equal(initial.currentCash, 2_500);
  assert.equal(initial.firstShopTarget, 20_000);
  assert.equal(initial.firstShopRemaining, 17_500);
  assert.equal(initial.firstShopProgressPct, 13);
  assert.equal(initial.canOpenFirstShop, false);
  assert.equal(initial.currentRank.id, 'barista_kasiyer');
  assert.equal(initial.nextRank?.id, 'vardiya_amiri');
  assert.equal(initial.shiftsToNextRank, 3);
  assert.equal(initial.rankProgressPct, 0);
  assert.equal(initial.currentClockLabel, '09:00');
  assert.equal(initial.isWithinShiftWindow, true);
  assert.ok(initial.shiftWindowProgressPct > 0 && initial.shiftWindowProgressPct < 100);
  assert.ok(initial.estimatedShiftsToGoal >= 1);

  // After completing 1 shift + tips and reaching >= ₺20.000
  const afterShift = completeCareerShift(baseState, initial.recommendedJob, 450, 1_700_000_050_000);
  const midSummary = computeEmployeeOverviewSummary(afterShift.state);
  assert.equal(midSummary.shiftsCompleted, 1);
  assert.equal(midSummary.totalTipsEarned, 450);
  assert.ok(midSummary.rankProgressPct > 0);
  assert.ok(midSummary.firstShopRemaining < 17_500);

  const readyState = { ...afterShift.state, cash: 22_000 };
  const readySummary = computeEmployeeOverviewSummary(readyState);
  assert.equal(readySummary.firstShopRemaining, 0);
  assert.equal(readySummary.firstShopProgressPct, 100);
  assert.equal(readySummary.canOpenFirstShop, true);
  assert.equal(readySummary.estimatedShiftsToGoal, 0);
});

test('v1.8.0 Official 81-province & 973-district vector atlas includes complete Isparta (13), Istanbul (39), Ankara (25), Izmir (30), Hakkari (5) boundaries and realistic per-district job/investment potential', () => {
  assert.equal(getTotalOfficialDistrictCount(), 973);

  let countedDistricts = 0;
  for (let plate = 1; plate <= 81; plate += 1) {
    const prov = getProvinceByPlate(plate);
    const districts = getProvinceDistrictShapes(plate);
    assert.ok(districts.length >= 3, `${prov.name} (${plate}) must have >= 3 official districts`);
    assert.equal(districts.length, prov.districts.length);
    countedDistricts += districts.length;

    for (const d of districts) {
      assert.ok(d.pathD.startsWith('M') && d.pathD.endsWith('Z'), `${d.name} pathD must be valid`);
      assert.ok(d.polygon.length >= 3, `${d.name} polygon must have >= 3 points`);
      assert.ok(d.investmentScore >= 38 && d.investmentScore <= 99);
      assert.ok(['A+', 'A', 'B+', 'B', 'C+'].includes(d.investmentGrade));
      assert.ok(d.jobCount >= 3 && d.jobCount <= 12);
      assert.ok(d.avgDailyWage >= 2000);
      assert.ok(d.recommendedSectors.length >= 2);
      assert.ok(d.summaryNote.length > 10);
    }
  }
  assert.equal(countedDistricts, 973);

  // Verify Isparta (32) has all 13 official districts with distinct economic archetypes
  const ispartaDistricts = getProvinceDistrictShapes(32);
  assert.equal(ispartaDistricts.length, 13);
  const ispartaNames = new Set(ispartaDistricts.map((d) => d.name));
  for (const expected of [
    'Merkez',
    'Aksu',
    'Atabey',
    'Eğirdir',
    'Gelendost',
    'Gönen',
    'Keçiborlu',
    'Senirkent',
    'Sütçüler',
    'Şarkikaraağaç',
    'Uluborlu',
    'Yalvaç',
    'Yenişarbademli',
  ]) {
    assert.ok(ispartaNames.has(expected), `Isparta must include official district ${expected}`);
  }

  const ispartaMerkez = getDistrictProfile(32, 'Merkez')!;
  const ispartaEgirdir = getDistrictProfile(32, 'Eğirdir')!;
  const ispartaSutculer = getDistrictProfile(32, 'Sütçüler')!;
  assert.equal(ispartaMerkez.districtType, 'merkez');
  assert.equal(ispartaEgirdir.districtType, 'turizm');
  assert.ok(ispartaEgirdir.tourismPotential > ispartaSutculer.tourismPotential);
  assert.ok(ispartaMerkez.investmentScore > ispartaSutculer.investmentScore);

  // Verify major metropolitan & eastern provinces exact official counts
  assert.equal(getProvinceDistrictShapes(34).length, 39); // İstanbul
  assert.equal(getProvinceDistrictShapes(6).length, 25);  // Ankara
  assert.equal(getProvinceDistrictShapes(35).length, 30); // İzmir
  assert.equal(getProvinceDistrictShapes(7).length, 19);  // Antalya
  assert.equal(getProvinceDistrictShapes(42).length, 31); // Konya
  assert.equal(getProvinceDistrictShapes(30).length, 5);  // Hakkari (incl. Derecik)
  assert.ok(getProvinceDistrictShapes(30).some((d) => d.name === 'Derecik'));

  // Verify district-calibrated job listings reflect district economic differences
  const merkezJobs = generateCityJobListings(32, 'Merkez');
  const sutculerJobs = generateCityJobListings(32, 'Sütçüler');
  const egirdirJobs = generateCityJobListings(32, 'Eğirdir');
  assert.ok(merkezJobs[0].dailyWage > sutculerJobs[0].dailyWage);
  assert.ok(egirdirJobs[0].tipRange[1] >= sutculerJobs[0].tipRange[1]);

  // Verify resolvePinLocation maps Eğirdir coordinates directly to Eğirdir
  const egirdirPin = resolvePinLocation(ispartaEgirdir.lat, ispartaEgirdir.lng, 32);
  assert.equal(egirdirPin.cityPlate, 32);
  assert.equal(egirdirPin.districtName, 'Eğirdir');
});

test('v1.8.0 Interactive shift system enforces 4-shift daily limit, resets next day, scores performance, and logs to accountLedger', () => {
  assert.equal(DAILY_SHIFT_LIMIT, 4);

  // Every job category exposes 4 distinct interactive actions
  for (const cat of ['kafe_restoran', 'magaza', 'ofis', 'otel_turizm'] as const) {
    const actions = getShiftActionsForCategory(cat);
    assert.equal(actions.length, 4);
    assert.equal(new Set(actions.map((a) => a.id)).size, 4);
  }

  // Performance multiplier scales with accuracy & combo and stays clamped within [0.70, 1.45]
  const perfectPerf = calculateShiftPerformanceMultiplier(8, 0, 8);
  const weakPerf = calculateShiftPerformanceMultiplier(2, 6, 1);
  assert.ok(perfectPerf >= 1.25 && perfectPerf <= 1.45, `Perfect perf ${perfectPerf} out of expected high band`);
  assert.ok(weakPerf >= 0.7 && weakPerf < 1.0, `Weak perf ${weakPerf} should penalize below 1.0`);

  let state = createInitialEmpireState(1_700_000_000_000, 32);
  const job = generateCityJobListings(32, 'Merkez')[0];
  assert.equal(getDailyShiftStatus(state).shiftsRemainingToday, 4);
  assert.equal(canStartShiftToday(state), true);

  // Complete 4 shifts on Day 1
  for (let i = 0; i < 4; i += 1) {
    const res = completeCareerShift(state, job, 200, 1_700_000_010_000 + i * 5000, perfectPerf);
    assert.equal(res.limitReached, undefined);
    assert.equal(res.dailyShiftStatus.shiftsUsedToday, i + 1);
    assert.equal(res.dailyShiftStatus.shiftsRemainingToday, 3 - i);
    state = res.state;
  }

  assert.equal(canStartShiftToday(state), false);
  assert.equal(getDailyShiftStatus(state).shiftsRemainingToday, 0);

  // Ledger must include wage + tip entries
  assert.ok(state.accountLedger?.some((tx) => tx.category === 'vardiya'));
  assert.ok(state.accountLedger?.some((tx) => tx.category === 'bahsis'));

  // 5th shift on the same day must be blocked cleanly without changing cash
  const cashBeforeBlocked = state.cash;
  const blocked = completeCareerShift(state, job, 300, 1_700_000_050_000, 1.2);
  assert.equal(blocked.limitReached, true);
  assert.equal(blocked.wagePaid, 0);
  assert.equal(blocked.state.cash, cashBeforeBlocked);

  // Advance gameMinutes by 1 full day (+1440 min) -> daily limit resets to 4!
  const nextDayState = { ...state, gameMinutes: state.gameMinutes + 1440 };
  const nextDayStatus = getDailyShiftStatus(nextDayState);
  assert.equal(nextDayStatus.shiftsUsedToday, 0);
  assert.equal(nextDayStatus.shiftsRemainingToday, 4);
  assert.equal(nextDayStatus.canStartShift, true);

  const day2Shift = completeCareerShift(nextDayState, job, 150, 1_700_000_090_000, 1.1);
  assert.equal(day2Shift.limitReached, undefined);
  assert.equal(day2Shift.dailyShiftStatus.shiftsUsedToday, 1);
  assert.equal(day2Shift.dailyShiftStatus.shiftsRemainingToday, 3);
});



