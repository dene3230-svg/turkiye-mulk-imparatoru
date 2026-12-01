import type {
  BusinessBlueprint,
  CareerRankId,
  CareerState,
  EmpireState,
  JobCategoryId,
  JobListing,
  PinLocationInfo,
  ProvinceUnlockRequirement,
} from '../types/game';
import { FIRST_SHOP_ENTRY_COST } from './catalog';
import { getProvinceByPlate } from './provinces81';
import { getCharacterTraitModifiers } from './characterEngine';
import { getDistrictProfile, getProvinceDistrictShapes } from './turkeyVectorGeo';
import { appendAccountTransaction, getGameDayFromMinutes } from './accountLedger';

export const DAILY_SHIFT_LIMIT = 4;

export interface DailyShiftStatus {
  currentDay: number;
  shiftsUsedToday: number;
  shiftsRemainingToday: number;
  dailyLimit: number;
  canStartShift: boolean;
}

export interface ShiftMiniGameAction {
  id: string;
  label: string;
  shortHint: string;
  accentHex: string;
  emoji: string;
}

const CATEGORY_SHIFT_ACTIONS: Record<JobCategoryId, ShiftMiniGameAction[]> = {
  kafe_restoran: [
    { id: 'espresso', label: 'Espresso Çek', shortHint: 'Sıcak kahve', accentHex: '#F59E0B', emoji: '☕' },
    { id: 'latte', label: 'Sütlü Latte', shortHint: 'Köpüklü fincan', accentHex: '#38BDF8', emoji: '🥛' },
    { id: 'kruvasan', label: 'Taze Kruvasan', shortHint: 'Fırın servisi', accentHex: '#34D399', emoji: '🥐' },
    { id: 'hesap', label: 'Hesabı Kapat', shortHint: 'Hızlı ödeme', accentHex: '#A78BFA', emoji: '🧾' },
  ],
  magaza: [
    { id: 'barkod', label: 'Barkod Okut', shortHint: 'Kasa tarama', accentHex: '#38BDF8', emoji: '📦' },
    { id: 'pos', label: 'Kart Çek', shortHint: 'Temassız POS', accentHex: '#34D399', emoji: '💳' },
    { id: 'paket', label: 'Hediye Paketle', shortHint: 'Özenli poşet', accentHex: '#F59E0B', emoji: '🛍️' },
    { id: 'stok', label: 'Reyon Yenile', shortHint: 'Ürün kontrolü', accentHex: '#FB7185', emoji: '🏷️' },
  ],
  ofis: [
    { id: 'rapor', label: 'Rapor Hazırla', shortHint: 'Mali tablo', accentHex: '#38BDF8', emoji: '📊' },
    { id: 'onay', label: 'Evrak Onayla', shortHint: 'İmza & mühür', accentHex: '#34D399', emoji: '📑' },
    { id: 'toplanti', label: 'Randevu Planla', shortHint: 'Takvim ayarı', accentHex: '#F59E0B', emoji: '📅' },
    { id: 'arsiv', label: 'Dosya Arşivle', shortHint: 'Dijital kayıt', accentHex: '#A78BFA', emoji: '🗂️' },
  ],
  otel_turizm: [
    { id: 'checkin', label: 'Check-In Yap', shortHint: 'Misafir kaydı', accentHex: '#38BDF8', emoji: '🛎️' },
    { id: 'anahtar', label: 'Oda Kartı Ver', shortHint: 'VIP teslim', accentHex: '#F59E0B', emoji: '🔑' },
    { id: 'servis', label: 'Oda Servisi', shortHint: 'İkram tepsisi', accentHex: '#34D399', emoji: '🍽️' },
    { id: 'transfer', label: 'Transfer Ayarla', shortHint: 'Havalimanı', accentHex: '#A78BFA', emoji: '🚐' },
  ],
};

export function getShiftActionsForCategory(category: JobCategoryId): ShiftMiniGameAction[] {
  return CATEGORY_SHIFT_ACTIONS[category] ?? CATEGORY_SHIFT_ACTIONS.kafe_restoran;
}

export function calculateShiftPerformanceMultiplier(
  correctCount: number,
  mistakeCount: number,
  maxCombo: number
): number {
  const total = Math.max(1, correctCount + mistakeCount);
  const accuracy = correctCount / total;
  const comboBonus = Math.min(0.25, Math.max(0, maxCombo - 1) * 0.045);
  const volumeBonus = Math.min(0.18, Math.max(0, correctCount - 4) * 0.025);
  const raw = 0.72 + accuracy * 0.35 + comboBonus + volumeBonus - mistakeCount * 0.04;
  return Number(Math.max(0.7, Math.min(1.45, raw)).toFixed(2));
}

export function getDailyShiftStatus(
  state: Pick<EmpireState, 'career' | 'gameMinutes'>
): DailyShiftStatus {
  const currentDay = getGameDayFromMinutes(state.gameMinutes);
  const career = state.career;
  const isSameDay = career?.lastShiftDay === currentDay;
  const shiftsUsedToday = isSameDay ? Math.max(0, career?.shiftsToday ?? 0) : 0;
  const shiftsRemainingToday = Math.max(0, DAILY_SHIFT_LIMIT - shiftsUsedToday);
  return {
    currentDay,
    shiftsUsedToday,
    shiftsRemainingToday,
    dailyLimit: DAILY_SHIFT_LIMIT,
    canStartShift: shiftsRemainingToday > 0,
  };
}

export function canStartShiftToday(
  state: Pick<EmpireState, 'career' | 'gameMinutes'>
): boolean {
  return getDailyShiftStatus(state).canStartShift;
}

export interface CareerRankDef {
  id: CareerRankId;
  index: number;
  title: string;
  shortTitle: string;
  minShifts: number;
  wageMultiplier: number;
  tipMultiplier: number;
  promotionBonusCash: number;
  description: string;
}

export const CAREER_RANKS: CareerRankDef[] = [
  {
    id: 'barista_kasiyer',
    index: 0,
    title: 'Barista / Kasiyer',
    shortTitle: 'Çalışan',
    minShifts: 0,
    wageMultiplier: 1.0,
    tipMultiplier: 1.0,
    promotionBonusCash: 0,
    description: 'Vardiyalı işlerde tecrübe kazan, bahşiş topla ve ilk sermayeni biriktir.',
  },
  {
    id: 'vardiya_amiri',
    index: 1,
    title: 'Vardiya Amiri',
    shortTitle: 'Vardiya Amiri',
    minShifts: 3,
    wageMultiplier: 1.45,
    tipMultiplier: 1.35,
    promotionBonusCash: 5_000,
    description: 'Ekip koordinasyonu ile +%45 vardiya maaşı ve +%35 daha yüksek bahşiş kazan.',
  },
  {
    id: 'sube_muduru',
    index: 2,
    title: 'Şube Müdürü',
    shortTitle: 'Şube Müdürü',
    minShifts: 8,
    wageMultiplier: 2.1,
    tipMultiplier: 1.75,
    promotionBonusCash: 15_000,
    description: 'Yönetici maaşıyla hızla sermaye biriktir ve kendi dükkânını açmaya hazırlan.',
  },
];

export const JOB_CATEGORIES: Array<{ id: JobCategoryId | 'all'; label: string }> = [
  { id: 'all', label: 'Tümü' },
  { id: 'kafe_restoran', label: 'Kafe & Restoran' },
  { id: 'magaza', label: 'Mağaza' },
  { id: 'ofis', label: 'Ofis & Finans' },
  { id: 'otel_turizm', label: 'Otel & Turizm' },
];

export function createInitialCareerState(): CareerState {
  return {
    rankId: 'barista_kasiyer',
    shiftsCompleted: 0,
    careerXp: 0,
    totalWagesEarned: 0,
    totalTipsEarned: 0,
    activeJobId: null,
    activeJobCityPlate: null,
    activeJobDistrict: null,
    shiftsToday: 0,
    lastShiftDay: 1,
  };
}

export function getCareerRankDef(rankId: CareerRankId): CareerRankDef {
  return CAREER_RANKS.find((r) => r.id === rankId) ?? CAREER_RANKS[0];
}

export function resolveCareerRankByShifts(shiftsCompleted: number): CareerRankDef {
  let current = CAREER_RANKS[0];
  for (const rank of CAREER_RANKS) {
    if (shiftsCompleted >= rank.minShifts) {
      current = rank;
    }
  }
  return current;
}

export function getNextCareerRank(rankId: CareerRankId): CareerRankDef | null {
  const idx = CAREER_RANKS.findIndex((r) => r.id === rankId);
  if (idx < 0 || idx >= CAREER_RANKS.length - 1) return null;
  return CAREER_RANKS[idx + 1];
}

export function getCareerStatusBadgeLabel(state: EmpireState): string {
  const count = state.businesses.length;
  if (count === 0) {
    const rank = getCareerRankDef(state.career?.rankId ?? 'barista_kasiyer');
    return rank.shortTitle;
  }
  if (count <= 2) return 'İşletme Sahibi';
  if (count <= 6) return 'Bölge Lideri';
  return 'Holding Patronu';
}

interface JobTemplate {
  key: string;
  title: string;
  workplaceSuffix: string;
  category: JobCategoryId;
  categoryLabel: string;
  baseWage: number;
  tipRange: [number, number];
  xpReward: number;
  shiftHoursLabel: string;
  shiftDurationSec: number;
  requiredLevel: number;
  requiredRank?: CareerRankId;
  description: string;
  perks: string[];
}

const JOB_TEMPLATES: JobTemplate[] = [
  {
    key: 'barista',
    title: 'Barista',
    workplaceSuffix: 'Kahve Evi',
    category: 'kafe_restoran',
    categoryLabel: 'Kafe & Restoran',
    baseWage: 2_600,
    tipRange: [180, 420],
    xpReward: 45,
    shiftHoursLabel: '08:00 - 16:00',
    shiftDurationSec: 18,
    requiredLevel: 1,
    description: 'Sabah ve öğle yoğunluğunda espresso hazırlayıp sıcak servis sunarak yüksek bahşiş topla.',
    perks: ['Yüksek bahşiş kavanozu', 'Hızlı vardiya süresi', 'Tecrübesiz başlangıç'],
  },
  {
    key: 'garson',
    title: 'Servis Elemanı & Garson',
    workplaceSuffix: 'Lokanta & Bistro',
    category: 'kafe_restoran',
    categoryLabel: 'Kafe & Restoran',
    baseWage: 3_100,
    tipRange: [240, 520],
    xpReward: 55,
    shiftHoursLabel: '12:00 - 20:00',
    shiftDurationSec: 20,
    requiredLevel: 1,
    description: 'Öğle ve akşam servisinde masalara hızlı servis yaparak bahşiş gelirini katla.',
    perks: ['Masa başı bahşiş bonusu', 'Ücretsiz yemek', 'Hızlı terfi puanı'],
  },
  {
    key: 'kasiyer',
    title: 'Mağaza Kasiyeri',
    workplaceSuffix: 'Süpermarket',
    category: 'magaza',
    categoryLabel: 'Mağaza',
    baseWage: 2_900,
    tipRange: [120, 260],
    xpReward: 50,
    shiftHoursLabel: '09:00 - 17:00',
    shiftDurationSec: 18,
    requiredLevel: 1,
    description: 'Yoğun kasada barkod okutup ödeme alarak düzenli ve garantili günlük maaş kazan.',
    perks: ['Yüksek sabit maaş', 'Düzenli mesai', 'Perakende deneyimi'],
  },
  {
    key: 'satis_danismani',
    title: 'Satış Danışmanı',
    workplaceSuffix: 'Teknoloji & Moda',
    category: 'magaza',
    categoryLabel: 'Mağaza',
    baseWage: 3_900,
    tipRange: [260, 580],
    xpReward: 70,
    shiftHoursLabel: '10:00 - 19:00',
    shiftDurationSec: 21,
    requiredLevel: 1,
    requiredRank: 'vardiya_amiri',
    description: 'Müşterilere doğru ürünü önerip satış primi ve kasa bonusu elde et.',
    perks: ['Satış primi + bahşiş', '+70 Kariyer XP', 'Vardiya Amiri avantajı'],
  },
  {
    key: 'ofis_asistani',
    title: 'Ofis Operasyon Asistanı',
    workplaceSuffix: 'Ticaret Merkezi',
    category: 'ofis',
    categoryLabel: 'Ofis & Finans',
    baseWage: 4_400,
    tipRange: [220, 460],
    xpReward: 85,
    shiftHoursLabel: '09:00 - 18:00',
    shiftDurationSec: 22,
    requiredLevel: 1,
    description: 'Dosyalama, müşteri randevuları ve finans takibiyle kurumsal tecrübe ve yüksek XP kazan.',
    perks: ['Yüksek XP getirisi', 'Kurumsal prim', 'Holding yönetimi hazırlığı'],
  },
  {
    key: 'resepsiyonist',
    title: 'Ön Büro & Resepsiyonist',
    workplaceSuffix: 'Butik Otel',
    category: 'otel_turizm',
    categoryLabel: 'Otel & Turizm',
    baseWage: 4_800,
    tipRange: [340, 740],
    xpReward: 95,
    shiftHoursLabel: '08:00 - 16:00',
    shiftDurationSec: 22,
    requiredLevel: 1,
    requiredRank: 'vardiya_amiri',
    description: 'Turist ve iş misafirlerini karşıla, oda teslimlerini yönet ve yüksek bahşiş topla.',
    perks: ['Turist bahşişi', 'Yüksek sabit yevmiye', 'Prestij kazanımı'],
  },
  {
    key: 'sube_yoneticisi',
    title: 'Sözleşmeli Şube Yöneticisi',
    workplaceSuffix: 'Plaza & Zincir',
    category: 'ofis',
    categoryLabel: 'Ofis & Finans',
    baseWage: 6_800,
    tipRange: [450, 950],
    xpReward: 130,
    shiftHoursLabel: '09:00 - 18:00',
    shiftDurationSec: 24,
    requiredLevel: 2,
    requiredRank: 'sube_muduru',
    description: 'Bölgenin önde gelen şubelerinden birini yöneterek kendi işletmen için hızla sermaye biriktir.',
    perks: ['Yönetici maaşı', 'Yüksek performans primi', 'Hızlı sermaye birikimi'],
  },
];

export function generateCityJobListings(
  cityPlate: number,
  districtName?: string,
  rankId: CareerRankId = 'barista_kasiyer'
): JobListing[] {
  const prov = getProvinceByPlate(cityPlate);
  const rankDef = getCareerRankDef(rankId);
  const economicBoost = 0.9 + Math.max(0.85, prov.landMultiplier) * 0.14;

  // When no specific district is chosen, prioritize the province's top economic districts
  const rankedDistricts = getProvinceDistrictShapes(prov.plate)
    .slice()
    .sort((a, b) => (a.isCenter === b.isCenter ? b.investmentScore - a.investmentScore : a.isCenter ? -1 : 1));

  return JOB_TEMPLATES.map((tpl, idx) => {
    const resolvedDistrict =
      districtName && districtName.trim().length > 0
        ? districtName
        : rankedDistricts[idx % Math.max(1, Math.min(rankedDistricts.length, 6))]?.name ??
          prov.districts[idx % prov.districts.length] ??
          'Merkez';

    const distProfile = getDistrictProfile(prov.plate, resolvedDistrict);
    const districtDemandFactor = distProfile
      ? 0.84 + Math.min(1.6, distProfile.businessDemand) * 0.16
      : 1;
    const categoryAffinity =
      distProfile?.districtType === 'turizm' &&
      (tpl.category === 'otel_turizm' || tpl.category === 'kafe_restoran')
        ? 1.12
        : distProfile?.districtType === 'sanayi' &&
            (tpl.category === 'magaza' || tpl.category === 'ofis')
          ? 1.07
          : distProfile?.isCenter
            ? 1.05
            : 1.0;
    const tipAffinity = distProfile
      ? 0.85 + Math.min(1.6, (distProfile.footTraffic + distProfile.tourismPotential) * 0.5) * 0.2
      : 1;

    const dailyWage =
      Math.round(
        (tpl.baseWage * economicBoost * districtDemandFactor * categoryAffinity * rankDef.wageMultiplier) / 50
      ) * 50;
    const minTip = Math.round((tpl.tipRange[0] * tipAffinity * rankDef.tipMultiplier) / 10) * 10;
    const maxTip = Math.round((tpl.tipRange[1] * tipAffinity * rankDef.tipMultiplier) / 10) * 10;

    return {
      id: `job-${prov.plate}-${resolvedDistrict.toLowerCase().replace(/\s+/g, '-')}-${tpl.key}`,
      title: tpl.title,
      workplaceName: `${resolvedDistrict} ${tpl.workplaceSuffix}`,
      category: tpl.category,
      categoryLabel: tpl.categoryLabel,
      cityPlate: prov.plate,
      cityName: prov.name,
      districtName: resolvedDistrict,
      dailyWage,
      tipRange: [minTip, maxTip],
      xpReward: tpl.xpReward,
      shiftHoursLabel: tpl.shiftHoursLabel,
      shiftDurationSec: tpl.shiftDurationSec,
      requiredLevel: tpl.requiredLevel,
      requiredRank: tpl.requiredRank,
      description: tpl.description,
      perks: tpl.perks,
    };
  });
}

export function canApplyForJob(
  job: JobListing,
  playerLevel: number,
  currentRankId: CareerRankId
): { eligible: boolean; reason?: string } {
  if (playerLevel < job.requiredLevel) {
    return {
      eligible: false,
      reason: `Seviye ${job.requiredLevel} gerekli (Mevcut: Seviye ${playerLevel})`,
    };
  }
  if (job.requiredRank) {
    const currentIdx = getCareerRankDef(currentRankId).index;
    const requiredDef = getCareerRankDef(job.requiredRank);
    if (currentIdx < requiredDef.index) {
      return {
        eligible: false,
        reason: `${requiredDef.title} terfisi gerekli (${requiredDef.minShifts} vardiya)`,
      };
    }
  }
  return { eligible: true };
}

export interface ShiftCompletionOutcome {
  state: EmpireState;
  wagePaid: number;
  tipsIncluded: number;
  xpEarned: number;
  promotedTo: CareerRankDef | null;
  promotionBonus: number;
  performanceMultiplier: number;
  dailyShiftStatus: DailyShiftStatus;
  limitReached?: boolean;
}

/**
 * Pure transition when a player finishes an interactive 2D shift: pays performance-scaled shift wage
 * (+ any uncollected tips), awards XP, increments completed shifts & daily shift counter, logs ledger
 * entries, and triggers automatic promotion + promotion bonus!
 */
export function completeCareerShift(
  state: EmpireState,
  job: JobListing,
  uncollectedTips: number,
  now = Date.now(),
  performanceMultiplier = 1.0
): ShiftCompletionOutcome {
  const dailyBefore = getDailyShiftStatus(state);
  if (!dailyBefore.canStartShift) {
    return {
      state,
      wagePaid: 0,
      tipsIncluded: 0,
      xpEarned: 0,
      promotedTo: null,
      promotionBonus: 0,
      performanceMultiplier: 1,
      dailyShiftStatus: dailyBefore,
      limitReached: true,
    };
  }

  const prevCareer = state.career ?? createInitialCareerState();
  const prevRank = getCareerRankDef(prevCareer.rankId);
  const nextShifts = prevCareer.shiftsCompleted + 1;
  const nextRank = resolveCareerRankByShifts(nextShifts);
  const promotedTo = nextRank.index > prevRank.index ? nextRank : null;
  const promotionBonus = promotedTo ? promotedTo.promotionBonusCash : 0;

  const clampedPerf = Number.isFinite(performanceMultiplier)
    ? Math.max(0.7, Math.min(1.45, performanceMultiplier))
    : 1.0;

  const traitMods = getCharacterTraitModifiers(state);
  const safeWage = Math.max(
    0,
    Math.round(job.dailyWage * traitMods.shiftWageMultiplier * clampedPerf)
  );
  const adjustedPromotionBonus = Math.max(
    0,
    Math.round(promotionBonus * traitMods.shiftWageMultiplier)
  );
  const safeTips = Math.max(0, Math.round(uncollectedTips * traitMods.tipMultiplier));
  const totalCashDelta = safeWage + safeTips + adjustedPromotionBonus;
  const xpEarned = Math.max(
    10,
    Math.round(job.xpReward * traitMods.xpMultiplier * Math.max(0.9, clampedPerf))
  );

  const nextShiftsToday = dailyBefore.shiftsUsedToday + 1;
  const nextCareer: CareerState = {
    ...prevCareer,
    rankId: nextRank.id,
    shiftsCompleted: nextShifts,
    careerXp: prevCareer.careerXp + xpEarned,
    totalWagesEarned: prevCareer.totalWagesEarned + safeWage + adjustedPromotionBonus,
    totalTipsEarned: prevCareer.totalTipsEarned + safeTips,
    activeJobId: job.id,
    activeJobCityPlate: job.cityPlate,
    activeJobDistrict: job.districtName,
    lastShiftAt: now,
    shiftsToday: nextShiftsToday,
    lastShiftDay: dailyBefore.currentDay,
  };

  let runningBalance = Math.round(state.cash);
  let nextLedger = state.accountLedger;

  if (safeWage > 0) {
    runningBalance += safeWage;
    nextLedger = appendAccountTransaction(
      { accountLedger: nextLedger, gameMinutes: state.gameMinutes },
      {
        type: 'income',
        category: 'vardiya',
        title: `Vardiya Maaşı · ${job.title}`,
        detail: `${job.workplaceName} (${Math.round(clampedPerf * 100)}% performans)`,
        amount: safeWage,
        balanceAfter: runningBalance,
        timestamp: now,
      }
    );
  }

  if (safeTips > 0) {
    runningBalance += safeTips;
    nextLedger = appendAccountTransaction(
      { accountLedger: nextLedger, gameMinutes: state.gameMinutes },
      {
        type: 'income',
        category: 'bahsis',
        title: `Vardiya Bahşişi · ${job.workplaceName}`,
        detail: 'Müşteri memnuniyeti bahşişi',
        amount: safeTips,
        balanceAfter: runningBalance,
        timestamp: now + 1,
      }
    );
  }

  if (adjustedPromotionBonus > 0 && promotedTo) {
    runningBalance += adjustedPromotionBonus;
    nextLedger = appendAccountTransaction(
      { accountLedger: nextLedger, gameMinutes: state.gameMinutes },
      {
        type: 'income',
        category: 'vardiya',
        title: `Terfi İkramiyesi · ${promotedTo.title}`,
        detail: 'Kariyer terfi ödülü',
        amount: adjustedPromotionBonus,
        balanceAfter: runningBalance,
        timestamp: now + 2,
      }
    );
  }

  const nextState: EmpireState = {
    ...state,
    cash: Math.round(state.cash + totalCashDelta),
    totalEarnedLifetime: Math.round(state.totalEarnedLifetime + totalCashDelta),
    companyXp: Math.round((state.companyXp ?? 0) + xpEarned),
    career: nextCareer,
    accountLedger: nextLedger,
    lastSavedAt: now,
  };

  return {
    state: nextState,
    wagePaid: safeWage,
    tipsIncluded: safeTips,
    xpEarned,
    promotedTo,
    promotionBonus: adjustedPromotionBonus,
    performanceMultiplier: clampedPerf,
    dailyShiftStatus: getDailyShiftStatus(nextState),
  };
}

/**
 * Collects tips mid-shift immediately into player cash, career tip tally, and account ledger.
 */
export function collectShiftTip(
  state: EmpireState,
  tipAmount: number,
  now = Date.now()
): EmpireState {
  const traitMods = getCharacterTraitModifiers(state);
  const safeTip = Math.max(0, Math.round(tipAmount * traitMods.tipMultiplier));
  if (safeTip <= 0) return state;
  const prevCareer = state.career ?? createInitialCareerState();
  const nextCash = Math.round(state.cash + safeTip);
  return {
    ...state,
    cash: nextCash,
    totalEarnedLifetime: Math.round(state.totalEarnedLifetime + safeTip),
    career: {
      ...prevCareer,
      totalTipsEarned: prevCareer.totalTipsEarned + safeTip,
    },
    accountLedger: appendAccountTransaction(state, {
      type: 'income',
      category: 'bahsis',
      title: 'Bahşiş Kavanozu Tahsilatı',
      detail: 'Aktif vardiya anlık bahşiş',
      amount: safeTip,
      balanceAfter: nextCash,
      timestamp: now,
    }),
    lastSavedAt: now,
  };
}

// ============================================================================
// 81-PROVINCE UNLOCK PROGRESSION (1 STARTING PROVINCE OPEN, 80 LOCKED)
// ============================================================================

export function getUnlockedCityPlates(state: EmpireState): number[] {
  const set = new Set<number>();
  if (Array.isArray(state.unlockedCityPlates)) {
    for (const p of state.unlockedCityPlates) {
      if (Number.isInteger(p) && p >= 1 && p <= 81) set.add(p);
    }
  }
  if (state.hq?.cityPlate) {
    set.add(state.hq.cityPlate);
  }
  for (const b of state.businesses) {
    if (b.cityPlate >= 1 && b.cityPlate <= 81) set.add(b.cityPlate);
  }
  if (set.size === 0) set.add(34);
  return Array.from(set).sort((a, b) => a - b);
}

export function isProvinceUnlocked(state: EmpireState, plate: number): boolean {
  return getUnlockedCityPlates(state).includes(plate);
}

export function getProvinceUnlockRequirement(
  plate: number,
  unlockedPlates: number[]
): ProvinceUnlockRequirement {
  const prov = getProvinceByPlate(plate);
  const alreadyUnlocked = unlockedPlates.includes(plate);

  // Economic tier determines level requirement & license cost
  const economicScore = prov.landMultiplier * 0.5 + prov.business * 0.3 + prov.tourism * 0.2;
  let requiredLevel = 1;
  let baseLicense = 35_000;

  if (plate === 34 || economicScore >= 1.42) {
    requiredLevel = 3;
    baseLicense = 450_000;
  } else if (plate === 6 || plate === 35 || plate === 7 || economicScore >= 1.25) {
    requiredLevel = 2;
    baseLicense = 220_000;
  } else if (economicScore >= 1.12) {
    requiredLevel = 1;
    baseLicense = 95_000;
  } else {
    requiredLevel = 1;
    baseLicense = 45_000;
  }

  // Gentle expansion scaling per already unlocked city beyond the first
  const expansionScale = 1 + Math.max(0, unlockedPlates.length - 1) * 0.08;
  const licenseCost = Math.round((baseLicense * expansionScale) / 5_000) * 5_000;

  return {
    plate: prov.plate,
    cityName: prov.name,
    region: prov.region,
    requiredLevel,
    licenseCost,
    alreadyUnlocked,
  };
}

export function unlockProvinceLicense(
  state: EmpireState,
  plate: number,
  playerLevel: number,
  now = Date.now()
): { ok: boolean; error?: string; state: EmpireState; costPaid: number } {
  const unlocked = getUnlockedCityPlates(state);
  if (unlocked.includes(plate)) {
    return { ok: true, state, costPaid: 0 };
  }

  const req = getProvinceUnlockRequirement(plate, unlocked);
  if (playerLevel < req.requiredLevel) {
    return {
      ok: false,
      error: `${req.cityName} il lisansını açmak için en az Seviye ${req.requiredLevel} olmalısınız.`,
      state,
      costPaid: 0,
    };
  }
  if (state.cash < req.licenseCost) {
    return {
      ok: false,
      error: `Yetersiz kasa! ${req.cityName} ticari il lisansı için ₺${req.licenseCost.toLocaleString('tr-TR')} gerekli.`,
      state,
      costPaid: 0,
    };
  }

  const traitMods = getCharacterTraitModifiers(state);
  return {
    ok: true,
    costPaid: req.licenseCost,
    state: {
      ...state,
      cash: Math.round(state.cash - req.licenseCost),
      unlockedCityPlates: [...unlocked, plate].sort((a, b) => a - b),
      companyXp: Math.round((state.companyXp ?? 0) + Math.round(120 * traitMods.xpMultiplier)),
      lastSavedAt: now,
    },
  };
}

// ============================================================================
// FIRST SHOP MICRO-ENTREPRENEUR GRANT (₺2.500 -> SHIFTS -> ₺20.000 FIRST CAFE)
// ============================================================================

export function isEligibleForFirstShopGrant(
  ownBusinessCount: number,
  blueprintId: string
): boolean {
  return ownBusinessCount === 0 && blueprintId === 'kafe';
}

export function getEffectiveEstablishmentCost(
  blueprint: BusinessBlueprint,
  location: Pick<PinLocationInfo, 'landMultiplier'>,
  ownBusinessCount: number,
  rentDiscountRate = 0
): number {
  const safeDiscount = Math.max(0, Math.min(0.35, rentDiscountRate));
  if (isEligibleForFirstShopGrant(ownBusinessCount, blueprint.id)) {
    return Math.round((FIRST_SHOP_ENTRY_COST * (1 - safeDiscount)) / 500) * 500;
  }
  const base = Math.round((blueprint.baseCost * location.landMultiplier) / 1000) * 1000;
  return Math.round((base * (1 - safeDiscount)) / 1000) * 1000;
}

// ============================================================================
// EMPLOYEE OVERVIEW SUMMARY (GENEL BAKIŞ — ÇALIŞAN STATÜSÜ)
// ============================================================================

export interface EmployeeOverviewSummary {
  currentCash: number;
  firstShopTarget: number;
  firstShopRemaining: number;
  firstShopProgressPct: number;
  canOpenFirstShop: boolean;
  currentRank: CareerRankDef;
  nextRank: CareerRankDef | null;
  shiftsCompleted: number;
  shiftsToNextRank: number;
  rankProgressPct: number;
  totalTipsEarned: number;
  totalWagesEarned: number;
  totalCareerEarnings: number;
  careerXp: number;
  cityName: string;
  recommendedJob: JobListing;
  estimatedShiftWage: number;
  estimatedTipMin: number;
  estimatedTipMax: number;
  estimatedShiftsToGoal: number;
  currentClockLabel: string;
  shiftWindowLabel: string;
  isWithinShiftWindow: boolean;
  shiftWindowProgressPct: number;
  shiftTimeRemainingLabel: string;
  dailyShiftStatus: DailyShiftStatus;
}

function parseShiftHoursRange(label: string): { startMin: number; endMin: number } {
  const match = label.match(/(\d{1,2}):(\d{2})\s*-\s*(\d{1,2}):(\d{2})/);
  if (!match) return { startMin: 8 * 60, endMin: 16 * 60 };
  const startMin = Number(match[1]) * 60 + Number(match[2]);
  const endMin = Number(match[3]) * 60 + Number(match[4]);
  return {
    startMin,
    endMin: endMin > startMin ? endMin : startMin + 8 * 60,
  };
}

/**
 * Pure selector computing all Employee ("Çalışan") Overview KPIs, career progression,
 * live workday shift clock tracking, tip telemetry, and ₺20.000 first-shop milestone remaining.
 */
export function computeEmployeeOverviewSummary(state: EmpireState): EmployeeOverviewSummary {
  const career = state.career ?? createInitialCareerState();
  const currentRank = getCareerRankDef(career.rankId);
  const nextRank = getNextCareerRank(career.rankId);
  const traitMods = getCharacterTraitModifiers(state);

  const currentCash = Math.round(state.cash);
  const firstShopTarget = FIRST_SHOP_ENTRY_COST;
  const firstShopRemaining = Math.max(0, firstShopTarget - currentCash);
  const firstShopProgressPct = Math.max(
    0,
    Math.min(100, Math.round((Math.max(0, currentCash) / firstShopTarget) * 100))
  );
  const canOpenFirstShop = currentCash >= firstShopTarget;

  let rankProgressPct = 100;
  let shiftsToNextRank = 0;
  if (nextRank) {
    const span = Math.max(1, nextRank.minShifts - currentRank.minShifts);
    const doneInTier = Math.max(0, career.shiftsCompleted - currentRank.minShifts);
    rankProgressPct = Math.max(0, Math.min(100, Math.round((doneInTier / span) * 100)));
    shiftsToNextRank = Math.max(0, nextRank.minShifts - career.shiftsCompleted);
  }

  const unlocked = getUnlockedCityPlates(state);
  const cityPlate =
    career.activeJobCityPlate && unlocked.includes(career.activeJobCityPlate)
      ? career.activeJobCityPlate
      : state.hq?.cityPlate ?? unlocked[0] ?? 34;
  const prov = getProvinceByPlate(cityPlate);
  const listings = generateCityJobListings(
    cityPlate,
    career.activeJobDistrict || undefined,
    career.rankId
  );
  const recommendedJob =
    (career.activeJobId ? listings.find((j) => j.id === career.activeJobId) : undefined) ??
    listings[0];

  const estimatedShiftWage = Math.round(
    recommendedJob.dailyWage * traitMods.shiftWageMultiplier
  );
  const estimatedTipMin = Math.round(recommendedJob.tipRange[0] * traitMods.tipMultiplier);
  const estimatedTipMax = Math.round(recommendedJob.tipRange[1] * traitMods.tipMultiplier);
  const expectedPerShiftTotal = Math.max(
    500,
    estimatedShiftWage + Math.round((estimatedTipMin + estimatedTipMax) * 1.5)
  );
  const estimatedShiftsToGoal =
    firstShopRemaining === 0 ? 0 : Math.max(1, Math.ceil(firstShopRemaining / expectedPerShiftTotal));

  // Live workday shift clock derived directly from gameMinutes
  const rawMin = Number.isFinite(state.gameMinutes) ? Math.floor(state.gameMinutes) : 540;
  const minuteOfDay = ((rawMin % 1440) + 1440) % 1440;
  const hh = String(Math.floor(minuteOfDay / 60)).padStart(2, '0');
  const mm = String(minuteOfDay % 60).padStart(2, '0');
  const currentClockLabel = `${hh}:${mm}`;

  const { startMin, endMin } = parseShiftHoursRange(recommendedJob.shiftHoursLabel);
  const shiftLengthMin = Math.max(60, endMin - startMin);
  const isWithinShiftWindow = minuteOfDay >= startMin && minuteOfDay < endMin;

  let shiftWindowProgressPct = 0;
  let shiftTimeRemainingLabel = `${recommendedJob.shiftDurationSec} sn vardiya hazır`;
  if (isWithinShiftWindow) {
    const elapsedMin = minuteOfDay - startMin;
    const remainingMin = Math.max(0, endMin - minuteOfDay);
    shiftWindowProgressPct = Math.max(
      2,
      Math.min(100, Math.round((elapsedMin / shiftLengthMin) * 100))
    );
    const remH = Math.floor(remainingMin / 60);
    const remM = remainingMin % 60;
    shiftTimeRemainingLabel =
      remH > 0 ? `Vardiya diliminde · ${remH}s ${remM}dk` : `Vardiya bitimine ${remM}dk`;
  } else if (minuteOfDay < startMin) {
    const untilMin = startMin - minuteOfDay;
    const uh = Math.floor(untilMin / 60);
    const um = untilMin % 60;
    shiftTimeRemainingLabel =
      uh > 0 ? `Sonraki mesaiye ${uh}s ${um}dk` : `Sonraki mesaiye ${um}dk`;
  } else {
    shiftWindowProgressPct = 100;
    shiftTimeRemainingLabel = `Gece vardiyası · ${recommendedJob.shiftDurationSec} sn hazır`;
  }

  return {
    currentCash,
    firstShopTarget,
    firstShopRemaining,
    firstShopProgressPct,
    canOpenFirstShop,
    currentRank,
    nextRank,
    shiftsCompleted: career.shiftsCompleted,
    shiftsToNextRank,
    rankProgressPct,
    totalTipsEarned: career.totalTipsEarned,
    totalWagesEarned: career.totalWagesEarned,
    totalCareerEarnings: career.totalWagesEarned + career.totalTipsEarned,
    careerXp: career.careerXp,
    cityName: prov.name,
    recommendedJob,
    estimatedShiftWage,
    estimatedTipMin,
    estimatedTipMax,
    estimatedShiftsToGoal,
    currentClockLabel,
    shiftWindowLabel: recommendedJob.shiftHoursLabel,
    isWithinShiftWindow,
    shiftWindowProgressPct,
    shiftTimeRemainingLabel,
    dailyShiftStatus: getDailyShiftStatus(state),
  };
}

