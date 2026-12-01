import { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  AtSign,
  BatteryCharging,
  Building2,
  Check,
  Coins,
  Crown,
  Dices,
  Home,
  MessageSquare,
  Mic,
  MicOff,
  Palette,
  Phone,
  PhoneCall,
  PhoneOff,
  Send,
  Signal,
  Smartphone,
  Sparkles,
  Store,
  Volume2,
  VolumeX,
  Wifi,
} from 'lucide-react';
import type {
  ChatMessage,
  EmpireState,
  RemoteBusinessRecord,
  SmartphoneModelId,
  SmartphoneThemeId,
} from '../types/game';
import { formatTL } from '../game/economy';
import { formatClockLabelFromMinutes } from '../game/accountLedger';
import {
  PHONE_CASINO_BETS,
  SLOT_SYMBOLS,
  SMARTPHONE_MODELS,
  SMARTPHONE_THEMES,
  buildPhoneContacts,
  calculateHandlePrice,
  getSmartphoneModelById,
  getSmartphoneState,
  getSmartphoneThemeById,
  playPhoneRouletteSpin,
  playPhoneSlotSpin,
  purchaseOrEquipHandle,
  purchaseOrEquipPhoneModel,
  purchaseOrEquipPhoneTheme,
  recordSmartphoneCall,
  sendSmartphoneDirectMessage,
  validateHandleInput,
  type PhoneContact,
  type RouletteBetType,
  type RouletteSpinOutcome,
  type SlotSpinOutcome,
} from '../game/smartphoneEngine';
import { soundEngine } from '../services/soundEngine';

export type SmartphoneAppId =
  | 'home'
  | 'messages'
  | 'calls'
  | 'games'
  | 'handle'
  | 'store'
  | 'summary';

export interface InteractiveSmartphone2DProps {
  state: EmpireState;
  companyName?: string;
  netWorth?: number;
  activeCityPlate?: number;
  activeCityName?: string;
  chatMessages?: ChatMessage[];
  competitorBusinesses?: RemoteBusinessRecord[];
  compact?: boolean;
  onUpdateState: (updater: (prev: EmpireState) => EmpireState) => void;
  onSendChatMessage?: (channel: 'global' | string, text: string) => void;
  onQuickNavigate?: (target: 'banking' | 'hr' | 'accounting' | 'dayend') => void;
  onNotify?: (title: string, body: string) => void;
}

const ROULETTE_WHEEL_ORDER = [
  0, 32, 15, 19, 4, 21, 2, 25, 17, 34, 6, 27, 13, 36, 11, 30, 8, 23, 10,
  5, 24, 16, 33, 1, 20, 14, 31, 9, 22, 18, 29, 7, 28, 12, 35, 3, 26,
];

const RED_SET = new Set([
  1, 3, 5, 7, 9, 12, 14, 16, 18, 19, 21, 23, 25, 27, 30, 32, 34, 36,
]);

function formatCallDuration(sec: number): string {
  const m = String(Math.floor(sec / 60)).padStart(2, '0');
  const s = String(sec % 60).padStart(2, '0');
  return `${m}:${s}`;
}

export function InteractiveSmartphone2D({
  state,
  companyName = 'Mülk Holding',
  netWorth = state.cash,
  activeCityPlate = state.hq?.cityPlate ?? 34,
  activeCityName = state.hq?.cityName ?? 'İstanbul',
  chatMessages = [],
  competitorBusinesses = [],
  compact = false,
  onUpdateState,
  onSendChatMessage,
  onQuickNavigate,
  onNotify,
}: InteractiveSmartphone2DProps) {
  const phone = useMemo(() => getSmartphoneState(state), [state]);
  const model = useMemo(() => getSmartphoneModelById(phone.modelId), [phone.modelId]);
  const theme = useMemo(() => getSmartphoneThemeById(phone.themeId), [phone.themeId]);
  const contacts = useMemo(
    () => buildPhoneContacts(competitorBusinesses),
    [competitorBusinesses]
  );
  const clockLabel = formatClockLabelFromMinutes(state.gameMinutes);

  const [activeApp, setActiveApp] = useState<SmartphoneAppId>('home');
  const [feedbackBanner, setFeedbackBanner] = useState<{
    tone: 'ok' | 'error';
    text: string;
  } | null>(null);

  // Messages app state
  const [msgTab, setMsgTab] = useState<'global' | 'dm'>('global');
  const [chatChannel, setChatChannel] = useState<'global' | 'city'>('global');
  const [chatDraft, setChatDraft] = useState('');
  const [selectedDmContactId, setSelectedDmContactId] = useState<string>(
    contacts[0]?.id ?? 'exec-banker'
  );
  const [dmDraft, setDmDraft] = useState('');

  // Voice Call state
  const [activeCall, setActiveCall] = useState<{
    contact: PhoneContact;
    phase: 'ringing' | 'connected';
    elapsedSec: number;
    muted: boolean;
    speakerOn: boolean;
    lineIdx: number;
  } | null>(null);
  const callTimerRef = useRef<number | null>(null);

  // @Handle store state
  const [handleInput, setHandleInput] = useState('');

  // Store sub-tab
  const [storeTab, setStoreTab] = useState<'models' | 'themes'>('models');

  // Games (Slot & Roulette) state
  const [gameTab, setGameTab] = useState<'slot' | 'roulette'>('slot');
  const [betAmount, setBetAmount] = useState<number>(250);
  const [slotSpinning, setSlotSpinning] = useState(false);
  const [slotReels, setSlotReels] = useState([
    SLOT_SYMBOLS[0],
    SLOT_SYMBOLS[1],
    SLOT_SYMBOLS[4],
  ]);
  const [lastSlotOutcome, setLastSlotOutcome] = useState<SlotSpinOutcome | null>(null);

  const [rouletteBetType, setRouletteBetType] = useState<RouletteBetType>('red');
  const [rouletteSpinning, setRouletteSpinning] = useState(false);
  const [rouletteRotation, setRouletteRotation] = useState(0);
  const [lastRouletteOutcome, setLastRouletteOutcome] = useState<RouletteSpinOutcome | null>(null);

  const flashBanner = (tone: 'ok' | 'error', text: string) => {
    setFeedbackBanner({ tone, text });
    window.setTimeout(() => {
      setFeedbackBanner((cur) => (cur?.text === text ? null : cur));
    }, 3200);
  };

  // Manage live call ringing -> connected transition and 1s elapsed timer
  useEffect(() => {
    if (!activeCall) {
      if (callTimerRef.current) {
        window.clearInterval(callTimerRef.current);
        callTimerRef.current = null;
      }
      return;
    }

    if (activeCall.phase === 'ringing') {
      const answerTimeout = window.setTimeout(() => {
        soundEngine.playPhoneAnswer();
        setActiveCall((prev) => (prev ? { ...prev, phase: 'connected' } : null));
      }, 1450);
      return () => window.clearTimeout(answerTimeout);
    }

    callTimerRef.current = window.setInterval(() => {
      setActiveCall((prev) => {
        if (!prev || prev.phase !== 'connected') return prev;
        const nextSec = prev.elapsedSec + 1;
        const nextLineIdx =
          nextSec % 4 === 0
            ? (prev.lineIdx + 1) % Math.max(1, prev.contact.voiceLines.length)
            : prev.lineIdx;
        return { ...prev, elapsedSec: nextSec, lineIdx: nextLineIdx };
      });
    }, 1000);

    return () => {
      if (callTimerRef.current) {
        window.clearInterval(callTimerRef.current);
        callTimerRef.current = null;
      }
    };
  }, [activeCall?.phase, activeCall?.contact.id]);

  const handleStartCall = (contact: PhoneContact) => {
    soundEngine.playPhoneRing();
    setActiveCall({
      contact,
      phase: 'ringing',
      elapsedSec: 0,
      muted: false,
      speakerOn: true,
      lineIdx: 0,
    });
  };

  const handleEndCall = () => {
    if (!activeCall) return;
    soundEngine.playPhoneHangup();
    const { contact, elapsedSec, lineIdx } = activeCall;
    const summary =
      contact.voiceLines[lineIdx % Math.max(1, contact.voiceLines.length)] ??
      'Sesli görüşme tamamlandı.';
    if (elapsedSec > 0) {
      onUpdateState((prev) => recordSmartphoneCall(prev, contact, elapsedSec, summary, Date.now()));
    }
    setActiveCall(null);
  };

  const handleBuyOrEquipModel = (modelId: SmartphoneModelId) => {
    const res = purchaseOrEquipPhoneModel(state, modelId, Date.now());
    if (!res.ok) {
      soundEngine.playOrderError();
      flashBanner('error', res.error ?? 'Model alınamadı.');
      return;
    }
    if (res.pricePaid > 0) {
      soundEngine.playPurchase();
      const def = getSmartphoneModelById(modelId);
      flashBanner('ok', `${def.name} satın alındı ve aktif edildi!`);
      onNotify?.('Yeni Akıllı Telefon', `${def.name} (${formatTL(res.pricePaid)}) artık aktif.`);
    } else {
      soundEngine.playClick();
      flashBanner('ok', 'Telefon modeli değiştirildi.');
    }
    onUpdateState((prev) => purchaseOrEquipPhoneModel(prev, modelId, Date.now()).state);
  };

  const handleBuyOrEquipTheme = (themeId: SmartphoneThemeId) => {
    const res = purchaseOrEquipPhoneTheme(state, themeId, Date.now());
    if (!res.ok) {
      soundEngine.playOrderError();
      flashBanner('error', res.error ?? 'Tema alınamadı.');
      return;
    }
    if (res.pricePaid > 0) {
      soundEngine.playPurchase();
      const def = getSmartphoneThemeById(themeId);
      flashBanner('ok', `${def.name} teması aktif edildi!`);
    } else {
      soundEngine.playClick();
      flashBanner('ok', 'Telefon teması uygulandı.');
    }
    onUpdateState((prev) => purchaseOrEquipPhoneTheme(prev, themeId, Date.now()).state);
  };

  const handleClaimHandle = () => {
    const res = purchaseOrEquipHandle(state, handleInput, Date.now());
    if (!res.ok) {
      soundEngine.playOrderError();
      flashBanner('error', res.error ?? 'Kullanıcı adı alınamadı.');
      return;
    }
    if (res.pricePaid > 0) {
      soundEngine.playPurchase();
      flashBanner('ok', `${res.handle} kullanıcı adı tescil edildi!`);
      onNotify?.('@Kullanıcı Adı Alındı', `${res.handle} dijital kimliğiniz artık aktif.`);
    } else {
      soundEngine.playClick();
      flashBanner('ok', `${res.handle} aktif edildi.`);
    }
    onUpdateState((prev) => purchaseOrEquipHandle(prev, handleInput, Date.now()).state);
    setHandleInput('');
  };

  const handleSpinSlot = () => {
    if (slotSpinning) return;
    if (state.cash < betAmount) {
      soundEngine.playOrderError();
      flashBanner('error', `Slot bahsi için en az ${formatTL(betAmount)} nakit gerekli.`);
      return;
    }
    soundEngine.playSlotSpin();
    setSlotSpinning(true);

    // Quick reel flicker while spinning
    let ticks = 0;
    const flicker = window.setInterval(() => {
      ticks += 1;
      setSlotReels([
        SLOT_SYMBOLS[(ticks + 1) % SLOT_SYMBOLS.length],
        SLOT_SYMBOLS[(ticks * 2 + 3) % SLOT_SYMBOLS.length],
        SLOT_SYMBOLS[(ticks * 3 + 2) % SLOT_SYMBOLS.length],
      ]);
    }, 85);

    window.setTimeout(() => {
      window.clearInterval(flicker);
      let settledOutcome: SlotSpinOutcome | null = null;
      onUpdateState((prev) => {
        const res = playPhoneSlotSpin(prev, betAmount, Date.now());
        settledOutcome = res;
        return res.ok ? res.state : prev;
      });
      setSlotSpinning(false);
      if (settledOutcome) {
        const out = settledOutcome as SlotSpinOutcome;
        setSlotReels(out.reels);
        setLastSlotOutcome(out);
        if (out.ok && out.payout > 0) {
          soundEngine.playSlotWin();
          flashBanner('ok', `${out.resultLabel} · +${formatTL(out.payout)}`);
        } else if (!out.ok) {
          soundEngine.playOrderError();
          flashBanner('error', out.error ?? 'Bahis başarısız.');
        }
      }
    }, 620);
  };

  const handleSpinRoulette = () => {
    if (rouletteSpinning) return;
    if (state.cash < betAmount) {
      soundEngine.playOrderError();
      flashBanner('error', `Rulet bahsi için en az ${formatTL(betAmount)} nakit gerekli.`);
      return;
    }
    soundEngine.playSlotSpin();
    setRouletteSpinning(true);

    let settled: RouletteSpinOutcome | null = null;
    // Pre-roll spin angle smoothly
    const extraSpins = 1080 + Math.floor(Math.random() * 360);
    setRouletteRotation((prev) => prev + extraSpins);

    window.setTimeout(() => {
      onUpdateState((prev) => {
        const res = playPhoneRouletteSpin(prev, betAmount, rouletteBetType, Date.now());
        settled = res;
        return res.ok ? res.state : prev;
      });
      setRouletteSpinning(false);
      if (settled) {
        const out = settled as RouletteSpinOutcome;
        setLastRouletteOutcome(out);
        if (out.ok && out.won) {
          soundEngine.playSlotWin();
          flashBanner('ok', `${out.resultLabel} · +${formatTL(out.payout)}`);
        } else if (!out.ok) {
          soundEngine.playOrderError();
          flashBanner('error', out.error ?? 'Rulet bahsi başarısız.');
        }
      }
    }, 850);
  };

  const handleSendPublicChat = () => {
    const trimmed = chatDraft.trim();
    if (!trimmed) return;
    const channel = chatChannel === 'global' ? 'global' : `city-${activeCityPlate}`;
    onSendChatMessage?.(channel, trimmed);
    soundEngine.playClick();
    setChatDraft('');
  };

  const selectedDmContact =
    contacts.find((c) => c.id === selectedDmContactId) ?? contacts[0];

  const handleSendDm = () => {
    const trimmed = dmDraft.trim();
    if (!trimmed || !selectedDmContact) return;
    soundEngine.playClick();
    onUpdateState((prev) =>
      sendSmartphoneDirectMessage(prev, selectedDmContact, trimmed, Date.now())
    );
    setDmDraft('');
  };

  const visiblePublicMessages = useMemo(() => {
    const targetChannel = chatChannel === 'global' ? 'global' : `city-${activeCityPlate}`;
    return chatMessages.filter((m) => m.channel === targetChannel).slice(-14);
  }, [chatMessages, chatChannel, activeCityPlate]);

  const visibleDmMessages = useMemo(() => {
    if (!selectedDmContact) return [];
    return phone.dmHistory.filter((m) => m.contactId === selectedDmContact.id).slice(-12);
  }, [phone.dmHistory, selectedDmContact]);

  const handlePreview = useMemo(() => {
    if (!handleInput.trim()) return null;
    const check = validateHandleInput(handleInput);
    const pricing = calculateHandlePrice(handleInput);
    const owned = phone.ownedHandles.includes(check.formatted);
    return { ...check, ...pricing, owned };
  }, [handleInput, phone.ownedHandles]);

  const homeApps: Array<{
    id: SmartphoneAppId;
    label: string;
    subtitle: string;
    icon: typeof MessageSquare;
    color: string;
    badge?: string;
  }> = [
    {
      id: 'messages',
      label: 'Mesajlar',
      subtitle: 'Oyuncu & DM',
      icon: MessageSquare,
      color: '#38BDF8',
      badge: chatMessages.length > 0 ? String(Math.min(99, chatMessages.length)) : undefined,
    },
    {
      id: 'calls',
      label: 'Sesli Ara',
      subtitle: 'Patron & Ekip',
      icon: PhoneCall,
      color: '#34D399',
    },
    {
      id: 'games',
      label: 'Eğlence',
      subtitle: 'Slot & Rulet',
      icon: Dices,
      color: '#FB7185',
    },
    {
      id: 'handle',
      label: '@Kimlik',
      subtitle: 'Etiket Al',
      icon: AtSign,
      color: '#FBBF24',
    },
    {
      id: 'store',
      label: 'Marka/Tema',
      subtitle: model.brand,
      icon: Palette,
      color: '#A78BFA',
    },
    {
      id: 'summary',
      label: 'Holding',
      subtitle: 'Hızlı Özet',
      icon: Building2,
      color: '#C8AE7D',
    },
  ];

  const shellWidthClass = compact ? 'max-w-[330px]' : 'max-w-[368px]';
  const screenHeightClass = compact ? 'h-[450px]' : 'h-[520px]';

  return (
    <div
      data-testid="interactive-smartphone-2d"
      className={`relative mx-auto w-full ${shellWidthClass} select-none`}
    >
      {/* Hardware Side Buttons */}
      <div
        aria-hidden="true"
        className="absolute -left-[4px] top-24 h-8 w-[4px] rounded-l-sm"
        style={{ backgroundColor: model.frameAccent }}
      />
      <div
        aria-hidden="true"
        className="absolute -left-[4px] top-36 h-12 w-[4px] rounded-l-sm"
        style={{ backgroundColor: model.frameAccent }}
      />
      <div
        aria-hidden="true"
        className="absolute -right-[4px] top-32 h-14 w-[4px] rounded-r-sm"
        style={{ backgroundColor: model.frameAccent }}
      />

      {/* Outer Animated 2D Smartphone Chassis */}
      <div
        data-testid="smartphone-chassis"
        data-model={model.id}
        data-theme={theme.id}
        className="relative overflow-hidden rounded-[36px] border-[3px] p-2 shadow-2xl transition-colors duration-300"
        style={{
          backgroundColor: model.chassisColor,
          borderColor: model.frameAccent,
        }}
      >
        {/* Inner Screen */}
        <div
          className={`relative flex ${screenHeightClass} flex-col overflow-hidden rounded-[28px] border border-white/10 bg-gradient-to-b ${theme.wallpaperClass} text-slate-100`}
        >
          {/* Status Bar + Brand-Specific Camera Cutout */}
          <div className="relative flex shrink-0 items-center justify-between px-4 pb-1.5 pt-2 text-[10px] font-semibold text-slate-200">
            <span className="font-mono-num">{clockLabel}</span>

            {/* Bezel Cutout Silhouette */}
            <div className="flex items-center justify-center">
              {model.bezelStyle === 'island' ? (
                <div
                  className={`flex items-center gap-1.5 rounded-full bg-black px-3 py-1 text-[9px] transition-all ${
                    activeCall ? 'w-28 justify-between border border-emerald-400/50' : 'w-20 justify-center'
                  }`}
                >
                  <span className="h-2 w-2 rounded-full bg-slate-800 ring-1 ring-slate-600" />
                  {activeCall && (
                    <span className="animate-pulse font-mono-num text-emerald-400">
                      {activeCall.phase === 'ringing' ? 'Arıyor' : formatCallDuration(activeCall.elapsedSec)}
                    </span>
                  )}
                </div>
              ) : model.bezelStyle === 'notch' ? (
                <div className="flex h-4 w-20 items-center justify-center rounded-b-xl bg-black">
                  <span className="h-1 w-8 rounded-full bg-slate-700" />
                </div>
              ) : model.bezelStyle === 'punch' ? (
                <div className="h-3 w-3 rounded-full bg-black ring-1 ring-slate-600" />
              ) : (
                <div className="flex items-center gap-1 rounded-full border border-white/15 bg-black/80 px-2.5 py-0.5 text-[8.5px] tracking-wider text-violet-300">
                  <span>FOLD-X</span>
                </div>
              )}
            </div>

            <div className="flex items-center gap-1 text-slate-200">
              <Signal className="h-3 w-3" strokeWidth={1.75} />
              <Wifi className="h-3 w-3" strokeWidth={1.75} />
              <BatteryCharging className="h-3.5 w-3.5 text-emerald-400" strokeWidth={1.75} />
            </div>
          </div>

          {/* App Navigation Header when inside an app */}
          {activeApp !== 'home' && !activeCall && (
            <div className="flex shrink-0 items-center justify-between border-b border-white/10 bg-black/25 px-3 py-1.5">
              <button
                type="button"
                data-testid="phone-back-home-btn"
                onClick={() => {
                  soundEngine.playClick();
                  setActiveApp('home');
                }}
                className="flex items-center gap-1 rounded-lg px-1.5 py-0.5 text-[11px] font-semibold text-slate-200 hover:bg-white/10"
              >
                <ArrowLeft className="h-3.5 w-3.5" strokeWidth={1.75} />
                <span>Ana Ekran</span>
              </button>
              <span
                className="font-mono-num text-[10.5px] font-bold"
                style={{ color: theme.accentHex }}
              >
                {formatTL(state.cash, true)}
              </span>
            </div>
          )}

          {/* Toast Feedback inside Screen */}
          {feedbackBanner && (
            <div
              data-testid="phone-feedback-banner"
              className={`mx-3 mt-1.5 shrink-0 rounded-xl border px-2.5 py-1.5 text-[10.5px] font-semibold ${
                feedbackBanner.tone === 'ok'
                  ? 'border-emerald-400/50 bg-emerald-500/20 text-emerald-100'
                  : 'border-rose-400/50 bg-rose-500/20 text-rose-100'
              }`}
            >
              {feedbackBanner.text}
            </div>
          )}

          {/* ===================== ACTIVE VOICE CALL OVERLAY ===================== */}
          {activeCall ? (
            <div
              data-testid="phone-active-call-screen"
              className="flex min-h-0 flex-1 flex-col items-center justify-between px-4 py-5 text-center"
            >
              <div className="space-y-1.5">
                <div className="inline-flex items-center gap-1.5 rounded-full border border-emerald-400/40 bg-emerald-500/15 px-3 py-0.5 text-[10px] font-bold text-emerald-300">
                  <span className="h-1.5 w-1.5 animate-ping rounded-full bg-emerald-400" />
                  <span>
                    {activeCall.phase === 'ringing'
                      ? 'Sesli Arama Bağlanıyor...'
                      : `Görüşme Aktif · ${formatCallDuration(activeCall.elapsedSec)}`}
                  </span>
                </div>
                <div
                  className="mx-auto mt-3 flex h-16 w-16 items-center justify-center rounded-full border-2 text-xl font-black text-[#181F29] shadow-lg"
                  style={{
                    backgroundColor: activeCall.contact.avatarColor,
                    borderColor: 'rgba(255,255,255,0.35)',
                  }}
                >
                  {activeCall.contact.name.slice(0, 2).toUpperCase()}
                </div>
                <h4 className="pt-1 text-sm font-bold text-white">{activeCall.contact.name}</h4>
                <p className="text-[10.5px] text-slate-300">{activeCall.contact.role}</p>
                <p className="font-mono-num text-[10px]" style={{ color: theme.accentHex }}>
                  {activeCall.contact.handle}
                </p>
              </div>

              {/* Animated Audio Waveform Equalizer */}
              <div className="w-full space-y-2.5">
                <div
                  aria-label="Ses dalgası göstergesi"
                  className="flex h-10 items-end justify-center gap-1.5"
                >
                  {[0, 1, 2, 3, 4, 5, 6, 7, 8].map((bar) => {
                    const activeBar = activeCall.phase === 'connected' && !activeCall.muted;
                    const heights = [35, 70, 50, 95, 60, 88, 45, 76, 40];
                    return (
                      <span
                        key={bar}
                        className={`w-1.5 rounded-full transition-all duration-300 ${
                          activeBar ? 'animate-pulse' : 'opacity-30'
                        }`}
                        style={{
                          height: activeBar ? `${heights[(bar + activeCall.elapsedSec) % heights.length]}%` : '18%',
                          backgroundColor: theme.accentHex,
                        }}
                      />
                    );
                  })}
                </div>

                <div
                  data-testid="phone-call-transcript"
                  className="rounded-2xl border border-white/10 bg-black/35 px-3 py-2.5 text-[11px] leading-relaxed text-slate-200"
                >
                  {activeCall.phase === 'ringing'
                    ? 'Hat çalıyor... Karşı tarafın yanıtı bekleniyor.'
                    : `“${
                        activeCall.contact.voiceLines[
                          activeCall.lineIdx % Math.max(1, activeCall.contact.voiceLines.length)
                        ]
                      }”`}
                </div>
              </div>

              {/* Call Controls */}
              <div className="flex w-full items-center justify-center gap-4">
                <button
                  type="button"
                  data-testid="phone-call-mute-btn"
                  onClick={() => {
                    soundEngine.playClick();
                    setActiveCall((p) => (p ? { ...p, muted: !p.muted } : null));
                  }}
                  aria-label={activeCall.muted ? 'Mikrofonu Aç' : 'Mikrofonu Kapat'}
                  className={`flex h-11 w-11 items-center justify-center rounded-full border transition-colors ${
                    activeCall.muted
                      ? 'border-amber-400/60 bg-amber-500/20 text-amber-200'
                      : 'border-white/15 bg-white/10 text-white hover:bg-white/20'
                  }`}
                >
                  {activeCall.muted ? <MicOff className="h-4.5 w-4.5" /> : <Mic className="h-4.5 w-4.5" />}
                </button>

                <button
                  type="button"
                  data-testid="phone-call-hangup-btn"
                  onClick={handleEndCall}
                  aria-label="Görüşmeyi Sonlandır"
                  className="flex h-13 w-13 items-center justify-center rounded-full bg-rose-500 text-white shadow-lg transition-transform hover:bg-rose-600 active:scale-95"
                >
                  <PhoneOff className="h-5 w-5" />
                </button>

                <button
                  type="button"
                  data-testid="phone-call-speaker-btn"
                  onClick={() => {
                    soundEngine.playClick();
                    setActiveCall((p) => (p ? { ...p, speakerOn: !p.speakerOn } : null));
                  }}
                  aria-label={activeCall.speakerOn ? 'Hoparlörü Kapat' : 'Hoparlörü Aç'}
                  className={`flex h-11 w-11 items-center justify-center rounded-full border transition-colors ${
                    activeCall.speakerOn
                      ? 'border-sky-400/60 bg-sky-500/20 text-sky-200'
                      : 'border-white/15 bg-white/10 text-white hover:bg-white/20'
                  }`}
                >
                  {activeCall.speakerOn ? (
                    <Volume2 className="h-4.5 w-4.5" />
                  ) : (
                    <VolumeX className="h-4.5 w-4.5" />
                  )}
                </button>
              </div>
            </div>
          ) : (
            /* ===================== MAIN APP BODY ===================== */
            <div className="panel-scroll min-h-0 flex-1 overflow-y-auto px-3 py-2.5">
              {/* 1. HOME SCREEN */}
              {activeApp === 'home' && (
                <div data-testid="phone-home-screen" className="space-y-3">
                  {/* Identity & Hardware Widget */}
                  <div
                    className="rounded-2xl border border-white/15 p-3"
                    style={{ backgroundColor: theme.accentSoftBg }}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div className="min-w-0">
                        <div className="flex items-center gap-1 text-[10px] font-semibold text-slate-300">
                          <Smartphone className="h-3 w-3" style={{ color: theme.accentHex }} />
                          <span className="truncate">{model.name}</span>
                        </div>
                        <div
                          data-testid="phone-active-handle"
                          className="mt-0.5 truncate font-mono-num text-sm font-black text-white"
                        >
                          {phone.handle}
                        </div>
                      </div>
                      <div className="text-right">
                        <div className="text-[9.5px] text-slate-300">Kasa</div>
                        <div className="font-mono-num text-xs font-bold text-emerald-300">
                          {formatTL(state.cash, true)}
                        </div>
                      </div>
                    </div>
                    <div className="mt-2 flex items-center justify-between border-t border-white/10 pt-1.5 text-[9.5px] text-slate-300">
                      <span>Tema: {theme.name}</span>
                      <span className="font-mono-num" style={{ color: theme.accentHex }}>
                        +{model.prestigeBonus} Prestij
                      </span>
                    </div>
                  </div>

                  {/* 3x2 App Grid */}
                  <div className="grid grid-cols-3 gap-2">
                    {homeApps.map((app) => {
                      const Icon = app.icon;
                      return (
                        <button
                          key={app.id}
                          type="button"
                          data-testid={`phone-app-${app.id}`}
                          onClick={() => {
                            soundEngine.playClick();
                            setActiveApp(app.id);
                          }}
                          className="group relative flex flex-col items-center rounded-2xl border border-white/10 bg-black/25 px-2 py-2.5 text-center transition-all hover:border-white/25 hover:bg-black/40 active:scale-95"
                        >
                          {app.badge && (
                            <span className="absolute right-1.5 top-1.5 rounded-full bg-rose-500 px-1.5 py-0.5 font-mono-num text-[8.5px] font-bold text-white">
                              {app.badge}
                            </span>
                          )}
                          <div
                            className="flex h-10 w-10 items-center justify-center rounded-xl border border-white/15 transition-transform group-hover:scale-105"
                            style={{ backgroundColor: `${app.color}22`, color: app.color }}
                          >
                            <Icon className="h-5 w-5" strokeWidth={1.75} />
                          </div>
                          <span className="mt-1.5 text-[10.5px] font-bold text-slate-100">
                            {app.label}
                          </span>
                          <span className="truncate text-[9px] text-slate-400">{app.subtitle}</span>
                        </button>
                      );
                    })}
                  </div>

                  {/* Quick Live Activity Strip */}
                  <div className="rounded-2xl border border-white/10 bg-black/25 p-2.5 text-[10.5px]">
                    <div className="flex items-center justify-between font-bold text-slate-200">
                      <span>Son Telefon Aktivitesi</span>
                      <span className="font-mono-num text-[9.5px] text-slate-400">
                        {phone.callLog.length} arama · {phone.slotSpins + phone.rouletteSpins} oyun
                      </span>
                    </div>
                    <p className="mt-1 text-[10px] text-slate-400">
                      {phone.callLog[0]
                        ? `Son arama: ${phone.callLog[0].contactName} (${formatCallDuration(
                            phone.callLog[0].durationSec
                          )})`
                        : 'Oyuncularla mesajlaş, sesli ara veya Slot & Rulet ile şansını dene.'}
                    </p>
                  </div>
                </div>
              )}

              {/* 2. MESSAGES APP (Multiplayer Chat + Direct Messages) */}
              {activeApp === 'messages' && (
                <div data-testid="phone-messages-app" className="flex h-full flex-col gap-2">
                  <div className="grid grid-cols-2 gap-1 rounded-xl bg-black/30 p-1 text-[10.5px] font-bold">
                    <button
                      type="button"
                      data-testid="phone-msg-tab-global"
                      onClick={() => setMsgTab('global')}
                      className={`rounded-lg py-1 ${
                        msgTab === 'global' ? 'bg-white/15 text-white' : 'text-slate-400'
                      }`}
                    >
                      Oyuncu Sohbeti
                    </button>
                    <button
                      type="button"
                      data-testid="phone-msg-tab-dm"
                      onClick={() => setMsgTab('dm')}
                      className={`rounded-lg py-1 ${
                        msgTab === 'dm' ? 'bg-white/15 text-white' : 'text-slate-400'
                      }`}
                    >
                      Özel Mesaj (DM)
                    </button>
                  </div>

                  {msgTab === 'global' ? (
                    <>
                      <div className="flex gap-1 text-[10px]">
                        <button
                          type="button"
                          onClick={() => setChatChannel('global')}
                          className={`flex-1 rounded-lg border px-2 py-1 font-semibold ${
                            chatChannel === 'global'
                              ? 'border-sky-400/60 bg-sky-500/20 text-sky-100'
                              : 'border-white/10 bg-black/20 text-slate-400'
                          }`}
                        >
                          Türkiye Geneli
                        </button>
                        <button
                          type="button"
                          onClick={() => setChatChannel('city')}
                          className={`flex-1 rounded-lg border px-2 py-1 font-semibold ${
                            chatChannel === 'city'
                              ? 'border-emerald-400/60 bg-emerald-500/20 text-emerald-100'
                              : 'border-white/10 bg-black/20 text-slate-400'
                          }`}
                        >
                          {activeCityName} Kanalı
                        </button>
                      </div>

                      <div className="panel-scroll min-h-[210px] flex-1 space-y-1.5 overflow-y-auto rounded-xl border border-white/10 bg-black/25 p-2">
                        {visiblePublicMessages.length === 0 ? (
                          <div className="py-6 text-center text-[10.5px] text-slate-400">
                            Bu kanalda henüz mesaj yok. İlk mesajı gönder!
                          </div>
                        ) : (
                          visiblePublicMessages.map((msg) => (
                            <div
                              key={msg.id}
                              className="rounded-xl border border-white/10 bg-white/5 px-2.5 py-1.5 text-[10.5px]"
                            >
                              <div className="flex items-center justify-between gap-1">
                                <span className="font-bold text-sky-300">{msg.senderName}</span>
                                <span className="text-[9px] text-slate-400">{msg.senderBadge}</span>
                              </div>
                              <p className="mt-0.5 text-slate-100">{msg.text}</p>
                            </div>
                          ))
                        )}
                      </div>

                      <form
                        onSubmit={(e) => {
                          e.preventDefault();
                          handleSendPublicChat();
                        }}
                        className="flex items-center gap-1.5"
                      >
                        <input
                          type="text"
                          value={chatDraft}
                          onChange={(e) => setChatDraft(e.target.value)}
                          placeholder={`${phone.handle} olarak yaz...`}
                          aria-label="Oyuncu sohbet mesajı"
                          data-testid="phone-chat-input"
                          className="min-w-0 flex-1 rounded-xl border border-white/15 bg-black/35 px-2.5 py-1.5 text-[11px] text-white placeholder:text-slate-400 focus:border-sky-400 focus:outline-none"
                        />
                        <button
                          type="submit"
                          data-testid="phone-chat-send-btn"
                          aria-label="Mesaj Gönder"
                          className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-sky-500 text-slate-950 hover:bg-sky-400"
                        >
                          <Send className="h-3.5 w-3.5" />
                        </button>
                      </form>
                    </>
                  ) : (
                    <>
                      <select
                        aria-label="Özel mesaj kişisi seç"
                        value={selectedDmContactId}
                        onChange={(e) => setSelectedDmContactId(e.target.value)}
                        className="rounded-xl border border-white/15 bg-[#181F29] px-2.5 py-1.5 text-[11px] font-semibold text-white focus:outline-none"
                      >
                        {contacts.map((c) => (
                          <option key={c.id} value={c.id} className="bg-[#181F29]">
                            {c.name} ({c.handle})
                          </option>
                        ))}
                      </select>

                      <div className="panel-scroll min-h-[195px] flex-1 space-y-1.5 overflow-y-auto rounded-xl border border-white/10 bg-black/25 p-2">
                        {visibleDmMessages.length === 0 ? (
                          <div className="py-6 text-center text-[10.5px] text-slate-400">
                            {selectedDmContact?.name} ile doğrudan sohbete başla.
                          </div>
                        ) : (
                          visibleDmMessages.map((m) => (
                            <div
                              key={m.id}
                              className={`max-w-[88%] rounded-xl px-2.5 py-1.5 text-[10.5px] ${
                                m.sender === 'me'
                                  ? 'ml-auto bg-sky-500/25 text-sky-50 border border-sky-400/40'
                                  : 'bg-white/10 text-slate-100 border border-white/10'
                              }`}
                            >
                              {m.text}
                            </div>
                          ))
                        )}
                      </div>

                      <form
                        onSubmit={(e) => {
                          e.preventDefault();
                          handleSendDm();
                        }}
                        className="flex items-center gap-1.5"
                      >
                        <input
                          type="text"
                          value={dmDraft}
                          onChange={(e) => setDmDraft(e.target.value)}
                          placeholder="Özel mesaj yaz..."
                          aria-label="Özel mesaj"
                          data-testid="phone-dm-input"
                          className="min-w-0 flex-1 rounded-xl border border-white/15 bg-black/35 px-2.5 py-1.5 text-[11px] text-white placeholder:text-slate-400 focus:border-emerald-400 focus:outline-none"
                        />
                        <button
                          type="submit"
                          data-testid="phone-dm-send-btn"
                          aria-label="Özel Mesaj Gönder"
                          className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-emerald-400 text-slate-950 hover:bg-emerald-300"
                        >
                          <Send className="h-3.5 w-3.5" />
                        </button>
                      </form>
                    </>
                  )}
                </div>
              )}

              {/* 3. VOICE CALLS APP */}
              {activeApp === 'calls' && (
                <div data-testid="phone-calls-app" className="space-y-2.5">
                  <div className="flex items-center justify-between text-[11px] font-bold text-slate-200">
                    <span>Rehber &amp; Sesli Arama</span>
                    <span className="text-[9.5px] text-emerald-300">{contacts.length} kişi çevrimiçi</span>
                  </div>

                  <div className="space-y-1.5">
                    {contacts.map((c) => (
                      <div
                        key={c.id}
                        className="flex items-center justify-between gap-2 rounded-xl border border-white/10 bg-black/25 px-2.5 py-2"
                      >
                        <div className="flex min-w-0 items-center gap-2">
                          <div
                            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-[11px] font-black text-[#181F29]"
                            style={{ backgroundColor: c.avatarColor }}
                          >
                            {c.name.slice(0, 2).toUpperCase()}
                          </div>
                          <div className="min-w-0">
                            <div className="flex items-center gap-1">
                              <span className="truncate text-[11px] font-bold text-white">{c.name}</span>
                              {c.isPlayer && (
                                <span className="rounded bg-amber-400/20 px-1 text-[8.5px] font-bold text-amber-300">
                                  OYUNCU
                                </span>
                              )}
                            </div>
                            <div className="truncate text-[9.5px] text-slate-400">
                              {c.handle} · {c.city}
                            </div>
                          </div>
                        </div>

                        <button
                          type="button"
                          data-testid={`phone-call-btn-${c.id}`}
                          onClick={() => handleStartCall(c)}
                          aria-label={`${c.name} kişisini sesli ara`}
                          className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-emerald-500 text-slate-950 transition-transform hover:bg-emerald-400 active:scale-95"
                        >
                          <Phone className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    ))}
                  </div>

                  {phone.callLog.length > 0 && (
                    <div className="space-y-1 pt-1">
                      <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                        Son Aramalar
                      </div>
                      {phone.callLog.slice(0, 3).map((item) => (
                        <div
                          key={item.id}
                          className="flex items-center justify-between rounded-lg border border-white/10 bg-black/20 px-2.5 py-1.5 text-[10px]"
                        >
                          <span className="truncate font-semibold text-slate-200">{item.contactName}</span>
                          <span className="font-mono-num text-emerald-300">
                            {formatCallDuration(item.durationSec)}
                          </span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {/* 4. ENTERTAINMENT MINI-GAMES (SLOT & ROULETTE) */}
              {activeApp === 'games' && (
                <div data-testid="phone-games-app" className="space-y-2.5">
                  <div className="grid grid-cols-2 gap-1 rounded-xl bg-black/30 p-1 text-[10.5px] font-bold">
                    <button
                      type="button"
                      data-testid="phone-game-tab-slot"
                      onClick={() => setGameTab('slot')}
                      className={`rounded-lg py-1 ${
                        gameTab === 'slot' ? 'bg-amber-400 text-slate-950' : 'text-slate-300'
                      }`}
                    >
                      Slot Makinesi
                    </button>
                    <button
                      type="button"
                      data-testid="phone-game-tab-roulette"
                      onClick={() => setGameTab('roulette')}
                      className={`rounded-lg py-1 ${
                        gameTab === 'roulette' ? 'bg-rose-500 text-white' : 'text-slate-300'
                      }`}
                    >
                      Rulet Masası
                    </button>
                  </div>

                  {/* Bet Chip Selector */}
                  <div className="space-y-1">
                    <div className="flex items-center justify-between text-[10px] text-slate-300">
                      <span>Bahis Tutarı</span>
                      <span className="font-mono-num text-slate-400">
                        Net Oyun Kârı:{' '}
                        <strong
                          className={
                            phone.totalCasinoNet >= 0 ? 'text-emerald-300' : 'text-rose-300'
                          }
                        >
                          {phone.totalCasinoNet >= 0 ? '+' : '-'}
                          {formatTL(Math.abs(phone.totalCasinoNet), true)}
                        </strong>
                      </span>
                    </div>
                    <div className="grid grid-cols-5 gap-1">
                      {PHONE_CASINO_BETS.map((amt) => (
                        <button
                          key={amt}
                          type="button"
                          onClick={() => {
                            soundEngine.playClick();
                            setBetAmount(amt);
                          }}
                          className={`rounded-lg border py-1 font-mono-num text-[9.5px] font-bold ${
                            betAmount === amt
                              ? 'border-amber-400 bg-amber-400/25 text-amber-100'
                              : 'border-white/10 bg-black/30 text-slate-300'
                          }`}
                        >
                          {amt >= 1000 ? `${amt / 1000}K` : amt}
                        </button>
                      ))}
                    </div>
                  </div>

                  {gameTab === 'slot' ? (
                    <div
                      data-testid="phone-slot-machine"
                      className="rounded-2xl border border-amber-400/35 bg-black/35 p-3 text-center"
                    >
                      <div className="text-[10px] font-bold uppercase tracking-wider text-amber-300">
                        Mülk Jackpot 3x Slot
                      </div>

                      {/* 3 Animated Reels */}
                      <div className="my-2.5 grid grid-cols-3 gap-2">
                        {slotReels.map((sym, idx) => (
                          <div
                            key={`${sym.id}-${idx}`}
                            className={`flex h-16 flex-col items-center justify-center rounded-xl border border-white/15 bg-[#181F29] ${
                              slotSpinning ? 'animate-bounce' : ''
                            }`}
                          >
                            <span className="text-2xl leading-none">{sym.glyph}</span>
                            <span className="mt-1 text-[9px] font-semibold text-slate-400">
                              {sym.label}
                            </span>
                          </div>
                        ))}
                      </div>

                      {lastSlotOutcome && (
                        <div
                          data-testid="phone-slot-result"
                          className={`mb-2 rounded-lg px-2 py-1 text-[10.5px] font-bold ${
                            lastSlotOutcome.payout > 0
                              ? 'bg-emerald-500/20 text-emerald-200'
                              : 'bg-white/5 text-slate-300'
                          }`}
                        >
                          {lastSlotOutcome.resultLabel}
                          {lastSlotOutcome.payout > 0 && ` · +${formatTL(lastSlotOutcome.payout)}`}
                        </div>
                      )}

                      <button
                        type="button"
                        data-testid="phone-slot-spin-btn"
                        disabled={slotSpinning || state.cash < betAmount}
                        onClick={handleSpinSlot}
                        className="flex w-full items-center justify-center gap-1.5 rounded-xl bg-amber-400 py-2 text-xs font-black text-slate-950 hover:bg-amber-300 disabled:opacity-50"
                      >
                        <Sparkles className="h-4 w-4" />
                        <span>{slotSpinning ? 'DÖNÜYOR...' : `ÇEVİR (${formatTL(betAmount)})`}</span>
                      </button>

                      <div className="mt-2 flex flex-wrap justify-center gap-x-2 gap-y-0.5 text-[9px] text-slate-400">
                        <span>👑x3 = 15x</span>
                        <span>💎x3 = 10x</span>
                        <span>7️⃣x3 = 8x</span>
                        <span>İkili = 1.8x</span>
                      </div>
                    </div>
                  ) : (
                    <div
                      data-testid="phone-roulette-game"
                      className="rounded-2xl border border-rose-400/35 bg-black/35 p-3 text-center"
                    >
                      {/* Animated 2D SVG Roulette Wheel */}
                      <div className="relative mx-auto my-1 h-28 w-28">
                        <div
                          aria-hidden="true"
                          className="absolute left-1/2 top-0 z-10 -translate-x-1/2 -translate-y-1 text-amber-300"
                        >
                          ▼
                        </div>
                        <svg
                          viewBox="0 0 120 120"
                          className="h-full w-full transition-transform duration-700 ease-out"
                          style={{ transform: `rotate(${rouletteRotation}deg)` }}
                        >
                          <circle cx="60" cy="60" r="56" fill="#181F29" stroke="#F59E0B" strokeWidth="3" />
                          {ROULETTE_WHEEL_ORDER.slice(0, 18).map((num, idx) => {
                            const angle = (idx / 18) * Math.PI * 2;
                            const nextAngle = ((idx + 1) / 18) * Math.PI * 2;
                            const x1 = 60 + 52 * Math.cos(angle);
                            const y1 = 60 + 52 * Math.sin(angle);
                            const x2 = 60 + 52 * Math.cos(nextAngle);
                            const y2 = 60 + 52 * Math.sin(nextAngle);
                            const fill =
                              num === 0
                                ? '#10B981'
                                : RED_SET.has(num)
                                  ? '#E11D48'
                                  : '#1E293B';
                            return (
                              <path
                                key={num}
                                d={`M 60 60 L ${x1.toFixed(1)} ${y1.toFixed(1)} A 52 52 0 0 1 ${x2.toFixed(
                                  1
                                )} ${y2.toFixed(1)} Z`}
                                fill={fill}
                                stroke="#0F172A"
                                strokeWidth="0.7"
                              />
                            );
                          })}
                          <circle cx="60" cy="60" r="22" fill="#222B38" stroke="#C8AE7D" strokeWidth="2" />
                        </svg>
                        <div className="pointer-events-none absolute inset-0 flex items-center justify-center font-mono-num text-sm font-black text-white">
                          {rouletteSpinning
                            ? '...'
                            : lastRouletteOutcome
                              ? lastRouletteOutcome.landedNumber
                              : '0'}
                        </div>
                      </div>

                      {/* Bet Type Buttons */}
                      <div className="mt-2 grid grid-cols-3 gap-1 text-[9.5px] font-bold">
                        {(
                          [
                            { id: 'red', label: 'Kırmızı 2x', cls: 'bg-rose-600/80 text-white' },
                            { id: 'black', label: 'Siyah 2x', cls: 'bg-slate-800 text-slate-100' },
                            { id: 'green', label: 'Yeşil 14x', cls: 'bg-emerald-600/80 text-white' },
                          ] as const
                        ).map((opt) => (
                          <button
                            key={opt.id}
                            type="button"
                            onClick={() => setRouletteBetType(opt.id)}
                            className={`rounded-lg border py-1 ${opt.cls} ${
                              rouletteBetType === opt.id
                                ? 'border-amber-300 ring-1 ring-amber-300'
                                : 'border-white/10 opacity-75'
                            }`}
                          >
                            {opt.label}
                          </button>
                        ))}
                      </div>

                      {lastRouletteOutcome && (
                        <div
                          data-testid="phone-roulette-result"
                          className={`mt-2 rounded-lg px-2 py-1 text-[10px] font-bold ${
                            lastRouletteOutcome.won
                              ? 'bg-emerald-500/20 text-emerald-200'
                              : 'bg-white/5 text-slate-300'
                          }`}
                        >
                          {lastRouletteOutcome.resultLabel}
                        </div>
                      )}

                      <button
                        type="button"
                        data-testid="phone-roulette-spin-btn"
                        disabled={rouletteSpinning || state.cash < betAmount}
                        onClick={handleSpinRoulette}
                        className="mt-2 flex w-full items-center justify-center gap-1.5 rounded-xl bg-rose-500 py-2 text-xs font-black text-white hover:bg-rose-400 disabled:opacity-50"
                      >
                        <Dices className="h-4 w-4" />
                        <span>
                          {rouletteSpinning ? 'ÇARK DÖNÜYOR...' : `RULET ÇEVİR (${formatTL(betAmount)})`}
                        </span>
                      </button>
                    </div>
                  )}
                </div>
              )}

              {/* 5. @USERNAME STORE APP */}
              {activeApp === 'handle' && (
                <div data-testid="phone-handle-app" className="space-y-2.5">
                  <div className="rounded-2xl border border-amber-400/35 bg-black/30 p-3">
                    <div className="text-[10px] font-semibold text-slate-300">Aktif Kullanıcı Adın</div>
                    <div className="mt-0.5 font-mono-num text-base font-black text-amber-300">
                      {phone.handle}
                    </div>
                    <p className="mt-1 text-[10px] text-slate-400">
                      Kısa ve prestijli @etiketler marka tanınırlığını artırır.
                    </p>
                  </div>

                  <div className="space-y-1.5">
                    <label
                      htmlFor="phone-handle-input"
                      className="block text-[10.5px] font-bold text-slate-200"
                    >
                      Yeni @Kullanıcı Adı Ara / Satın Al
                    </label>
                    <div className="flex gap-1.5">
                      <input
                        id="phone-handle-input"
                        data-testid="phone-handle-input"
                        type="text"
                        value={handleInput}
                        onChange={(e) => setHandleInput(e.target.value)}
                        placeholder="ornek: kral, ceo_tr"
                        className="min-w-0 flex-1 rounded-xl border border-white/15 bg-black/35 px-2.5 py-1.5 font-mono-num text-xs text-white placeholder:text-slate-500 focus:border-amber-400 focus:outline-none"
                      />
                      <button
                        type="button"
                        data-testid="phone-handle-buy-btn"
                        disabled={!handlePreview?.valid}
                        onClick={handleClaimHandle}
                        className="rounded-xl bg-amber-400 px-3 text-[11px] font-black text-slate-950 hover:bg-amber-300 disabled:opacity-45"
                      >
                        {handlePreview?.owned ? 'Seç' : 'Al'}
                      </button>
                    </div>

                    {handlePreview && (
                      <div className="rounded-xl border border-white/10 bg-black/25 px-2.5 py-2 text-[10.5px]">
                        {handlePreview.valid ? (
                          <div className="flex items-center justify-between">
                            <div>
                              <span className="font-mono-num font-bold text-white">
                                {handlePreview.formatted}
                              </span>
                              <div className="text-[9.5px] text-slate-400">
                                {handlePreview.owned ? 'Zaten sahipsin' : handlePreview.tierLabel}
                              </div>
                            </div>
                            <span className="font-mono-num font-bold text-amber-300">
                              {handlePreview.owned ? 'Ücretsiz' : formatTL(handlePreview.price)}
                            </span>
                          </div>
                        ) : (
                          <span className="text-rose-300">{handlePreview.error}</span>
                        )}
                      </div>
                    )}
                  </div>

                  {/* Owned Handles */}
                  <div className="space-y-1">
                    <div className="text-[10px] font-bold text-slate-400">
                      Sahip Olduğun Etiketler ({phone.ownedHandles.length})
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      {phone.ownedHandles.map((h) => {
                        const isCur = h === phone.handle;
                        return (
                          <button
                            key={h}
                            type="button"
                            onClick={() => {
                              soundEngine.playClick();
                              onUpdateState((prev) => purchaseOrEquipHandle(prev, h, Date.now()).state);
                            }}
                            className={`rounded-full border px-2.5 py-1 font-mono-num text-[10px] font-bold ${
                              isCur
                                ? 'border-amber-400 bg-amber-400/20 text-amber-200'
                                : 'border-white/15 bg-black/25 text-slate-300 hover:bg-white/10'
                            }`}
                          >
                            {h} {isCur && '✓'}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>
              )}

              {/* 6. PHONE BRAND & THEME STORE */}
              {activeApp === 'store' && (
                <div data-testid="phone-store-app" className="space-y-2.5">
                  <div className="grid grid-cols-2 gap-1 rounded-xl bg-black/30 p-1 text-[10.5px] font-bold">
                    <button
                      type="button"
                      data-testid="phone-store-tab-models"
                      onClick={() => setStoreTab('models')}
                      className={`rounded-lg py-1 ${
                        storeTab === 'models' ? 'bg-white/15 text-white' : 'text-slate-400'
                      }`}
                    >
                      Marka &amp; Model
                    </button>
                    <button
                      type="button"
                      data-testid="phone-store-tab-themes"
                      onClick={() => setStoreTab('themes')}
                      className={`rounded-lg py-1 ${
                        storeTab === 'themes' ? 'bg-white/15 text-white' : 'text-slate-400'
                      }`}
                    >
                      Temalar ({SMARTPHONE_THEMES.length})
                    </button>
                  </div>

                  {storeTab === 'models' ? (
                    <div className="space-y-2">
                      {SMARTPHONE_MODELS.map((m) => {
                        const owned = phone.ownedModelIds.includes(m.id);
                        const active = phone.modelId === m.id;
                        return (
                          <div
                            key={m.id}
                            className={`rounded-xl border p-2.5 ${
                              active
                                ? 'border-amber-400/70 bg-amber-400/10'
                                : 'border-white/10 bg-black/25'
                            }`}
                          >
                            <div className="flex items-start justify-between gap-2">
                              <div className="min-w-0">
                                <div className="flex items-center gap-1.5">
                                  <span
                                    className="h-2.5 w-2.5 rounded-full"
                                    style={{ backgroundColor: m.frameAccent }}
                                  />
                                  <span className="truncate text-[11px] font-bold text-white">
                                    {m.name}
                                  </span>
                                </div>
                                <p className="mt-0.5 text-[9.5px] text-slate-400">{m.tagline}</p>
                                <div className="mt-1 flex items-center gap-2 text-[9px] text-slate-300">
                                  <span>{m.cameraLabel}</span>
                                  {m.prestigeBonus > 0 && (
                                    <span className="font-bold text-emerald-300">
                                      +{m.prestigeBonus} Prestij
                                    </span>
                                  )}
                                </div>
                              </div>
                              <button
                                type="button"
                                data-testid={`phone-buy-model-${m.id}`}
                                onClick={() => handleBuyOrEquipModel(m.id)}
                                className={`shrink-0 rounded-lg px-2.5 py-1 text-[10px] font-bold ${
                                  active
                                    ? 'bg-emerald-500/25 text-emerald-200'
                                    : owned
                                      ? 'bg-white/15 text-white hover:bg-white/25'
                                      : 'bg-amber-400 text-slate-950 hover:bg-amber-300'
                                }`}
                              >
                                {active ? 'Aktif' : owned ? 'Kullan' : formatTL(m.price, true)}
                              </button>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  ) : (
                    <div className="space-y-2">
                      {SMARTPHONE_THEMES.map((t) => {
                        const owned = phone.ownedThemeIds.includes(t.id);
                        const active = phone.themeId === t.id;
                        return (
                          <div
                            key={t.id}
                            className={`flex items-center justify-between gap-2 rounded-xl border p-2.5 ${
                              active
                                ? 'border-sky-400/70 bg-sky-400/10'
                                : 'border-white/10 bg-black/25'
                            }`}
                          >
                            <div className="flex items-center gap-2">
                              <span
                                className="flex h-8 w-8 items-center justify-center rounded-lg border border-white/20"
                                style={{
                                  background: `linear-gradient(135deg, ${t.previewSwatch[0]}, ${t.previewSwatch[1]})`,
                                }}
                              >
                                {active && <Check className="h-4 w-4 text-white" />}
                              </span>
                              <div>
                                <div className="text-[11px] font-bold text-white">{t.name}</div>
                                <div className="text-[9.5px] text-slate-400">
                                  {owned ? 'Kilit açık' : formatTL(t.price)}
                                </div>
                              </div>
                            </div>
                            <button
                              type="button"
                              data-testid={`phone-buy-theme-${t.id}`}
                              onClick={() => handleBuyOrEquipTheme(t.id)}
                              className={`rounded-lg px-2.5 py-1 text-[10px] font-bold ${
                                active
                                  ? 'bg-emerald-500/25 text-emerald-200'
                                  : owned
                                    ? 'bg-white/15 text-white'
                                    : 'bg-sky-400 text-slate-950'
                              }`}
                            >
                              {active ? 'Aktif' : owned ? 'Uygula' : 'Satın Al'}
                            </button>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              )}

              {/* 7. HOLDING EXECUTIVE SUMMARY APP */}
              {activeApp === 'summary' && (
                <div data-testid="phone-summary-app" className="space-y-2.5">
                  <div className="rounded-2xl border border-white/15 bg-black/30 p-3">
                    <div className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider text-amber-300">
                      <Crown className="h-3.5 w-3.5" />
                      <span>{companyName}</span>
                    </div>
                    <div className="mt-2 grid grid-cols-2 gap-2 text-xs">
                      <div className="rounded-xl bg-white/5 p-2">
                        <div className="text-[9.5px] text-slate-400">Nakit Kasa</div>
                        <div className="font-mono-num font-bold text-emerald-300">
                          {formatTL(state.cash, true)}
                        </div>
                      </div>
                      <div className="rounded-xl bg-white/5 p-2">
                        <div className="text-[9.5px] text-slate-400">Net Değer</div>
                        <div className="font-mono-num font-bold text-sky-300">
                          {formatTL(netWorth, true)}
                        </div>
                      </div>
                      <div className="rounded-xl bg-white/5 p-2">
                        <div className="text-[9.5px] text-slate-400">Aktif Şube</div>
                        <div className="font-mono-num font-bold text-white">
                          {state.businesses.length}
                        </div>
                      </div>
                      <div className="rounded-xl bg-white/5 p-2">
                        <div className="text-[9.5px] text-slate-400">Kredi Notu</div>
                        <div className="font-mono-num font-bold text-amber-300">
                          {state.creditScore}
                        </div>
                      </div>
                    </div>
                  </div>

                  {onQuickNavigate && (
                    <div className="grid grid-cols-2 gap-1.5 text-[10.5px] font-bold">
                      <button
                        type="button"
                        onClick={() => onQuickNavigate('banking')}
                        className="flex items-center justify-center gap-1.5 rounded-xl border border-white/10 bg-black/30 py-2 text-sky-200 hover:bg-white/10"
                      >
                        <Coins className="h-3.5 w-3.5" />
                        <span>Banka</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => onQuickNavigate('hr')}
                        className="flex items-center justify-center gap-1.5 rounded-xl border border-white/10 bg-black/30 py-2 text-emerald-200 hover:bg-white/10"
                      >
                        <Store className="h-3.5 w-3.5" />
                        <span>İK &amp; Kadro</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => onQuickNavigate('accounting')}
                        className="flex items-center justify-center gap-1.5 rounded-xl border border-white/10 bg-black/30 py-2 text-violet-200 hover:bg-white/10"
                      >
                        <Building2 className="h-3.5 w-3.5" />
                        <span>Mali Müşavir</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => onQuickNavigate('dayend')}
                        className="flex items-center justify-center gap-1.5 rounded-xl border border-white/10 bg-black/30 py-2 text-amber-200 hover:bg-white/10"
                      >
                        <Sparkles className="h-3.5 w-3.5" />
                        <span>Gün Sonu</span>
                      </button>
                    </div>
                  )}
                </div>
              )}
            </div>
          )}

          {/* Persistent Bottom Navigation Dock + Home Pill */}
          <div className="shrink-0 border-t border-white/10 bg-black/35 px-3 pb-2 pt-1.5">
            <div className="flex items-center justify-around">
              {(
                [
                  { id: 'home', icon: Home, label: 'Ana Ekran' },
                  { id: 'messages', icon: MessageSquare, label: 'Mesajlar' },
                  { id: 'calls', icon: PhoneCall, label: 'Ara' },
                  { id: 'games', icon: Dices, label: 'Oyun' },
                  { id: 'store', icon: Palette, label: 'Mağaza' },
                ] as const
              ).map((dock) => {
                const Icon = dock.icon;
                const isAct = activeApp === dock.id && !activeCall;
                return (
                  <button
                    key={dock.id}
                    type="button"
                    aria-label={`Telefon: ${dock.label}`}
                    onClick={() => {
                      soundEngine.playClick();
                      if (!activeCall) setActiveApp(dock.id);
                    }}
                    className={`flex h-8 w-8 items-center justify-center rounded-xl transition-colors ${
                      isAct ? 'bg-white/15 text-white' : 'text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    <Icon className="h-4 w-4" strokeWidth={1.75} />
                  </button>
                );
              })}
            </div>
            <div className="mx-auto mt-1.5 h-1 w-20 rounded-full bg-white/30" />
          </div>
        </div>
      </div>
    </div>
  );
}
