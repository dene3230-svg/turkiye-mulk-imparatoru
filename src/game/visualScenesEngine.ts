import type {
  EmpireState,
  JobListing,
  StaffRole,
} from '../types/game';
import { FIRST_SHOP_ENTRY_COST } from './catalog';

export type DashboardCareerStage = 'employee' | 'shopkeeper' | 'holding';
export type WealthMood = 'tight' | 'steady' | 'prosperous' | 'tycoon';

export interface DashboardSceneSpec {
  stage: DashboardCareerStage;
  wealthMood: WealthMood;
  stageBadge: string;
  title: string;
  subtitle: string;
  accentColor: string;
  skyTop: string;
  skyBottom: string;
  cashLabelTone: 'danger' | 'gold' | 'emerald';
  showCoinStacks: number; // 0..4 visual wealth indicators
  branchCount: number;
}

export function resolveDashboardSceneSpec(
  state: Pick<EmpireState, 'businesses' | 'cash' | 'companyXp' | 'career' | 'hq'>,
  netWorth: number
): DashboardSceneSpec {
  const branchCount = state.businesses?.length ?? 0;
  const cash = state.cash ?? 0;
  const cityName = state.hq?.cityName || 'İstanbul';

  let stage: DashboardCareerStage = 'employee';
  if (branchCount >= 4 || (state.companyXp ?? 0) >= 6_000 || netWorth >= 15_000_000) {
    stage = 'holding';
  } else if (branchCount >= 1) {
    stage = 'shopkeeper';
  }

  let wealthMood: WealthMood = 'steady';
  if (stage === 'employee') {
    if (cash < 1_500) wealthMood = 'tight';
    else if (cash >= FIRST_SHOP_ENTRY_COST) wealthMood = 'prosperous';
    else wealthMood = 'steady';
  } else if (stage === 'shopkeeper') {
    if (cash < 25_000) wealthMood = 'tight';
    else if (cash >= 2_500_000 || netWorth >= 8_000_000) wealthMood = 'prosperous';
    else wealthMood = 'steady';
  } else {
    if (cash < 250_000) wealthMood = 'tight';
    else if (netWorth >= 50_000_000 || cash >= 15_000_000) wealthMood = 'tycoon';
    else wealthMood = 'prosperous';
  }

  const showCoinStacks =
    wealthMood === 'tycoon' ? 4 : wealthMood === 'prosperous' ? 3 : wealthMood === 'steady' ? 2 : 1;

  if (stage === 'employee') {
    const canOpen = cash >= FIRST_SHOP_ENTRY_COST;
    return {
      stage,
      wealthMood,
      stageBadge: `ÇALIŞAN DÖNEMİ · ${cityName.toLocaleUpperCase('tr-TR')}`,
      title: canOpen
        ? 'İlk Dükkân Sermayesi Hazır!'
        : wealthMood === 'tight'
        ? 'Vardiya Zamanı: Kasa Düşük'
        : 'Sermaye Biriktirme Süreci',
      subtitle: canOpen
        ? 'Birikimin ₺20.000 eşiğini geçti — haritada kendi ilk işletmeni kurabilirsin.'
        : 'Vardiyalarda bahşiş ve maaş biriktirerek kendi dükkânını açmaya yaklaş.',
      accentColor: canOpen ? '#7A9E7E' : wealthMood === 'tight' ? '#E07A5F' : '#C8AE7D',
      skyTop: wealthMood === 'tight' ? '#241E26' : '#1E293B',
      skyBottom: canOpen ? '#2C3D34' : '#2C3545',
      cashLabelTone: wealthMood === 'tight' ? 'danger' : canOpen ? 'emerald' : 'gold',
      showCoinStacks,
      branchCount,
    };
  }

  if (stage === 'shopkeeper') {
    return {
      stage,
      wealthMood,
      stageBadge: `ESNAF & GİRİŞİMCİ · ${branchCount} AKTİF ŞUBE`,
      title:
        wealthMood === 'tight'
          ? 'Nakit Akışı Sıkı — Operasyona Odaklan'
          : wealthMood === 'prosperous'
          ? 'Büyüyen Marka — Yeni Şube Fırsatı'
          : `${cityName} Çarşısında Aktif Ticaret`,
      subtitle:
        wealthMood === 'tight'
          ? 'Şube bakımı ve stok akışını dengede tutarak nakit rezervini güçlendir.'
          : 'Müşteri trafiği canlı — kadronu güçlendirip zincirleşmeye hazırlan.',
      accentColor: wealthMood === 'tight' ? '#E07A5F' : '#7A9E7E',
      skyTop: '#1A2634',
      skyBottom: wealthMood === 'prosperous' ? '#253942' : '#233142',
      cashLabelTone: wealthMood === 'tight' ? 'danger' : 'emerald',
      showCoinStacks,
      branchCount,
    };
  }

  return {
    stage,
    wealthMood,
    stageBadge: `HOLDİNG PATRONU · ${branchCount} ŞUBE · SV.${Math.max(1, Math.floor((state.companyXp ?? 0) / 1500) + 1)}`,
    title:
      wealthMood === 'tycoon'
        ? 'Türkiye Ekonomisinde Zirve İmparatorluk'
        : wealthMood === 'tight'
        ? 'Holding Likidite Yönetimi Gerekli'
        : 'Ulusal Holding Yönetim Merkezi',
    subtitle:
      wealthMood === 'tycoon'
        ? 'BIST yatırımları, mega projeler ve 81 il genelinde büyüyen güçlü sermaye ağı.'
        : '81 ildeki şubelerini, finans portföyünü ve yönetim kadronu zirveden yönet.',
    accentColor: wealthMood === 'tight' ? '#E07A5F' : '#C8AE7D',
    skyTop: '#131A26',
    skyBottom: wealthMood === 'tycoon' ? '#2A2538' : '#1F2A3E',
    cashLabelTone: wealthMood === 'tight' ? 'danger' : 'gold',
    showCoinStacks,
    branchCount,
  };
}

export type JobSceneVariant =
  | 'espresso_bar'
  | 'gourmet_restaurant'
  | 'fashion_boutique'
  | 'supermarket_aisle'
  | 'corporate_office'
  | 'grand_hotel'
  | 'logistics_factory';

export function resolveJobSceneVariant(
  job: Pick<JobListing, 'id' | 'category' | 'title' | 'workplaceName'>
): JobSceneVariant {
  const text = `${job.id} ${job.title} ${job.workplaceName}`.toLocaleLowerCase('tr-TR');
  if (
    text.includes('fabrika') ||
    text.includes('depo') ||
    text.includes('lojistik') ||
    text.includes('üretim') ||
    text.includes('atölye')
  ) {
    return 'logistics_factory';
  }
  if (job.category === 'otel_turizm' || text.includes('otel') || text.includes('resepsiyon')) {
    return 'grand_hotel';
  }
  if (
    job.category === 'ofis' ||
    text.includes('ofis') ||
    text.includes('finans') ||
    text.includes('analist') ||
    text.includes('asistan')
  ) {
    return 'corporate_office';
  }
  if (job.category === 'magaza') {
    if (text.includes('market') || text.includes('kasiyer') || text.includes('reyon')) {
      return 'supermarket_aisle';
    }
    return 'fashion_boutique';
  }
  if (
    text.includes('restoran') ||
    text.includes('garson') ||
    text.includes('mutfak') ||
    text.includes('lokanta') ||
    text.includes('şef')
  ) {
    return 'gourmet_restaurant';
  }
  return 'espresso_bar';
}

export type BusinessVisualKey =
  | 'cafe'
  | 'restaurant'
  | 'parking'
  | 'gaming'
  | 'supermarket'
  | 'hotel'
  | 'mall'
  | 'factory'
  | 'energy'
  | 'shop_rental'
  | 'apartment_rental'
  | 'office_rental'
  | 'land_plot';

export interface BusinessVisualSpec {
  key: BusinessVisualKey;
  label: string;
  accent: string;
  roofColor: string;
  wallColor: string;
}

export function resolveBusinessVisualSpec(typeOrKind: string): BusinessVisualSpec {
  const id = (typeOrKind || '').toLowerCase();
  if (id === 'kafe' || id === 'cafe') {
    return { key: 'cafe', label: 'Kafe & Espresso', accent: '#D99B4E', roofColor: '#8B5A3C', wallColor: '#2B3545' };
  }
  if (id === 'restoran' || id === 'food') {
    return { key: 'restaurant', label: 'Gastronomi', accent: '#E07A5F', roofColor: '#9A3F35', wallColor: '#2B3342' };
  }
  if (id === 'otopark' || id === 'katli_otopark' || id === 'parking') {
    return { key: 'parking', label: 'Akıllı Otopark', accent: '#60A5FA', roofColor: '#334155', wallColor: '#243040' };
  }
  if (id === 'internet_kafe' || id === 'ps_salonu' || id === 'oyun_merkezi' || id === 'gaming') {
    return { key: 'gaming', label: 'E-Spor & Oyun', accent: '#8B5CF6', roofColor: '#3B2F63', wallColor: '#1E2538' };
  }
  if (id === 'supermarket' || id === 'retail') {
    return { key: 'supermarket', label: 'Süpermarket', accent: '#34D399', roofColor: '#1E6B52', wallColor: '#263442' };
  }
  if (id === 'otel' || id === 'hospitality') {
    return { key: 'hotel', label: 'Butik & Grand Otel', accent: '#C8AE7D', roofColor: '#5B4B36', wallColor: '#283142' };
  }
  if (id === 'avm' || id === 'mall') {
    return { key: 'mall', label: 'AVM & Plaza', accent: '#38BDF8', roofColor: '#2B4C7E', wallColor: '#233044' };
  }
  if (id === 'enerji_santrali' || id === 'energy') {
    return { key: 'energy', label: 'Enerji Santrali', accent: '#F59E0B', roofColor: '#4B5563', wallColor: '#222D3D' };
  }
  if (
    id === 'gida_fabrikasi' ||
    id === 'elektronik_fabrikasi' ||
    id === 'tekstil_fabrikasi' ||
    id.includes('fabrika') ||
    id === 'industry'
  ) {
    return { key: 'factory', label: 'Üretim Tesisi', accent: '#F97316', roofColor: '#475569', wallColor: '#252F3E' };
  }
  if (id === 'daire' || id.includes('apt') || id.includes('rezidans')) {
    return { key: 'apartment_rental', label: 'Konut & Rezidans', accent: '#7A9E7E', roofColor: '#3A5A4A', wallColor: '#293545' };
  }
  if (id === 'ofis' || id.includes('office') || id.includes('plaza')) {
    return { key: 'office_rental', label: 'Ticari Ofis Katı', accent: '#7E96B0', roofColor: '#334B69', wallColor: '#243144' };
  }
  if (id === 'arsa' || id.includes('land')) {
    return { key: 'land_plot', label: 'Yatırımlık Arsa', accent: '#A3E635', roofColor: '#3F6212', wallColor: '#23302A' };
  }
  return { key: 'shop_rental', label: 'Cadde Dükkânı', accent: '#C8AE7D', roofColor: '#6C5840', wallColor: '#2A3444' };
}

export type FinanceSectorKey =
  | 'aviation'
  | 'tech'
  | 'retail'
  | 'automotive'
  | 'energy'
  | 'banking'
  | 'industry'
  | 'telecom'
  | 'holding_ipo'
  | 'tax_ledger'
  | 'credit_vault'
  | 'forex';

export interface FinanceSectorSpec {
  key: FinanceSectorKey;
  accent: string;
  secondary: string;
  label: string;
}

export function resolveFinanceSectorSpec(sectorOrKey: string): FinanceSectorSpec {
  const s = (sectorOrKey || '').toLocaleLowerCase('tr-TR');
  if (s.includes('havac') || s.includes('lojistik') || s === 'thyl') {
    return { key: 'aviation', accent: '#38BDF8', secondary: '#0284C7', label: 'Havacılık' };
  }
  if (s.includes('teknoloji') || s.includes('savunma') || s.includes('yazılım') || s === 'asls') {
    return { key: 'tech', accent: '#818CF8', secondary: '#4F46E5', label: 'Teknoloji' };
  }
  if (s.includes('perakende') || s.includes('market') || s.includes('gıda') || s === 'bimx') {
    return { key: 'retail', accent: '#34D399', secondary: '#059669', label: 'Perakende' };
  }
  if (s.includes('otomotiv') || s.includes('araç') || s === 'togr') {
    return { key: 'automotive', accent: '#22D3EE', secondary: '#0891B2', label: 'Otomotiv' };
  }
  if (s.includes('enerji') || s.includes('petro') || s.includes('rafineri') || s === 'tupr') {
    return { key: 'energy', accent: '#FBBF24', secondary: '#D97706', label: 'Enerji' };
  }
  if (s.includes('banka') || s.includes('kredi') || s === 'grnt' || s === 'credit_vault') {
    return { key: 'credit_vault', accent: '#C8AE7D', secondary: '#9A7D4A', label: 'Bankacılık' };
  }
  if (s.includes('çelik') || s.includes('sanayi') || s.includes('fabrika') || s === 'ercl') {
    return { key: 'industry', accent: '#FB923C', secondary: '#C2410C', label: 'Sanayi' };
  }
  if (s.includes('telekom') || s.includes('iletişim') || s === 'trkc') {
    return { key: 'telecom', accent: '#A78BFA', secondary: '#7C3AED', label: 'İletişim' };
  }
  if (s.includes('vergi') || s.includes('muhasebe') || s.includes('bilanço') || s === 'tax_ledger') {
    return { key: 'tax_ledger', accent: '#7E96B0', secondary: '#475569', label: 'Vergi & Maliye' };
  }
  if (s.includes('döviz') || s.includes('forex') || s.includes('altın')) {
    return { key: 'forex', accent: '#F59E0B', secondary: '#B45309', label: 'Döviz & Emtia' };
  }
  if (s.includes('holding') || s.includes('ipo') || s.includes('borsa')) {
    return { key: 'holding_ipo', accent: '#C8AE7D', secondary: '#7A9E7E', label: 'Holding & BIST' };
  }
  return { key: 'banking', accent: '#7E96B0', secondary: '#334155', label: 'Finans' };
}

export type NpcPortraitRole =
  | StaffRole
  | 'accountant'
  | 'ceo'
  | 'rival_ai'
  | 'rival_player'
  | 'tenant';

export interface NpcPortraitSpec {
  gender: 'male' | 'female';
  skinColor: string;
  hairColor: string;
  hairStyle: number; // 0..3
  hasGlasses: boolean;
  hasFacialHair: boolean;
  hasEarrings: boolean;
  jacketColor: string;
  shirtColor: string;
  accentColor: string;
  attireKind: 'apron' | 'polo' | 'blazer' | 'suit' | 'tuxedo' | 'accountant';
  bgTint: string;
}

const SKIN_TONES = ['#F6D2B8', '#ECC1A1', '#DBA985', '#C78E6A', '#F1C6A9'];
const HAIR_COLORS = ['#1F242D', '#3D2B1F', '#5C4033', '#7A5438', '#4A4E5A', '#2B1F1D'];
const FEMALE_NAME_HINTS = [
  'ayşe', 'fatma', 'zeynep', 'elif', 'selin', 'defne', 'melis', 'deniz', 'esra',
  'gizem', 'buse', 'ipek', 'merve', 'ebru', 'gamze', 'aslı', 'ece', 'damla', 'ceren',
  'naz', 'pelin', 'seda', 'nil', 'eda', 'beyza', 'irem', 'kübra', 'yağmur', 'leyla',
];

function hashSeed(input: string): number {
  let h = 2166136261;
  for (let i = 0; i < input.length; i += 1) {
    h ^= input.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return Math.abs(h >>> 0);
}

export function generateNpcPortraitSpec(
  seedKey: string,
  role: NpcPortraitRole,
  displayName?: string
): NpcPortraitSpec {
  const h = hashSeed(`${seedKey}:${role}`);
  const lowerName = (displayName || seedKey).toLocaleLowerCase('tr-TR');
  const firstToken = lowerName.split(/\s+/)[0] || '';
  const nameLooksFemale = FEMALE_NAME_HINTS.some((n) => firstToken.includes(n));
  const gender: 'male' | 'female' = nameLooksFemale ? 'female' : h % 2 === 0 ? 'male' : 'female';

  const skinColor = SKIN_TONES[h % SKIN_TONES.length];
  const hairColor = HAIR_COLORS[(h >> 3) % HAIR_COLORS.length];
  const hairStyle = (h >> 6) % 4;
  const hasGlasses = role === 'accountant' ? true : (h >> 9) % 4 === 0;
  const hasFacialHair = gender === 'male' && (h >> 11) % 3 === 0;
  const hasEarrings = gender === 'female' && (h >> 12) % 2 === 0;

  switch (role) {
    case 'calisan':
      return {
        gender,
        skinColor,
        hairColor,
        hairStyle,
        hasGlasses,
        hasFacialHair,
        hasEarrings,
        jacketColor: '#3B4D61',
        shirtColor: '#DCE4EE',
        accentColor: '#A47D54',
        attireKind: 'apron',
        bgTint: '#233142',
      };
    case 'mudur_yardimcisi':
      return {
        gender,
        skinColor,
        hairColor,
        hairStyle,
        hasGlasses,
        hasFacialHair,
        hasEarrings,
        jacketColor: '#2F465E',
        shirtColor: '#E2E8F0',
        accentColor: '#7A9E7E',
        attireKind: 'polo',
        bgTint: '#20303C',
      };
    case 'sube_muduru':
      return {
        gender,
        skinColor,
        hairColor,
        hairStyle,
        hasGlasses,
        hasFacialHair,
        hasEarrings,
        jacketColor: '#283548',
        shirtColor: '#F1F5F9',
        accentColor: '#7E96B0',
        attireKind: 'blazer',
        bgTint: '#222F42',
      };
    case 'accountant':
      return {
        gender,
        skinColor,
        hairColor,
        hairStyle,
        hasGlasses: true,
        hasFacialHair,
        hasEarrings,
        jacketColor: '#30394A',
        shirtColor: '#E2E8F0',
        accentColor: '#C8AE7D',
        attireKind: 'accountant',
        bgTint: '#242D3E',
      };
    case 'ceo':
    case 'genel_mudur':
    case 'bolge_sorumlusu':
      return {
        gender,
        skinColor,
        hairColor,
        hairStyle,
        hasGlasses,
        hasFacialHair,
        hasEarrings,
        jacketColor: '#1E2634',
        shirtColor: '#F8FAFC',
        accentColor: '#C8AE7D',
        attireKind: 'tuxedo',
        bgTint: '#2A2736',
      };
    case 'rival_ai':
    case 'rival_player':
      return {
        gender,
        skinColor,
        hairColor,
        hairStyle,
        hasGlasses,
        hasFacialHair,
        hasEarrings,
        jacketColor: role === 'rival_player' ? '#2A3B52' : '#3B2832',
        shirtColor: '#F1F5F9',
        accentColor: role === 'rival_player' ? '#38BDF8' : '#E07A5F',
        attireKind: 'suit',
        bgTint: role === 'rival_player' ? '#1E2C3E' : '#2C222B',
      };
    default:
      return {
        gender,
        skinColor,
        hairColor,
        hairStyle,
        hasGlasses,
        hasFacialHair,
        hasEarrings,
        jacketColor: '#334155',
        shirtColor: '#E2E8F0',
        accentColor: '#7A9E7E',
        attireKind: 'blazer',
        bgTint: '#222D3C',
      };
  }
}

export type EventSceneKey =
  | 'supply_discount'
  | 'partnership_bonus'
  | 'discount_property'
  | 'promo_local'
  | 'promo_social'
  | 'promo_tv'
  | 'crisis_audit'
  | 'crisis_breakdown'
  | 'crisis_supply'
  | 'crisis_labor'
  | 'mega_project'
  | 'ipo_launch';

export function resolveEventVisualKey(kindOrText: string): EventSceneKey {
  const s = (kindOrText || '').toLocaleLowerCase('tr-TR');
  if (s === 'supply_discount' || s.includes('tedarik indirim') || s.includes('toptan')) {
    return 'supply_discount';
  }
  if (s === 'partnership_bonus' || s.includes('ortaklık') || s.includes('sponsor')) {
    return 'partnership_bonus';
  }
  if (s === 'discount_property' || s.includes('mülk') || s.includes('arsa') || s.includes('fırsat')) {
    return 'discount_property';
  }
  if (s === 'local_poster') return 'promo_local';
  if (s === 'social_media') return 'promo_social';
  if (s === 'tv_digital') return 'promo_tv';
  if (s.includes('vergi') || s.includes('denetim') || s.includes('müfettiş') || s.includes('ceza')) {
    return 'crisis_audit';
  }
  if (s.includes('arıza') || s.includes('kesinti') || s.includes('elektrik') || s.includes('bakım') || s.includes('yangın')) {
    return 'crisis_breakdown';
  }
  if (s.includes('grev') || s.includes('zam') || s.includes('personel') || s.includes('sendika')) {
    return 'crisis_labor';
  }
  if (s.includes('tedarik') || s.includes('enflasyon') || s.includes('kur') || s.includes('kriz')) {
    return 'crisis_supply';
  }
  if (s.includes('ipo') || s.includes('halka arz')) return 'ipo_launch';
  return 'mega_project';
}
