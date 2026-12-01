import type {
  EmpireState,
  RemoteBusinessRecord,
  SmartphoneModelId,
  SmartphoneState,
  SmartphoneThemeId,
} from '../types/game';
import { appendAccountTransaction } from './accountLedger';

// ── Fictional Smartphone Brands & Models ─────────────────────────────────────

export interface SmartphoneModelDef {
  id: SmartphoneModelId;
  brand: string;
  name: string;
  tagline: string;
  price: number;
  prestigeBonus: number;
  chassisColor: string;
  frameAccent: string;
  bezelStyle: 'notch' | 'island' | 'punch' | 'edge';
  cameraLabel: string;
}

export const SMARTPHONE_MODELS: SmartphoneModelDef[] = [
  {
    id: 'turka_nova',
    brand: 'TurkaPhone',
    name: 'TurkaPhone Nova 1',
    tagline: 'Dayanıklı başlangıç serisi · Mat arduvaz kasa',
    price: 0,
    prestigeBonus: 0,
    chassisColor: '#1E293B',
    frameAccent: '#64748B',
    bezelStyle: 'notch',
    cameraLabel: 'Dual 48MP',
  },
  {
    id: 'bosphorus_edge',
    brand: 'Bosphorus Mobile',
    name: 'Bosphorus Edge Pro',
    tagline: 'Fırçalanmış titanyum çerçeve · Dinamik Ada',
    price: 18_000,
    prestigeBonus: 4,
    chassisColor: '#172033',
    frameAccent: '#38BDF8',
    bezelStyle: 'island',
    cameraLabel: 'Triple Pro 108MP',
  },
  {
    id: 'anatolia_titan',
    brand: 'Anatolia Tech',
    name: 'Anatolia Titan S',
    tagline: 'Altın şeritli seramik gövde · Yönetici prestiji',
    price: 65_000,
    prestigeBonus: 9,
    chassisColor: '#1B1917',
    frameAccent: '#F59E0B',
    bezelStyle: 'punch',
    cameraLabel: 'Leica-X 200MP',
  },
  {
    id: 'lumina_fold',
    brand: 'Lumina',
    name: 'Lumina Fold X',
    tagline: 'Amiral gemisi katlanabilir seri · Maksimum prestij',
    price: 240_000,
    prestigeBonus: 16,
    chassisColor: '#161B2E',
    frameAccent: '#A78BFA',
    bezelStyle: 'edge',
    cameraLabel: 'Cinema Quad 8K',
  },
];

// ── Customizable Smartphone Themes ───────────────────────────────────────────

export interface SmartphoneThemeDef {
  id: SmartphoneThemeId;
  name: string;
  price: number;
  wallpaperClass: string;
  accentHex: string;
  accentSoftBg: string;
  previewSwatch: [string, string];
}

export const SMARTPHONE_THEMES: SmartphoneThemeDef[] = [
  {
    id: 'slate_classic',
    name: 'Gece Arduvaz',
    price: 0,
    wallpaperClass: 'from-[#181F29] via-[#1E293B] to-[#0F172A]',
    accentHex: '#C8AE7D',
    accentSoftBg: 'rgba(200, 174, 125, 0.16)',
    previewSwatch: ['#181F29', '#C8AE7D'],
  },
  {
    id: 'emerald_vault',
    name: 'Zümrüt Kasa',
    price: 3_500,
    wallpaperClass: 'from-[#0D2320] via-[#13332C] to-[#0F172A]',
    accentHex: '#34D399',
    accentSoftBg: 'rgba(52, 211, 153, 0.16)',
    previewSwatch: ['#0D2320', '#34D399'],
  },
  {
    id: 'bosphorus_sky',
    name: 'Boğaz Safiri',
    price: 5_000,
    wallpaperClass: 'from-[#0F2438] via-[#173352] to-[#111827]',
    accentHex: '#38BDF8',
    accentSoftBg: 'rgba(56, 189, 248, 0.16)',
    previewSwatch: ['#0F2438', '#38BDF8'],
  },
  {
    id: 'sunset_coral',
    name: 'Gün Batımı Mercan',
    price: 7_500,
    wallpaperClass: 'from-[#2D1A22] via-[#3A2226] to-[#181F29]',
    accentHex: '#FB7185',
    accentSoftBg: 'rgba(251, 113, 133, 0.16)',
    previewSwatch: ['#2D1A22', '#FB7185'],
  },
  {
    id: 'royal_gold',
    name: 'Kraliyet Altını',
    price: 15_000,
    wallpaperClass: 'from-[#241E14] via-[#312615] to-[#141923]',
    accentHex: '#FBBF24',
    accentSoftBg: 'rgba(251, 191, 36, 0.18)',
    previewSwatch: ['#241E14', '#FBBF24'],
  },
];

// ── Initialization & Selectors ───────────────────────────────────────────────

export function createInitialSmartphoneState(initialName = 'patron'): SmartphoneState {
  const clean = normalizeRawHandle(initialName) || 'patron';
  const defaultHandle = `@${clean.slice(0, 14)}`;
  return {
    modelId: 'turka_nova',
    ownedModelIds: ['turka_nova'],
    themeId: 'slate_classic',
    ownedThemeIds: ['slate_classic'],
    handle: defaultHandle,
    ownedHandles: [defaultHandle],
    dmHistory: [
      {
        id: 'dm-welcome-1',
        contactId: 'exec-banker',
        contactName: 'Hakan Demir (Banka Müdürü)',
        sender: 'them',
        text: 'Hoş geldiniz! Kredi limitiniz ve yatırım fırsatları için istediğiniz zaman mesaj atabilir veya sesli arayabilirsiniz.',
        timestamp: Date.now() - 120_000,
      },
    ],
    callLog: [],
    slotSpins: 0,
    rouletteSpins: 0,
    totalCasinoNet: 0,
  };
}

export function getSmartphoneState(state: Pick<EmpireState, 'smartphone' | 'character'>): SmartphoneState {
  if (state.smartphone) return state.smartphone;
  return createInitialSmartphoneState(state.character?.name || 'patron');
}

export function getSmartphoneModelById(id: SmartphoneModelId): SmartphoneModelDef {
  return SMARTPHONE_MODELS.find((m) => m.id === id) ?? SMARTPHONE_MODELS[0];
}

export function getSmartphoneThemeById(id: SmartphoneThemeId): SmartphoneThemeDef {
  return SMARTPHONE_THEMES.find((t) => t.id === id) ?? SMARTPHONE_THEMES[0];
}

// ── @Kullanıcı Adı Validation, Pricing & Purchase ────────────────────────────

const VIP_HANDLE_WORDS = new Set([
  'patron',
  'holding',
  'kral',
  'ceo',
  'boss',
  'bist',
  'vip',
  'istanbul',
  'ankara',
  'izmir',
  'zengin',
  'lider',
  'emlak',
  'imparator',
]);

export function normalizeRawHandle(raw: string): string {
  return raw
    .trim()
    .toLowerCase()
    .replace(/^@+/, '')
    .replace(/ğ/g, 'g')
    .replace(/ü/g, 'u')
    .replace(/ş/g, 's')
    .replace(/ı/g, 'i')
    .replace(/ö/g, 'o')
    .replace(/ç/g, 'c')
    .replace(/[^a-z0-9_]/g, '');
}

export function validateHandleInput(raw: string): {
  valid: boolean;
  normalized: string;
  formatted: string;
  error?: string;
} {
  const normalized = normalizeRawHandle(raw);
  if (normalized.length < 3) {
    return {
      valid: false,
      normalized,
      formatted: `@${normalized}`,
      error: 'Kullanıcı adı en az 3 karakter olmalıdır (harf, rakam veya _).',
    };
  }
  if (normalized.length > 16) {
    return {
      valid: false,
      normalized: normalized.slice(0, 16),
      formatted: `@${normalized.slice(0, 16)}`,
      error: 'Kullanıcı adı en fazla 16 karakter olabilir.',
    };
  }
  return {
    valid: true,
    normalized,
    formatted: `@${normalized}`,
  };
}

export function calculateHandlePrice(raw: string): {
  price: number;
  tierLabel: string;
} {
  const { normalized } = validateHandleInput(raw);
  if (normalized.length === 3) {
    return { price: 25_000, tierLabel: 'Nadir 3 Harf (VIP)' };
  }
  if (normalized.length === 4 || VIP_HANDLE_WORDS.has(normalized)) {
    return { price: 12_500, tierLabel: 'Prestijli Etiket' };
  }
  if (normalized.length <= 6) {
    return { price: 4_500, tierLabel: 'Kısa Etiket' };
  }
  return { price: 1_500, tierLabel: 'Standart @Kullanıcı Adı' };
}

export function purchaseOrEquipHandle(
  state: EmpireState,
  rawHandle: string,
  now = Date.now()
): { ok: boolean; error?: string; state: EmpireState; pricePaid: number; handle: string } {
  const check = validateHandleInput(rawHandle);
  if (!check.valid) {
    return { ok: false, error: check.error, state, pricePaid: 0, handle: check.formatted };
  }
  const phone = getSmartphoneState(state);
  if (phone.ownedHandles.includes(check.formatted)) {
    return {
      ok: true,
      pricePaid: 0,
      handle: check.formatted,
      state: {
        ...state,
        smartphone: { ...phone, handle: check.formatted },
        lastSavedAt: now,
      },
    };
  }

  const { price } = calculateHandlePrice(check.normalized);
  if (state.cash < price) {
    return {
      ok: false,
      error: `Yetersiz bakiye! ${check.formatted} etiketi için ₺${price.toLocaleString('tr-TR')} gerekli.`,
      state,
      pricePaid: 0,
      handle: check.formatted,
    };
  }

  const nextCash = Math.round(state.cash - price);
  return {
    ok: true,
    pricePaid: price,
    handle: check.formatted,
    state: {
      ...state,
      cash: nextCash,
      brandRecognition: Math.min(100, (state.brandRecognition ?? 5) + (price >= 12_500 ? 2 : 1)),
      smartphone: {
        ...phone,
        handle: check.formatted,
        ownedHandles: [...phone.ownedHandles, check.formatted],
      },
      accountLedger: appendAccountTransaction(state, {
        type: 'expense',
        category: 'telefon',
        title: `Kullanıcı Adı: ${check.formatted}`,
        detail: 'Özel dijital kimlik tescili',
        amount: price,
        balanceAfter: nextCash,
        timestamp: now,
      }),
      lastSavedAt: now,
    },
  };
}

export function purchaseOrEquipPhoneModel(
  state: EmpireState,
  modelId: SmartphoneModelId,
  now = Date.now()
): { ok: boolean; error?: string; state: EmpireState; pricePaid: number } {
  const model = getSmartphoneModelById(modelId);
  const phone = getSmartphoneState(state);

  if (phone.ownedModelIds.includes(model.id)) {
    return {
      ok: true,
      pricePaid: 0,
      state: {
        ...state,
        smartphone: { ...phone, modelId: model.id },
        lastSavedAt: now,
      },
    };
  }

  if (state.cash < model.price) {
    return {
      ok: false,
      error: `Yetersiz bakiye! ${model.name} için ₺${model.price.toLocaleString('tr-TR')} gerekli.`,
      state,
      pricePaid: 0,
    };
  }

  const nextCash = Math.round(state.cash - model.price);
  return {
    ok: true,
    pricePaid: model.price,
    state: {
      ...state,
      cash: nextCash,
      brandRecognition: Math.min(100, (state.brandRecognition ?? 5) + Math.max(1, Math.round(model.prestigeBonus / 3))),
      smartphone: {
        ...phone,
        modelId: model.id,
        ownedModelIds: [...phone.ownedModelIds, model.id],
      },
      accountLedger: appendAccountTransaction(state, {
        type: 'expense',
        category: 'telefon',
        title: `${model.name} Satın Alındı`,
        detail: `${model.brand} · +${model.prestigeBonus} Prestij`,
        amount: model.price,
        balanceAfter: nextCash,
        timestamp: now,
      }),
      lastSavedAt: now,
    },
  };
}

export function purchaseOrEquipPhoneTheme(
  state: EmpireState,
  themeId: SmartphoneThemeId,
  now = Date.now()
): { ok: boolean; error?: string; state: EmpireState; pricePaid: number } {
  const theme = getSmartphoneThemeById(themeId);
  const phone = getSmartphoneState(state);

  if (phone.ownedThemeIds.includes(theme.id)) {
    return {
      ok: true,
      pricePaid: 0,
      state: {
        ...state,
        smartphone: { ...phone, themeId: theme.id },
        lastSavedAt: now,
      },
    };
  }

  if (state.cash < theme.price) {
    return {
      ok: false,
      error: `Yetersiz bakiye! ${theme.name} teması için ₺${theme.price.toLocaleString('tr-TR')} gerekli.`,
      state,
      pricePaid: 0,
    };
  }

  const nextCash = Math.round(state.cash - theme.price);
  return {
    ok: true,
    pricePaid: theme.price,
    state: {
      ...state,
      cash: nextCash,
      smartphone: {
        ...phone,
        themeId: theme.id,
        ownedThemeIds: [...phone.ownedThemeIds, theme.id],
      },
      accountLedger: appendAccountTransaction(state, {
        type: 'expense',
        category: 'telefon',
        title: `Telefon Teması: ${theme.name}`,
        detail: 'Arayüz özelleştirme paketi',
        amount: theme.price,
        balanceAfter: nextCash,
        timestamp: now,
      }),
      lastSavedAt: now,
    },
  };
}

// ── Phone Contacts, Direct Messaging & Voice Calls ───────────────────────────

export interface PhoneContact {
  id: string;
  name: string;
  handle: string;
  role: string;
  city: string;
  isPlayer: boolean;
  avatarColor: string;
  voiceLines: string[];
  dmReplies: string[];
}

const SYSTEM_CONTACTS: PhoneContact[] = [
  {
    id: 'exec-banker',
    name: 'Hakan Demir',
    handle: '@hakandemir_bank',
    role: 'Kurumsal Banka Müdürü',
    city: 'İstanbul',
    isPlayer: false,
    avatarColor: '#38BDF8',
    voiceLines: [
      'Alo, merhaba! Kredi notunuzu yakından takip ediyoruz.',
      'Kasa dengeniz güçlendikçe faiz oranlarınızda ek indirim tanımlayabilirim.',
      'İlk şubenizi açtıktan sonra ticari kredi limitiniz otomatik yükselecektir.',
    ],
    dmReplies: [
      'Mesajınızı aldım, kredi masasını bilgilendirdim. İyi çalışmalar!',
      'Nakit akışınızı artırmanız kredi notunuzu hızla yukarı taşıyacaktır.',
    ],
  },
  {
    id: 'exec-hr',
    name: 'Selin Kaya',
    handle: '@selin_ik',
    role: 'İK & Kariyer Direktörü',
    city: 'Ankara',
    isPlayer: false,
    avatarColor: '#34D399',
    voiceLines: [
      'Selamlar! Günlük 4 vardiyanızı yüksek kombo ile tamamlarsanız terfi hızlanır.',
      'Yeni şube açtığınızda mutlaka 3+ yıldızlı Şube Müdürü atamayı unutmayın.',
      'Ekip morali yüksek kaldıkça müşteri trafiği %120 bandına kadar çıkar.',
    ],
    dmReplies: [
      'Harika bir kariyer planı! Vardiya performansınız çok iyi görünüyor.',
      'Aday havuzunu sizin için güncelledim, İK ekranından inceleyebilirsiniz.',
    ],
  },
  {
    id: 'exec-realtor',
    name: 'Murat Aksoy',
    handle: '@murat_emlak',
    role: 'Ticari Gayrimenkul Uzmanı',
    city: 'İzmir',
    isPlayer: false,
    avatarColor: '#F59E0B',
    voiceLines: [
      'Merhaba patron! Haritada turizm ve merkez ilçelerde yaya trafiği çok yüksek.',
      'Kiralık mülk portföyü kurarak şube giderlerinizi pasif gelirle dengeleyebilirsiniz.',
      'Yeni il lisansı açmadan önce ilçelerin yatırım skorlarına mutlaka bakın.',
    ],
    dmReplies: [
      'Haritada çok kelepir bir köşe parsel tespit ettim, mutlaka göz atın!',
      'Merkez ilçelerdeki kira getirileri bu ay %4 bandında seyrediyor.',
    ],
  },
  {
    id: 'exec-cpa',
    name: 'Elif Yıldız',
    handle: '@elif_mali',
    role: 'Baş Mali Müşavir',
    city: 'Bursa',
    isPlayer: false,
    avatarColor: '#A78BFA',
    voiceLines: [
      'İyi günler! Günlük net kârınız arttıkça vergi diliminiz %15ten %42ye kademeli yükselir.',
      'Genel Bakış ekranındaki Hesap Hareketleri sekmesinden tüm giriş-çıkışları anlık izleyebilirsiniz.',
      '5. şubeden itibaren Merkez Bürokrasi giderini hesaba katarak genişleyin.',
    ],
    dmReplies: [
      'Tüm hesap hareketleriniz deftere işlendi, mali tablonuz güncel.',
      'Vergi optimizasyonu için yıldızlı muhasebeci istihdamı faydalı olacaktır.',
    ],
  },
];

export function buildPhoneContacts(competitorBusinesses: RemoteBusinessRecord[] = []): PhoneContact[] {
  const seenOwners = new Set<string>();
  const rivalContacts: PhoneContact[] = [];
  const palette = ['#FB7185', '#34D399', '#38BDF8', '#FBBF24', '#A78BFA'];

  for (const biz of competitorBusinesses) {
    const key = biz.owner_id || biz.owner_name;
    if (!key || seenOwners.has(key)) continue;
    seenOwners.add(key);
    const cleanHandle = `@${(normalizeRawHandle(biz.owner_name) || 'patron').slice(0, 12)}`;
    rivalContacts.push({
      id: `rival-${key}`,
      name: biz.owner_name,
      handle: cleanHandle,
      role: `${biz.city_name} Rakip Patron · ${biz.business_name}`,
      city: biz.city_name,
      isPlayer: true,
      avatarColor: palette[rivalContacts.length % palette.length],
      voiceLines: [
        `Alo, ${biz.owner_name} konuşuyor. ${biz.city_name} piyasasında işler oldukça hareketli!`,
        `Bizim ${biz.business_name} şubesi bugün tam kapasite çalışıyor, rekabete hazır mısın?`,
        'İstersen ileride franchise veya ticari ortaklık tekliflerini konuşabiliriz.',
      ],
      dmReplies: [
        `${biz.city_name} piyasasında güzel rekabet oluyor, başarılar dilerim!`,
        'Mesajın geldi! Yeni şubelerle büyümeye devam ediyoruz, görüşmek üzere.',
      ],
    });
    if (rivalContacts.length >= 8) break;
  }

  return [...rivalContacts, ...SYSTEM_CONTACTS];
}

export function sendSmartphoneDirectMessage(
  state: EmpireState,
  contact: PhoneContact,
  text: string,
  now = Date.now()
): EmpireState {
  const trimmed = text.trim();
  if (!trimmed) return state;
  const phone = getSmartphoneState(state);
  const myMsg = {
    id: `dm-me-${now}-${Math.random().toString(36).slice(2, 5)}`,
    contactId: contact.id,
    contactName: contact.name,
    sender: 'me' as const,
    text: trimmed.slice(0, 220),
    timestamp: now,
  };
  const replyPool = contact.dmReplies.length > 0 ? contact.dmReplies : ['Mesajınız alındı!'];
  const replyText = replyPool[phone.dmHistory.length % replyPool.length];
  const replyMsg = {
    id: `dm-them-${now + 1}-${Math.random().toString(36).slice(2, 5)}`,
    contactId: contact.id,
    contactName: contact.name,
    sender: 'them' as const,
    text: replyText,
    timestamp: now + 800,
  };

  return {
    ...state,
    smartphone: {
      ...phone,
      dmHistory: [...phone.dmHistory, myMsg, replyMsg].slice(-60),
    },
    lastSavedAt: now,
  };
}

export function recordSmartphoneCall(
  state: EmpireState,
  contact: PhoneContact,
  durationSec: number,
  summary: string,
  now = Date.now()
): EmpireState {
  const phone = getSmartphoneState(state);
  const safeDuration = Math.max(1, Math.round(durationSec));
  const item = {
    id: `call-${now}-${Math.random().toString(36).slice(2, 5)}`,
    contactId: contact.id,
    contactName: contact.name,
    contactRole: contact.role,
    durationSec: safeDuration,
    timestamp: now,
    summary,
  };
  return {
    ...state,
    smartphone: {
      ...phone,
      callLog: [item, ...phone.callLog].slice(0, 20),
    },
    lastSavedAt: now,
  };
}

// ── Phone Entertainment Mini-Games: Slot Machine & European Roulette ─────────

export interface SlotSymbolDef {
  id: string;
  label: string;
  glyph: string;
  tripleMultiplier: number;
  color: string;
}

export const SLOT_SYMBOLS: SlotSymbolDef[] = [
  { id: 'crown', label: 'Taç', glyph: '👑', tripleMultiplier: 15, color: '#FBBF24' },
  { id: 'diamond', label: 'Elmas', glyph: '💎', tripleMultiplier: 10, color: '#38BDF8' },
  { id: 'seven', label: '777', glyph: '7️⃣', tripleMultiplier: 8, color: '#FB7185' },
  { id: 'tower', label: 'Plaza', glyph: '🏢', tripleMultiplier: 5, color: '#A78BFA' },
  { id: 'clover', label: 'Yonca', glyph: '🍀', tripleMultiplier: 4, color: '#34D399' },
  { id: 'coffee', label: 'Kahve', glyph: '☕', tripleMultiplier: 3, color: '#C8AE7D' },
];

export const PHONE_CASINO_BETS = [250, 500, 1_000, 2_500, 5_000] as const;

export interface SlotSpinOutcome {
  ok: boolean;
  error?: string;
  state: EmpireState;
  reels: [SlotSymbolDef, SlotSymbolDef, SlotSymbolDef];
  betAmount: number;
  payout: number;
  netDelta: number;
  resultLabel: string;
  isJackpot: boolean;
}

export function playPhoneSlotSpin(
  state: EmpireState,
  betAmount: number,
  now = Date.now(),
  rng: () => number = Math.random
): SlotSpinOutcome {
  const safeBet = Math.round(betAmount);
  const fallbackReels: [SlotSymbolDef, SlotSymbolDef, SlotSymbolDef] = [
    SLOT_SYMBOLS[0],
    SLOT_SYMBOLS[1],
    SLOT_SYMBOLS[2],
  ];
  if (!Number.isFinite(safeBet) || safeBet < 100) {
    return {
      ok: false,
      error: 'Minimum bahis tutarı ₺100 olmalıdır.',
      state,
      reels: fallbackReels,
      betAmount: 0,
      payout: 0,
      netDelta: 0,
      resultLabel: 'Geçersiz bahis',
      isJackpot: false,
    };
  }
  if (state.cash < safeBet) {
    return {
      ok: false,
      error: 'Bu bahis için kasanızda yeterli nakit bulunmuyor.',
      state,
      reels: fallbackReels,
      betAmount: safeBet,
      payout: 0,
      netDelta: 0,
      resultLabel: 'Yetersiz bakiye',
      isJackpot: false,
    };
  }

  const pick = () =>
    SLOT_SYMBOLS[Math.min(SLOT_SYMBOLS.length - 1, Math.floor(Math.max(0, Math.min(0.999999, rng())) * SLOT_SYMBOLS.length))];
  const r1 = pick();
  const r2 = pick();
  const r3 = pick();
  const reels: [SlotSymbolDef, SlotSymbolDef, SlotSymbolDef] = [r1, r2, r3];

  let payout = 0;
  let resultLabel = 'Eşleşme olmadı';
  let isJackpot = false;

  if (r1.id === r2.id && r2.id === r3.id) {
    payout = Math.round(safeBet * r1.tripleMultiplier);
    isJackpot = r1.tripleMultiplier >= 8;
    resultLabel = `Üçlü ${r1.label}! (${r1.tripleMultiplier}x)`;
  } else if (r1.id === r2.id || r2.id === r3.id || r1.id === r3.id) {
    payout = Math.round(safeBet * 1.8);
    resultLabel = 'İkili Eşleşme! (1.8x)';
  }

  const netDelta = payout - safeBet;
  const nextCash = Math.round(state.cash + netDelta);
  const phone = getSmartphoneState(state);

  let ledger = appendAccountTransaction(state, {
    type: 'expense',
    category: 'oyun',
    title: 'Slot Oyunu Bahsi',
    detail: `${r1.glyph} ${r2.glyph} ${r3.glyph}`,
    amount: safeBet,
    balanceAfter: Math.round(state.cash - safeBet),
    timestamp: now,
  });

  if (payout > 0) {
    ledger = appendAccountTransaction(
      { accountLedger: ledger, gameMinutes: state.gameMinutes },
      {
        type: 'income',
        category: 'oyun',
        title: `Slot Kazancı (${resultLabel})`,
        detail: `${r1.glyph} ${r2.glyph} ${r3.glyph}`,
        amount: payout,
        balanceAfter: nextCash,
        timestamp: now + 1,
      }
    );
  }

  return {
    ok: true,
    reels,
    betAmount: safeBet,
    payout,
    netDelta,
    resultLabel,
    isJackpot,
    state: {
      ...state,
      cash: nextCash,
      totalEarnedLifetime:
        payout > 0 ? Math.round(state.totalEarnedLifetime + payout) : state.totalEarnedLifetime,
      smartphone: {
        ...phone,
        slotSpins: phone.slotSpins + 1,
        totalCasinoNet: phone.totalCasinoNet + netDelta,
      },
      accountLedger: ledger,
      lastSavedAt: now,
    },
  };
}

export type RouletteBetType = 'red' | 'black' | 'green' | 'even' | 'odd';

export const ROULETTE_RED_NUMBERS = new Set([
  1, 3, 5, 7, 9, 12, 14, 16, 18, 19, 21, 23, 25, 27, 30, 32, 34, 36,
]);

export interface RouletteSpinOutcome {
  ok: boolean;
  error?: string;
  state: EmpireState;
  landedNumber: number;
  landedColor: 'red' | 'black' | 'green';
  betType: RouletteBetType;
  betAmount: number;
  payout: number;
  netDelta: number;
  won: boolean;
  resultLabel: string;
}

export function getRouletteNumberColor(num: number): 'red' | 'black' | 'green' {
  if (num === 0) return 'green';
  return ROULETTE_RED_NUMBERS.has(num) ? 'red' : 'black';
}

export function playPhoneRouletteSpin(
  state: EmpireState,
  betAmount: number,
  betType: RouletteBetType,
  now = Date.now(),
  rng: () => number = Math.random
): RouletteSpinOutcome {
  const safeBet = Math.round(betAmount);
  if (!Number.isFinite(safeBet) || safeBet < 100) {
    return {
      ok: false,
      error: 'Minimum rulet bahsi ₺100 olmalıdır.',
      state,
      landedNumber: 0,
      landedColor: 'green',
      betType,
      betAmount: 0,
      payout: 0,
      netDelta: 0,
      won: false,
      resultLabel: 'Geçersiz bahis',
    };
  }
  if (state.cash < safeBet) {
    return {
      ok: false,
      error: 'Rulet bahsi için kasanızda yeterli nakit yok.',
      state,
      landedNumber: 0,
      landedColor: 'green',
      betType,
      betAmount: safeBet,
      payout: 0,
      netDelta: 0,
      won: false,
      resultLabel: 'Yetersiz bakiye',
    };
  }

  const landedNumber = Math.min(36, Math.floor(Math.max(0, Math.min(0.999999, rng())) * 37));
  const landedColor = getRouletteNumberColor(landedNumber);

  let won = false;
  let multiplier = 0;
  if (betType === 'green' && landedNumber === 0) {
    won = true;
    multiplier = 14;
  } else if (betType === 'red' && landedColor === 'red') {
    won = true;
    multiplier = 2;
  } else if (betType === 'black' && landedColor === 'black') {
    won = true;
    multiplier = 2;
  } else if (betType === 'even' && landedNumber > 0 && landedNumber % 2 === 0) {
    won = true;
    multiplier = 2;
  } else if (betType === 'odd' && landedNumber % 2 === 1) {
    won = true;
    multiplier = 2;
  }

  const payout = won ? Math.round(safeBet * multiplier) : 0;
  const netDelta = payout - safeBet;
  const nextCash = Math.round(state.cash + netDelta);
  const phone = getSmartphoneState(state);

  const colorTr =
    landedColor === 'red' ? 'Kırmızı' : landedColor === 'black' ? 'Siyah' : 'Yeşil (0)';
  const resultLabel = won
    ? `${landedNumber} ${colorTr} · Kazandın! (${multiplier}x)`
    : `${landedNumber} ${colorTr} · Kaybettin`;

  let ledger = appendAccountTransaction(state, {
    type: 'expense',
    category: 'oyun',
    title: `Rulet Bahsi (${betType.toUpperCase()})`,
    detail: `Gelen sayı: ${landedNumber} ${colorTr}`,
    amount: safeBet,
    balanceAfter: Math.round(state.cash - safeBet),
    timestamp: now,
  });

  if (payout > 0) {
    ledger = appendAccountTransaction(
      { accountLedger: ledger, gameMinutes: state.gameMinutes },
      {
        type: 'income',
        category: 'oyun',
        title: `Rulet Kazancı (${multiplier}x)`,
        detail: `Gelen sayı: ${landedNumber} ${colorTr}`,
        amount: payout,
        balanceAfter: nextCash,
        timestamp: now + 1,
      }
    );
  }

  return {
    ok: true,
    landedNumber,
    landedColor,
    betType,
    betAmount: safeBet,
    payout,
    netDelta,
    won,
    resultLabel,
    state: {
      ...state,
      cash: nextCash,
      totalEarnedLifetime:
        payout > 0 ? Math.round(state.totalEarnedLifetime + payout) : state.totalEarnedLifetime,
      smartphone: {
        ...phone,
        rouletteSpins: phone.rouletteSpins + 1,
        totalCasinoNet: phone.totalCasinoNet + netDelta,
      },
      accountLedger: ledger,
      lastSavedAt: now,
    },
  };
}
