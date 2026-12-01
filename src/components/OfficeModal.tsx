import { useEffect, useState } from 'react';
import {
  Building2,
  Smartphone,
  Gem,
  CheckCircle2,
  Lock,
  Sparkles,
  TrendingUp,
  Star,
  PhoneCall,
  Landmark,
  Users,
  Calculator,
  CalendarCheck2,
  ShieldCheck,
  Award,
  Briefcase,
  Car,
  Anchor,
  Plane,
  Home,
  Watch,
} from 'lucide-react';
import type {
  ChatMessage,
  EmpireState,
  OfficeTierId,
  PersonalAssetCategoryId,
  PersonalAssetSegment,
  RemoteBusinessRecord,
} from '../types/game';
import {
  OFFICE_TIERS,
  OFFICE_UPGRADES,
  PERSONAL_ASSETS,
  PERSONAL_ASSET_CATEGORIES,
  calculateBranchServiceQuality,
  calculateOfficeBenefits,
  calculatePersonalAssetsValuation,
} from '../game/officeEngine';
import { formatGameClock, formatTL } from '../game/economy';
import { MobileGameModal, type MobileModalTab } from './MobileGameModal';
import { InteractiveSmartphone2D } from './InteractiveSmartphone2D';
import { OfficeInteriorPreview } from './OfficeInteriorPreview';
import { PersonalAssetIllustration2D } from './PersonalAssetIllustration2D';

export type OfficeModalTabId = 'design' | 'phone' | 'assets';

interface OfficeModalProps {
  open: boolean;
  initialTab?: OfficeModalTabId;
  state: EmpireState;
  companyName: string;
  netWorth: number;
  activeCityPlate?: number;
  activeCityName?: string;
  chatMessages?: ChatMessage[];
  competitorBusinesses?: RemoteBusinessRecord[];
  onUpdateState?: (updater: (prev: EmpireState) => EmpireState) => void;
  onSendChatMessage?: (channel: 'global' | string, text: string) => void;
  onNotify?: (title: string, body: string) => void;
  onUpgradeOfficeTier: (tierId: OfficeTierId) => void;
  onBuyOfficeUpgrade: (upgradeId: string) => void;
  onBuyPersonalAsset: (assetId: string) => void;
  onQuickNavigate?: (target: 'banking' | 'hr' | 'accounting' | 'dayend') => void;
  onClose: () => void;
}

const EXEC_ROLE_LABEL: Record<string, string> = {
  sube_muduru: 'Şube Müdürü’ne kadar',
  bolge_sorumlusu: 'Bölge Sorumlusu Açık',
  genel_mudur: 'Genel Müdür Açık',
  ceo: 'Holding CEO Dahil Tümü',
};

const SEGMENT_BADGE_STYLE: Record<PersonalAssetSegment, string> = {
  'Giriş Lüks': 'border-slate-500/40 bg-slate-800/85 text-slate-200',
  'Üst Segment': 'border-sky-400/45 bg-sky-950/85 text-sky-200',
  'Süper Lüks': 'border-violet-400/45 bg-violet-950/85 text-violet-200',
  'Ultra VIP': 'border-amber-400/50 bg-amber-950/85 text-amber-200',
  'Amiral Gemisi': 'border-[#C8AE7D]/70 bg-[#261E14]/90 text-[#FDE68A]',
};

function AssetCategoryIcon({ id }: { id: 'all' | PersonalAssetCategoryId }) {
  if (id === 'vehicles') return <Car className="h-3.5 w-3.5" />;
  if (id === 'marine') return <Anchor className="h-3.5 w-3.5" />;
  if (id === 'aviation') return <Plane className="h-3.5 w-3.5" />;
  if (id === 'property') return <Home className="h-3.5 w-3.5" />;
  if (id === 'accessories') return <Watch className="h-3.5 w-3.5" />;
  return <Gem className="h-3.5 w-3.5" />;
}

export function OfficeModal({
  open,
  initialTab = 'design',
  state,
  companyName,
  netWorth,
  activeCityPlate,
  activeCityName,
  chatMessages = [],
  competitorBusinesses = [],
  onUpdateState,
  onSendChatMessage,
  onNotify,
  onUpgradeOfficeTier,
  onBuyOfficeUpgrade,
  onBuyPersonalAsset,
  onQuickNavigate,
  onClose,
}: OfficeModalProps) {
  const [activeTab, setActiveTab] = useState<OfficeModalTabId>(initialTab);
  const [assetCategory, setAssetCategory] = useState<'all' | PersonalAssetCategoryId>('all');

  useEffect(() => {
    if (open) {
      setActiveTab(initialTab);
    }
  }, [open, initialTab]);

  if (!open) return null;

  const benefits = calculateOfficeBenefits(state);
  const ownedUpgrades = new Set(state.officeUpgradeIds ?? []);
  const ownedAssets = new Set(state.personalAssetIds ?? []);
  const personalAssetsVal = calculatePersonalAssetsValuation(state);
  const brandRecognition = state.brandRecognition ?? 5;
  const clock = formatGameClock(state.gameMinutes ?? 540);
  const pendingDayEndCount = (state.pendingDayEndReports ?? []).length;
  const unpaidTaxCount = (state.pendingTaxes ?? []).filter((t) => t.status !== 'paid').length;

  const branchQualityRows = state.businesses.map((b) => ({
    business: b,
    report: calculateBranchServiceQuality(b, state.cityManagers ?? [], state.businesses),
  }));
  const avgServiceStars =
    branchQualityRows.length > 0
      ? Number(
          (
            branchQualityRows.reduce((s, r) => s + r.report.stars, 0) / branchQualityRows.length
          ).toFixed(1)
        )
      : 0;

  const tabs: MobileModalTab[] = [
    {
      id: 'design',
      label: 'Ofis Tasarımı & Prestij',
      badge: `${benefits.officePrestige}/100`,
      icon: <Building2 className="h-4 w-4" />,
    },
    {
      id: 'phone',
      label: 'Akıllı Telefonum',
      badge: pendingDayEndCount + unpaidTaxCount > 0 ? pendingDayEndCount + unpaidTaxCount : undefined,
      icon: <Smartphone className="h-4 w-4" />,
    },
    {
      id: 'assets',
      label: 'Kişisel Varlıklar',
      badge: ownedAssets.size > 0 ? ownedAssets.size : undefined,
      icon: <Gem className="h-4 w-4" />,
    },
  ];

  return (
    <div data-testid="office-modal">
      <MobileGameModal
        title="Ofisim & Yönetim Merkezi"
        subtitle={`${benefits.tier.name} · Prestij ${benefits.officePrestige}/100 · Tanınırlık %${brandRecognition.toFixed(1)}`}
        icon={<Briefcase className="h-4 w-4" />}
        tabs={tabs}
        activeTabId={activeTab}
        onSelectTab={(id) => setActiveTab(id as OfficeModalTabId)}
        onClose={onClose}
        zIndexClass="z-[1280]"
      >
        {activeTab === 'design' && (
          <div className="space-y-3" data-testid="office-tab-design">
            {/* Hero Office Showcase & Live B2B Perks */}
            <section className="rounded-xl border border-[#C8AE7D]/45 bg-[#222B38] p-3.5 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-3 min-w-0">
                  <div className="h-[74px] w-[144px] shrink-0 overflow-hidden rounded-xl border border-[#334155] bg-[#181F29]">
                    <OfficeInteriorPreview
                      tierId={benefits.tier.id}
                      equipmentLevels={state.officeEquipmentLevels}
                      ownedUpgradeIds={state.officeUpgradeIds}
                    />
                  </div>
                  <div className="min-w-0">
                    <div className="text-[11px] font-bold uppercase tracking-wider text-[#C8AE7D]">
                      Seviye {benefits.tier.level}/4 · Mevcut Merkez Ofis
                    </div>
                    <h3 className="text-base font-black text-white truncate">{benefits.tier.name}</h3>
                    <p className="text-xs text-slate-300 mt-0.5 line-clamp-2">
                      {benefits.tier.description}
                    </p>
                  </div>
                </div>
                <div className="shrink-0 text-right">
                  <div className="text-[11px] text-slate-400">Ofis Prestiji</div>
                  <div
                    data-testid="office-prestige-value"
                    className="font-mono-num text-2xl font-black text-[#C8AE7D]"
                  >
                    {benefits.officePrestige}
                    <span className="text-xs text-slate-400">/100</span>
                  </div>
                </div>
              </div>

              {/* Prestige Progress Bar */}
              <div className="space-y-1">
                <div className="h-2.5 w-full overflow-hidden rounded-full bg-[#1D2532]">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-sky-400 via-amber-400 to-emerald-400 transition-all duration-300"
                    style={{ width: `${Math.max(4, benefits.officePrestige)}%` }}
                  />
                </div>
                <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-400">
                  <span>
                    Firma Tanınırlığı:{' '}
                    <strong className="font-mono-num text-[#7E96B0]">
                      %{brandRecognition.toFixed(1)}
                    </strong>
                  </span>
                  <span>
                    Banka Kredi Prestij Barajı:{' '}
                    <strong
                      className={
                        benefits.officePrestige >= 20 ? 'text-[#7A9E7E]' : 'text-[#B86B5E]'
                      }
                    >
                      {benefits.officePrestige >= 20 ? 'Sağlandı (20+)' : `${benefits.officePrestige}/20`}
                    </strong>
                  </span>
                </div>
              </div>

              {/* Real B2B Perks Summary */}
              <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                <div className="rounded-lg border border-[#7A9E7E]/45 bg-[#7A9E7E]/15 p-2.5">
                  <div className="text-[10.5px] text-[#7A9E7E]/80">Toptancı İndirimi</div>
                  <div
                    data-testid="office-supply-discount"
                    className="mt-0.5 font-mono-num text-sm font-black text-[#7A9E7E]"
                  >
                    -%{(benefits.supplyDiscountRate * 100).toFixed(1)}
                  </div>
                  <div className="text-[10px] text-slate-400">Tedarik & hammadde</div>
                </div>
                <div className="rounded-lg border border-[#334155] bg-[#7E96B0]/15 p-2.5">
                  <div className="text-[10.5px] text-[#7E96B0]/80">Banka Faiz İndirimi</div>
                  <div className="mt-0.5 font-mono-num text-sm font-black text-[#7E96B0]">
                    -%{(benefits.loanInterestDiscount * 100).toFixed(1)}
                  </div>
                  <div className="text-[10px] text-slate-400">Kredi maliyeti</div>
                </div>
                <div className="rounded-lg border border-[#C8AE7D]/45 bg-[#C8AE7D]/15 p-2.5">
                  <div className="text-[10.5px] text-[#C8AE7D]/80">Kredi Limit Çarpanı</div>
                  <div className="mt-0.5 font-mono-num text-sm font-black text-[#C8AE7D]">
                    {benefits.loanLimitMultiplier.toFixed(2)}×
                  </div>
                  <div className="text-[10px] text-slate-400">Prestij onayı</div>
                </div>
                <div className="rounded-lg border border-[#334155] bg-[#7E96B0]/15 p-2.5">
                  <div className="text-[10.5px] text-[#7E96B0]/80">Üst Düzey İK Erişimi</div>
                  <div className="mt-0.5 text-xs font-black text-[#7E96B0] leading-tight">
                    {EXEC_ROLE_LABEL[benefits.maxHireableExecutive]}
                  </div>
                  <div className="text-[10px] text-slate-400">Yönetici başvurusu</div>
                </div>
              </div>
            </section>

            {/* 4-Tier Office Relocation Ladder */}
            <section className="space-y-2">
              <div className="flex items-center justify-between">
                <h4 className="text-xs font-black uppercase tracking-wider text-slate-300">
                  Ofis Kademeleri (Büyüme & Kurumsal Statü)
                </h4>
                <span className="text-[11px] text-slate-400">
                  Nakit: <strong className="font-mono-num text-white">{formatTL(state.cash, true)}</strong>
                </span>
              </div>
              <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                {OFFICE_TIERS.map((tier) => {
                  const isOwned = benefits.tier.level >= tier.level;
                  const isCurrent = benefits.tier.id === tier.id;
                  const isNext = tier.level === benefits.tier.level + 1;
                  const brandOk = brandRecognition >= tier.minBrandRecognition;
                  const canAfford = state.cash >= tier.cost;
                  const canUpgrade = isNext && brandOk && canAfford;

                  return (
                    <div
                      key={tier.id}
                      data-testid={`office-tier-${tier.id}`}
                      className={`rounded-xl border p-3 flex flex-col justify-between gap-2.5 ${
                        isCurrent
                          ? 'border-[#C8AE7D]/45 bg-[#C8AE7D]/15'
                          : isOwned
                          ? 'border-[#7A9E7E]/45 bg-[#7A9E7E]/15'
                          : 'border-[#334155] bg-[#222B38]'
                      }`}
                    >
                      <div>
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <div className="text-xs font-black text-white">{tier.name}</div>
                            <div className="text-[11px] text-slate-400">{tier.subtitle}</div>
                          </div>
                          <span className="rounded-md bg-[#1D2532] px-2 py-0.5 font-mono-num text-[10.5px] font-bold text-[#C8AE7D]">
                            +{tier.basePrestige} Prestij
                          </span>
                        </div>
                        <div className="mt-2 flex flex-wrap gap-1.5 text-[10.5px]">
                          <span className="rounded bg-[#7A9E7E]/15 px-1.5 py-0.5 font-semibold text-[#7A9E7E]">
                            Tedarik -%{Math.round(tier.supplyDiscountRate * 100)}
                          </span>
                          <span className="rounded bg-[#7E96B0]/15 px-1.5 py-0.5 font-semibold text-[#7E96B0]">
                            Faiz -%{(tier.loanInterestDiscount * 100).toFixed(1)}
                          </span>
                          <span className="rounded bg-[#7E96B0]/15 px-1.5 py-0.5 font-semibold text-[#7E96B0]">
                            {EXEC_ROLE_LABEL[tier.maxHireableExecutive]}
                          </span>
                        </div>
                      </div>

                      {isCurrent ? (
                        <div className="flex items-center gap-1.5 text-xs font-bold text-[#C8AE7D]">
                          <CheckCircle2 className="h-4 w-4" /> Aktif Merkez Ofis
                        </div>
                      ) : isOwned ? (
                        <div className="flex items-center gap-1.5 text-xs font-bold text-[#7A9E7E]">
                          <CheckCircle2 className="h-4 w-4" /> Tamamlandı
                        </div>
                      ) : (
                        <button
                          type="button"
                          data-testid={`upgrade-tier-btn-${tier.id}`}
                          disabled={!canUpgrade}
                          onClick={() => onUpgradeOfficeTier(tier.id)}
                          className="flex min-h-[40px] w-full items-center justify-center gap-1.5 rounded-lg border border-[#C8AE7D]/45 bg-[#C8AE7D] px-3 text-xs font-black text-[#181F29] hover:bg-[#D2BB8E] disabled:cursor-not-allowed disabled:border-[#334155] disabled:bg-[#1D2532] disabled:text-slate-400"
                        >
                          {!isNext || !brandOk ? <Lock className="h-3.5 w-3.5" /> : <Building2 className="h-3.5 w-3.5" />}
                          <span>
                            {!isNext
                              ? `Önce Sv.${tier.level - 1} Ofise Geçin`
                              : !brandOk
                              ? `Min. %${tier.minBrandRecognition} Tanınırlık Gerekli`
                              : `Taşın · ${formatTL(tier.cost, true)}`}
                          </span>
                        </button>
                      )}
                    </div>
                  );
                })}
              </div>
            </section>

            {/* Office Equipment & Interior Upgrades */}
            <section className="space-y-2">
              <h4 className="text-xs font-black uppercase tracking-wider text-slate-300">
                Ofis Donanımı & B2B Yatırımları
              </h4>
              <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                {OFFICE_UPGRADES.map((upg) => {
                  const owned = ownedUpgrades.has(upg.id);
                  const tierLocked = benefits.tier.level < upg.minOfficeLevel;
                  const canBuy = !owned && !tierLocked && state.cash >= upg.cost;

                  return (
                    <div
                      key={upg.id}
                      data-testid={`office-upgrade-${upg.id}`}
                      className={`rounded-xl border p-3 flex flex-col justify-between gap-2 ${
                        owned
                          ? 'border-[#7A9E7E]/45 bg-[#7A9E7E]/15'
                          : 'border-[#334155] bg-[#222B38]'
                      }`}
                    >
                      <div>
                        <div className="flex items-start justify-between gap-2">
                          <div className="text-xs font-black text-white">{upg.name}</div>
                          <span className="shrink-0 rounded bg-[#C8AE7D]/15 px-1.5 py-0.5 font-mono-num text-[10px] font-bold text-[#C8AE7D]">
                            +{upg.prestigeBonus} Prestij
                          </span>
                        </div>
                        <p className="mt-1 text-[11px] text-slate-400 leading-snug">
                          {upg.description}
                        </p>
                        <div className="mt-1.5 flex flex-wrap gap-1.5 text-[10px] font-semibold">
                          {upg.supplyDiscountBonus > 0 && (
                            <span className="text-[#7A9E7E]">
                              Tedarik -%{(upg.supplyDiscountBonus * 100).toFixed(1)}
                            </span>
                          )}
                          {upg.loanInterestDiscountBonus > 0 && (
                            <span className="text-[#7E96B0]">
                              Faiz -%{(upg.loanInterestDiscountBonus * 100).toFixed(1)}
                            </span>
                          )}
                          {upg.brandBonus > 0 && (
                            <span className="text-[#C8AE7D]">Tanınırlık +%{upg.brandBonus}</span>
                          )}
                        </div>
                      </div>

                      {owned ? (
                        <div className="flex items-center gap-1.5 text-xs font-bold text-[#7A9E7E]">
                          <CheckCircle2 className="h-4 w-4" /> Kurulu
                        </div>
                      ) : (
                        <button
                          type="button"
                          data-testid={`buy-upgrade-btn-${upg.id}`}
                          disabled={!canBuy}
                          onClick={() => onBuyOfficeUpgrade(upg.id)}
                          className="flex min-h-[38px] w-full items-center justify-center gap-1.5 rounded-lg border border-[#334155] bg-[#7E96B0] px-3 text-xs font-black text-[#181F29] hover:bg-[#7E96B0] disabled:cursor-not-allowed disabled:border-[#334155] disabled:bg-[#1D2532] disabled:text-slate-400"
                        >
                          {tierLocked ? <Lock className="h-3.5 w-3.5" /> : <Sparkles className="h-3.5 w-3.5" />}
                          <span>
                            {tierLocked
                              ? `Ofis Seviye ${upg.minOfficeLevel} Gerekli`
                              : `Kur · ${formatTL(upg.cost, true)}`}
                          </span>
                        </button>
                      )}
                    </div>
                  );
                })}
              </div>
            </section>
          </div>
        )}

        {activeTab === 'phone' && (
          <div
            className="grid grid-cols-1 items-start gap-4 lg:grid-cols-12"
            data-testid="office-tab-phone"
          >
            {/* Interactive Animated 2D Smartphone Hardware & Apps */}
            <div className="flex justify-center lg:col-span-6">
              <InteractiveSmartphone2D
                state={state}
                companyName={companyName}
                netWorth={netWorth}
                activeCityPlate={activeCityPlate}
                activeCityName={activeCityName}
                chatMessages={chatMessages}
                competitorBusinesses={competitorBusinesses}
                onUpdateState={(updater) => onUpdateState?.(updater)}
                onSendChatMessage={onSendChatMessage}
                onNotify={onNotify}
                onQuickNavigate={(target) => {
                  onClose();
                  onQuickNavigate?.(target);
                }}
              />
            </div>

            {/* Right Column: Executive Quick Lines + Live Customer Reviews */}
            <div className="space-y-3 lg:col-span-6">
              <section className="rounded-[20px] border border-[#334155] bg-[#181F29] p-3.5 space-y-2.5">
                <div className="flex items-center justify-between border-b border-[#334155] pb-2 text-[11px] font-semibold text-slate-300">
                  <span className="flex items-center gap-1.5">
                    <PhoneCall className="h-3.5 w-3.5 text-emerald-400" />
                    <strong className="text-white">Hızlı Yönetici Hatları</strong>
                  </span>
                  <span className="font-mono-num text-[#C8AE7D]">
                    {clock.compactLabel} · {avgServiceStars > 0 ? `${avgServiceStars.toFixed(1)} ★` : 'Çalışan'}
                  </span>
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      onClose();
                      onQuickNavigate?.('banking');
                    }}
                    className="flex min-h-[40px] items-center gap-2 rounded-xl border border-amber-400/40 bg-amber-500/10 px-2.5 text-xs font-bold text-amber-300 hover:bg-amber-500/20"
                  >
                    <Landmark className="h-4 w-4 shrink-0" />
                    <span>Banka Hattı</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      onClose();
                      onQuickNavigate?.('hr');
                    }}
                    className="flex min-h-[40px] items-center gap-2 rounded-xl border border-sky-400/40 bg-sky-500/10 px-2.5 text-xs font-bold text-sky-300 hover:bg-sky-500/20"
                  >
                    <Users className="h-4 w-4 shrink-0" />
                    <span>İK &amp; Kadro</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      onClose();
                      onQuickNavigate?.('accounting');
                    }}
                    className="flex min-h-[40px] items-center gap-2 rounded-xl border border-emerald-400/40 bg-emerald-500/10 px-2.5 text-xs font-bold text-emerald-300 hover:bg-emerald-500/20"
                  >
                    <Calculator className="h-4 w-4 shrink-0" />
                    <span>Mali Müşavir</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      onClose();
                      onQuickNavigate?.('dayend');
                    }}
                    className="flex min-h-[40px] items-center gap-2 rounded-xl border border-violet-400/40 bg-violet-500/10 px-2.5 text-xs font-bold text-violet-300 hover:bg-violet-500/20"
                  >
                    <CalendarCheck2 className="h-4 w-4 shrink-0" />
                    <span>00:00 Gün Sonu</span>
                  </button>
                </div>
              </section>

              {/* Live Customer Reviews & B2B Alerts */}
              <section className="rounded-[20px] border border-[#334155] bg-[#222B38] p-3.5 space-y-2.5">
              <div className="flex items-center justify-between">
                <h4 className="text-xs font-black text-white flex items-center gap-1.5">
                  <Star className="h-4 w-4 text-[#C8AE7D]" />
                  Canlı Müşteri Yorumları & Hizmet Puanları
                </h4>
                <span className="text-[11px] text-slate-400">{branchQualityRows.length} Şube</span>
              </div>

              {branchQualityRows.length === 0 ? (
                <div className="rounded-lg border border-dashed border-[#334155] p-4 text-center text-xs text-slate-400">
                  Henüz açık bir şubeniz yok. İlk şubenizi kurduğunuzda müşteri puanları ve yorumları telefonunuza anlık düşecektir.
                </div>
              ) : (
                <div className="space-y-2 max-h-[280px] overflow-y-auto panel-scroll pr-1">
                  {branchQualityRows.map(({ business, report }) => (
                    <div
                      key={business.id}
                      className={`rounded-xl border p-2.5 text-xs space-y-1 ${
                        report.stars >= 3.5
                          ? 'border-[#7A9E7E]/45 bg-[#7A9E7E]/15'
                          : report.stars >= 2.5
                          ? 'border-[#C8AE7D]/45 bg-[#C8AE7D]/15'
                          : 'border-[#B86B5E]/45 bg-[#B86B5E]/15'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-bold text-white truncate">{business.customName}</span>
                        <span className="font-mono-num font-black text-[#C8AE7D] shrink-0">
                          {report.stars.toFixed(1)} ★ · %{report.customerTrafficPct} Trafik
                        </span>
                      </div>
                      <div className="text-[11px] text-slate-300">
                        {report.issues.length > 0
                          ? `“${report.issues[0]}”`
                          : '“Hizmet hızlı, mekan tertemiz ve ekip çok ilgili. Kesinlikle tekrar geleceğim!”'}
                      </div>
                    </div>
                  ))}
                </div>
              )}

              <div className="rounded-lg border border-[#334155] bg-black/70 p-2.5 text-[11px] text-slate-300 flex items-start gap-2">
                <ShieldCheck className="h-4 w-4 shrink-0 text-[#7E96B0] mt-0.5" />
                <span>
                  Hizmet kalitesi <strong>2.5★</strong> altına düşen şubelerde müşteri trafiği hızla erir ve şube zarar edebilir. Personel kadrosunu tamamlayın ve kalite yatırımı yapın.
                </span>
              </div>
            </section>
            </div>
          </div>
        )}

        {activeTab === 'assets' && (() => {
          const filteredAssets =
            assetCategory === 'all'
              ? PERSONAL_ASSETS
              : PERSONAL_ASSETS.filter((a) => a.categoryId === assetCategory);
          const totalAssetPrestige = PERSONAL_ASSETS.filter((a) => ownedAssets.has(a.id)).reduce(
            (sum, a) => sum + a.prestigeBonus,
            0
          );

          return (
            <div className="space-y-3" data-testid="office-tab-assets">
              {/* Portfolio Summary Banner */}
              <section className="rounded-[20px] border border-[#C8AE7D]/45 bg-[#222B38] p-3.5 flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[#C8AE7D]/45 bg-[#C8AE7D]/15 text-[#C8AE7D]">
                    <Award className="h-5 w-5" />
                  </div>
                  <div>
                    <div className="text-sm font-black text-white">
                      Kişisel Prestij &amp; Lüks Koleksiyon Galerisi
                    </div>
                    <div className="text-[11px] text-slate-300">
                      Farklı marka ve segmentlerde lüks araç, yat, özel jet ve Boğaz mülkleriyle prestijinizi zirveye taşıyın.
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-3 font-mono-num">
                  <div className="rounded-xl border border-[#334155] bg-[#181F29] px-3 py-1.5 text-right">
                    <div className="text-[10px] text-slate-400">Koleksiyon</div>
                    <div className="text-xs font-black text-white">
                      {ownedAssets.size}/{PERSONAL_ASSETS.length}{' '}
                      <span className="text-[#C8AE7D]">(+{totalAssetPrestige} Prestij)</span>
                    </div>
                  </div>
                  <div className="rounded-xl border border-[#334155] bg-[#181F29] px-3 py-1.5 text-right">
                    <div className="text-[10px] text-slate-400">Portföy Değeri</div>
                    <div className="text-xs font-black text-[#C8AE7D]">
                      {formatTL(personalAssetsVal, true)}
                    </div>
                  </div>
                </div>
              </section>

              {/* Category Filter Bar */}
              <div
                data-testid="assets-category-filters"
                className="flex flex-wrap items-center gap-1.5"
              >
                {PERSONAL_ASSET_CATEGORIES.map((cat) => {
                  const count =
                    cat.id === 'all'
                      ? PERSONAL_ASSETS.length
                      : PERSONAL_ASSETS.filter((a) => a.categoryId === cat.id).length;
                  const active = assetCategory === cat.id;
                  return (
                    <button
                      key={cat.id}
                      type="button"
                      data-testid={`asset-cat-${cat.id}`}
                      onClick={() => setAssetCategory(cat.id)}
                      className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-bold transition-colors ${
                        active
                          ? 'border-[#C8AE7D] bg-[#C8AE7D] text-[#181F29]'
                          : 'border-[#334155] bg-[#181F29] text-slate-300 hover:border-slate-500 hover:text-white'
                      }`}
                    >
                      <AssetCategoryIcon id={cat.id} />
                      <span>{cat.label}</span>
                      <span
                        className={`rounded-full px-1.5 py-0.2 font-mono-num text-[10px] font-black ${
                          active ? 'bg-[#181F29]/20 text-[#181F29]' : 'bg-[#222B38] text-slate-400'
                        }`}
                      >
                        {count}
                      </span>
                    </button>
                  );
                })}
              </div>

              {/* Visual 2D Showroom Storefront Grid */}
              <div
                className={`grid grid-cols-1 gap-3 sm:grid-cols-2 ${
                  filteredAssets.length > 4 ? 'lg:grid-cols-3' : ''
                }`}
              >
                {filteredAssets.map((asset) => {
                  const owned = ownedAssets.has(asset.id);
                  const canAfford = state.cash >= asset.cost;
                  return (
                    <div
                      key={asset.id}
                      data-testid={`personal-asset-${asset.id}`}
                      className={`group rounded-[20px] border p-3 flex flex-col justify-between gap-2.5 transition-colors ${
                        owned
                          ? 'border-emerald-400/50 bg-[#1B2A2B]'
                          : 'border-[#334155] bg-[#222B38] hover:border-slate-500'
                      }`}
                    >
                      <div className="space-y-2.5">
                        {/* 2D Vector Showroom Artwork */}
                        <div className="relative">
                          <PersonalAssetIllustration2D
                            asset={asset}
                            owned={owned}
                            className="h-[118px] w-full"
                          />
                          {/* Segment Pill Top-Left */}
                          <span
                            className={`absolute left-2 top-2 rounded-full border px-2 py-0.5 text-[10px] font-extrabold backdrop-blur-sm ${
                              SEGMENT_BADGE_STYLE[asset.segment]
                            }`}
                          >
                            {asset.segment}
                          </span>
                          {/* Owned Pill Top-Right */}
                          {owned && (
                            <span className="absolute right-2 top-2 inline-flex items-center gap-1 rounded-full border border-emerald-400/60 bg-emerald-950/90 px-2 py-0.5 text-[10px] font-black text-emerald-300">
                              <CheckCircle2 className="h-3 w-3" /> SİZDE
                            </span>
                          )}
                        </div>

                        {/* Brand, Model & Price */}
                        <div className="flex items-start justify-between gap-2">
                          <div className="min-w-0">
                            <div
                              className="text-[10px] font-extrabold uppercase tracking-wider"
                              style={{ color: asset.accentColor }}
                            >
                              {asset.brand} · {asset.category}
                            </div>
                            <div className="truncate text-sm font-black text-white">
                              {asset.model}
                            </div>
                          </div>
                          <span className="shrink-0 rounded-lg bg-[#181F29] px-2 py-1 font-mono-num text-xs font-black text-[#C8AE7D]">
                            {formatTL(asset.cost, true)}
                          </span>
                        </div>

                        {/* Technical Specs Chips */}
                        <div className="flex flex-wrap gap-1">
                          {asset.specs.map((spec) => (
                            <span
                              key={spec}
                              className="rounded-md border border-[#334155] bg-[#181F29] px-1.5 py-0.5 text-[10px] font-semibold text-slate-300"
                            >
                              {spec}
                            </span>
                          ))}
                        </div>

                        <p className="text-[11px] text-slate-400 leading-snug line-clamp-2">
                          {asset.description}
                        </p>

                        {/* Prestige & Brand Recognition Bonuses */}
                        <div className="flex flex-wrap gap-1.5 text-[10.5px] font-bold">
                          <span className="rounded-md bg-[#C8AE7D]/15 px-2 py-0.5 text-[#C8AE7D]">
                            +{asset.prestigeBonus} Ofis Prestiji
                          </span>
                          <span className="rounded-md bg-sky-500/15 px-2 py-0.5 text-sky-300">
                            +%{asset.brandBonus} Tanınırlık
                          </span>
                        </div>
                      </div>

                      {owned ? (
                        <div className="flex min-h-[38px] items-center justify-center gap-1.5 rounded-xl border border-emerald-400/40 bg-emerald-500/15 text-xs font-black text-emerald-300">
                          <CheckCircle2 className="h-4 w-4" /> Koleksiyonunuzda
                        </div>
                      ) : (
                        <button
                          type="button"
                          data-testid={`buy-asset-btn-${asset.id}`}
                          disabled={!canAfford}
                          onClick={() => onBuyPersonalAsset(asset.id)}
                          className="flex min-h-[40px] w-full items-center justify-center gap-1.5 rounded-xl border border-[#C8AE7D]/50 bg-[#C8AE7D] px-3 text-xs font-black text-[#181F29] hover:bg-[#D5BE92] disabled:cursor-not-allowed disabled:border-[#334155] disabled:bg-[#181F29] disabled:text-slate-400"
                        >
                          <TrendingUp className="h-3.5 w-3.5" />
                          <span>Satın Al · {formatTL(asset.cost, true)}</span>
                        </button>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          );
        })()}
      </MobileGameModal>
    </div>
  );
}
