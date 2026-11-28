import type {
  CharacterAccessories,
  CharacterAccessoryId,
  CharacterBottomId,
  CharacterClothingLayers,
  CharacterEarringId,
  CharacterEyewearId,
  CharacterFacialHairId,
  CharacterGender,
  CharacterHairStyleId,
  CharacterHatId,
  CharacterOutfitId,
  CharacterProfile,
  CharacterShoesId,
  CharacterTopId,
  CharacterTraitCategoryId,
  CharacterTraitId,
  EmpireState,
} from '../types/game';

export interface CharacterSwatch {
  id: string;
  label: string;
  hex: string;
}

export interface HairStyleOption {
  id: CharacterHairStyleId;
  label: string;
  genders: CharacterGender[];
}

export interface AccessoryOption {
  id: CharacterAccessoryId;
  label: string;
  description: string;
}

export interface AccessorySlotOption<T extends string> {
  id: T;
  label: string;
  shortDesc: string;
}

export interface OutfitOption {
  id: Exclude<CharacterOutfitId, 'takim_elbise'>;
  label: string;
  shortDesc: string;
  defaultColor: string;
}

export interface ClothingLayerOption<T extends string> {
  id: T;
  label: string;
  shortDesc: string;
  defaultColor: string;
  femaleOnly?: boolean;
}

export interface TraitOption {
  id: CharacterTraitId;
  category: CharacterTraitCategoryId;
  categoryLabel: string;
  title: string;
  bonusBadge: string;
  shortBenefit: string;
  description: string;
  tipMultiplier: number; // 1.20 for sosyal
  xpMultiplier: number; // 1.15 for hizli_ogrenen
  rentDiscountRate: number; // 0.10 for pazarlikci
  expenseDiscountRate: number; // 0.08 for hesap_uzmani
  shiftWageMultiplier: number; // 1.15 for caliskan
  revenueMultiplier: number; // 1.10 for girisimci
  loanInterestDiscount: number; // 0.03 (~15% relative reduction) for kredi_uzmani
  startingCreditScoreBonus: number; // +50 for kredi_uzmani
  startingBrandRecognitionBonus: number; // +12 for marka_mimari
  marketingBoostMultiplier: number; // 1.12 for marka_mimari
}

/** Expanded gender-appropriate hairstyles (8 per gender) */
export const HAIR_STYLE_OPTIONS: HairStyleOption[] = [
  { id: 'uzun', label: 'Uzun', genders: ['female', 'male'] },
  { id: 'dalgali', label: 'Dalgalı', genders: ['female', 'male'] },
  { id: 'uzun_topuz', label: 'Uzun Topuz', genders: ['female'] },
  { id: 'kut', label: 'Küt', genders: ['female'] },
  { id: 'at_kuyrugu', label: 'At Kuyruğu', genders: ['female'] },
  { id: 'orgulu', label: 'Örgülü', genders: ['female'] },
  { id: 'kivircik', label: 'Kıvırcık', genders: ['female', 'male'] },
  { id: 'modern', label: 'Modern', genders: ['male', 'female'] },
  { id: 'kisa', label: 'Kısa', genders: ['male'] },
  { id: 'yan_ayrik', label: 'Yan Ayrık', genders: ['male'] },
  { id: 'daginik', label: 'Dağınık', genders: ['male'] },
  { id: 'kisa_kesim', label: 'Kısa Kesim', genders: ['male'] },
];

/** Broad natural + muted pastel hair color palette (12 matte tones) */
export const HAIR_COLOR_SWATCHES: CharacterSwatch[] = [
  { id: 'ebony', label: 'Koyu Siyah', hex: '#282E38' },
  { id: 'espresso', label: 'Koyu Kahve', hex: '#4B362A' },
  { id: 'chestnut', label: 'Kestane', hex: '#7A543A' },
  { id: 'hazelnut', label: 'Fındık Kabuğu', hex: '#9A6F4E' },
  { id: 'honey', label: 'Kumral', hex: '#B48E5B' },
  { id: 'champagne', label: 'Mat Sarı', hex: '#CEB47C' },
  { id: 'copper', label: 'Bakır', hex: '#A96045' },
  { id: 'auburn', label: 'Kızıl', hex: '#8F4C3C' },
  { id: 'silver', label: 'Gümüş Gri', hex: '#8492A6' },
  { id: 'pastel_lavender', label: 'Pastel Lavanta', hex: '#8B7EA6' },
  { id: 'pastel_sage', label: 'Pastel Adaçayı', hex: '#6E8F7B' },
  { id: 'midnight_blue', label: 'Gece Mavisi', hex: '#47617E' },
];

/** Enriched natural skin tone spectrum (8 matte tones) */
export const SKIN_TONE_SWATCHES: CharacterSwatch[] = [
  { id: 'porcelain', label: 'Porselen', hex: '#FADBC0' },
  { id: 'fair', label: 'Açık Ten', hex: '#F4C6A0' },
  { id: 'warm_ivory', label: 'Sıcak Fildişi', hex: '#E8B58C' },
  { id: 'wheat', label: 'Buğday', hex: '#D89F74' },
  { id: 'olive', label: 'Zeytin', hex: '#C68C60' },
  { id: 'caramel', label: 'Esmer', hex: '#AD7750' },
  { id: 'bronze', label: 'Bronz', hex: '#8F5E3E' },
  { id: 'deep', label: 'Koyu Kahve', hex: '#68422C' },
];

/** Legacy single-accessory list retained for backward compatibility */
export const ACCESSORY_OPTIONS: AccessoryOption[] = [
  { id: 'gozluk', label: 'Gözlük', description: 'İnce çerçeveli klasik gözlük' },
  { id: 'kupe', label: 'Küpe', description: 'Mat altın halka küpe' },
  { id: 'sakal_biyik', label: 'Sakal/Bıyık', description: 'Bakımlı kısa sakal ve bıyık' },
  { id: 'yok', label: 'Yok', description: 'Aksesuar kullanma' },
];

/** Multi-slot combinable accessory catalogs */
export const EYEWEAR_OPTIONS: AccessorySlotOption<CharacterEyewearId>[] = [
  { id: 'yok', label: 'Yok', shortDesc: 'Gözlüksüz' },
  { id: 'klasik_gozluk', label: 'Klasik', shortDesc: 'İnce dikdörtgen çerçeve' },
  { id: 'yuvarlak_gozluk', label: 'Yuvarlak', shortDesc: 'Mat altın yuvarlak çerçeve' },
  { id: 'gunes_gozlugu', label: 'Güneş', shortDesc: 'Koyu camlı güneş gözlüğü' },
];

export const EARRING_OPTIONS: AccessorySlotOption<CharacterEarringId>[] = [
  { id: 'yok', label: 'Yok', shortDesc: 'Küpesiz' },
  { id: 'altin_halka', label: 'Altın Halka', shortDesc: 'Mat altın halka küpe' },
  { id: 'inci_kupe', label: 'İnci', shortDesc: 'Klasik sade inci küpe' },
];

export const HAT_OPTIONS: AccessorySlotOption<CharacterHatId>[] = [
  { id: 'yok', label: 'Yok', shortDesc: 'Şapkasız' },
  { id: 'kep', label: 'Kep', shortDesc: 'Günlük spor kep şapka' },
  { id: 'bere', label: 'Bere', shortDesc: 'Mat örgülü şehir beresi' },
  { id: 'fotr', label: 'Fötr', shortDesc: 'Klasik kurdeleli fötr şapka' },
];

export const FACIAL_HAIR_OPTIONS: AccessorySlotOption<CharacterFacialHairId>[] = [
  { id: 'yok', label: 'Yok', shortDesc: 'Tıraşlı' },
  { id: 'kirli_sakal', label: 'Kirli Sakal', shortDesc: 'Hafif gölgeli kısa sakal' },
  { id: 'bakimli_sakal', label: 'Bakımlı', shortDesc: 'Düzgün tam sakal ve bıyık' },
  { id: 'klasik_biyik', label: 'Bıyık', shortDesc: 'Klasik bıyık stili' },
];

/** Legacy 4-outfit preset list retained for backward compatibility */
export const OUTFIT_OPTIONS: OutfitOption[] = [
  {
    id: 'barista_onlugu',
    label: 'Barista Önlüğü',
    shortDesc: 'Kafe ve servis vardiyalarına uygun klasik önlük',
    defaultColor: '#8F7356',
  },
  {
    id: 'gunluk_kiyafet',
    label: 'Günlük Kıyafet',
    shortDesc: 'Rahat kapüşonlu sweatshirt ve günlük tarz',
    defaultColor: '#7A9E7E',
  },
  {
    id: 'ofis_gomlegi',
    label: 'Ofis Gömleği',
    shortDesc: 'Düzenli yaka gömlek ile kurumsal başlangıç',
    defaultColor: '#7E96B0',
  },
  {
    id: 'isci_tulumu',
    label: 'İşçi Tulumu',
    shortDesc: 'Atölye, depo ve saha işlerine özel askılı tulum',
    defaultColor: '#5B738C',
  },
];

/** Independent Layered Clothing Catalogs: Tops, Bottoms & Shoes */
export const TOP_OPTIONS: ClothingLayerOption<CharacterTopId>[] = [
  {
    id: 'barista_onlugu',
    label: 'Barista Önlüğü',
    shortDesc: 'Önlük + uzun kollu gömlek',
    defaultColor: '#8F7356',
  },
  {
    id: 'tisort',
    label: 'Tişört',
    shortDesc: 'Sade yakalı günlük tişört',
    defaultColor: '#7A9E7E',
  },
  {
    id: 'ofis_gomlegi',
    label: 'Ofis Gömleği',
    shortDesc: 'Düğmeli klasik yaka gömlek',
    defaultColor: '#68829E',
  },
  {
    id: 'kapusonlu',
    label: 'Kapüşonlu',
    shortDesc: 'Bağcıklı rahat sweatshirt',
    defaultColor: '#5D7057',
  },
  {
    id: 'blazer_ceket',
    label: 'Blazer Ceket',
    shortDesc: 'Şık yakalı günlük ceket',
    defaultColor: '#344154',
  },
  {
    id: 'kot_ceket',
    label: 'Kot Ceket',
    shortDesc: 'Dikişli sokak stili ceket',
    defaultColor: '#68829E',
  },
  {
    id: 'isci_tulumu',
    label: 'İşçi Tulumu',
    shortDesc: 'Askılı dayanıklı saha tulumu',
    defaultColor: '#283240',
  },
];

export const BOTTOM_OPTIONS: ClothingLayerOption<CharacterBottomId>[] = [
  {
    id: 'klasik_pantolon',
    label: 'Klasik Pantolon',
    shortDesc: 'Düz kesim günlük/ofis pantolonu',
    defaultColor: '#344154',
  },
  {
    id: 'kot_pantolon',
    label: 'Kot Pantolon',
    shortDesc: 'Cep detaylı denim pantolon',
    defaultColor: '#68829E',
  },
  {
    id: 'kumas_sort',
    label: 'Kumaş Şort',
    shortDesc: 'Rahat diz üstü şort',
    defaultColor: '#8F7356',
  },
  {
    id: 'kalem_etek',
    label: 'Kalem Etek',
    shortDesc: 'Klasik dar kesim etek',
    defaultColor: '#283240',
    femaleOnly: true,
  },
  {
    id: 'pileli_etek',
    label: 'Pileli Etek',
    shortDesc: 'Hareketli pileli günlük etek',
    defaultColor: '#6E5A75',
    femaleOnly: true,
  },
];

export const SHOES_OPTIONS: ClothingLayerOption<CharacterShoesId>[] = [
  {
    id: 'spor',
    label: 'Spor Ayakkabı',
    shortDesc: 'Beyaz tabanlı rahat sneaker',
    defaultColor: '#64748B',
  },
  {
    id: 'klasik',
    label: 'Klasik Loafer',
    shortDesc: 'Şık deri ofis ayakkabısı',
    defaultColor: '#4E3A2F',
  },
  {
    id: 'bot',
    label: 'Bot',
    shortDesc: 'Yüksek bilekli sağlam bot',
    defaultColor: '#8F6A4A',
  },
  {
    id: 'babet',
    label: 'Babet / Topuklu',
    shortDesc: 'Zarif ince kesim ayakkabı',
    defaultColor: '#273140',
  },
];

/** Broad matte clothing color palette (10 tones for tops & bottoms) */
export const OUTFIT_COLOR_SWATCHES: CharacterSwatch[] = [
  { id: 'coffee', label: 'Sıcak Kahve', hex: '#8F7356' },
  { id: 'sage', label: 'Adaçayı Yeşili', hex: '#7A9E7E' },
  { id: 'steel', label: 'Çelik Mavi', hex: '#68829E' },
  { id: 'slate', label: 'Koyu Arduvaz', hex: '#344154' },
  { id: 'charcoal', label: 'Antrasit', hex: '#283240' },
  { id: 'terracotta', label: 'Kiremit', hex: '#9F5C52' },
  { id: 'gold', label: 'Mat Hardal', hex: '#B89B67' },
  { id: 'plum', label: 'Mat Mürdüm', hex: '#6E5A75' },
  { id: 'olive', label: 'Haki Yeşil', hex: '#5D7057' },
  { id: 'cream', label: 'Kırık Krem', hex: '#C7C1B4' },
];

/** Dedicated matte shoe color palette (8 tones) */
export const SHOE_COLOR_SWATCHES: CharacterSwatch[] = [
  { id: 'obsidian', label: 'Koyu Füme', hex: '#273140' },
  { id: 'espresso', label: 'Koyu Kahve', hex: '#4E3A2F' },
  { id: 'camel', label: 'Taba', hex: '#8F6A4A' },
  { id: 'navy', label: 'Lacivert', hex: '#3A4E69' },
  { id: 'slate_gray', label: 'Taş Grisi', hex: '#64748B' },
  { id: 'sage', label: 'Adaçayı', hex: '#648369' },
  { id: 'burgundy', label: 'Bordo', hex: '#7D4648' },
  { id: 'offwhite', label: 'Kırık Beyaz', hex: '#CBD5E1' },
];

export const TRAIT_CATEGORIES: Array<{ id: CharacterTraitCategoryId | 'all'; label: string }> = [
  { id: 'all', label: 'Tümü (8)' },
  { id: 'kariyer', label: 'Kariyer & Vardiya' },
  { id: 'ticaret', label: 'Ticaret & İşletme' },
  { id: 'finans', label: 'Finans & Holding' },
];

/** 8 diverse career-path starting traits (players can combine up to 2!) */
export const STARTING_TRAITS: TraitOption[] = [
  {
    id: 'sosyal',
    category: 'kariyer',
    categoryLabel: 'Kariyer & Vardiya',
    title: 'Sosyal',
    bonusBadge: '+%20 Bahşiş',
    shortBenefit: '+%20 Bahşiş',
    description: 'Müşteri etkileşimlerinden ve vardiyalardan ekstra bahşiş kazancı.',
    tipMultiplier: 1.2,
    xpMultiplier: 1.0,
    rentDiscountRate: 0,
    expenseDiscountRate: 0,
    shiftWageMultiplier: 1.0,
    revenueMultiplier: 1.0,
    loanInterestDiscount: 0,
    startingCreditScoreBonus: 0,
    startingBrandRecognitionBonus: 0,
    marketingBoostMultiplier: 1.0,
  },
  {
    id: 'caliskan',
    category: 'kariyer',
    categoryLabel: 'Kariyer & Vardiya',
    title: 'Çalışkan',
    bonusBadge: '+%15 Vardiya Maaşı',
    shortBenefit: '+%15 Vardiya Maaşı',
    description: 'Vardiya yevmiyelerinde ve terfi primlerinde kalıcı maaş artışı.',
    tipMultiplier: 1.0,
    xpMultiplier: 1.0,
    rentDiscountRate: 0,
    expenseDiscountRate: 0,
    shiftWageMultiplier: 1.15,
    revenueMultiplier: 1.0,
    loanInterestDiscount: 0,
    startingCreditScoreBonus: 0,
    startingBrandRecognitionBonus: 0,
    marketingBoostMultiplier: 1.0,
  },
  {
    id: 'hizli_ogrenen',
    category: 'kariyer',
    categoryLabel: 'Kariyer & Vardiya',
    title: 'Hızlı Öğrenen',
    bonusBadge: '+%15 XP',
    shortBenefit: '+%15 XP',
    description: 'Vardiyalar, il açılışları ve işletme hamlelerinde daha hızlı seviye atlama.',
    tipMultiplier: 1.0,
    xpMultiplier: 1.15,
    rentDiscountRate: 0,
    expenseDiscountRate: 0,
    shiftWageMultiplier: 1.0,
    revenueMultiplier: 1.0,
    loanInterestDiscount: 0,
    startingCreditScoreBonus: 0,
    startingBrandRecognitionBonus: 0,
    marketingBoostMultiplier: 1.0,
  },
  {
    id: 'pazarlikci',
    category: 'ticaret',
    categoryLabel: 'Ticaret & İşletme',
    title: 'Pazarlıkçı',
    bonusBadge: '-%10 Kira & Kurulum',
    shortBenefit: '-%10 Kira & Kurulum',
    description: 'Yeni işyeri kurulum maliyeti ve günlük kira giderlerinde kalıcı indirim.',
    tipMultiplier: 1.0,
    xpMultiplier: 1.0,
    rentDiscountRate: 0.1,
    expenseDiscountRate: 0,
    shiftWageMultiplier: 1.0,
    revenueMultiplier: 1.0,
    loanInterestDiscount: 0,
    startingCreditScoreBonus: 0,
    startingBrandRecognitionBonus: 0,
    marketingBoostMultiplier: 1.0,
  },
  {
    id: 'hesap_uzmani',
    category: 'ticaret',
    categoryLabel: 'Ticaret & İşletme',
    title: 'Hesap Uzmanı',
    bonusBadge: '-%8 İşletme Gideri',
    shortBenefit: '-%8 İşletme Gideri',
    description: 'Tedarik, bordro, kira ve merkez bürokrasi giderlerinde maliyet avantajı.',
    tipMultiplier: 1.0,
    xpMultiplier: 1.0,
    rentDiscountRate: 0,
    expenseDiscountRate: 0.08,
    shiftWageMultiplier: 1.0,
    revenueMultiplier: 1.0,
    loanInterestDiscount: 0,
    startingCreditScoreBonus: 0,
    startingBrandRecognitionBonus: 0,
    marketingBoostMultiplier: 1.0,
  },
  {
    id: 'girisimci',
    category: 'ticaret',
    categoryLabel: 'Ticaret & İşletme',
    title: 'Girişimci',
    bonusBadge: '+%10 Şube Cirosu',
    shortBenefit: '+%10 Şube Cirosu',
    description: 'Kurduğun tüm şubelerde müşteri dönüşümü ve saatlik ciro artışı.',
    tipMultiplier: 1.0,
    xpMultiplier: 1.0,
    rentDiscountRate: 0,
    expenseDiscountRate: 0,
    shiftWageMultiplier: 1.0,
    revenueMultiplier: 1.1,
    loanInterestDiscount: 0,
    startingCreditScoreBonus: 0,
    startingBrandRecognitionBonus: 0,
    marketingBoostMultiplier: 1.0,
  },
  {
    id: 'kredi_uzmani',
    category: 'finans',
    categoryLabel: 'Finans & Holding',
    title: 'Finans Dehası',
    bonusBadge: '-%15 Faiz · +50 Skor',
    shortBenefit: '-%15 Faiz · +50 Skor',
    description: 'Daha yüksek başlangıç kredi notu ve ticari banka kredilerinde faiz indirimi.',
    tipMultiplier: 1.0,
    xpMultiplier: 1.0,
    rentDiscountRate: 0,
    expenseDiscountRate: 0,
    shiftWageMultiplier: 1.0,
    revenueMultiplier: 1.0,
    loanInterestDiscount: 0.03,
    startingCreditScoreBonus: 50,
    startingBrandRecognitionBonus: 0,
    marketingBoostMultiplier: 1.0,
  },
  {
    id: 'marka_mimari',
    category: 'finans',
    categoryLabel: 'Finans & Holding',
    title: 'Marka Mimarı',
    bonusBadge: '+12 Tanınırlık · +%12 Reklam',
    shortBenefit: '+12 Tanınırlık · +%12 Reklam',
    description: 'Kariyere güçlü marka bilinirliğiyle başla ve reklam kampanyalarından daha yüksek verim al.',
    tipMultiplier: 1.0,
    xpMultiplier: 1.0,
    rentDiscountRate: 0,
    expenseDiscountRate: 0,
    shiftWageMultiplier: 1.0,
    revenueMultiplier: 1.0,
    loanInterestDiscount: 0,
    startingCreditScoreBonus: 0,
    startingBrandRecognitionBonus: 12,
    marketingBoostMultiplier: 1.12,
  },
];

export const MAX_STARTING_TRAITS = 2;

export function getHairStylesForGender(gender: CharacterGender): HairStyleOption[] {
  return HAIR_STYLE_OPTIONS.filter((h) => h.genders.includes(gender));
}

export function getDefaultHairStyleForGender(gender: CharacterGender): CharacterHairStyleId {
  return gender === 'female' ? 'uzun' : 'kisa';
}

export function mapTopToLegacyOutfit(top: CharacterTopId): Exclude<CharacterOutfitId, 'takim_elbise'> {
  switch (top) {
    case 'barista_onlugu':
      return 'barista_onlugu';
    case 'ofis_gomlegi':
    case 'blazer_ceket':
      return 'ofis_gomlegi';
    case 'isci_tulumu':
      return 'isci_tulumu';
    default:
      return 'gunluk_kiyafet';
  }
}

export function mapLegacyOutfitToTop(outfit: Exclude<CharacterOutfitId, 'takim_elbise'>): CharacterTopId {
  switch (outfit) {
    case 'barista_onlugu':
      return 'barista_onlugu';
    case 'ofis_gomlegi':
      return 'ofis_gomlegi';
    case 'isci_tulumu':
      return 'isci_tulumu';
    case 'gunluk_kiyafet':
    default:
      return 'kapusonlu';
  }
}

export function resolveCharacterAccessories(profile: CharacterProfile): CharacterAccessories {
  if (profile.accessories) {
    return {
      eyewear: profile.accessories.eyewear ?? 'yok',
      earring: profile.accessories.earring ?? 'yok',
      hat: profile.accessories.hat ?? 'yok',
      facialHair:
        profile.gender === 'female' ? 'yok' : profile.accessories.facialHair ?? 'yok',
    };
  }
  return {
    eyewear: profile.accessory === 'gozluk' ? 'klasik_gozluk' : 'yok',
    earring: profile.accessory === 'kupe' ? 'altin_halka' : 'yok',
    hat: 'yok',
    facialHair:
      profile.gender === 'male' && profile.accessory === 'sakal_biyik'
        ? 'bakimli_sakal'
        : 'yok',
  };
}

export function deriveLegacyAccessory(accessories: CharacterAccessories): CharacterAccessoryId {
  if (accessories.eyewear !== 'yok') return 'gozluk';
  if (accessories.facialHair !== 'yok') return 'sakal_biyik';
  if (accessories.earring !== 'yok') return 'kupe';
  return 'yok';
}

export function resolveCharacterClothing(profile: CharacterProfile): CharacterClothingLayers {
  if (profile.clothing) {
    return profile.clothing;
  }
  return {
    top: mapLegacyOutfitToTop(profile.outfit),
    topColor: profile.outfitColor || '#8F7356',
    bottom: 'klasik_pantolon',
    bottomColor: '#344154',
    shoes: 'spor',
    shoesColor: '#273140',
  };
}

export function createDefaultCharacterProfile(
  name = '',
  gender: CharacterGender = 'female'
): CharacterProfile {
  const accessories: CharacterAccessories = {
    eyewear: 'yok',
    earring: 'yok',
    hat: 'yok',
    facialHair: 'yok',
  };
  const clothing: CharacterClothingLayers = {
    top: 'barista_onlugu',
    topColor: '#8F7356',
    bottom: 'klasik_pantolon',
    bottomColor: '#344154',
    shoes: 'spor',
    shoesColor: '#273140',
  };
  return {
    name,
    gender,
    hairStyle: getDefaultHairStyleForGender(gender),
    hairColor: HAIR_COLOR_SWATCHES[0].hex,
    skinTone: SKIN_TONE_SWATCHES[1].hex,
    accessory: 'yok',
    accessories,
    outfit: 'barista_onlugu',
    outfitColor: clothing.topColor,
    clothing,
    traitId: 'sosyal',
    secondaryTraitId: null,
  };
}

export function sanitizeCharacterForGender(
  profile: CharacterProfile,
  nextGender: CharacterGender
): CharacterProfile {
  const allowedHair = getHairStylesForGender(nextGender);
  const hairValid = allowedHair.some((h) => h.id === profile.hairStyle);
  const genderChanged = profile.gender !== nextGender;
  const resolvedAcc = resolveCharacterAccessories(profile);
  const nextAccessories: CharacterAccessories = {
    ...resolvedAcc,
    facialHair: nextGender === 'female' ? 'yok' : resolvedAcc.facialHair,
  };
  const nextLegacyAccessory =
    nextGender === 'female' && profile.accessory === 'sakal_biyik'
      ? deriveLegacyAccessory(nextAccessories)
      : profile.accessories
      ? deriveLegacyAccessory(nextAccessories)
      : profile.accessory;

  const clothing = resolveCharacterClothing(profile);
  const nextBottom: CharacterBottomId =
    nextGender === 'male' && (clothing.bottom === 'kalem_etek' || clothing.bottom === 'pileli_etek')
      ? 'klasik_pantolon'
      : clothing.bottom;

  return {
    ...profile,
    gender: nextGender,
    hairStyle:
      genderChanged || !hairValid
        ? getDefaultHairStyleForGender(nextGender)
        : profile.hairStyle,
    accessory: nextLegacyAccessory,
    accessories: nextAccessories,
    clothing: {
      ...clothing,
      bottom: nextBottom,
    },
  };
}

export function getTraitOption(traitId?: CharacterTraitId | null): TraitOption {
  return STARTING_TRAITS.find((t) => t.id === traitId) ?? STARTING_TRAITS[0];
}

export function getSelectedTraitsForProfile(profile?: CharacterProfile | null): TraitOption[] {
  if (!profile) return [];
  const primary = getTraitOption(profile.traitId);
  if (profile.secondaryTraitId && profile.secondaryTraitId !== profile.traitId) {
    return [primary, getTraitOption(profile.secondaryTraitId)];
  }
  return [primary];
}

export interface CharacterTraitModifiers {
  trait: TraitOption;
  traits: TraitOption[];
  tipMultiplier: number;
  xpMultiplier: number;
  rentDiscountRate: number;
  expenseDiscountRate: number;
  shiftWageMultiplier: number;
  revenueMultiplier: number;
  loanInterestDiscount: number;
  startingCreditScoreBonus: number;
  startingBrandRecognitionBonus: number;
  marketingBoostMultiplier: number;
}

export function getCharacterTraitModifiers(
  stateOrTrait?: Pick<EmpireState, 'character'> | CharacterTraitId | null
): CharacterTraitModifiers {
  let traitIds: CharacterTraitId[] = [];
  if (typeof stateOrTrait === 'string') {
    traitIds = [stateOrTrait];
  } else if (stateOrTrait?.character?.traitId) {
    traitIds = [stateOrTrait.character.traitId];
    if (
      stateOrTrait.character.secondaryTraitId &&
      stateOrTrait.character.secondaryTraitId !== stateOrTrait.character.traitId
    ) {
      traitIds.push(stateOrTrait.character.secondaryTraitId);
    }
  }

  if (traitIds.length === 0) {
    return {
      trait: STARTING_TRAITS[0],
      traits: [],
      tipMultiplier: 1.0,
      xpMultiplier: 1.0,
      rentDiscountRate: 0,
      expenseDiscountRate: 0,
      shiftWageMultiplier: 1.0,
      revenueMultiplier: 1.0,
      loanInterestDiscount: 0,
      startingCreditScoreBonus: 0,
      startingBrandRecognitionBonus: 0,
      marketingBoostMultiplier: 1.0,
    };
  }

  const resolvedTraits = traitIds.map((id) => getTraitOption(id));
  return resolvedTraits.reduce<CharacterTraitModifiers>(
    (acc, t) => ({
      trait: acc.trait,
      traits: resolvedTraits,
      tipMultiplier: Number((acc.tipMultiplier * t.tipMultiplier).toFixed(4)),
      xpMultiplier: Number((acc.xpMultiplier * t.xpMultiplier).toFixed(4)),
      rentDiscountRate: Math.min(0.25, Number((acc.rentDiscountRate + t.rentDiscountRate).toFixed(4))),
      expenseDiscountRate: Math.min(
        0.2,
        Number((acc.expenseDiscountRate + t.expenseDiscountRate).toFixed(4))
      ),
      shiftWageMultiplier: Number((acc.shiftWageMultiplier * t.shiftWageMultiplier).toFixed(4)),
      revenueMultiplier: Number((acc.revenueMultiplier * t.revenueMultiplier).toFixed(4)),
      loanInterestDiscount: Math.min(
        0.08,
        Number((acc.loanInterestDiscount + t.loanInterestDiscount).toFixed(4))
      ),
      startingCreditScoreBonus: acc.startingCreditScoreBonus + t.startingCreditScoreBonus,
      startingBrandRecognitionBonus:
        acc.startingBrandRecognitionBonus + t.startingBrandRecognitionBonus,
      marketingBoostMultiplier: Number(
        (acc.marketingBoostMultiplier * t.marketingBoostMultiplier).toFixed(4)
      ),
    }),
    {
      trait: resolvedTraits[0],
      traits: resolvedTraits,
      tipMultiplier: 1.0,
      xpMultiplier: 1.0,
      rentDiscountRate: 0,
      expenseDiscountRate: 0,
      shiftWageMultiplier: 1.0,
      revenueMultiplier: 1.0,
      loanInterestDiscount: 0,
      startingCreditScoreBonus: 0,
      startingBrandRecognitionBonus: 0,
      marketingBoostMultiplier: 1.0,
    }
  );
}

/**
 * Automatically upgrades the player's visual outfit to an executive suit ("Takım Elbise")
 * once they reach Şube Müdürü promotion or manage 3+ branches (Holding leadership stage).
 */
export function shouldWearExecutiveSuit(
  state?: Pick<EmpireState, 'businesses' | 'career' | 'officeTierId'> | null
): boolean {
  if (!state) return false;
  if ((state.businesses?.length ?? 0) >= 3) return true;
  if (state.career?.rankId === 'sube_muduru') return true;
  if (
    state.officeTierId === 'plaza_floor' ||
    state.officeTierId === 'bosphorus_suite' ||
    state.officeTierId === 'holding_tower'
  ) {
    return true;
  }
  return false;
}

export function resolveEffectiveCharacterOutfit(
  profile: CharacterProfile,
  state?: Pick<EmpireState, 'businesses' | 'career' | 'officeTierId'> | null
): CharacterOutfitId {
  return shouldWearExecutiveSuit(state) ? 'takim_elbise' : profile.outfit;
}
