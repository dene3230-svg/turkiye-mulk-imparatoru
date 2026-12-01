import type {
  EmpireState,
  OfficeBenefits,
  OfficeEquipmentDef,
  OfficeEquipmentId,
  OfficeTierDef,
  OfficeTierId,
  OfficeUpgradeDef,
  OwnedBusiness,
  PersonalAssetCategoryId,
  PersonalAssetDef,
  ServiceQualityReport,
  StaffRole,
} from '../types/game';
import { appendAccountTransaction } from './accountLedger';
import { getBranchStaffSlots, resolveBusinessAutomation } from './hrEngine';

export const OFFICE_TIERS: OfficeTierDef[] = [
  {
    id: 'home_office',
    level: 1,
    name: 'Home Ofis / Küçük Büro',
    subtitle: 'Başlangıç Çalışma Alanı',
    description:
      'Girişimcilik yolculuğunun ilk durağı. Mütevazı bir masa ve temel ekipmanlarla işlerinizi yönetirsiniz.',
    cost: 0,
    minBrandRecognition: 0,
    basePrestige: 10,
    supplyDiscountRate: 0,
    loanInterestDiscount: 0,
    maxHireableExecutive: 'sube_muduru',
    accentColor: '#64748B',
  },
  {
    id: 'plaza_floor',
    level: 2,
    name: 'Plaza Katı',
    subtitle: 'Kurumsal İş Merkezi',
    description:
      'Şehir merkezinde cam cepheli profesyonel ofis katı. Bankalar ve tedarikçiler firmanızı ciddiye almaya başlar.',
    cost: 4_500_000,
    minBrandRecognition: 12,
    basePrestige: 32,
    supplyDiscountRate: 0.04,
    loanInterestDiscount: 0.01,
    maxHireableExecutive: 'bolge_sorumlusu',
    accentColor: '#0284C7',
  },
  {
    id: 'bosphorus_suite',
    level: 3,
    name: 'Boğaz Manzaralı Yönetici Ofisi',
    subtitle: 'Üst Düzey Prestij Merkezi',
    description:
      'Boğaz panoramalı özel yönetici katı. Üst düzey Genel Müdür adayları ve kurumsal kredi avantajları açılır.',
    cost: 35_000_000,
    minBrandRecognition: 35,
    basePrestige: 56,
    supplyDiscountRate: 0.08,
    loanInterestDiscount: 0.022,
    maxHireableExecutive: 'genel_mudur',
    accentColor: '#D97706',
  },
  {
    id: 'holding_tower',
    level: 4,
    name: 'Holding Gökdeleni',
    subtitle: 'Türkiye Genel Merkezi',
    description:
      'Finans merkezinde kendi holding kuleniz. Toptancılarda maksimum ıskonto, en düşük banka faizi ve CEO atama prestiji sağlar.',
    cost: 2_500_000_000,
    minBrandRecognition: 62,
    basePrestige: 76,
    supplyDiscountRate: 0.11,
    loanInterestDiscount: 0.035,
    maxHireableExecutive: 'ceo',
    accentColor: '#7C3AED',
  },
];

export const OFFICE_EQUIPMENT_MAX_LEVEL = 10;

export const OFFICE_EQUIPMENT_ITEMS: OfficeEquipmentDef[] = [
  {
    id: 'exec_desk',
    name: 'Yönetici Masası',
    shortBenefit: 'Prestij & yönetici kapasitesi',
    description:
      'Ceviz kaplama makam masası ve akıllı yönetim ekranları; ofis prestijini ve yönetici verimliliğini artırır.',
    baseCost: 350_000,
    costGrowth: 1.62,
    prestigePerLevel: 2.2,
    supplyDiscountPerLevel: 0.002,
    loanInterestDiscountPerLevel: 0.0008,
    loanLimitBonusPerLevel: 0.015,
    brandBonusPerLevel: 0.6,
  },
  {
    id: 'meeting_room',
    name: 'Toplantı Salonu',
    shortBenefit: 'Banka kredi onayı & limit artışı',
    description:
      'Banka genel müdürleri ve yatırımcılar için kurumsal toplantı salonu; faiz indirimi ve kredi limiti kazandırır.',
    baseCost: 550_000,
    costGrowth: 1.65,
    prestigePerLevel: 1.8,
    supplyDiscountPerLevel: 0.002,
    loanInterestDiscountPerLevel: 0.0022,
    loanLimitBonusPerLevel: 0.045,
    brandBonusPerLevel: 0.5,
  },
  {
    id: 'guest_hospitality',
    name: 'Misafir Ağırlama',
    shortBenefit: 'Toptancı & tedarikçi indirimi',
    description:
      'VIP tedarikçi ağırlama ve anlaşma salonu; şubelerinizin hammadde ve mal tedarik maliyetlerini düşürür.',
    baseCost: 480_000,
    costGrowth: 1.64,
    prestigePerLevel: 1.6,
    supplyDiscountPerLevel: 0.0075,
    loanInterestDiscountPerLevel: 0.0006,
    loanLimitBonusPerLevel: 0.015,
    brandBonusPerLevel: 0.5,
  },
  {
    id: 'security_secretariat',
    name: 'Güvenlik & Sekreterya',
    shortBenefit: 'Firma tanınırlığı & operasyon',
    description:
      'Kurumsal karşılama, özel güvenlik ve sekreterya ekibi; firma tanınırlığını ve operasyon hızını güçlendirir.',
    baseCost: 420_000,
    costGrowth: 1.63,
    prestigePerLevel: 1.6,
    supplyDiscountPerLevel: 0.003,
    loanInterestDiscountPerLevel: 0.0008,
    loanLimitBonusPerLevel: 0.02,
    brandBonusPerLevel: 1.4,
  },
];

export const OFFICE_UPGRADES: OfficeUpgradeDef[] = [
  {
    id: 'exec_desk',
    name: 'Yönetici Masası & Ergonomik Takım',
    description: 'Ceviz kaplama yönetici masası ve profesyonel sunum ekranı. Ofis prestijini artırır.',
    cost: 350_000,
    minOfficeLevel: 1,
    prestigeBonus: 6,
    supplyDiscountBonus: 0.01,
    loanInterestDiscountBonus: 0.002,
    brandBonus: 2,
  },
  {
    id: 'meeting_room',
    name: 'Kurumsal Toplantı Salonu',
    description: 'Tedarikçiler ve banka müdürleriyle resmi pazarlık masası. Kredi yeterliliği ve tedarik indirimi sağlar.',
    cost: 1_250_000,
    minOfficeLevel: 1,
    prestigeBonus: 10,
    supplyDiscountBonus: 0.02,
    loanInterestDiscountBonus: 0.004,
    brandBonus: 3,
  },
  {
    id: 'reception',
    name: 'Sekreterya & Resepsiyon Ekibi',
    description: 'Profesyonel karşılama ve randevu yönetimi. Müşteri ve iş ortaklarında kurumsal güven yaratır.',
    cost: 2_800_000,
    minOfficeLevel: 2,
    prestigeBonus: 8,
    supplyDiscountBonus: 0.005,
    loanInterestDiscountBonus: 0.002,
    brandBonus: 4,
  },
  {
    id: 'pr_studio',
    name: 'Kurumsal İletişim & PR Odası',
    description: 'Marka yönetimi ve basın ilişkileri birimi. Firma tanınırlığını kalıcı olarak yükseltir.',
    cost: 7_500_000,
    minOfficeLevel: 2,
    prestigeBonus: 9,
    supplyDiscountBonus: 0.01,
    loanInterestDiscountBonus: 0.002,
    brandBonus: 6,
  },
  {
    id: 'vip_lounge',
    name: 'VIP Yatırımcı Lounge',
    description: 'Banka yönetim kurulları ve büyük tedarikçi patronları için özel ağırlama salonu.',
    cost: 22_000_000,
    minOfficeLevel: 3,
    prestigeBonus: 10,
    supplyDiscountBonus: 0.01,
    loanInterestDiscountBonus: 0.005,
    brandBonus: 5,
  },
  {
    id: 'helipad',
    name: 'Çatı Helikopter Pisti',
    description: 'Holding gökdeleninizin tepesinde özel iniş pisti. Ülke çapında zirve prestij simgesi.',
    cost: 75_000_000,
    minOfficeLevel: 4,
    prestigeBonus: 12,
    supplyDiscountBonus: 0.01,
    loanInterestDiscountBonus: 0.005,
    brandBonus: 8,
  },
];

export interface PersonalAssetCategoryTab {
  id: 'all' | PersonalAssetCategoryId;
  label: string;
}

export const PERSONAL_ASSET_CATEGORIES: PersonalAssetCategoryTab[] = [
  { id: 'all', label: 'Tümü' },
  { id: 'vehicles', label: 'Lüks Araçlar' },
  { id: 'marine', label: 'Deniz Taşıtları' },
  { id: 'aviation', label: 'Hava Araçları' },
  { id: 'property', label: 'Gayrimenkul' },
  { id: 'accessories', label: 'Saat & Aksesuar' },
];

export const PERSONAL_ASSETS: PersonalAssetDef[] = [
  // ---- SAAT & AKSESUAR ----
  {
    id: 'classic_watch',
    name: 'ChronoGeneve Heritage Tourbillon',
    category: 'Saat & Aksesuar',
    categoryId: 'accessories',
    brand: 'ChronoGeneve',
    model: 'Heritage Tourbillon 41',
    segment: 'Giriş Lüks',
    illustrationKey: 'watch_tourbillon',
    accentColor: '#C8AE7D',
    specs: ['18K Pembe Altın', '72 Saat Rezerv', 'Sınırlı Seri'],
    description:
      'İsviçre el işçiliği safir camlı tourbillon kol saati; iş toplantılarında güven ve titizlik simgesi.',
    cost: 480_000,
    prestigeBonus: 3,
    brandBonus: 1,
  },

  // ---- LÜKS ARAÇLAR (4 FARKLI MARKA & SEGMENT) ----
  {
    id: 'luxury_sedan',
    name: 'Valerion S-Line Executive',
    category: 'Lüks Araçlar',
    categoryId: 'vehicles',
    brand: 'Valerion',
    model: 'S-Line 580 Executive',
    segment: 'Üst Segment',
    illustrationKey: 'sedan_executive',
    accentColor: '#38BDF8',
    specs: ['V8 Hibrit · 510 BG', 'Şoförlü VIP Kabin', 'Zırh Seviye B4'],
    description:
      'Şoförlü kurumsal makam sedanı; banka genel müdürlüğü ve tedarikçi ziyaretlerinde anında saygınlık sağlar.',
    cost: 4_800_000,
    prestigeBonus: 6,
    brandBonus: 3,
  },
  {
    id: 'armored_suv',
    name: 'Bosphorus Kronos V8 Zırhlı SUV',
    category: 'Lüks Araçlar',
    categoryId: 'vehicles',
    brand: 'Bosphorus Motors',
    model: 'Kronos V8 Guard',
    segment: 'Üst Segment',
    illustrationKey: 'suv_armored',
    accentColor: '#94A3B8',
    specs: ['4.4L Bi-Turbo · 625 BG', '4x4 Hava Süspansiyon', 'B6 Zırh Paketi'],
    description:
      'Şehirlerarası şube denetimleri için üst düzey konfor ve balistik güvenlik sunan VIP makam SUV.',
    cost: 9_500_000,
    prestigeBonus: 8,
    brandBonus: 4,
  },
  {
    id: 'gt_supercar',
    name: 'Anatolia Corsa GT Spyder',
    category: 'Lüks Araçlar',
    categoryId: 'vehicles',
    brand: 'Anatolia GT',
    model: 'Corsa V10 Spyder',
    segment: 'Süper Lüks',
    illustrationKey: 'supercar_gt',
    accentColor: '#F43F5E',
    specs: ['330 km/s · 0-100: 2.8 sn', 'Karbon Şasi', 'Açık Tavan'],
    description:
      'Hafta sonu Boğaz turları ve prestijli lansman geceleri için tasarlanmış sınırlı üretim süper spor otomobil.',
    cost: 22_000_000,
    prestigeBonus: 10,
    brandBonus: 6,
  },
  {
    id: 'hyper_coupe',
    name: 'Aurelia Zenith W16 Hypercar',
    category: 'Lüks Araçlar',
    categoryId: 'vehicles',
    brand: 'Aurelia',
    model: 'Zenith W16 Atelier',
    segment: 'Amiral Gemisi',
    illustrationKey: 'hypercar_w16',
    accentColor: '#F59E0B',
    specs: ['420 km/s · 1.600 BG', 'El Yapımı Karbon', 'Dünyada 20 Adet'],
    description:
      'Koleksiyonluk hiper otomobil. Medyada ve iş dünyasında imparatorluğunuzun zirve gücünü simgeler.',
    cost: 68_000_000,
    prestigeBonus: 14,
    brandBonus: 8,
  },

  // ---- DENİZ TAŞITLARI (4 FARKLI MARKA & SEGMENT) ----
  {
    id: 'sport_cruiser',
    name: 'EgeRiva 44 Sport Cruiser',
    category: 'Deniz Taşıtları',
    categoryId: 'marine',
    brand: 'EgeRiva Marine',
    model: '44 Corsa Express',
    segment: 'Üst Segment',
    illustrationKey: 'boat_cruiser',
    accentColor: '#22D3EE',
    specs: ['13.5 Metre · 42 Knot', '2 VIP Kabin', 'Teak Güverte'],
    description:
      'Çeşme ve Bodrum koylarına hızlı kaçamaklar için sportif çizgili lüks günlük sürat teknesi.',
    cost: 18_500_000,
    prestigeBonus: 7,
    brandBonus: 4,
  },
  {
    id: 'sailing_catamaran',
    name: 'Bodrum Blue 68 Katamaran',
    category: 'Deniz Taşıtları',
    categoryId: 'marine',
    brand: 'Bodrum Blue',
    model: 'Blue 68 Oceanis',
    segment: 'Süper Lüks',
    illustrationKey: 'catamaran_sail',
    accentColor: '#10B981',
    specs: ['21 Metre · Hibrit Yelken', '4 Süit Kabin', 'Güneş Enerjisi'],
    description:
      'Geniş güverteli çift gövdeli lüks katamaran; Ege adalarında seçkin iş ortaklarıyla uzun yolculuklar için.',
    cost: 54_000_000,
    prestigeBonus: 9,
    brandBonus: 5,
  },
  {
    id: 'private_yacht',
    name: 'Marmara Sovereign 38M Motoryat',
    category: 'Deniz Taşıtları',
    categoryId: 'marine',
    brand: 'Marmara Yachts',
    model: 'Sovereign 38M Tri-Deck',
    segment: 'Ultra VIP',
    illustrationKey: 'motoryacht_38',
    accentColor: '#38BDF8',
    specs: ['38 Metre · 3 Güverte', '5 Süit · 6 Mürettebat', 'Beach Club'],
    description:
      'Göcek ve Bodrum koylarında yatırımcıları ağırlayabileceğiniz üç güverteli özel yapım motoryat.',
    cost: 135_000_000,
    prestigeBonus: 12,
    brandBonus: 7,
  },
  {
    id: 'mega_superyacht',
    name: 'Poseidon Imperial 72M Süperyat',
    category: 'Deniz Taşıtları',
    categoryId: 'marine',
    brand: 'Poseidon Shipyard',
    model: 'Imperial 72M Explorer',
    segment: 'Amiral Gemisi',
    illustrationKey: 'superyacht_72',
    accentColor: '#C8AE7D',
    specs: ['72 Metre · Heli Pisti', 'Sonsuzluk Havuzu', 'Okyanus Aşırı'],
    description:
      'Kendi helikopter pisti ve sinema salonuna sahip yüzen saray; Akdeniz’in en prestijli holding simgesi.',
    cost: 620_000_000,
    prestigeBonus: 18,
    brandBonus: 12,
  },

  // ---- HAVA ARAÇLARI (4 FARKLI MARKA & SEGMENT) ----
  {
    id: 'city_helicopter',
    name: 'HeliCraft Viper-X VIP Helikopter',
    category: 'Hava Araçları',
    categoryId: 'aviation',
    brand: 'HeliCraft',
    model: 'Viper-X Twin VIP',
    segment: 'Süper Lüks',
    illustrationKey: 'heli_vip',
    accentColor: '#A78BFA',
    specs: ['295 km/s · Çift Türbin', '8 VIP Yolcu', 'Çatı Pisti Uyumlu'],
    description:
      'İstanbul trafiğini aşarak plazanızdan fabrikalarınıza dakikalar içinde ulaşmanızı sağlayan çift motorlu VIP helikopter.',
    cost: 78_000_000,
    prestigeBonus: 11,
    brandBonus: 6,
  },
  {
    id: 'light_jet',
    name: 'TurkaJet Falcon-6 Light Jet',
    category: 'Hava Araçları',
    categoryId: 'aviation',
    brand: 'TurkaJet',
    model: 'Falcon-6X Executive',
    segment: 'Ultra VIP',
    illustrationKey: 'jet_light',
    accentColor: '#38BDF8',
    specs: ['4.800 km Menzil', '9 Yolcu · 860 km/s', 'Kısa Pist İnişi'],
    description:
      'Türkiye’nin tüm illerine ve Avrupa başkentlerine aktarmasız uçuş sağlayan çevik kurumsal hafif iş jeti.',
    cost: 210_000_000,
    prestigeBonus: 13,
    brandBonus: 8,
  },
  {
    id: 'private_jet',
    name: 'AeroVanguard G650 İş Jeti',
    category: 'Hava Araçları',
    categoryId: 'aviation',
    brand: 'AeroVanguard',
    model: 'G650 Long-Range',
    segment: 'Ultra VIP',
    illustrationKey: 'jet_business',
    accentColor: '#F59E0B',
    specs: ['13.800 km Menzil', '16 Yolcu · Mach 0.92', 'Uyku Kabini'],
    description:
      '81 ildeki şubelerinizi ve global finans merkezlerini aynı gün denetlemenizi sağlayan kıtalararası özel iş jeti.',
    cost: 480_000_000,
    prestigeBonus: 16,
    brandBonus: 10,
  },
  {
    id: 'global_airliner',
    name: 'Sovereign Sky-880 VIP Airliner',
    category: 'Hava Araçları',
    categoryId: 'aviation',
    brand: 'Sovereign Aero',
    model: 'Sky-880 BBJ Presidential',
    segment: 'Amiral Gemisi',
    illustrationKey: 'jet_airliner',
    accentColor: '#C8AE7D',
    specs: ['17.500 km Menzil', '28 Yolcu · Toplantı Odası', 'Master Süit'],
    description:
      'İçinde yönetim kurulu odası ve özel süit bulunan gökyüzü sarayı; küresel holdinglerin nihai statü sembolü.',
    cost: 1_450_000_000,
    prestigeBonus: 22,
    brandBonus: 15,
  },

  // ---- GAYRİMENKUL (2 PRESTİJLİ MÜLK) ----
  {
    id: 'bosphorus_residence',
    name: 'Boğaz Estates Bebek Penthouse',
    category: 'Gayrimenkul',
    categoryId: 'property',
    brand: 'Boğaz Estates',
    model: 'Bebek Panorama 420m²',
    segment: 'Süper Lüks',
    illustrationKey: 'property_penthouse',
    accentColor: '#38BDF8',
    specs: ['420 m² Teraslı', '360° Boğaz Manzarası', 'Özel Asansör'],
    description:
      'İstanbul Boğazı’na hakim özel penthouse rezidans; iş dünyasında seçkin çevre ve prestij kazandırır.',
    cost: 45_000_000,
    prestigeBonus: 9,
    brandBonus: 5,
  },
  {
    id: 'bosphorus_mansion',
    name: 'Boğaz Estates Tarihi Yalı & İskele',
    category: 'Gayrimenkul',
    categoryId: 'property',
    brand: 'Boğaz Estates',
    model: 'Yeniköy 1. Derece Yalı',
    segment: 'Amiral Gemisi',
    illustrationKey: 'property_mansion',
    accentColor: '#C8AE7D',
    specs: ['1.250 m² · Özel Rıhtım', 'Yat İskelesi', 'Tarihi Koruma'],
    description:
      'Boğaz’a sıfır özel yat iskeleli tarihi yalı; Türkiye’nin en köklü iş insanlarının zirve koleksiyon parçası.',
    cost: 340_000_000,
    prestigeBonus: 17,
    brandBonus: 11,
  },
];

export function getOfficeVisualStage(level: number): 1 | 2 | 3 | 4 {
  const safe = Number.isFinite(level) ? Math.max(1, Math.round(level)) : 1;
  if (safe >= 8) return 4;
  if (safe >= 5) return 3;
  if (safe >= 2) return 2;
  return 1;
}

const EQUIPMENT_VISUAL_STAGE_LABELS: Record<OfficeEquipmentId, [string, string, string, string]> = {
  exec_desk: [
    'Temel Çalışma Masası',
    'Ceviz Yönetici Masası + Çift Ekran',
    'L-Tipi CEO Masası + Deri Koltuk',
    'Mermer Komuta Masası + 3’lü Ekran',
  ],
  meeting_room: [
    'Standart Görüşme Köşesi',
    'Cam Yuvarlak Toplantı Masası',
    'Oval Kurul Masası + Sunum Ekranı',
    'VIP Yönetim Kurulu Süiti',
  ],
  guest_hospitality: [
    'Sade Kahve Köşesi',
    'Tasarım Koltuk + Yeşil Bitki',
    'Kadife VIP Kanepe + Espresso Bar',
    'Yatırımcı Lounge + Mermer Bar',
  ],
  security_secretariat: [
    'Temel Giriş Kontrolü',
    'Akıllı Kamera + İnterkom',
    'Biyometrik Kapı + Sekreterya Ekranı',
    'Resepsiyon Desk + Çift Kamera + Amblem',
  ],
};

export function getEquipmentVisualLabel(id: OfficeEquipmentId, level: number): string {
  const stage = getOfficeVisualStage(level);
  return EQUIPMENT_VISUAL_STAGE_LABELS[id][stage - 1];
}

const EXEC_RANK: Record<'sube_muduru' | 'bolge_sorumlusu' | 'genel_mudur' | 'ceo', number> = {
  sube_muduru: 1,
  bolge_sorumlusu: 2,
  genel_mudur: 3,
  ceo: 4,
};

export function getOfficeTierById(id?: OfficeTierId | null): OfficeTierDef {
  return OFFICE_TIERS.find((t) => t.id === id) ?? OFFICE_TIERS[0];
}

export function getNextOfficeTier(id?: OfficeTierId | null): OfficeTierDef | null {
  const current = getOfficeTierById(id);
  return OFFICE_TIERS.find((t) => t.level === current.level + 1) ?? null;
}

export function getOfficeEquipmentLevel(
  state: Pick<EmpireState, 'officeEquipmentLevels'>,
  id: OfficeEquipmentId
): number {
  const raw = state.officeEquipmentLevels?.[id];
  if (typeof raw !== 'number' || !Number.isFinite(raw)) return 1;
  return Math.max(1, Math.min(OFFICE_EQUIPMENT_MAX_LEVEL, Math.round(raw)));
}

export function getOfficeEquipmentUpgradeCost(
  id: OfficeEquipmentId,
  currentLevel: number
): number {
  const def = OFFICE_EQUIPMENT_ITEMS.find((item) => item.id === id);
  if (!def) return 0;
  const clamped = Math.max(1, Math.min(OFFICE_EQUIPMENT_MAX_LEVEL, Math.round(currentLevel)));
  if (clamped >= OFFICE_EQUIPMENT_MAX_LEVEL) return 0;
  const raw = def.baseCost * Math.pow(def.costGrowth, clamped - 1);
  return Math.round(raw / 5_000) * 5_000;
}

export function calculatePersonalAssetsValuation(state: Pick<EmpireState, 'personalAssetIds'>): number {
  const owned = new Set(state.personalAssetIds ?? []);
  return PERSONAL_ASSETS.filter((a) => owned.has(a.id)).reduce((s, a) => s + a.cost, 0);
}

export function calculateOfficeBenefits(
  state: Pick<
    EmpireState,
    'officeTierId' | 'officeUpgradeIds' | 'officeEquipmentLevels' | 'personalAssetIds'
  >
): OfficeBenefits {
  const tier = getOfficeTierById(state.officeTierId);
  const ownedUpgrades = new Set(state.officeUpgradeIds ?? []);
  const ownedAssets = new Set(state.personalAssetIds ?? []);

  let prestige = tier.basePrestige;
  let supplyDiscount = tier.supplyDiscountRate;
  let interestDiscount = tier.loanInterestDiscount;
  let extraLoanLimitMult = 0;

  for (const upg of OFFICE_UPGRADES) {
    if (ownedUpgrades.has(upg.id)) {
      prestige += upg.prestigeBonus;
      supplyDiscount += upg.supplyDiscountBonus;
      interestDiscount += upg.loanInterestDiscountBonus;
    }
  }

  for (const equip of OFFICE_EQUIPMENT_ITEMS) {
    const lv = getOfficeEquipmentLevel(state, equip.id);
    const steps = Math.max(0, lv - 1);
    if (steps > 0) {
      prestige += steps * equip.prestigePerLevel;
      supplyDiscount += steps * equip.supplyDiscountPerLevel;
      interestDiscount += steps * equip.loanInterestDiscountPerLevel;
      extraLoanLimitMult += steps * equip.loanLimitBonusPerLevel;
    }
  }

  for (const asset of PERSONAL_ASSETS) {
    if (ownedAssets.has(asset.id)) {
      prestige += asset.prestigeBonus;
    }
  }

  const officePrestige = Math.max(0, Math.min(100, Math.round(prestige)));
  const supplyDiscountRate = Number(Math.min(0.2, Math.max(0, supplyDiscount)).toFixed(4));
  const loanInterestDiscount = Number(Math.min(0.06, Math.max(0, interestDiscount)).toFixed(4));
  const loanLimitMultiplier = Number(
    Math.min(2.4, 1 + officePrestige * 0.008 + extraLoanLimitMult).toFixed(3)
  );

  return {
    tier,
    officePrestige,
    supplyDiscountRate,
    loanInterestDiscount,
    loanLimitMultiplier,
    maxHireableExecutive: tier.maxHireableExecutive,
  };
}

export function canOfficeHireRole(
  state: Pick<EmpireState, 'officeTierId' | 'officeUpgradeIds' | 'personalAssetIds'>,
  role: StaffRole | 'ceo'
): { allowed: boolean; requiredTierName?: string } {
  if (role === 'calisan' || role === 'mudur_yardimcisi' || role === 'sube_muduru') {
    return { allowed: true };
  }
  const benefits = calculateOfficeBenefits(state);
  const currentRank = EXEC_RANK[benefits.maxHireableExecutive];
  const neededRank = EXEC_RANK[role];
  if (currentRank >= neededRank) {
    return { allowed: true };
  }
  const neededTier = OFFICE_TIERS.find((t) => EXEC_RANK[t.maxHireableExecutive] >= neededRank);
  return {
    allowed: false,
    requiredTierName: neededTier?.name ?? 'Üst Düzey Ofis',
  };
}

export function upgradeOfficeTier(
  state: EmpireState,
  targetTierId: OfficeTierId,
  now = Date.now()
): { state: EmpireState; ok: boolean; error?: string; tier?: OfficeTierDef } {
  const current = getOfficeTierById(state.officeTierId);
  const target = OFFICE_TIERS.find((t) => t.id === targetTierId);
  if (!target) {
    return { state, ok: false, error: 'Geçersiz ofis kademesi.' };
  }
  if (target.level <= current.level) {
    return { state, ok: false, error: 'Bu ofis kademesine zaten sahipsiniz.' };
  }
  if (target.level > current.level + 1) {
    const prevTier = OFFICE_TIERS.find((t) => t.level === target.level - 1);
    return {
      state,
      ok: false,
      error: `Önce "${prevTier?.name}" kademesine yükselmelisiniz.`,
    };
  }
  const brand = state.brandRecognition ?? 5;
  if (brand < target.minBrandRecognition) {
    return {
      state,
      ok: false,
      error: `${target.name} için en az %${target.minBrandRecognition} firma tanınırlığı gereklidir (Mevcut: %${brand.toFixed(1)}).`,
    };
  }
  if (state.cash < target.cost) {
    return {
      state,
      ok: false,
      error: `${target.name} kurulumu için ₺${target.cost.toLocaleString('tr-TR')} nakit gerekiyor.`,
    };
  }

  const nextCash = state.cash - target.cost;
  return {
    ok: true,
    tier: target,
    state: {
      ...state,
      cash: nextCash,
      officeTierId: target.id,
      brandRecognition: Number(Math.min(100, brand + 4).toFixed(1)),
      accountLedger: appendAccountTransaction(state, {
        type: 'expense',
        category: 'isletme',
        title: `Ofis Yükseltmesi: ${target.name}`,
        detail: `Kademe ${target.level}/4 · +${target.basePrestige} Taban Prestij`,
        amount: target.cost,
        balanceAfter: nextCash,
        timestamp: now,
      }),
      lastSavedAt: now,
    },
  };
}

export function buyOfficeUpgrade(
  state: EmpireState,
  upgradeId: string,
  now = Date.now()
): { state: EmpireState; ok: boolean; error?: string; upgrade?: OfficeUpgradeDef } {
  const upg = OFFICE_UPGRADES.find((u) => u.id === upgradeId);
  if (!upg) return { state, ok: false, error: 'Ofis donanımı bulunamadı.' };

  const owned = state.officeUpgradeIds ?? [];
  if (owned.includes(upgradeId)) {
    return { state, ok: false, error: 'Bu ofis donanımı zaten kurulu.' };
  }

  const currentTier = getOfficeTierById(state.officeTierId);
  if (currentTier.level < upg.minOfficeLevel) {
    const reqTier = OFFICE_TIERS.find((t) => t.level === upg.minOfficeLevel);
    return {
      state,
      ok: false,
      error: `Bu donanım için en az "${reqTier?.name}" ofis seviyesi gereklidir.`,
    };
  }

  if (state.cash < upg.cost) {
    return {
      state,
      ok: false,
      error: `${upg.name} için ₺${upg.cost.toLocaleString('tr-TR')} nakit gerekiyor.`,
    };
  }

  const nextCash = state.cash - upg.cost;
  return {
    ok: true,
    upgrade: upg,
    state: {
      ...state,
      cash: nextCash,
      officeUpgradeIds: [...owned, upgradeId],
      brandRecognition: Number(Math.min(100, (state.brandRecognition ?? 5) + upg.brandBonus).toFixed(1)),
      accountLedger: appendAccountTransaction(state, {
        type: 'expense',
        category: 'isletme',
        title: `Ofis Yatırımı: ${upg.name}`,
        detail: `+${upg.prestigeBonus} Prestij · +%${upg.brandBonus} Tanınırlık`,
        amount: upg.cost,
        balanceAfter: nextCash,
        timestamp: now,
      }),
      lastSavedAt: now,
    },
  };
}

export function upgradeOfficeEquipment(
  state: EmpireState,
  equipmentId: OfficeEquipmentId,
  now = Date.now()
): {
  state: EmpireState;
  ok: boolean;
  error?: string;
  item?: OfficeEquipmentDef;
  newLevel?: number;
  cost?: number;
} {
  const item = OFFICE_EQUIPMENT_ITEMS.find((e) => e.id === equipmentId);
  if (!item) return { state, ok: false, error: 'Ofis donanımı bulunamadı.' };

  const currentLevel = getOfficeEquipmentLevel(state, equipmentId);
  if (currentLevel >= OFFICE_EQUIPMENT_MAX_LEVEL) {
    return {
      state,
      ok: false,
      error: `${item.name} zaten maksimum seviyede (Sv. ${OFFICE_EQUIPMENT_MAX_LEVEL}).`,
    };
  }

  const cost = getOfficeEquipmentUpgradeCost(equipmentId, currentLevel);
  if (state.cash < cost) {
    return {
      state,
      ok: false,
      error: `${item.name} Sv. ${currentLevel + 1} yükseltmesi için ₺${cost.toLocaleString('tr-TR')} nakit gerekiyor.`,
    };
  }

  const newLevel = currentLevel + 1;
  const nextLevels: Partial<Record<OfficeEquipmentId, number>> = {
    ...(state.officeEquipmentLevels ?? {}),
    [equipmentId]: newLevel,
  };
  const nextCash = state.cash - cost;

  return {
    ok: true,
    item,
    newLevel,
    cost,
    state: {
      ...state,
      cash: nextCash,
      officeEquipmentLevels: nextLevels,
      brandRecognition: Number(
        Math.min(100, (state.brandRecognition ?? 5) + item.brandBonusPerLevel).toFixed(1)
      ),
      accountLedger: appendAccountTransaction(state, {
        type: 'expense',
        category: 'isletme',
        title: `${item.name} (Sv. ${newLevel})`,
        detail: getEquipmentVisualLabel(equipmentId, newLevel),
        amount: cost,
        balanceAfter: nextCash,
        timestamp: now,
      }),
      lastSavedAt: now,
    },
  };
}

export function buyPersonalAsset(
  state: EmpireState,
  assetId: string,
  now = Date.now()
): { state: EmpireState; ok: boolean; error?: string; asset?: PersonalAssetDef } {
  const asset = PERSONAL_ASSETS.find((a) => a.id === assetId);
  if (!asset) return { state, ok: false, error: 'Kişisel varlık bulunamadı.' };

  const owned = state.personalAssetIds ?? [];
  if (owned.includes(assetId)) {
    return { state, ok: false, error: 'Bu kişisel varlığa zaten sahipsiniz.' };
  }
  if (state.cash < asset.cost) {
    return {
      state,
      ok: false,
      error: `${asset.name} için ₺${asset.cost.toLocaleString('tr-TR')} nakit gerekiyor.`,
    };
  }

  const nextCash = state.cash - asset.cost;
  return {
    ok: true,
    asset,
    state: {
      ...state,
      cash: nextCash,
      personalAssetIds: [...owned, assetId],
      brandRecognition: Number(
        Math.min(100, (state.brandRecognition ?? 5) + asset.brandBonus).toFixed(1)
      ),
      accountLedger: appendAccountTransaction(state, {
        type: 'expense',
        category: 'finans',
        title: `Kişisel Varlık: ${asset.brand} ${asset.model}`,
        detail: `${asset.category} · +${asset.prestigeBonus} Prestij`,
        amount: asset.cost,
        balanceAfter: nextCash,
        timestamp: now,
      }),
      lastSavedAt: now,
    },
  };
}

// ============================================================================
// BRANCH SERVICE QUALITY (1.0 - 5.0★) & COMPANY BRAND RECOGNITION (0 - 100%)
// ============================================================================

export function calculateBranchServiceQuality(
  business: OwnedBusiness,
  cityManagers: EmpireState['cityManagers'] = [],
  allOwnBusinesses: OwnedBusiness[] = [business]
): ServiceQualityReport {
  const slots = getBranchStaffSlots(business);
  const employees = business.employees ?? [];
  const automation = resolveBusinessAutomation(business, cityManagers, allOwnBusinesses);
  const stock = Math.max(0, Math.min(100, business.stockLevel ?? 100));
  const maint = Math.max(0, Math.min(100, business.maintenanceLevel ?? 100));
  const morale = Math.max(0, Math.min(100, business.staffMorale ?? (slots.workers > 0 ? 78 : 50)));
  const qualityLv = Math.max(0, Math.min(5, business.qualityInvestmentLevel ?? 0));

  const issues: string[] = [];

  // 1) Staffing score (0..1.7 stars) — Having 0 workers destroys service!
  let staffStars = 0.15;
  if (slots.workers === 0 && slots.branchManagers === 0 && !automation.fullAutomation) {
    staffStars = 0.1;
    issues.push('Personel yok — müşteriler hizmet alamadan ayrılıyor');
  } else if (slots.workers === 0) {
    staffStars = 0.65;
    issues.push('Tezgahta/sahada çalışan personel eksik (en az 1–2 çalışan alın)');
  } else if (slots.workers === 1) {
    staffStars = 1.05;
    issues.push('Tek çalışan yoğun saatlerde kuyruk oluşturuyor');
  } else if (slots.workers === 2) {
    staffStars = 1.4;
  } else {
    staffStars = 1.65;
  }

  // Average star rating of branch staff adds up to +0.55★
  const avgEmpStars =
    employees.length > 0
      ? employees.reduce((s, e) => s + e.stars, 0) / employees.length
      : business.staffCount > 0
      ? 2.5
      : 0;
  const skillStars = avgEmpStars > 0 ? (avgEmpStars / 5) * 0.55 : 0;

  // 2) Cleanliness / Maintenance (0..1.1★)
  const maintStars = (maint / 100) * 1.1;
  if (maint < 60) {
    issues.push(`Temizlik & bakım zayıf (%${Math.round(maint)})`);
  }

  // 3) Stock availability (0..0.9★)
  const stockStars = (stock / 100) * 0.9;
  if (stock < 55) {
    issues.push(`Stok/ürün eksikliği müşteri kaçırıyor (%${Math.round(stock)})`);
  }

  // 4) Staff morale & fatigue (0..0.65★)
  const moraleStars = (morale / 100) * 0.65;
  if (morale < 55) {
    issues.push(`Personel yorgun / mutsuz (Moral %${Math.round(morale)})`);
  }

  // 5) Quality & training investment + management oversight (0..0.85★)
  const investStars = qualityLv * 0.13 + (automation.fullAutomation ? 0.2 : 0);

  const rawStars = 0.5 + staffStars + skillStars + maintStars + stockStars + moraleStars + investStars;
  const stars = Number(Math.max(1.0, Math.min(5.0, rawStars)).toFixed(1));

  // Piecewise customer traffic multiplier: bad service (<2.5★) causes severe customer collapse!
  let customerTrafficMultiplier = 1.0;
  if (stars < 2.0) {
    customerTrafficMultiplier = 0.2 + (stars - 1.0) * 0.22; // 1.0★ -> 0.20, 1.9★ -> 0.40
  } else if (stars < 3.0) {
    customerTrafficMultiplier = 0.42 + (stars - 2.0) * 0.43; // 2.0★ -> 0.42, 2.9★ -> 0.81
  } else if (stars < 4.0) {
    customerTrafficMultiplier = 0.85 + (stars - 3.0) * 0.25; // 3.0★ -> 0.85, 3.9★ -> 1.08
  } else {
    customerTrafficMultiplier = 1.1 + (stars - 4.0) * 0.15; // 4.0★ -> 1.10, 5.0★ -> 1.25
  }
  customerTrafficMultiplier = Number(customerTrafficMultiplier.toFixed(3));

  const statusLabel: ServiceQualityReport['statusLabel'] =
    stars >= 4.3
      ? 'Mükemmel Hizmet'
      : stars >= 3.5
      ? 'İyi Hizmet'
      : stars >= 2.6
      ? 'Orta Kalite'
      : stars >= 1.9
      ? 'Kötü Hizmet — Müşteri Kaybı'
      : 'Kritik — Müşteriler Kaçıyor';

  return {
    stars,
    customerTrafficMultiplier,
    customerTrafficPct: Math.round(customerTrafficMultiplier * 100),
    staffMorale: Math.round(morale),
    statusLabel,
    issues,
  };
}

/**
 * Brand Recognition (0..100%) customer demand multiplier:
 * Unknown new firm (5%) starts at ~0.84x demand; famous national brand (100%) earns up to 1.28x!
 */
export function calculateBrandDemandMultiplier(brandRecognition = 5): number {
  const clamped = Math.max(0, Math.min(100, brandRecognition));
  return Number((0.82 + (clamped / 100) * 0.46).toFixed(3));
}

export function calculateQualityInvestmentCost(business: OwnedBusiness): number {
  const lv = Math.max(0, Math.min(5, business.qualityInvestmentLevel ?? 0));
  return Math.max(45_000, Math.round((business.purchaseCost * 0.08 * Math.pow(1.45, lv)) / 1000) * 1000);
}

/**
 * Invests in branch service quality, staff training, hygiene & morale (+1 Quality Lv up to 5, resets morale/maint to 100).
 */
export function investInBranchQuality(
  state: EmpireState,
  businessId: string,
  now = Date.now()
): { state: EmpireState; ok: boolean; error?: string; business?: OwnedBusiness } {
  const target = state.businesses.find((b) => b.id === businessId);
  if (!target) return { state, ok: false, error: 'İşletme bulunamadı.' };

  const currentLv = Math.max(0, Math.min(5, target.qualityInvestmentLevel ?? 0));
  if (currentLv >= 5 && (target.staffMorale ?? 80) >= 95 && (target.maintenanceLevel ?? 100) >= 95) {
    return { state, ok: false, error: 'Bu şube zaten maksimum hizmet kalitesi (5/5) ve tam moral düzeyinde.' };
  }

  const cost =
    currentLv < 5
      ? calculateQualityInvestmentCost(target)
      : Math.max(25_000, Math.round((target.purchaseCost * 0.03) / 1000) * 1000);

  if (state.cash < cost) {
    return {
      state,
      ok: false,
      error: `Hizmet kalitesi ve personel eğitimi için ₺${cost.toLocaleString('tr-TR')} nakit gerekiyor.`,
    };
  }

  const nextLv = Math.min(5, currentLv + 1);
  const updated: OwnedBusiness = {
    ...target,
    qualityInvestmentLevel: nextLv,
    staffMorale: 100,
    maintenanceLevel: 100,
  };
  const q = calculateBranchServiceQuality(updated, state.cityManagers, state.businesses);
  updated.serviceQuality = q.stars;
  updated.customerTrafficPct = q.customerTrafficPct;

  return {
    ok: true,
    business: updated,
    state: {
      ...state,
      cash: state.cash - cost,
      brandRecognition: Number(Math.min(100, (state.brandRecognition ?? 5) + 0.6).toFixed(1)),
      businesses: state.businesses.map((b) => (b.id === businessId ? updated : b)),
      lastSavedAt: now,
    },
  };
}

/**
 * Updates company Brand Recognition (0..100%) gradually at midnight 00:00 based on:
 * - Average active branch Service Quality (high quality grows brand slowly; bad quality < 2.6★ hurts brand!)
 * - Active advertising campaigns (+0.35%/day per advertised branch, capped)
 * - Active branch footprint
 */
export function computeNextBrandRecognition(
  currentBrand: number,
  businesses: OwnedBusiness[],
  cityManagers: EmpireState['cityManagers'],
  daysPassed: number,
  currentGameMinutes: number
): { nextBrand: number; delta: number; avgServiceQuality: number } {
  const safeBrand = Math.max(0, Math.min(100, currentBrand ?? 5));
  const activeBranches = businesses.filter((b) => (b.constructionDaysRemaining ?? 0) <= 0);
  if (activeBranches.length === 0 || daysPassed <= 0) {
    return { nextBrand: safeBrand, delta: 0, avgServiceQuality: 0 };
  }

  let totalStars = 0;
  let activeAds = 0;
  for (const b of activeBranches) {
    const q = calculateBranchServiceQuality(b, cityManagers, businesses);
    totalStars += q.stars;
    if (b.activeAdCampaign && b.activeAdCampaign.endsAtGameMin > currentGameMinutes) {
      activeAds += 1;
    }
  }
  const avgStars = totalStars / activeBranches.length;

  let dailyDelta = 0;
  if (avgStars >= 4.2) {
    dailyDelta = 0.45 + Math.min(0.4, activeBranches.length * 0.06);
  } else if (avgStars >= 3.4) {
    dailyDelta = 0.22 + Math.min(0.25, activeBranches.length * 0.04);
  } else if (avgStars >= 2.7) {
    dailyDelta = 0.04;
  } else if (avgStars >= 2.0) {
    dailyDelta = -0.35;
  } else {
    dailyDelta = -0.75;
  }

  // Ad campaigns gradually build brand awareness
  dailyDelta += Math.min(0.75, activeAds * 0.28);

  // Diminishing returns above 75% so reaching 100% takes sustained corporate excellence
  if (safeBrand > 75 && dailyDelta > 0) {
    dailyDelta *= 0.55;
  }

  const totalDelta = Number((dailyDelta * daysPassed).toFixed(2));
  const nextBrand = Number(Math.max(1, Math.min(100, safeBrand + totalDelta)).toFixed(1));
  return {
    nextBrand,
    delta: Number((nextBrand - safeBrand).toFixed(2)),
    avgServiceQuality: Number(avgStars.toFixed(1)),
  };
}
