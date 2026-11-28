import { useMemo, useState, type FormEvent } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  Briefcase,
  Calculator,
  Check,
  Crown,
  Footprints,
  Glasses,
  Handshake,
  HelpCircle,
  Landmark,
  Layers,
  MapPin,
  Megaphone,
  Rocket,
  Search,
  Settings,
  Shirt,
  Shuffle,
  Sparkles,
  ThumbsUp,
  TrendingUp,
  User,
  X,
} from 'lucide-react';
import type {
  CharacterBottomId,
  CharacterClothingLayers,
  CharacterEarringId,
  CharacterEyewearId,
  CharacterFacialHairId,
  CharacterGender,
  CharacterHatId,
  CharacterProfile,
  CharacterShoesId,
  CharacterTopId,
  CharacterTraitCategoryId,
  CharacterTraitId,
} from '../types/game';
import {
  BOTTOM_OPTIONS,
  EARRING_OPTIONS,
  EYEWEAR_OPTIONS,
  FACIAL_HAIR_OPTIONS,
  HAIR_COLOR_SWATCHES,
  HAT_OPTIONS,
  MAX_STARTING_TRAITS,
  OUTFIT_COLOR_SWATCHES,
  SHOES_OPTIONS,
  SHOE_COLOR_SWATCHES,
  SKIN_TONE_SWATCHES,
  STARTING_TRAITS,
  TOP_OPTIONS,
  TRAIT_CATEGORIES,
  createDefaultCharacterProfile,
  deriveLegacyAccessory,
  getHairStylesForGender,
  getSelectedTraitsForProfile,
  mapTopToLegacyOutfit,
  resolveCharacterAccessories,
  resolveCharacterClothing,
  sanitizeCharacterForGender,
} from '../game/characterEngine';
import { TURKEY_PROVINCES, getProvinceByPlate } from '../game/provinces81';
import { STARTING_CASH } from '../game/catalog';
import { formatTL } from '../game/economy';
import { APP_VERSION } from '../services/otaUpdate';
import { soundEngine } from '../services/soundEngine';
import { CharacterAvatar2D } from './CharacterAvatar2D';

type CreatorTabId = 'appearance' | 'outfit' | 'trait';
type ClothingLayerTabId = 'top' | 'bottom' | 'shoes';

interface CharacterCreatorScreenProps {
  modeLabel?: string;
  initialName?: string;
  initialCityPlate: number;
  submitting?: boolean;
  externalError?: string | null;
  onBack: () => void;
  onOpenSettings: () => void;
  onComplete: (profile: CharacterProfile, cityPlate: number) => void;
}

function TopOutlineIcon({ top }: { top: CharacterTopId }) {
  switch (top) {
    case 'barista_onlugu':
      return (
        <svg viewBox="0 0 28 28" className="h-5 w-5 shrink-0" fill="none" aria-hidden="true">
          <path d="M 9 3 L 9 9 M 19 3 L 19 9 M 7 9 L 21 9 L 23 24 L 5 24 Z" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" />
          <rect x="10.5" y="13.5" width="7" height="4.5" rx="1" stroke="currentColor" strokeWidth="1.3" />
        </svg>
      );
    case 'tisort':
      return (
        <svg viewBox="0 0 28 28" className="h-5 w-5 shrink-0" fill="none" aria-hidden="true">
          <path d="M 10 5 Q 14 9 18 5 L 24 9 L 21.5 14 L 19 12.5 L 19 23 L 9 23 L 9 12.5 L 6.5 14 L 4 9 Z" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" />
        </svg>
      );
    case 'ofis_gomlegi':
      return (
        <svg viewBox="0 0 28 28" className="h-5 w-5 shrink-0" fill="none" aria-hidden="true">
          <path d="M 9.5 5 L 14 9.5 L 18.5 5 L 24 8.5 L 21.5 14 L 19.5 12.5 L 19.5 23 L 8.5 23 L 8.5 12.5 L 6.5 14 L 4 8.5 Z" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" />
          <line x1="14" y1="9.5" x2="14" y2="23" stroke="currentColor" strokeWidth="1.3" />
        </svg>
      );
    case 'kapusonlu':
      return (
        <svg viewBox="0 0 28 28" className="h-5 w-5 shrink-0" fill="none" aria-hidden="true">
          <path d="M 9.5 5 Q 14 9.5 18.5 5 L 24 9.5 L 21.5 14.5 L 19.5 13 L 19.5 23 L 8.5 23 L 8.5 13 L 6.5 14.5 L 4 9.5 Z" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" />
          <path d="M 12 8.5 L 12 13.5 M 16 8.5 L 16 13.5" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" />
        </svg>
      );
    case 'blazer_ceket':
      return (
        <svg viewBox="0 0 28 28" className="h-5 w-5 shrink-0" fill="none" aria-hidden="true">
          <path d="M 9 5 L 14 13 L 19 5 L 24 8.5 L 22 14 L 19.5 13 L 19.5 23 L 8.5 23 L 8.5 13 L 6 14 L 4 8.5 Z" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" />
          <line x1="14" y1="13" x2="14" y2="23" stroke="currentColor" strokeWidth="1.3" />
        </svg>
      );
    case 'kot_ceket':
      return (
        <svg viewBox="0 0 28 28" className="h-5 w-5 shrink-0" fill="none" aria-hidden="true">
          <path d="M 9 5 L 14 9 L 19 5 L 24 9 L 21.5 14 L 19.5 13 L 19.5 23 L 8.5 23 L 8.5 13 L 6.5 14 L 4 9 Z" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" />
          <rect x="10" y="11.5" width="3" height="3.5" stroke="currentColor" strokeWidth="1.1" />
          <rect x="15" y="11.5" width="3" height="3.5" stroke="currentColor" strokeWidth="1.1" />
        </svg>
      );
    case 'isci_tulumu':
      return (
        <svg viewBox="0 0 28 28" className="h-5 w-5 shrink-0" fill="none" aria-hidden="true">
          <path d="M 9.5 4 L 9.5 10 M 18.5 4 L 18.5 10 M 8 10 L 20 10 L 21 24 L 16 24 L 14 18 L 12 24 L 7 24 Z" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" />
        </svg>
      );
  }
}

function BottomOutlineIcon({ bottom }: { bottom: CharacterBottomId }) {
  if (bottom === 'kalem_etek') {
    return (
      <svg viewBox="0 0 28 28" className="h-5 w-5 shrink-0" fill="none" aria-hidden="true">
        <path d="M 8 5 L 20 5 L 19 23 L 9 23 Z" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" />
        <line x1="8" y1="8.5" x2="20" y2="8.5" stroke="currentColor" strokeWidth="1.3" />
      </svg>
    );
  }
  if (bottom === 'pileli_etek') {
    return (
      <svg viewBox="0 0 28 28" className="h-5 w-5 shrink-0" fill="none" aria-hidden="true">
        <path d="M 9 5 L 19 5 L 23 22 Q 14 24 5 22 Z" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" />
        <line x1="12" y1="6" x2="10.5" y2="22" stroke="currentColor" strokeWidth="1.2" />
        <line x1="16" y1="6" x2="17.5" y2="22" stroke="currentColor" strokeWidth="1.2" />
      </svg>
    );
  }
  if (bottom === 'kumas_sort') {
    return (
      <svg viewBox="0 0 28 28" className="h-5 w-5 shrink-0" fill="none" aria-hidden="true">
        <path d="M 7 6 L 21 6 L 22 18 L 15.5 18 L 14 13.5 L 12.5 18 L 6 18 Z" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 28 28" className="h-5 w-5 shrink-0" fill="none" aria-hidden="true">
      <path d="M 7.5 5 L 20.5 5 L 21 24 L 15.5 24 L 14 13 L 12.5 24 L 7 24 Z" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" />
      {bottom === 'kot_pantolon' && (
        <path d="M 8 10 Q 11 11.5 12 8.5 M 20 10 Q 17 11.5 16 8.5" stroke="currentColor" strokeWidth="1.2" />
      )}
    </svg>
  );
}

function TraitIcon({ id }: { id: CharacterTraitId }) {
  const cls = 'h-4 w-4 shrink-0';
  switch (id) {
    case 'sosyal':
      return <ThumbsUp className={cls} strokeWidth={1.5} />;
    case 'caliskan':
      return <Briefcase className={cls} strokeWidth={1.5} />;
    case 'hizli_ogrenen':
      return <Rocket className={cls} strokeWidth={1.5} />;
    case 'pazarlikci':
      return <Handshake className={cls} strokeWidth={1.5} />;
    case 'hesap_uzmani':
      return <Calculator className={cls} strokeWidth={1.5} />;
    case 'girisimci':
      return <TrendingUp className={cls} strokeWidth={1.5} />;
    case 'kredi_uzmani':
      return <Landmark className={cls} strokeWidth={1.5} />;
    case 'marka_mimari':
      return <Megaphone className={cls} strokeWidth={1.5} />;
  }
}

export function CharacterCreatorScreen({
  modeLabel,
  initialName = '',
  initialCityPlate,
  submitting = false,
  externalError = null,
  onBack,
  onOpenSettings,
  onComplete,
}: CharacterCreatorScreenProps) {
  const [profile, setProfile] = useState<CharacterProfile>(() =>
    createDefaultCharacterProfile(initialName, 'female')
  );
  const [activeTab, setActiveTab] = useState<CreatorTabId>('appearance');
  const [clothingLayerTab, setClothingLayerTab] = useState<ClothingLayerTabId>('top');
  const [traitCategoryFilter, setTraitCategoryFilter] = useState<
    CharacterTraitCategoryId | 'all'
  >('all');
  const [step, setStep] = useState<'customize' | 'select_city'>('customize');
  const [selectedPlate, setSelectedPlate] = useState<number>(initialCityPlate);
  const [citySearch, setCitySearch] = useState('');
  const [validationError, setValidationError] = useState<string | null>(null);
  const [helpOpen, setHelpOpen] = useState(false);

  const genderHairStyles = useMemo(
    () => getHairStylesForGender(profile.gender),
    [profile.gender]
  );

  const accessories = useMemo(() => resolveCharacterAccessories(profile), [profile]);
  const clothing = useMemo(() => resolveCharacterClothing(profile), [profile]);
  const selectedTraits = useMemo(() => getSelectedTraitsForProfile(profile), [profile]);

  const filteredTraits = useMemo(() => {
    if (traitCategoryFilter === 'all') return STARTING_TRAITS;
    return STARTING_TRAITS.filter((t) => t.category === traitCategoryFilter);
  }, [traitCategoryFilter]);

  const filteredProvinces = useMemo(() => {
    const q = citySearch.trim().toLocaleLowerCase('tr-TR');
    if (!q) return TURKEY_PROVINCES;
    return TURKEY_PROVINCES.filter(
      (p) =>
        p.name.toLocaleLowerCase('tr-TR').includes(q) ||
        p.code.includes(q) ||
        p.region.toLocaleLowerCase('tr-TR').includes(q)
    );
  }, [citySearch]);

  const selectedProvince = getProvinceByPlate(selectedPlate);

  const activeHairColorLabel =
    HAIR_COLOR_SWATCHES.find((s) => s.hex === profile.hairColor)?.label ?? '';
  const activeSkinToneLabel =
    SKIN_TONE_SWATCHES.find((s) => s.hex === profile.skinTone)?.label ?? '';
  const activeTopDef = TOP_OPTIONS.find((t) => t.id === clothing.top) ?? TOP_OPTIONS[0];
  const activeBottomDef =
    BOTTOM_OPTIONS.find((b) => b.id === clothing.bottom) ?? BOTTOM_OPTIONS[0];
  const activeShoesDef =
    SHOES_OPTIONS.find((s) => s.id === clothing.shoes) ?? SHOES_OPTIONS[0];

  const handleGenderChange = (nextGender: CharacterGender) => {
    soundEngine.playClick();
    setProfile((prev) => sanitizeCharacterForGender(prev, nextGender));
  };

  const updateAccessories = (patch: Partial<typeof accessories>) => {
    soundEngine.playClick();
    setProfile((prev) => {
      const nextAcc = {
        ...resolveCharacterAccessories(prev),
        ...patch,
      };
      if (prev.gender === 'female') {
        nextAcc.facialHair = 'yok';
      }
      return {
        ...prev,
        accessories: nextAcc,
        accessory: deriveLegacyAccessory(nextAcc),
      };
    });
  };

  const updateClothing = (patch: Partial<CharacterClothingLayers>) => {
    soundEngine.playClick();
    setProfile((prev) => {
      const nextClothing: CharacterClothingLayers = {
        ...resolveCharacterClothing(prev),
        ...patch,
      };
      return {
        ...prev,
        clothing: nextClothing,
        outfit: mapTopToLegacyOutfit(nextClothing.top),
        outfitColor: nextClothing.topColor,
      };
    });
  };

  const handleSelectTop = (topId: CharacterTopId) => {
    const def = TOP_OPTIONS.find((o) => o.id === topId);
    updateClothing({
      top: topId,
      topColor: def?.defaultColor ?? clothing.topColor,
    });
  };

  const handleSelectBottom = (bottomId: CharacterBottomId) => {
    const def = BOTTOM_OPTIONS.find((o) => o.id === bottomId);
    updateClothing({
      bottom: bottomId,
      bottomColor: def?.defaultColor ?? clothing.bottomColor,
    });
  };

  const handleSelectShoes = (shoesId: CharacterShoesId) => {
    const def = SHOES_OPTIONS.find((o) => o.id === shoesId);
    updateClothing({
      shoes: shoesId,
      shoesColor: def?.defaultColor ?? clothing.shoesColor,
    });
  };

  const handleRandomizeOutfit = () => {
    const allowedBottoms =
      profile.gender === 'male'
        ? BOTTOM_OPTIONS.filter((b) => !b.femaleOnly)
        : BOTTOM_OPTIONS;
    const pick = <T,>(arr: T[]): T => arr[Math.floor(Math.random() * arr.length)];
    const top = pick(TOP_OPTIONS);
    const bottom = pick(allowedBottoms);
    const shoes = pick(SHOES_OPTIONS);
    updateClothing({
      top: top.id,
      topColor: pick(OUTFIT_COLOR_SWATCHES).hex,
      bottom: bottom.id,
      bottomColor: pick(OUTFIT_COLOR_SWATCHES).hex,
      shoes: shoes.id,
      shoesColor: pick(SHOE_COLOR_SWATCHES).hex,
    });
  };

  const handleToggleTrait = (traitId: CharacterTraitId) => {
    soundEngine.playClick();
    setProfile((prev) => {
      const currentPrimary = prev.traitId;
      const currentSecondary = prev.secondaryTraitId;

      if (currentPrimary === traitId) {
        // Deselect primary only if secondary exists (always keep >= 1 active trait)
        if (currentSecondary) {
          return { ...prev, traitId: currentSecondary, secondaryTraitId: undefined };
        }
        return prev;
      }
      if (currentSecondary === traitId) {
        return { ...prev, secondaryTraitId: undefined };
      }
      // Adding a new trait: fill slot 2 if open, otherwise swap slot 2
      return { ...prev, secondaryTraitId: traitId };
    });
  };

  const handleProceedToCityStep = () => {
    const clean = profile.name.trim();
    if (clean.length < 2) {
      setValidationError('Lütfen devam etmeden önce en az 2 karakterli bir Karakter Adı girin.');
      return;
    }
    soundEngine.playClick();
    setValidationError(null);
    setProfile((prev) => ({ ...prev, name: clean }));
    setStep('select_city');
  };

  const handleFinishCitySelection = (e: FormEvent) => {
    e.preventDefault();
    if (submitting) return;
    const clean = profile.name.trim();
    if (clean.length < 2) {
      setStep('customize');
      setValidationError('Lütfen en az 2 karakterli bir Karakter Adı girin.');
      return;
    }
    soundEngine.playClick();
    onComplete({ ...profile, name: clean }, selectedPlate);
  };

  const displayedError = validationError || externalError;

  const activeLayerSwatches =
    clothingLayerTab === 'shoes' ? SHOE_COLOR_SWATCHES : OUTFIT_COLOR_SWATCHES;
  const activeLayerColorHex =
    clothingLayerTab === 'top'
      ? clothing.topColor
      : clothingLayerTab === 'bottom'
      ? clothing.bottomColor
      : clothing.shoesColor;
  const activeLayerColorLabel =
    activeLayerSwatches.find((s) => s.hex === activeLayerColorHex)?.label ?? '';

  return (
    <main
      data-testid="character-creator-screen"
      className="relative flex h-full w-full flex-col justify-between overflow-y-auto bg-[#181F29] text-slate-100 safe-inset panel-scroll"
    >
      {/* Top Centered Header (Crown + Title + Subtitle) */}
      <div className="relative z-10 mx-auto flex w-full max-w-6xl flex-1 flex-col justify-center px-4 py-3 lg:px-8 lg:py-4">
        <header className="relative flex flex-col items-center text-center">
          <button
            type="button"
            data-testid="creator-back-btn"
            onClick={() => {
              soundEngine.playClick();
              onBack();
            }}
            className="absolute left-0 top-1 flex min-h-[36px] items-center gap-1.5 rounded-full border border-[#334155] bg-[#222B38] px-3.5 text-xs font-semibold text-slate-300 hover:bg-[#2A3546] hover:text-slate-100"
          >
            <ArrowLeft className="h-3.5 w-3.5" strokeWidth={1.5} />
            <span>Ana Menü</span>
          </button>

          <Crown className="h-7 w-7 text-[#C8AE7D] lg:h-8 lg:w-8" strokeWidth={1.5} />
          <h1 className="mt-0.5 font-display text-2xl font-bold tracking-[0.12em] text-slate-100 sm:text-3xl lg:text-[32px]">
            KARAKTERİNİ OLUŞTUR
          </h1>
          <p className="mt-0.5 text-xs text-slate-400 sm:text-sm">
            Hayatına ilk adımını atmak için karakterini tasarla
            {modeLabel ? ` · ${modeLabel}` : ''}
          </p>
        </header>

        {/* Main 2-Column Character Creator Body */}
        <div className="mt-3.5 grid grid-cols-1 gap-4 lg:mt-4 lg:grid-cols-12 lg:gap-5">
          {/* LEFT PANEL: Gender Toggle + 2D Vector Avatar Preview + Character Name + Starter Badge */}
          <section className="flex flex-col lg:col-span-4">
            <div className="mb-2.5 flex flex-col items-center">
              <span className="text-xs font-semibold tracking-wide text-slate-200">Cinsiyet</span>
              <div
                role="group"
                aria-label="Cinsiyet Seçimi"
                className="mt-1.5 inline-flex items-center rounded-full border border-[#334155] bg-[#222B38] p-1"
              >
                <button
                  type="button"
                  data-testid="gender-male-btn"
                  aria-pressed={profile.gender === 'male'}
                  onClick={() => handleGenderChange('male')}
                  className={`min-h-[32px] min-w-[82px] rounded-full px-4 text-xs font-bold transition-colors whitespace-nowrap ${
                    profile.gender === 'male'
                      ? 'bg-[#C8AE7D] text-[#181F29]'
                      : 'text-slate-300 hover:text-slate-100'
                  }`}
                >
                  Erkek
                </button>
                <span aria-hidden="true" className="px-1 text-xs text-slate-500">
                  /
                </span>
                <button
                  type="button"
                  data-testid="gender-female-btn"
                  aria-pressed={profile.gender === 'female'}
                  onClick={() => handleGenderChange('female')}
                  className={`min-h-[32px] min-w-[82px] rounded-full px-4 text-xs font-bold transition-colors whitespace-nowrap ${
                    profile.gender === 'female'
                      ? 'bg-[#C8AE7D] text-[#181F29]'
                      : 'text-slate-300 hover:text-slate-100'
                  }`}
                >
                  Kadın
                </button>
              </div>
            </div>

            {/* Left Flat Card */}
            <div className="flex flex-1 flex-col justify-between rounded-[20px] border border-[#334155] bg-[#222B38] p-4">
              <div
                data-testid="character-preview-stage"
                className="relative mx-auto aspect-[240/258] w-full max-w-[290px] overflow-hidden rounded-[14px] border border-[#334155]/90 bg-[#1D2633]"
              >
                <CharacterAvatar2D
                  profile={profile}
                  mode="full"
                  showBackdrop
                  className="h-full w-full"
                />
              </div>

              <div className="mt-3 space-y-2.5">
                <div className="flex items-center gap-2 rounded-[14px] border border-[#334155] bg-[#181F29] px-3 py-2 focus-within:border-[#C8AE7D]">
                  <label
                    htmlFor="creator-character-name"
                    className="shrink-0 text-xs font-medium text-slate-400"
                  >
                    Karakter Adı:
                  </label>
                  <input
                    id="creator-character-name"
                    data-testid="creator-character-name-input"
                    type="text"
                    value={profile.name}
                    onChange={(e) => {
                      setProfile((prev) => ({ ...prev, name: e.target.value }));
                      if (validationError) setValidationError(null);
                    }}
                    placeholder={profile.gender === 'male' ? 'Örn: Emre' : 'Örn: Zeynep'}
                    maxLength={28}
                    className="min-w-0 flex-1 bg-transparent text-sm font-bold text-slate-100 placeholder:font-normal placeholder:text-slate-500 focus:outline-none"
                  />
                </div>

                {/* Starter Status Badge ("Başlangıç: İşçi • ₺2.500") */}
                <div className="flex justify-center">
                  <div
                    data-testid="starter-status-badge"
                    className="inline-flex items-center gap-1.5 rounded-full bg-[#7A9E7E] px-4 py-1.5 text-xs font-bold text-[#181F29]"
                  >
                    <span>Başlangıç: İşçi</span>
                    <span aria-hidden="true">•</span>
                    <span className="font-mono-num">{formatTL(STARTING_CASH)}</span>
                  </div>
                </div>
              </div>
            </div>
          </section>

          {/* RIGHT PANEL: 3 Strictly Separated Tabs + Primary CTA */}
          <section className="flex flex-col lg:col-span-8">
            <div className="flex flex-1 flex-col overflow-hidden rounded-[20px] border border-[#334155] bg-[#222B38]">
              {/* 3-Tab Header Bar */}
              <div
                role="tablist"
                aria-label="Karakter Özelleştirme Sekmeleri"
                className="grid grid-cols-3 border-b border-[#334155] bg-[#1D2633]"
              >
                {[
                  { id: 'appearance' as CreatorTabId, label: 'Görünüm', testId: 'tab-appearance' },
                  { id: 'outfit' as CreatorTabId, label: 'Kıyafet', testId: 'tab-outfit' },
                  { id: 'trait' as CreatorTabId, label: 'Geçmiş & Yetenek', testId: 'tab-trait' },
                ].map((tab) => {
                  const isActive = activeTab === tab.id;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      role="tab"
                      aria-selected={isActive}
                      data-testid={tab.testId}
                      onClick={() => {
                        soundEngine.playClick();
                        setActiveTab(tab.id);
                      }}
                      className={`min-h-[46px] border-r border-[#334155] px-3 text-xs font-semibold transition-colors last:border-r-0 sm:text-sm whitespace-nowrap ${
                        isActive
                          ? 'bg-[#2C3748] text-slate-100'
                          : 'text-slate-400 hover:bg-[#222B38] hover:text-slate-200'
                      }`}
                    >
                      {tab.label}
                    </button>
                  );
                })}
              </div>

              {/* TAB PANEL CONTENT — STRICTLY ISOLATED PER TAB */}
              <div className="flex-1 p-4 lg:p-5">
                {/* ==================== TAB 1: GÖRÜNÜM ==================== */}
                {activeTab === 'appearance' && (
                  <div
                    data-testid="panel-appearance"
                    className="grid grid-cols-1 gap-5 md:grid-cols-2"
                  >
                    {/* Column 1: 8 Hair Styles + 12 Natural & Pastel Hair Colors */}
                    <div className="space-y-4">
                      <div>
                        <div className="flex items-center justify-between gap-2">
                          <div className="flex items-center gap-1.5">
                            <User className="h-4 w-4 text-[#C8AE7D]" strokeWidth={1.5} />
                            <h2 className="text-sm font-bold text-slate-100">Saç Stili</h2>
                          </div>
                          <span className="text-[11px] text-slate-400">
                            {profile.gender === 'female' ? 'Kadın' : 'Erkek'} · {genderHairStyles.length} stil
                          </span>
                        </div>

                        <div className="mt-2.5 grid grid-cols-2 gap-1.5">
                          {genderHairStyles.map((style) => {
                            const selected = profile.hairStyle === style.id;
                            return (
                              <button
                                key={style.id}
                                type="button"
                                data-testid={`hair-style-${style.id}`}
                                onClick={() => {
                                  soundEngine.playClick();
                                  setProfile((prev) => ({ ...prev, hairStyle: style.id }));
                                }}
                                className={`min-h-[36px] rounded-[11px] border px-2.5 text-xs font-semibold transition-colors whitespace-nowrap ${
                                  selected
                                    ? 'border-[#C8AE7D] bg-[#C8AE7D]/20 text-slate-100'
                                    : 'border-[#334155] bg-[#181F29] text-slate-300 hover:border-[#7E96B0]'
                                }`}
                              >
                                {style.label}
                              </button>
                            );
                          })}
                        </div>
                      </div>

                      <div>
                        <div className="flex items-center justify-between gap-2">
                          <h2 className="text-sm font-bold text-slate-100">Saç Rengi</h2>
                          <span className="text-[11px] text-[#C8AE7D]">{activeHairColorLabel}</span>
                        </div>
                        <div className="mt-2.5 grid grid-cols-6 gap-2">
                          {HAIR_COLOR_SWATCHES.map((swatch) => {
                            const selected = profile.hairColor === swatch.hex;
                            return (
                              <button
                                key={swatch.id}
                                type="button"
                                data-testid={`hair-color-${swatch.id}`}
                                aria-label={`Saç rengi: ${swatch.label}`}
                                title={swatch.label}
                                onClick={() => {
                                  soundEngine.playClick();
                                  setProfile((prev) => ({ ...prev, hairColor: swatch.hex }));
                                }}
                                className={`flex h-9 w-9 items-center justify-center rounded-full border-2 transition-transform ${
                                  selected
                                    ? 'scale-105 border-[#C8AE7D] ring-2 ring-[#C8AE7D]/40'
                                    : 'border-[#334155] hover:scale-105'
                                }`}
                                style={{ backgroundColor: swatch.hex }}
                              >
                                {selected && (
                                  <Check
                                    className={`h-3.5 w-3.5 ${
                                      swatch.id === 'silver' ||
                                      swatch.id === 'champagne' ||
                                      swatch.id === 'pastel_lavender'
                                        ? 'text-[#181F29]'
                                        : 'text-slate-100'
                                    }`}
                                    strokeWidth={2.5}
                                  />
                                )}
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    </div>

                    {/* Column 2: 8 Skin Tones + 4 Multi-Slot Combinable Accessories */}
                    <div className="space-y-4">
                      <div>
                        <div className="flex items-center justify-between gap-2">
                          <h2 className="text-sm font-bold text-slate-100">Ten Rengi</h2>
                          <span className="text-[11px] text-[#C8AE7D]">{activeSkinToneLabel}</span>
                        </div>
                        <div className="mt-2.5 grid grid-cols-8 gap-1.5">
                          {SKIN_TONE_SWATCHES.map((swatch) => {
                            const selected = profile.skinTone === swatch.hex;
                            return (
                              <button
                                key={swatch.id}
                                type="button"
                                data-testid={`skin-tone-${swatch.id}`}
                                aria-label={`Ten rengi: ${swatch.label}`}
                                title={swatch.label}
                                onClick={() => {
                                  soundEngine.playClick();
                                  setProfile((prev) => ({ ...prev, skinTone: swatch.hex }));
                                }}
                                className={`flex h-8 w-8 items-center justify-center rounded-full border-2 transition-transform ${
                                  selected
                                    ? 'scale-105 border-[#C8AE7D] ring-2 ring-[#C8AE7D]/40'
                                    : 'border-[#334155] hover:scale-105'
                                }`}
                                style={{ backgroundColor: swatch.hex }}
                              >
                                {selected && (
                                  <Check
                                    className={`h-3.5 w-3.5 ${
                                      swatch.id === 'bronze' || swatch.id === 'deep'
                                        ? 'text-slate-100'
                                        : 'text-[#181F29]'
                                    }`}
                                    strokeWidth={2.5}
                                  />
                                )}
                              </button>
                            );
                          })}
                        </div>
                      </div>

                      {/* Combinable 4-Slot Accessories */}
                      <div className="space-y-2.5">
                        <div className="flex items-center justify-between gap-2">
                          <div className="flex items-center gap-1.5">
                            <Glasses className="h-4 w-4 text-[#7E96B0]" strokeWidth={1.5} />
                            <h2 className="text-sm font-bold text-slate-100">
                              Aksesuar Kombinasyonları
                            </h2>
                          </div>
                          <span className="text-[11px] text-slate-400">Çoklu seçim</span>
                        </div>

                        {/* Slot 1: Gözlük */}
                        <div className="rounded-[12px] border border-[#334155] bg-[#181F29] p-2">
                          <div className="mb-1.5 text-[11px] font-semibold text-slate-400">
                            Gözlük
                          </div>
                          <div className="grid grid-cols-4 gap-1">
                            {EYEWEAR_OPTIONS.map((opt) => {
                              const selected = accessories.eyewear === opt.id;
                              return (
                                <button
                                  key={opt.id}
                                  type="button"
                                  data-testid={`acc-eyewear-${opt.id}`}
                                  onClick={() =>
                                    updateAccessories({ eyewear: opt.id as CharacterEyewearId })
                                  }
                                  className={`min-h-[30px] rounded-[8px] border px-1.5 text-[11px] font-semibold transition-colors whitespace-nowrap ${
                                    selected
                                      ? 'border-[#C8AE7D] bg-[#C8AE7D]/20 text-slate-100'
                                      : 'border-[#334155]/70 bg-[#222B38] text-slate-400 hover:text-slate-200'
                                  }`}
                                >
                                  {opt.label}
                                </button>
                              );
                            })}
                          </div>
                        </div>

                        {/* Slot 2: Küpe */}
                        <div className="rounded-[12px] border border-[#334155] bg-[#181F29] p-2">
                          <div className="mb-1.5 text-[11px] font-semibold text-slate-400">
                            Küpe
                          </div>
                          <div className="grid grid-cols-3 gap-1">
                            {EARRING_OPTIONS.map((opt) => {
                              const selected = accessories.earring === opt.id;
                              return (
                                <button
                                  key={opt.id}
                                  type="button"
                                  data-testid={`acc-earring-${opt.id}`}
                                  onClick={() =>
                                    updateAccessories({ earring: opt.id as CharacterEarringId })
                                  }
                                  className={`min-h-[30px] rounded-[8px] border px-2 text-[11px] font-semibold transition-colors whitespace-nowrap ${
                                    selected
                                      ? 'border-[#C8AE7D] bg-[#C8AE7D]/20 text-slate-100'
                                      : 'border-[#334155]/70 bg-[#222B38] text-slate-400 hover:text-slate-200'
                                  }`}
                                >
                                  {opt.label}
                                </button>
                              );
                            })}
                          </div>
                        </div>

                        {/* Slot 3: Şapka */}
                        <div className="rounded-[12px] border border-[#334155] bg-[#181F29] p-2">
                          <div className="mb-1.5 text-[11px] font-semibold text-slate-400">
                            Şapka
                          </div>
                          <div className="grid grid-cols-4 gap-1">
                            {HAT_OPTIONS.map((opt) => {
                              const selected = accessories.hat === opt.id;
                              return (
                                <button
                                  key={opt.id}
                                  type="button"
                                  data-testid={`acc-hat-${opt.id}`}
                                  onClick={() =>
                                    updateAccessories({ hat: opt.id as CharacterHatId })
                                  }
                                  className={`min-h-[30px] rounded-[8px] border px-1.5 text-[11px] font-semibold transition-colors whitespace-nowrap ${
                                    selected
                                      ? 'border-[#C8AE7D] bg-[#C8AE7D]/20 text-slate-100'
                                      : 'border-[#334155]/70 bg-[#222B38] text-slate-400 hover:text-slate-200'
                                  }`}
                                >
                                  {opt.label}
                                </button>
                              );
                            })}
                          </div>
                        </div>

                        {/* Slot 4: Sakal / Bıyık (Male only) */}
                        <div
                          className={`rounded-[12px] border border-[#334155] bg-[#181F29] p-2 ${
                            profile.gender === 'female' ? 'opacity-50' : ''
                          }`}
                        >
                          <div className="mb-1.5 flex items-center justify-between text-[11px] font-semibold text-slate-400">
                            <span>Sakal / Bıyık</span>
                            {profile.gender === 'female' && (
                              <span className="text-[10px] text-slate-500">Yalnızca Erkek</span>
                            )}
                          </div>
                          <div className="grid grid-cols-4 gap-1">
                            {FACIAL_HAIR_OPTIONS.map((opt) => {
                              const selected = accessories.facialHair === opt.id;
                              const disabled = profile.gender === 'female';
                              return (
                                <button
                                  key={opt.id}
                                  type="button"
                                  disabled={disabled}
                                  data-testid={`acc-facial-${opt.id}`}
                                  onClick={() =>
                                    updateAccessories({
                                      facialHair: opt.id as CharacterFacialHairId,
                                    })
                                  }
                                  className={`min-h-[30px] rounded-[8px] border px-1.5 text-[11px] font-semibold transition-colors whitespace-nowrap ${
                                    selected && !disabled
                                      ? 'border-[#C8AE7D] bg-[#C8AE7D]/20 text-slate-100'
                                      : 'border-[#334155]/70 bg-[#222B38] text-slate-400 hover:text-slate-200'
                                  } ${disabled ? 'cursor-not-allowed' : ''}`}
                                >
                                  {opt.label}
                                </button>
                              );
                            })}
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                {/* ==================== TAB 2: KATMANLI KIYAFET ==================== */}
                {activeTab === 'outfit' && (
                  <div data-testid="panel-outfit" className="space-y-4">
                    {/* Layer Switcher (Üst Giyim | Alt Giyim | Ayakkabı) + Randomize Combo */}
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div
                        role="tablist"
                        aria-label="Kıyafet Katmanları"
                        className="grid flex-1 grid-cols-3 gap-2"
                      >
                        {[
                          {
                            id: 'top' as ClothingLayerTabId,
                            label: 'Üst Giyim',
                            current: activeTopDef.label,
                            icon: <Shirt className="h-3.5 w-3.5 shrink-0" strokeWidth={1.5} />,
                          },
                          {
                            id: 'bottom' as ClothingLayerTabId,
                            label: 'Alt Giyim',
                            current: activeBottomDef.label,
                            icon: <Layers className="h-3.5 w-3.5 shrink-0" strokeWidth={1.5} />,
                          },
                          {
                            id: 'shoes' as ClothingLayerTabId,
                            label: 'Ayakkabı',
                            current: activeShoesDef.label,
                            icon: <Footprints className="h-3.5 w-3.5 shrink-0" strokeWidth={1.5} />,
                          },
                        ].map((layer) => {
                          const isActive = clothingLayerTab === layer.id;
                          return (
                            <button
                              key={layer.id}
                              type="button"
                              role="tab"
                              aria-selected={isActive}
                              data-testid={`clothing-layer-${layer.id}`}
                              onClick={() => {
                                soundEngine.playClick();
                                setClothingLayerTab(layer.id);
                              }}
                              className={`flex flex-col items-start rounded-[12px] border px-3 py-2 text-left transition-colors ${
                                isActive
                                  ? 'border-[#C8AE7D] bg-[#C8AE7D]/15 text-slate-100'
                                  : 'border-[#334155] bg-[#181F29] text-slate-300 hover:border-[#7E96B0]'
                              }`}
                            >
                              <div className="flex items-center gap-1.5 text-xs font-bold">
                                <span className={isActive ? 'text-[#C8AE7D]' : 'text-slate-400'}>
                                  {layer.icon}
                                </span>
                                <span>{layer.label}</span>
                              </div>
                              <span className="mt-0.5 truncate text-[10px] text-slate-400 w-full">
                                {layer.current}
                              </span>
                            </button>
                          );
                        })}
                      </div>

                      <button
                        type="button"
                        data-testid="randomize-outfit-btn"
                        onClick={handleRandomizeOutfit}
                        className="flex min-h-[48px] items-center gap-1.5 rounded-[12px] border border-[#334155] bg-[#181F29] px-3 text-xs font-semibold text-slate-300 hover:border-[#C8AE7D] hover:text-[#C8AE7D] whitespace-nowrap"
                      >
                        <Shuffle className="h-3.5 w-3.5" strokeWidth={1.5} />
                        <span>Rastgele Kombin</span>
                      </button>
                    </div>

                    {/* Layer Style Selector Grid */}
                    {clothingLayerTab === 'top' && (
                      <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                        {TOP_OPTIONS.map((item) => {
                          const selected = clothing.top === item.id;
                          return (
                            <button
                              key={item.id}
                              type="button"
                              data-testid={`top-${item.id}`}
                              onClick={() => handleSelectTop(item.id)}
                              className={`flex items-center gap-2.5 rounded-[13px] border px-3 py-2.5 text-left transition-colors ${
                                selected
                                  ? 'border-[#7A9E7E] bg-[#7A9E7E] text-[#181F29]'
                                  : 'border-[#334155] bg-[#181F29] text-slate-200 hover:border-[#7E96B0]'
                              }`}
                            >
                              <TopOutlineIcon top={item.id} />
                              <div className="min-w-0 flex-1">
                                <div className="truncate text-xs font-bold">{item.label}</div>
                                <div
                                  className={`truncate text-[10px] ${
                                    selected ? 'text-[#181F29]/80' : 'text-slate-400'
                                  }`}
                                >
                                  {item.shortDesc}
                                </div>
                              </div>
                            </button>
                          );
                        })}
                      </div>
                    )}

                    {clothingLayerTab === 'bottom' && (
                      <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                        {BOTTOM_OPTIONS.map((item) => {
                          const selected = clothing.bottom === item.id;
                          const disabled = Boolean(item.femaleOnly && profile.gender === 'male');
                          return (
                            <button
                              key={item.id}
                              type="button"
                              disabled={disabled}
                              data-testid={`bottom-${item.id}`}
                              onClick={() => handleSelectBottom(item.id)}
                              className={`flex items-center gap-2.5 rounded-[13px] border px-3 py-2.5 text-left transition-colors ${
                                selected && !disabled
                                  ? 'border-[#7A9E7E] bg-[#7A9E7E] text-[#181F29]'
                                  : 'border-[#334155] bg-[#181F29] text-slate-200 hover:border-[#7E96B0]'
                              } ${disabled ? 'cursor-not-allowed opacity-40' : ''}`}
                            >
                              <BottomOutlineIcon bottom={item.id} />
                              <div className="min-w-0 flex-1">
                                <div className="truncate text-xs font-bold">{item.label}</div>
                                <div
                                  className={`truncate text-[10px] ${
                                    selected && !disabled ? 'text-[#181F29]/80' : 'text-slate-400'
                                  }`}
                                >
                                  {disabled ? 'Yalnızca Kadın' : item.shortDesc}
                                </div>
                              </div>
                            </button>
                          );
                        })}
                      </div>
                    )}

                    {clothingLayerTab === 'shoes' && (
                      <div className="grid grid-cols-2 gap-2">
                        {SHOES_OPTIONS.map((item) => {
                          const selected = clothing.shoes === item.id;
                          return (
                            <button
                              key={item.id}
                              type="button"
                              data-testid={`shoes-${item.id}`}
                              onClick={() => handleSelectShoes(item.id)}
                              className={`flex items-center gap-2.5 rounded-[13px] border px-3 py-3 text-left transition-colors ${
                                selected
                                  ? 'border-[#7A9E7E] bg-[#7A9E7E] text-[#181F29]'
                                  : 'border-[#334155] bg-[#181F29] text-slate-200 hover:border-[#7E96B0]'
                              }`}
                            >
                              <Footprints className="h-5 w-5 shrink-0" strokeWidth={1.5} />
                              <div className="min-w-0 flex-1">
                                <div className="text-xs font-bold">{item.label}</div>
                                <div
                                  className={`text-[10px] ${
                                    selected ? 'text-[#181F29]/80' : 'text-slate-400'
                                  }`}
                                >
                                  {item.shortDesc}
                                </div>
                              </div>
                            </button>
                          );
                        })}
                      </div>
                    )}

                    {/* Independent Color Palette for Active Clothing Layer */}
                    <div className="rounded-[14px] border border-[#334155] bg-[#181F29] p-3">
                      <div className="flex items-center justify-between gap-2">
                        <h2 className="text-xs font-bold text-slate-200">
                          {clothingLayerTab === 'top'
                            ? 'Üst Giyim Rengi'
                            : clothingLayerTab === 'bottom'
                            ? 'Alt Giyim Rengi'
                            : 'Ayakkabı Rengi'}
                        </h2>
                        <span className="text-[11px] font-medium text-[#C8AE7D]">
                          {activeLayerColorLabel}
                        </span>
                      </div>
                      <div className="mt-2.5 flex flex-wrap items-center gap-2.5">
                        {activeLayerSwatches.map((swatch) => {
                          const selected = activeLayerColorHex === swatch.hex;
                          return (
                            <button
                              key={swatch.id}
                              type="button"
                              data-testid={`layer-color-${clothingLayerTab}-${swatch.id}`}
                              aria-label={`${clothingLayerTab} rengi: ${swatch.label}`}
                              title={swatch.label}
                              onClick={() => {
                                if (clothingLayerTab === 'top') {
                                  updateClothing({ topColor: swatch.hex });
                                } else if (clothingLayerTab === 'bottom') {
                                  updateClothing({ bottomColor: swatch.hex });
                                } else {
                                  updateClothing({ shoesColor: swatch.hex });
                                }
                              }}
                              className={`flex h-9 w-9 items-center justify-center rounded-full border-2 transition-transform ${
                                selected
                                  ? 'scale-105 border-[#C8AE7D] ring-2 ring-[#C8AE7D]/40'
                                  : 'border-[#334155] hover:scale-105'
                              }`}
                              style={{ backgroundColor: swatch.hex }}
                            >
                              {selected && (
                                <Check
                                  className={`h-3.5 w-3.5 ${
                                    swatch.id === 'cream' ||
                                    swatch.id === 'gold' ||
                                    swatch.id === 'offwhite'
                                      ? 'text-[#181F29]'
                                      : 'text-slate-100'
                                  }`}
                                  strokeWidth={2.5}
                                />
                              )}
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    {/* Career Progression Auto-Suit Note */}
                    <div
                      data-testid="outfit-progression-note"
                      className="flex items-start gap-2.5 rounded-[14px] border border-[#C8AE7D]/40 bg-[#181F29] px-3.5 py-2.5"
                    >
                      <Sparkles className="mt-0.5 h-4 w-4 shrink-0 text-[#C8AE7D]" strokeWidth={1.5} />
                      <div className="text-[11px] leading-relaxed text-slate-300">
                        <strong className="text-[#C8AE7D]">Kariyer İlerlemesi Notu:</strong>{' '}
                        <strong>Şube Müdürü</strong> terfisine veya holding seviyesine ulaştığında
                        karakterin otomatik olarak <strong className="text-slate-100">Takım Elbise</strong>{' '}
                        görünümüne geçiş yapar.
                      </div>
                    </div>
                  </div>
                )}

                {/* ==================== TAB 3: GENİŞLETİLMİŞ YETENEKLER ==================== */}
                {activeTab === 'trait' && (
                  <div data-testid="panel-trait" className="space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <h2 className="text-sm font-bold text-slate-100">
                          Başlangıç Yetenekleri
                        </h2>
                        <p className="text-[11px] text-slate-400">
                          Oyun tarzına göre en fazla {MAX_STARTING_TRAITS} tamamlayıcı yetenek seçebilirsin.
                        </p>
                      </div>
                      <span
                        data-testid="trait-slot-counter"
                        className="rounded-full border border-[#7A9E7E]/50 bg-[#7A9E7E]/15 px-3 py-1 font-mono-num text-[11px] font-bold text-[#7A9E7E]"
                      >
                        {selectedTraits.length} / {MAX_STARTING_TRAITS} Yetenek Seçili
                      </span>
                    </div>

                    {/* Category Filter Bar */}
                    <div className="flex flex-wrap items-center gap-1.5">
                      {TRAIT_CATEGORIES.map((cat) => (
                        <button
                          key={cat.id}
                          type="button"
                          data-testid={`trait-cat-${cat.id}`}
                          onClick={() => {
                            soundEngine.playClick();
                            setTraitCategoryFilter(cat.id);
                          }}
                          className={`min-h-[30px] rounded-full border px-3 text-[11px] font-semibold transition-colors ${
                            traitCategoryFilter === cat.id
                              ? 'border-[#C8AE7D] bg-[#C8AE7D]/20 text-slate-100'
                              : 'border-[#334155] bg-[#181F29] text-slate-400 hover:text-slate-200'
                          }`}
                        >
                          {cat.label}
                        </button>
                      ))}
                    </div>

                    {/* 8 Starting Traits Grid */}
                    <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                      {filteredTraits.map((trait) => {
                        const isPrimary = profile.traitId === trait.id;
                        const isSecondary = profile.secondaryTraitId === trait.id;
                        const selected = isPrimary || isSecondary;
                        return (
                          <button
                            key={trait.id}
                            type="button"
                            data-testid={`trait-${trait.id}`}
                            aria-pressed={selected}
                            onClick={() => handleToggleTrait(trait.id)}
                            className={`flex items-start gap-2.5 rounded-[13px] border p-2.5 text-left transition-colors ${
                              selected
                                ? 'border-[#7A9E7E] bg-[#7A9E7E] text-[#181F29]'
                                : 'border-[#334155] bg-[#181F29] text-slate-200 hover:border-[#7E96B0]'
                            }`}
                          >
                            <div
                              className={`mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-[9px] border ${
                                selected
                                  ? 'border-[#181F29]/25 bg-[#181F29]/12 text-[#181F29]'
                                  : 'border-[#334155] bg-[#222B38] text-[#C8AE7D]'
                              }`}
                            >
                              <TraitIcon id={trait.id} />
                            </div>
                            <div className="min-w-0 flex-1">
                              <div className="flex items-center justify-between gap-1">
                                <span className="truncate text-xs font-bold">{trait.title}</span>
                                <span
                                  className={`shrink-0 font-mono-num text-[11px] font-bold ${
                                    selected ? 'text-[#181F29]' : 'text-[#C8AE7D]'
                                  }`}
                                >
                                  {trait.bonusBadge}
                                </span>
                              </div>
                              <p
                                className={`mt-0.5 line-clamp-2 text-[10.5px] leading-snug ${
                                  selected ? 'text-[#181F29]/85' : 'text-slate-400'
                                }`}
                              >
                                {trait.description}
                              </p>
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Error Alert + Active Traits Summary + Primary CTA */}
            <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
              <div className="min-w-0 flex-1">
                {displayedError ? (
                  <div
                    role="alert"
                    data-testid="creator-error-alert"
                    className="flex items-center gap-2 rounded-[14px] border border-[#B86B5E]/55 bg-[#B86B5E]/15 px-3.5 py-2 text-xs text-[#E8B4AA]"
                  >
                    <AlertCircle className="h-4 w-4 shrink-0 text-[#B86B5E]" strokeWidth={1.5} />
                    <span>{displayedError}</span>
                  </div>
                ) : (
                  <p className="text-xs text-slate-400">
                    Seçili Yetenekler:{' '}
                    <strong className="text-[#7A9E7E]">
                      {selectedTraits
                        .map((t) => `${t.title} (${t.bonusBadge})`)
                        .join(' · ')}
                    </strong>
                  </p>
                )}
              </div>

              <button
                type="button"
                data-testid="proceed-select-city-btn"
                onClick={handleProceedToCityStep}
                className="flex min-h-[46px] items-center justify-center gap-2 rounded-full bg-[#C8AE7D] px-7 text-sm font-bold text-[#181F29] hover:bg-[#D2BB8E] whitespace-nowrap"
              >
                <MapPin className="h-4 w-4" strokeWidth={1.75} />
                <span>Merkez Şehri Seç ve Başla</span>
              </button>
            </div>
          </section>
        </div>
      </div>

      {/* Bottom Corner Utility Footer */}
      <footer className="relative z-10 flex shrink-0 items-center justify-between px-4 pb-2.5 pt-1 text-xs text-slate-500 lg:px-6">
        <span className="font-mono-num">v{APP_VERSION}</span>
        <div className="flex items-center gap-4">
          <button
            type="button"
            onClick={onOpenSettings}
            className="flex items-center gap-1.5 text-slate-400 hover:text-slate-100"
          >
            <Settings className="h-4 w-4" strokeWidth={1.5} />
            <span>Ayarlar</span>
          </button>
          <button
            type="button"
            onClick={() => setHelpOpen(true)}
            className="flex items-center gap-1.5 text-slate-400 hover:text-slate-100"
          >
            <HelpCircle className="h-4 w-4" strokeWidth={1.5} />
            <span>Destek</span>
          </button>
        </div>
      </footer>

      {/* STEP 2 MODAL: 81-PROVINCE STARTING CITY PICKER */}
      {step === 'select_city' && (
        <div
          role="dialog"
          aria-modal="true"
          data-testid="creator-city-picker-modal"
          className="fixed inset-0 z-[1260] flex items-center justify-center bg-black/75 p-4"
        >
          <form
            onSubmit={handleFinishCitySelection}
            className="flex max-h-[90vh] w-full max-w-xl flex-col rounded-[20px] border border-[#334155] bg-[#222B38] p-5 text-slate-100"
          >
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="h-12 w-12 shrink-0 overflow-hidden rounded-full border border-[#C8AE7D]/60 bg-[#181F29]">
                  <CharacterAvatar2D profile={profile} mode="bust" className="h-full w-full" />
                </div>
                <div>
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-[#C8AE7D]">
                    Adım 2 / 2 · Merkez Şehir Seçimi
                  </p>
                  <h2 className="text-base font-bold text-slate-100">
                    {profile.name} için Başlangıç İlini Seç
                  </h2>
                  <p className="text-xs text-slate-400">
                    81 ilden seçeceğin 1 il açık başlar ·{' '}
                    {selectedTraits.map((t) => t.title).join(' + ')}
                  </p>
                </div>
              </div>
              <button
                type="button"
                aria-label="Karakter Düzenlemeye Dön"
                onClick={() => setStep('customize')}
                className="flex h-8 w-8 items-center justify-center rounded-full border border-[#334155] bg-[#181F29] text-slate-300 hover:bg-[#2A3444]"
              >
                <X className="h-4 w-4" strokeWidth={1.5} />
              </button>
            </div>

            <div className="mt-4 flex items-center justify-between text-xs">
              <label htmlFor="creator-city-search" className="font-semibold text-slate-200">
                81 İl Arasından Seç
              </label>
              <span className="font-semibold text-[#C8AE7D]">
                Seçili: {selectedProvince.code} {selectedProvince.name} ({selectedProvince.region})
              </span>
            </div>

            <div className="relative mt-1.5">
              <Search
                className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400"
                strokeWidth={1.5}
              />
              <input
                id="creator-city-search"
                type="text"
                value={citySearch}
                onChange={(e) => setCitySearch(e.target.value)}
                placeholder="Plaka, il veya bölge ara (ör. 32, Isparta, İstanbul, Ege)..."
                className="min-h-[38px] w-full rounded-[12px] border border-[#334155] bg-[#181F29] pl-8 pr-3 text-xs text-slate-100 placeholder:text-slate-500 focus:border-[#C8AE7D] focus:outline-none"
              />
            </div>

            <div
              data-testid="province-picker-grid"
              className="mt-2.5 grid max-h-60 grid-cols-2 gap-1.5 overflow-y-auto rounded-[14px] border border-[#334155] bg-[#181F29] p-2 sm:grid-cols-3 panel-scroll"
            >
              {filteredProvinces.map((prov) => {
                const isSelected = prov.plate === selectedPlate;
                return (
                  <button
                    key={prov.plate}
                    type="button"
                    data-testid={`pick-province-${prov.plate}`}
                    onClick={() => {
                      soundEngine.playClick();
                      setSelectedPlate(prov.plate);
                    }}
                    className={`flex items-center justify-between rounded-[10px] border px-2.5 py-2 text-left text-xs transition-colors ${
                      isSelected
                        ? 'border-[#C8AE7D] bg-[#C8AE7D]/20 font-bold text-slate-100'
                        : 'border-[#334155]/70 bg-[#222B38] text-slate-300 hover:border-[#7E96B0]'
                    }`}
                  >
                    <span className="truncate">
                      <span className="mr-1 font-mono-num text-[10px] text-slate-400">
                        {prov.code}
                      </span>
                      {prov.name}
                    </span>
                    {isSelected && <Check className="h-3.5 w-3.5 shrink-0 text-[#C8AE7D]" strokeWidth={2} />}
                  </button>
                );
              })}
            </div>

            <div className="mt-3 flex flex-wrap items-center justify-between gap-2 rounded-[14px] border border-[#334155] bg-[#181F29] px-3.5 py-2.5 text-xs">
              <span className="text-slate-400">
                Statü: <strong className="text-slate-100">Çalışan</strong>
              </span>
              <span className="text-slate-400">
                Başlangıç Sermayesi:{' '}
                <strong className="font-mono-num text-[#7A9E7E]">{formatTL(STARTING_CASH)}</strong>
              </span>
              <span className="text-slate-400">
                Açık İl: <strong className="font-mono-num text-[#C8AE7D]">1 / 81</strong>
              </span>
            </div>

            {externalError && (
              <div
                role="alert"
                className="mt-3 flex items-center gap-2 rounded-[12px] border border-[#B86B5E]/55 bg-[#B86B5E]/15 px-3 py-2 text-xs text-[#E8B4AA]"
              >
                <AlertCircle className="h-4 w-4 shrink-0 text-[#B86B5E]" strokeWidth={1.5} />
                <span>{externalError}</span>
              </div>
            )}

            <div className="mt-4 flex gap-2">
              <button
                type="button"
                onClick={() => setStep('customize')}
                className="min-h-[42px] rounded-[14px] border border-[#334155] bg-[#181F29] px-4 text-xs font-semibold text-slate-300 hover:bg-[#2A3444]"
              >
                Geri Dön
              </button>
              <button
                type="submit"
                disabled={submitting}
                data-testid="confirm-city-start-btn"
                className="flex min-h-[42px] flex-1 items-center justify-center gap-2 rounded-[14px] bg-[#C8AE7D] px-4 text-xs font-bold text-[#181F29] hover:bg-[#D2BB8E] disabled:opacity-55"
              >
                <MapPin className="h-4 w-4" strokeWidth={1.75} />
                <span>
                  {submitting
                    ? 'Kariyer Hazırlanıyor...'
                    : `${selectedProvince.name} İlinde Başla (${formatTL(STARTING_CASH)})`}
                </span>
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Help Modal */}
      {helpOpen && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-[1270] flex items-center justify-center bg-black/70 p-4"
        >
          <div className="w-full max-w-md rounded-[20px] border border-[#334155] bg-[#222B38] p-5 text-slate-100">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-bold">Karakter Oluşturma Rehberi</h2>
              <button
                type="button"
                aria-label="Kapat"
                onClick={() => setHelpOpen(false)}
                className="flex h-8 w-8 items-center justify-center rounded-full border border-[#334155] bg-[#181F29] text-slate-300"
              >
                <X className="h-4 w-4" strokeWidth={1.5} />
              </button>
            </div>
            <p className="mt-3 text-xs leading-relaxed text-slate-300">
              Görünüm sekmesinden saç stili, saç ve ten rengi ile çoklu aksesuar kombinasyonları
              (gözlük, küpe, şapka, sakal/bıyık) oluşturabilir; Kıyafet sekmesinde üst giyim, alt
              giyim ve ayakkabılarını ayrı renklerle kombinleyebilirsin. Geçmiş &amp; Yetenek
              sekmesinden seçtiğin en fazla 2 yetenek ise vardiya, işletme ve finans ekonomini
              kalıcı olarak güçlendirir.
            </p>
            <button
              type="button"
              onClick={() => setHelpOpen(false)}
              className="mt-4 min-h-[40px] w-full rounded-[14px] bg-[#C8AE7D] text-xs font-bold text-[#181F29]"
            >
              Anladım
            </button>
          </div>
        </div>
      )}
    </main>
  );
}
