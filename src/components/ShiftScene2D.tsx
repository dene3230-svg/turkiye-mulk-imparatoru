import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  Award,
  Briefcase,
  CheckCircle2,
  Clock,
  Coins,
  Sparkles,
  Store,
  TrendingUp,
  Zap,
} from 'lucide-react';
import type {
  CareerState,
  CharacterOutfitId,
  CharacterProfile,
  JobCategoryId,
  JobListing,
} from '../types/game';
import {
  CAREER_RANKS,
  calculateShiftPerformanceMultiplier,
  getCareerRankDef,
  getNextCareerRank,
  getShiftActionsForCategory,
  type DailyShiftStatus,
  type ShiftCompletionOutcome,
  type ShiftMiniGameAction,
} from '../game/careerEngine';
import {
  createDefaultCharacterProfile,
  getCharacterTraitModifiers,
  getSelectedTraitsForProfile,
} from '../game/characterEngine';
import { FIRST_SHOP_ENTRY_COST } from '../game/catalog';
import { formatTL } from '../game/economy';
import { soundEngine } from '../services/soundEngine';
import { CharacterAvatar2D } from './CharacterAvatar2D';

interface ShiftScene2DProps {
  job: JobListing;
  career: CareerState;
  dailyShiftStatus: DailyShiftStatus;
  playerCash: number;
  ownBusinessCount: number;
  characterName: string;
  character?: CharacterProfile;
  effectiveOutfit?: CharacterOutfitId;
  onCollectTip: (amount: number) => void;
  onCompleteShift: (
    job: JobListing,
    uncollectedTips: number,
    performanceMultiplier?: number
  ) => ShiftCompletionOutcome;
  onExitShift: () => void;
  onGoOpenFirstShop: () => void;
}

interface FloatingBubble {
  id: string;
  text: string;
  tone: 'cash' | 'xp' | 'tip' | 'error';
  x: number;
  y: number;
}

const TARGET_ORDERS_PER_SHIFT = 8;
const CUSTOMER_PATIENCE_SEC = 6.5;

function CutawayInteriorSvg({
  category,
  servingPulse,
  customerStep,
  workplaceName,
  character,
  effectiveOutfit,
  activeOrder,
  patiencePct,
}: {
  category: JobCategoryId;
  servingPulse: boolean;
  customerStep: number;
  workplaceName: string;
  character: CharacterProfile;
  effectiveOutfit?: CharacterOutfitId;
  activeOrder: ShiftMiniGameAction;
  patiencePct: number;
}) {
  const customerOffsetX = customerStep % 2 === 0 ? 0 : -14;

  return (
    <svg
      viewBox="0 0 640 320"
      className="h-full w-full select-none"
      role="img"
      aria-label={`${workplaceName} 2D vardiya çalışma sahnesi`}
    >
      {/* Matte Dark-Slate Architectural Cutaway Frame */}
      <rect x="0" y="0" width="640" height="320" rx="16" fill="#181F29" />

      {/* Back Wall */}
      <rect x="18" y="18" width="604" height="212" rx="10" fill="#202A37" stroke="#334155" strokeWidth="1.5" />
      {/* Subtle Wall Paneling Lines */}
      <line x1="18" y1="186" x2="622" y2="186" stroke="#2D3A4C" strokeWidth="1.5" />

      {/* Floor */}
      <rect x="18" y="230" width="604" height="72" rx="8" fill="#1C2430" stroke="#334155" strokeWidth="1.5" />
      <line x1="60" y1="265" x2="580" y2="265" stroke="#273344" strokeWidth="1" strokeDasharray="16 14" />

      {/* Ceiling Hanging Pendant Lamps */}
      {[170, 320, 470].map((lx) => (
        <g key={lx}>
          <line x1={lx} y1="18" x2={lx} y2="48" stroke="#475569" strokeWidth="2" />
          <path d={`M ${lx - 18} 58 Q ${lx} 42 ${lx + 18} 58 Z`} fill="#2C3848" stroke="#C8AE7D" strokeWidth="1.5" />
          <ellipse cx={lx} cy="60" rx="10" ry="3" fill="#C8AE7D" opacity="0.65" />
          <polygon points={`${lx - 14},62 ${lx + 14},62 ${lx + 54},175 ${lx - 54},175`} fill="#C8AE7D" opacity="0.05" />
        </g>
      ))}

      {/* Category-specific Back Wall Props */}
      {category === 'kafe_restoran' && (
        <g>
          {/* Chalkboard Menu */}
          <rect x="70" y="56" width="166" height="74" rx="8" fill="#181F29" stroke="#C8AE7D" strokeWidth="1.5" />
          <circle cx="102" cy="94" r="14" fill="#222B38" stroke="#C8AE7D" strokeWidth="1.5" />
          <path d="M 95 96 L 109 96 L 107 104 L 97 104 Z" fill="#C8AE7D" />
          <line x1="128" y1="76" x2="216" y2="76" stroke="#7E96B0" strokeWidth="2.5" strokeLinecap="round" />
          <line x1="128" y1="92" x2="202" y2="92" stroke="#64748B" strokeWidth="2" strokeLinecap="round" />
          <line x1="128" y1="108" x2="210" y2="108" stroke="#64748B" strokeWidth="2" strokeLinecap="round" />

          {/* Espresso Shelf */}
          <rect x="430" y="68" width="142" height="10" rx="4" fill="#334155" />
          {[446, 474, 502, 534].map((cx) => (
            <rect key={cx} x={cx} y="50" width="18" height="18" rx="3" fill="#2B3748" stroke="#7E96B0" strokeWidth="1.2" />
          ))}

          {/* Espresso Machine on Counter */}
          <rect x="78" y="144" width="76" height="50" rx="6" fill="#2D3A4B" stroke="#7E96B0" strokeWidth="1.6" />
          <rect x="90" y="154" width="52" height="14" rx="3" fill="#181F29" />
          <rect x="98" y="176" width="14" height="14" rx="2" fill="#C8AE7D" />
          <rect x="124" y="176" width="14" height="14" rx="2" fill="#E2E8F0" />
          {/* Animated Steam */}
          <path
            d="M 105 140 Q 100 130 107 122"
            fill="none"
            stroke="#C8AE7D"
            strokeWidth="1.6"
            strokeLinecap="round"
            className="animate-shift-steam"
          />
          <path
            d="M 131 140 Q 136 130 129 122"
            fill="none"
            stroke="#94A3B8"
            strokeWidth="1.4"
            strokeLinecap="round"
            className="animate-shift-steam"
          />
        </g>
      )}

      {category === 'magaza' && (
        <g>
          {/* Retail Shelves */}
          {[64, 210].map((sx) => (
            <g key={sx}>
              <rect x={sx} y="62" width="122" height="104" rx="6" fill="#1B2430" stroke="#334155" strokeWidth="1.5" />
              {[86, 114, 142].map((sy) => (
                <g key={sy}>
                  <line x1={sx + 8} y1={sy} x2={sx + 114} y2={sy} stroke="#334155" strokeWidth="2" />
                  <rect x={sx + 14} y={sy - 14} width="20" height="13" rx="2" fill="#7A9E7E" opacity="0.7" />
                  <rect x={sx + 42} y={sy - 16} width="24" height="15" rx="2" fill="#7E96B0" opacity="0.7" />
                  <rect x={sx + 74} y={sy - 13} width="28" height="12" rx="2" fill="#C8AE7D" opacity="0.75" />
                </g>
              ))}
            </g>
          ))}
          {/* Cash Register */}
          <rect x="92" y="156" width="66" height="38" rx="5" fill="#2D3A4B" stroke="#7A9E7E" strokeWidth="1.5" />
          <rect x="104" y="164" width="42" height="14" rx="2" fill="#181F29" />
          <text x="125" y="175" textAnchor="middle" fill="#7A9E7E" fontSize="9" fontWeight="700">
            ₺ POS
          </text>
        </g>
      )}

      {category === 'ofis' && (
        <g>
          {/* Panoramic Window with Matte City Skyline */}
          <rect x="64" y="48" width="240" height="108" rx="8" fill="#141B24" stroke="#334155" strokeWidth="1.5" />
          <rect x="82" y="88" width="28" height="68" fill="#243040" />
          <rect x="118" y="68" width="36" height="88" fill="#2B394D" />
          <rect x="164" y="78" width="32" height="78" fill="#243040" />
          <rect x="206" y="62" width="42" height="94" fill="#314158" />
          <rect x="256" y="96" width="30" height="60" fill="#243040" />
          {/* Chart Screen */}
          <rect x="430" y="62" width="136" height="74" rx="8" fill="#181F29" stroke="#7E96B0" strokeWidth="1.5" />
          <rect x="448" y="106" width="16" height="18" rx="2" fill="#7E96B0" />
          <rect x="472" y="96" width="16" height="28" rx="2" fill="#7A9E7E" />
          <rect x="496" y="84" width="16" height="40" rx="2" fill="#C8AE7D" />
          <rect x="520" y="74" width="16" height="50" rx="2" fill="#7A9E7E" />
          {/* Monitor on Desk */}
          <rect x="108" y="150" width="60" height="36" rx="4" fill="#222B38" stroke="#C8AE7D" strokeWidth="1.5" />
          <line x1="138" y1="186" x2="138" y2="196" stroke="#64748B" strokeWidth="3" />
        </g>
      )}

      {category === 'otel_turizm' && (
        <g>
          {/* Key Rack & Hotel Crest */}
          <rect x="74" y="58" width="170" height="96" rx="8" fill="#1B2330" stroke="#C8AE7D" strokeWidth="1.5" />
          {[0, 1, 2, 3, 4].map((col) =>
            [0, 1, 2].map((row) => (
              <rect
                key={`${col}-${row}`}
                x={92 + col * 28}
                y={74 + row * 24}
                width="16"
                height="14"
                rx="3"
                fill="#263242"
                stroke="#C8AE7D"
                strokeWidth="1"
                opacity="0.8"
              />
            ))
          )}
          {/* Lobby Arch Window */}
          <path d="M 434 156 L 434 86 A 52 44 0 0 1 538 86 L 538 156 Z" fill="#161E28" stroke="#334155" strokeWidth="1.5" />
          <circle cx="486" cy="90" r="14" fill="#C8AE7D" opacity="0.2" />
        </g>
      )}

      {/* CUSTOMIZED PLAYER CHARACTER (Working behind Counter / Desk) */}
      <g
        transform={`translate(0, ${servingPulse ? -5 : 0})`}
        className="transition-transform duration-150"
      >
        <svg x="192" y="72" width="112" height="128" overflow="visible">
          <CharacterAvatar2D
            profile={character}
            effectiveOutfit={effectiveOutfit}
            mode="bust"
          />
        </svg>

        {/* Category-Specific Animated Active Work Prop Sliding Across Counter */}
        {category === 'kafe_restoran' && (
          <g transform={`translate(${servingPulse ? 316 : 292}, ${servingPulse ? 164 : 172})`}>
            <rect x="0" y="6" width="22" height="16" rx="4" fill="#F8FAFC" stroke="#181F29" strokeWidth="1.6" />
            <path d="M22 10 Q28 10 28 15 Q28 19 22 19" fill="none" stroke="#F8FAFC" strokeWidth="2" />
            <path d="M6 2 Q9 -4 6 -8" fill="none" stroke="#C8AE7D" strokeWidth="1.6" strokeLinecap="round" opacity="0.85" />
            <path d="M14 2 Q17 -4 14 -8" fill="none" stroke="#C8AE7D" strokeWidth="1.6" strokeLinecap="round" opacity="0.85" />
          </g>
        )}

        {category === 'magaza' && (
          <g transform={`translate(${servingPulse ? 318 : 288}, ${servingPulse ? 166 : 172})`}>
            <rect x="0" y="4" width="24" height="18" rx="3" fill="#C8AE7D" stroke="#181F29" strokeWidth="1.6" />
            <path d="M6 4 Q12 -4 18 4" fill="none" stroke="#E2E8F0" strokeWidth="1.8" />
            <line x1="5" y1="13" x2="19" y2="13" stroke="#181F29" strokeWidth="1.4" />
            {servingPulse && (
              <line x1="-14" y1="8" x2="4" y2="14" stroke="#F43F5E" strokeWidth="2" strokeLinecap="round" />
            )}
          </g>
        )}

        {category === 'ofis' && (
          <g transform={`translate(${servingPulse ? 318 : 286}, ${servingPulse ? 164 : 174})`}>
            {/* Moving Paperwork & Approved Folder */}
            <rect x="0" y="0" width="24" height="18" rx="2.5" fill="#F1F5F9" stroke="#181F29" strokeWidth="1.5" />
            <line x1="5" y1="6" x2="19" y2="6" stroke="#475569" strokeWidth="1.8" />
            <line x1="5" y1="11" x2="16" y2="11" stroke="#64748B" strokeWidth="1.6" />
            <circle cx="17" cy="14" r="3" fill={servingPulse ? '#7A9E7E' : '#38BDF8'} />
          </g>
        )}

        {category === 'otel_turizm' && (
          <g transform={`translate(${servingPulse ? 318 : 292}, ${servingPulse ? 168 : 174})`}>
            {/* Keycard & Concierge Bell */}
            <rect x="0" y="4" width="24" height="14" rx="3" fill="#C8AE7D" stroke="#181F29" strokeWidth="1.5" />
            <rect x="0" y="8" width="24" height="3.5" fill="#181F29" />
            <circle cx="18" cy="14" r="2" fill="#7A9E7E" />
          </g>
        )}
      </g>

      {/* Main Counter / Desk Surface */}
      <rect x="44" y="192" width="356" height="16" rx="5" fill="#9E7E5B" stroke="#181F29" strokeWidth="1.8" />
      <rect x="52" y="208" width="340" height="72" rx="6" fill="#2A3545" stroke="#334155" strokeWidth="1.5" />
      <rect x="74" y="220" width="120" height="46" rx="6" fill="#222B38" stroke="#334155" strokeWidth="1" />
      <rect x="210" y="220" width="160" height="46" rx="6" fill="#222B38" stroke="#334155" strokeWidth="1" />

      {/* Counter Tip Jar Prop */}
      <g transform="translate(342, 162)">
        <rect x="0" y="6" width="26" height="24" rx="6" fill="#7E96B0" fillOpacity="0.22" stroke="#C8AE7D" strokeWidth="1.5" />
        <rect x="3" y="2" width="20" height="5" rx="2" fill="#C8AE7D" />
        <circle cx="9" cy="24" r="3" fill="#C8AE7D" />
        <circle cx="17" cy="23" r="3" fill="#C8AE7D" />
        <circle cx="13" cy="18" r="2.6" fill="#D2BB8E" />
      </g>

      {/* CUSTOMER 1 (Active at Counter with Live Mood Expression) */}
      <g
        transform={`translate(${454 + customerOffsetX}, 126)`}
        className="transition-transform duration-300"
      >
        <circle cx="0" cy="0" r="15" fill="#E2BFA0" stroke="#181F29" strokeWidth="2" />
        <path d="M -14 -4 Q 0 -19 14 -3 Z" fill="#3B2F2F" />
        <circle cx="-5" cy="0" r="1.7" fill="#181F29" />
        <circle cx="3" cy="0" r="1.7" fill="#181F29" />
        {/* Dynamic mouth expression based on servingPulse & patiencePct */}
        {servingPulse ? (
          <path d="M -5 6 Q -1 11 4 6" fill="none" stroke="#181F29" strokeWidth="1.8" strokeLinecap="round" />
        ) : patiencePct < 30 ? (
          <path d="M -5 9 Q -1 5 4 9" fill="none" stroke="#B86B5E" strokeWidth="1.8" strokeLinecap="round" />
        ) : (
          <line x1="-4" y1="7" x2="3" y2="7" stroke="#181F29" strokeWidth="1.6" strokeLinecap="round" />
        )}
        <path d="M -18 22 Q 0 16 18 22 L 22 108 L -22 108 Z" fill="#7E96B0" stroke="#181F29" strokeWidth="2" />
        {/* Live Interactive Order Speech Bubble */}
        <g transform="translate(-86, -42)">
          <rect
            x="0"
            y="0"
            width="104"
            height="30"
            rx="12"
            fill="#222B38"
            stroke={patiencePct < 30 ? '#F43F5E' : activeOrder.accentHex}
            strokeWidth="1.6"
          />
          <text
            x="52"
            y="19"
            textAnchor="middle"
            fill="#F8FAFC"
            fontSize="10"
            fontWeight="700"
          >
            {servingPulse ? '✓ Harika!' : `${activeOrder.emoji} ${activeOrder.label}`}
          </text>
        </g>
      </g>

      {/* CUSTOMER 2 (Waiting in Queue with briefcase/bag prop) */}
      <g transform={`translate(${544 + customerOffsetX * 0.5}, 132)`} opacity="0.86">
        <circle cx="0" cy="0" r="14" fill="#D9B391" stroke="#181F29" strokeWidth="2" />
        <path d="M -13 -3 Q 0 -18 13 -2 Z" fill="#1E293B" />
        <circle cx="-4" cy="0" r="1.5" fill="#181F29" />
        <circle cx="3" cy="0" r="1.5" fill="#181F29" />
        <path d="M -17 20 Q 0 15 17 20 L 20 102 L -20 102 Z" fill="#7A9E7E" stroke="#181F29" strokeWidth="2" />
        <rect x="14" y="64" width="16" height="14" rx="3" fill="#C8AE7D" stroke="#181F29" strokeWidth="1.5" />
      </g>
    </svg>
  );
}

export function ShiftScene2D({
  job,
  career,
  dailyShiftStatus,
  playerCash,
  ownBusinessCount,
  characterName,
  character,
  effectiveOutfit,
  onCollectTip,
  onCompleteShift,
  onExitShift,
  onGoOpenFirstShop,
}: ShiftScene2DProps) {
  const resolvedCharacter = useMemo(
    () => character ?? createDefaultCharacterProfile(characterName, 'male'),
    [character, characterName]
  );
  const selectedTraits = useMemo(
    () => (character ? getSelectedTraitsForProfile(character) : []),
    [character]
  );
  const tipMultiplier = useMemo(
    () => getCharacterTraitModifiers({ character }).tipMultiplier,
    [character]
  );
  const sectorActions = useMemo(
    () => getShiftActionsForCategory(job.category),
    [job.category]
  );

  const [elapsedSec, setElapsedSec] = useState(0);
  const [orderIndex, setOrderIndex] = useState(0);
  const [activeActionId, setActiveActionId] = useState<string>(sectorActions[0].id);
  const [patienceSec, setPatienceSec] = useState(CUSTOMER_PATIENCE_SEC);
  const [customersServed, setCustomersServed] = useState(0);
  const [mistakes, setMistakes] = useState(0);
  const [combo, setCombo] = useState(0);
  const [maxCombo, setMaxCombo] = useState(0);
  const [tipJarAmount, setTipJarAmount] = useState(0);
  const [tipsCollectedInShift, setTipsCollectedInShift] = useState(0);
  const [servingPulse, setServingPulse] = useState(false);
  const [errorFlash, setErrorFlash] = useState(false);
  const [bubbles, setBubbles] = useState<FloatingBubble[]>([]);
  const [outcome, setOutcome] = useState<ShiftCompletionOutcome | null>(null);

  const tipJarRef = useRef(0);
  tipJarRef.current = tipJarAmount;
  const statsRef = useRef({ served: 0, mistakes: 0, maxCombo: 0 });
  statsRef.current = { served: customersServed, mistakes, maxCombo };
  const completedRef = useRef(false);
  const onCompleteRef = useRef(onCompleteShift);
  onCompleteRef.current = onCompleteShift;

  const shiftMaxDuration = Math.max(24, job.shiftDurationSec + 10);
  const orderProgressPct = Math.min(100, (customersServed / TARGET_ORDERS_PER_SHIFT) * 100);
  const timeProgressPct = Math.min(100, (elapsedSec / shiftMaxDuration) * 100);
  const progressPct = Math.max(orderProgressPct, timeProgressPct);
  const patiencePct = Math.max(0, Math.min(100, (patienceSec / CUSTOMER_PATIENCE_SEC) * 100));

  const activeOrder = useMemo(
    () => sectorActions.find((a) => a.id === activeActionId) ?? sectorActions[0],
    [sectorActions, activeActionId]
  );

  const currentRank = useMemo(() => getCareerRankDef(career.rankId), [career.rankId]);
  const nextRank = useMemo(() => getNextCareerRank(career.rankId), [career.rankId]);

  const spawnBubble = useCallback(
    (text: string, tone: FloatingBubble['tone'], x?: number, y?: number) => {
      const id = `b-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
      const bx = x ?? 36 + Math.random() * 28;
      const by = y ?? 26 + Math.random() * 22;
      setBubbles((prev) => [...prev.slice(-7), { id, text, tone, x: bx, y: by }]);
      window.setTimeout(() => {
        setBubbles((prev) => prev.filter((b) => b.id !== id));
      }, 1150);
    },
    []
  );

  const pickNextOrder = useCallback(
    (prevId: string, nextIdx: number) => {
      const candidates = sectorActions.filter((a) => a.id !== prevId);
      const picked = candidates[(nextIdx + Math.floor(Math.random() * candidates.length)) % candidates.length] ?? sectorActions[0];
      setActiveActionId(picked.id);
      setPatienceSec(CUSTOMER_PATIENCE_SEC);
      setOrderIndex(nextIdx);
    },
    [sectorActions]
  );

  const finalizeShift = useCallback(() => {
    if (completedRef.current) return;
    completedRef.current = true;
    const { served, mistakes: missCount, maxCombo: bestCombo } = statsRef.current;
    const perfMult = calculateShiftPerformanceMultiplier(served, missCount, bestCombo);
    const res = onCompleteRef.current(job, tipJarRef.current, perfMult);
    setTipJarAmount(0);
    setOutcome(res);
    soundEngine.playCashCollect();
  }, [job]);

  const handleActionClick = useCallback(
    (action: ShiftMiniGameAction) => {
      if (outcome || completedRef.current) return;

      if (action.id === activeOrder.id) {
        const nextCombo = combo + 1;
        const nextMaxCombo = Math.max(maxCombo, nextCombo);
        const nextServed = customersServed + 1;
        const speedBonus = patiencePct >= 55 ? 1.25 : 1.0;
        const comboScale = 1 + Math.min(0.6, (nextCombo - 1) * 0.12);

        setServingPulse(true);
        window.setTimeout(() => setServingPulse(false), 220);

        setCustomersServed(nextServed);
        setCombo(nextCombo);
        setMaxCombo(nextMaxCombo);
        statsRef.current = { served: nextServed, mistakes, maxCombo: nextMaxCombo };

        const [minTip, maxTip] = job.tipRange;
        const tipGain = Math.max(
          minTip,
          Math.round((minTip + Math.random() * Math.max(20, maxTip - minTip)) * speedBonus * comboScale)
        );
        setTipJarAmount((prev) => prev + tipGain);

        soundEngine.playOrderSuccess(nextCombo);
        spawnBubble(`+₺${tipGain} Bahşiş`, 'tip', 42 + Math.random() * 14, 34);
        if (nextCombo >= 2) {
          spawnBubble(`${nextCombo}x KOMBO!`, 'xp', 50 + Math.random() * 14, 22);
        }

        if (nextServed >= TARGET_ORDERS_PER_SHIFT) {
          window.setTimeout(() => finalizeShift(), 260);
        } else {
          pickNextOrder(action.id, orderIndex + 1);
        }
      } else {
        soundEngine.playOrderError();
        setErrorFlash(true);
        window.setTimeout(() => setErrorFlash(false), 280);
        setCombo(0);
        setMistakes((m) => {
          const nextM = m + 1;
          statsRef.current.mistakes = nextM;
          return nextM;
        });
        setPatienceSec((p) => Math.max(0.8, p - 1.4));
        spawnBubble('Yanlış Sipariş!', 'error', 46, 30);
      }
    },
    [
      activeOrder.id,
      combo,
      customersServed,
      finalizeShift,
      job.tipRange,
      maxCombo,
      mistakes,
      orderIndex,
      outcome,
      patiencePct,
      pickNextOrder,
      spawnBubble,
    ]
  );

  // Live 200ms timer for shift rush clock & customer patience bar
  useEffect(() => {
    if (outcome) return;
    const timer = window.setInterval(() => {
      setElapsedSec((prev) => Math.min(shiftMaxDuration, prev + 0.2));
      setPatienceSec((prev) => Math.max(0, prev - 0.2));
    }, 200);
    return () => window.clearInterval(timer);
  }, [outcome, shiftMaxDuration]);

  // Handle customer patience timeout -> customer leaves, combo resets, next order arrives
  useEffect(() => {
    if (outcome || completedRef.current || patienceSec > 0) return;
    soundEngine.playOrderError();
    setCombo(0);
    setMistakes((m) => {
      const nextM = m + 1;
      statsRef.current.mistakes = nextM;
      return nextM;
    });
    spawnBubble('Müşteri Bekleyemedi!', 'error', 48, 28);
    pickNextOrder(activeActionId, orderIndex + 1);
  }, [patienceSec, outcome, activeActionId, orderIndex, pickNextOrder, spawnBubble]);

  // Finish shift if rush duration reaches end
  useEffect(() => {
    if (outcome || completedRef.current || elapsedSec < shiftMaxDuration) return;
    finalizeShift();
  }, [elapsedSec, outcome, shiftMaxDuration, finalizeShift]);

  const handleCollectTipJar = () => {
    if (tipJarAmount <= 0 || outcome) return;
    const rawCollected = tipJarAmount;
    const credited = Math.round(rawCollected * tipMultiplier);
    setTipJarAmount(0);
    setTipsCollectedInShift((prev) => prev + credited);
    onCollectTip(rawCollected);
    soundEngine.playCashCollect();
    spawnBubble(`+₺${credited.toLocaleString('tr-TR')} Kasaya!`, 'cash', 48, 42);
  };

  const handleStartAnotherShift = () => {
    if (outcome && !outcome.dailyShiftStatus.canStartShift) return;
    soundEngine.playClick();
    completedRef.current = false;
    statsRef.current = { served: 0, mistakes: 0, maxCombo: 0 };
    setOutcome(null);
    setElapsedSec(0);
    setCustomersServed(0);
    setMistakes(0);
    setCombo(0);
    setMaxCombo(0);
    setTipJarAmount(0);
    setTipsCollectedInShift(0);
    setBubbles([]);
    pickNextOrder('', 0);
  };

  const canOpenFirstShop = ownBusinessCount === 0 && playerCash >= FIRST_SHOP_ENTRY_COST;
  const accuracyPct =
    customersServed + mistakes > 0
      ? Math.round((customersServed / (customersServed + mistakes)) * 100)
      : 100;
  const livePerfPreview = calculateShiftPerformanceMultiplier(customersServed, mistakes, maxCombo);

  return (
    <div
      data-testid="shift-scene-2d"
      className="flex h-full w-full flex-col gap-3 overflow-y-auto bg-[#181F29] p-3 lg:p-5 panel-scroll"
    >
      {/* Top Shift Bar */}
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-[20px] border border-[#334155] bg-[#222B38] px-4 py-3">
        <div className="flex items-center gap-3">
          <button
            type="button"
            data-testid="exit-shift-btn"
            onClick={() => {
              soundEngine.playClick();
              onExitShift();
            }}
            className="flex h-9 w-9 items-center justify-center rounded-full border border-[#334155] bg-[#181F29] text-slate-200 hover:bg-[#2A3444]"
            aria-label="İş İlanlarına Dön"
          >
            <ArrowLeft className="h-4 w-4" strokeWidth={1.5} />
          </button>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="text-sm font-bold text-slate-100 lg:text-base">
                {job.workplaceName} · {job.title}
              </h2>
              <span className="text-xs font-medium text-[#C8AE7D]">
                {job.cityName} / {job.districtName}
              </span>
              <span className="rounded-md border border-sky-400/40 bg-sky-500/15 px-2 py-0.5 font-mono-num text-[10.5px] font-bold text-sky-300">
                Kalan Günlük Vardiya: {dailyShiftStatus.shiftsRemainingToday}/{dailyShiftStatus.dailyLimit}
              </span>
            </div>
            <p className="text-xs text-slate-400">
              Çalışan: {characterName} · Sabit Yevmiye:{' '}
              <span className="font-mono-num font-semibold text-emerald-400">
                {formatTL(job.dailyWage)}
              </span>{' '}
              · Anlık Performans:{' '}
              <span className="font-mono-num font-bold text-amber-300">
                x{livePerfPreview.toFixed(2)}
              </span>
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 text-xs">
          {selectedTraits.map((trait) => (
            <div
              key={trait.id}
              className="rounded-[14px] border border-[#C8AE7D]/45 bg-[#181F29] px-3 py-1.5"
            >
              <span className="font-semibold text-[#C8AE7D]">{trait.title}</span>
              <span className="ml-1 font-mono-num text-slate-300">({trait.bonusBadge})</span>
            </div>
          ))}
          <div className="rounded-[14px] border border-amber-400/45 bg-amber-500/10 px-3 py-1.5">
            <span className="text-slate-300">Kombo: </span>
            <span data-testid="shift-combo-value" className="font-mono-num font-bold text-amber-300">
              {combo}x
            </span>
          </div>
          <div className="rounded-[14px] border border-[#334155] bg-[#181F29] px-3 py-1.5">
            <span className="text-slate-400">Hedef: </span>
            <span data-testid="shift-orders-count" className="font-mono-num font-bold text-slate-100">
              {customersServed}/{TARGET_ORDERS_PER_SHIFT}
            </span>
          </div>
          <div className="rounded-[14px] border border-emerald-500/45 bg-emerald-500/15 px-3 py-1.5">
            <span className="text-slate-200">Kasa: </span>
            <span className="font-mono-num font-bold text-emerald-300">{formatTL(playerCash)}</span>
          </div>
        </div>
      </div>

      {/* Main 2-Column Interactive Cutaway + Control Cards */}
      <div className="grid grid-cols-1 items-start gap-3 lg:grid-cols-12">
        {/* Left: 2D Animated Cutaway Interior + Interactive Order Console */}
        <div className="relative flex flex-col gap-3 overflow-hidden rounded-[20px] border border-[#334155] bg-[#222B38] p-3 lg:col-span-8">
          <div
            className={`relative w-full overflow-hidden rounded-[16px] border bg-[#181F29] transition-colors ${
              errorFlash ? 'border-rose-500' : 'border-[#334155]/80'
            }`}
          >
            <CutawayInteriorSvg
              category={job.category}
              servingPulse={servingPulse}
              customerStep={customersServed}
              workplaceName={job.workplaceName}
              character={resolvedCharacter}
              effectiveOutfit={effectiveOutfit}
              activeOrder={activeOrder}
              patiencePct={patiencePct}
            />

            {/* Floating +₺, Kombo and Warning Bubbles */}
            <div className="pointer-events-none absolute inset-0 overflow-hidden">
              {bubbles.map((b) => (
                <div
                  key={b.id}
                  style={{ left: `${b.x}%`, top: `${b.y}%` }}
                  className={`animate-float-cash absolute rounded-full border px-2.5 py-0.5 font-mono-num text-xs font-bold whitespace-nowrap ${
                    b.tone === 'cash'
                      ? 'border-emerald-400/70 bg-[#181F29]/95 text-emerald-300'
                      : b.tone === 'tip'
                      ? 'border-amber-400/70 bg-[#181F29]/95 text-amber-300'
                      : b.tone === 'error'
                      ? 'border-rose-400/70 bg-[#181F29]/95 text-rose-300'
                      : 'border-sky-400/70 bg-[#181F29]/95 text-sky-300'
                  }`}
                >
                  {b.text}
                </div>
              ))}
            </div>
          </div>

          {/* Interactive Customer Order Request + 4 Tactile Sector Action Buttons */}
          <div
            data-testid="shift-minigame-console"
            className="flex flex-col gap-2.5 rounded-[16px] border border-[#334155] bg-[#181F29] p-3.5"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-[#222B38] text-lg">
                  {activeOrder.emoji}
                </span>
                <div>
                  <div className="text-[10.5px] font-semibold uppercase tracking-wider text-slate-400">
                    AKTİF MÜŞTERİ İSTEĞİ
                  </div>
                  <div
                    data-testid="shift-active-order-label"
                    className="text-sm font-bold text-white"
                  >
                    {activeOrder.label}{' '}
                    <span className="text-xs font-normal text-slate-400">
                      ({activeOrder.shortHint})
                    </span>
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-2 text-xs">
                <span className="text-slate-400">Müşteri Sabrı:</span>
                <span
                  className={`font-mono-num font-bold ${
                    patiencePct < 30
                      ? 'text-rose-400'
                      : patiencePct < 60
                      ? 'text-amber-300'
                      : 'text-emerald-400'
                  }`}
                >
                  {patienceSec.toFixed(1)} sn
                </span>
              </div>
            </div>

            {/* Live Patience Progress Bar */}
            <div className="h-2 w-full overflow-hidden rounded-full bg-[#222B38]">
              <div
                data-testid="shift-patience-bar"
                className={`h-full rounded-full transition-all duration-150 ${
                  patiencePct < 30
                    ? 'bg-rose-500'
                    : patiencePct < 60
                    ? 'bg-amber-400'
                    : 'bg-emerald-400'
                }`}
                style={{ width: `${patiencePct}%` }}
              />
            </div>

            {/* 4 Interactive Tactile Action Buttons */}
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
              {sectorActions.map((act) => {
                const isTarget = act.id === activeOrder.id;
                return (
                  <button
                    key={act.id}
                    type="button"
                    data-testid={`shift-action-${act.id}`}
                    data-is-target={isTarget ? 'true' : 'false'}
                    disabled={Boolean(outcome)}
                    onClick={() => handleActionClick(act)}
                    className={`flex min-h-[54px] flex-col items-center justify-center rounded-[14px] border px-2.5 py-2 text-center transition-all active:scale-95 disabled:opacity-50 ${
                      isTarget
                        ? 'border-amber-400 bg-amber-400/15 text-white ring-1 ring-amber-400/50 hover:bg-amber-400/25'
                        : 'border-[#334155] bg-[#222B38] text-slate-200 hover:border-slate-500 hover:bg-[#2A3444]'
                    }`}
                  >
                    <span className="text-lg leading-none">{act.emoji}</span>
                    <span className="mt-1 text-xs font-bold leading-tight">{act.label}</span>
                    <span className="text-[9.5px] text-slate-400">{act.shortHint}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Right: Shift Progress, Clickable Tip Jar, Promotion Ladder */}
        <div className="flex flex-col gap-3 lg:col-span-4">
          {/* 1. Shift Progress & Performance Card */}
          <section className="rounded-[20px] border border-[#334155] bg-[#222B38] p-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-xs font-bold text-slate-100">
                <Zap className="h-4 w-4 text-sky-400" strokeWidth={1.75} />
                <span>Aktif Vardiya İlerlemesi</span>
              </div>
              <span className="font-mono-num text-xs font-bold text-emerald-400">
                %{Math.round(progressPct)}
              </span>
            </div>

            <div className="mt-2.5 h-3 w-full overflow-hidden rounded-full border border-[#334155] bg-[#181F29]">
              <div
                data-testid="shift-progress-bar"
                className="h-full rounded-full bg-gradient-to-r from-emerald-400 via-sky-400 to-amber-400 transition-all duration-200"
                style={{ width: `${progressPct.toFixed(1)}%` }}
              />
            </div>

            <div className="mt-2.5 grid grid-cols-3 gap-1.5 text-center text-[10.5px]">
              <div className="rounded-xl border border-[#334155] bg-[#181F29] py-1.5">
                <div className="text-[9.5px] text-slate-400">Doğruluk</div>
                <div className="font-mono-num font-bold text-emerald-300">%{accuracyPct}</div>
              </div>
              <div className="rounded-xl border border-[#334155] bg-[#181F29] py-1.5">
                <div className="text-[9.5px] text-slate-400">Maks Kombo</div>
                <div className="font-mono-num font-bold text-amber-300">{maxCombo}x</div>
              </div>
              <div className="rounded-xl border border-[#334155] bg-[#181F29] py-1.5">
                <div className="text-[9.5px] text-slate-400">Süre</div>
                <div className="font-mono-num font-bold text-sky-300">
                  {Math.max(0, Math.ceil(shiftMaxDuration - elapsedSec))}s
                </div>
              </div>
            </div>
          </section>

          {/* 2. Clickable Tip Jar Card */}
          <section className="rounded-[20px] border border-[#334155] bg-[#222B38] p-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-xs font-bold text-slate-100">
                <Coins className="h-4 w-4 text-amber-400" strokeWidth={1.75} />
                <span>Bahşiş Kavanozu</span>
              </div>
              <span className="text-[11px] text-slate-400">
                Bu vardiya: {formatTL(tipsCollectedInShift)}
              </span>
            </div>

            <button
              type="button"
              data-testid="collect-tip-jar-btn"
              disabled={tipJarAmount <= 0 || Boolean(outcome)}
              onClick={handleCollectTipJar}
              className={`mt-3 flex min-h-[56px] w-full items-center justify-between rounded-[16px] border px-4 py-2.5 text-left transition-colors ${
                tipJarAmount > 0 && !outcome
                  ? 'border-amber-400 bg-amber-400/15 text-slate-100 hover:bg-amber-400/25'
                  : 'border-[#334155] bg-[#181F29] text-slate-400'
              }`}
            >
              <div>
                <div className="text-xs font-bold">
                  {tipJarAmount > 0 ? 'Bahşiş Topla' : 'Doğru Servis Yap...'}
                </div>
                <div className="text-[11px] text-slate-400">
                  {tipJarAmount > 0
                    ? 'Kavanoza tıkla, anında kasaya aktar'
                    : 'Hızlı doğru siparişler yüksek bahşiş bırakır'}
                </div>
              </div>
              <div className="font-mono-num text-base font-bold text-amber-300">
                +{formatTL(tipJarAmount)}
              </div>
            </button>
          </section>

          {/* 3. Promotion Progress Card */}
          <section className="rounded-[20px] border border-[#334155] bg-[#222B38] p-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-xs font-bold text-slate-100">
                <Award className="h-4 w-4 text-[#C8AE7D]" strokeWidth={1.5} />
                <span>Terfi İlerlemesi</span>
              </div>
              <span className="text-xs font-semibold text-emerald-400">{currentRank.title}</span>
            </div>

            <div className="mt-3 space-y-2">
              {CAREER_RANKS.map((rank) => {
                const reached = career.shiftsCompleted >= rank.minShifts;
                return (
                  <div
                    key={rank.id}
                    className={`flex items-center justify-between rounded-[12px] border px-3 py-1.5 text-xs ${
                      rank.id === currentRank.id
                        ? 'border-[#C8AE7D]/70 bg-[#C8AE7D]/12 text-slate-100'
                        : reached
                        ? 'border-emerald-500/40 bg-[#181F29] text-slate-300'
                        : 'border-[#334155] bg-[#181F29]/60 text-slate-500'
                    }`}
                  >
                    <span className="font-semibold">{rank.title}</span>
                    <span className="font-mono-num text-[11px]">
                      {rank.wageMultiplier.toFixed(2)}x Maaş
                    </span>
                  </div>
                );
              })}
            </div>

            {nextRank ? (
              <p className="mt-2.5 text-[11px] text-slate-400">
                Sonraki terfi (<strong className="text-slate-200">{nextRank.title}</strong>) için{' '}
                <span className="font-mono-num font-bold text-[#C8AE7D]">
                  {Math.max(0, nextRank.minShifts - career.shiftsCompleted)} vardiya
                </span>{' '}
                kaldı (+{formatTL(nextRank.promotionBonusCash)} terfi primi).
              </p>
            ) : (
              <p className="mt-2.5 text-[11px] text-emerald-400">
                En yüksek çalışan kademesine ulaştın! Artık kendi dükkânını açma zamanı.
              </p>
            )}
          </section>
        </div>
      </div>

      {/* Shift Completion Overlay Modal */}
      {outcome && (
        <div
          role="dialog"
          aria-modal="true"
          data-testid="shift-complete-modal"
          className="fixed inset-0 z-[1250] flex items-center justify-center bg-black/70 p-4"
        >
          <div className="w-full max-w-md rounded-[20px] border border-[#334155] bg-[#222B38] p-5 text-slate-100">
            <div className="flex items-center gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-full border border-emerald-400/60 bg-[#181F29] text-emerald-400">
                <CheckCircle2 className="h-6 w-6" strokeWidth={1.5} />
              </div>
              <div>
                <h3 className="text-base font-bold text-slate-100">Vardiya Tamamlandı!</h3>
                <p className="text-xs text-slate-400">
                  {job.workplaceName} · {customersServed} doğru servis · Doğruluk %{accuracyPct} ·
                  Maks {maxCombo}x Kombo
                </p>
              </div>
            </div>

            <div className="mt-4 space-y-2 rounded-[16px] border border-[#334155] bg-[#181F29] p-3.5 text-xs">
              <div className="flex items-center justify-between">
                <span className="text-slate-400">Performans Çarpanı</span>
                <span className="font-mono-num font-bold text-sky-300">
                  x{outcome.performanceMultiplier.toFixed(2)}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-slate-400">Vardiya Maaşı</span>
                <span className="font-mono-num font-bold text-emerald-400">
                  +{formatTL(outcome.wagePaid)}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-slate-400">Toplam Bahşişler</span>
                <span className="font-mono-num font-bold text-amber-300">
                  +{formatTL(tipsCollectedInShift + outcome.tipsIncluded)}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-slate-400">Kazanılan Deneyim</span>
                <span className="font-mono-num font-bold text-sky-300">+{outcome.xpEarned} XP</span>
              </div>
              <div className="flex items-center justify-between border-t border-[#334155] pt-2">
                <span className="text-slate-400">Bugünkü Kalan Vardiya</span>
                <span
                  data-testid="shift-complete-remaining"
                  className={`font-mono-num font-bold ${
                    outcome.dailyShiftStatus.canStartShift ? 'text-emerald-300' : 'text-rose-400'
                  }`}
                >
                  {outcome.dailyShiftStatus.shiftsRemainingToday}/{outcome.dailyShiftStatus.dailyLimit}
                </span>
              </div>
              {outcome.promotedTo && (
                <div className="mt-2 flex items-center justify-between rounded-[12px] border border-amber-400/50 bg-amber-400/15 px-3 py-2">
                  <div className="flex items-center gap-1.5 font-bold text-amber-300">
                    <Sparkles className="h-4 w-4" strokeWidth={1.5} />
                    <span>Terfi: {outcome.promotedTo.title}!</span>
                  </div>
                  <span className="font-mono-num font-bold text-emerald-300">
                    +{formatTL(outcome.promotionBonus)}
                  </span>
                </div>
              )}
            </div>

            {canOpenFirstShop && (
              <div className="mt-3 rounded-[14px] border border-emerald-500/50 bg-emerald-500/12 px-3.5 py-2.5 text-xs text-slate-200">
                <div className="flex items-center gap-1.5 font-bold text-emerald-300">
                  <TrendingUp className="h-4 w-4" strokeWidth={1.5} />
                  <span>İlk Dükkân Sermayesi Hazır!</span>
                </div>
                <p className="mt-0.5 text-[11px] text-slate-300">
                  Kasan {formatTL(playerCash)} oldu. Haritada bir ilçe seçip kendi ilk kafeni açabilirsin!
                </p>
              </div>
            )}

            <div className="mt-4 flex flex-col gap-2">
              <button
                type="button"
                data-testid="shift-again-btn"
                disabled={!outcome.dailyShiftStatus.canStartShift}
                onClick={handleStartAnotherShift}
                className={`flex min-h-[42px] w-full items-center justify-center gap-2 rounded-[14px] px-4 text-xs font-bold ${
                  outcome.dailyShiftStatus.canStartShift
                    ? 'bg-[#C8AE7D] text-[#181F29] hover:bg-[#D2BB8E]'
                    : 'cursor-not-allowed border border-rose-500/40 bg-rose-500/15 text-rose-200'
                }`}
              >
                <Briefcase className="h-4 w-4" strokeWidth={1.75} />
                <span>
                  {outcome.dailyShiftStatus.canStartShift
                    ? `Yeni Vardiya Başlat (${outcome.dailyShiftStatus.shiftsRemainingToday} hak kaldı)`
                    : 'Günlük Vardiya Limiti Doldu (Yeni Gün Bekle)'}
                </span>
              </button>

              {canOpenFirstShop && (
                <button
                  type="button"
                  data-testid="shift-open-first-shop-btn"
                  onClick={() => {
                    soundEngine.playClick();
                    onGoOpenFirstShop();
                  }}
                  className="flex min-h-[42px] w-full items-center justify-center gap-2 rounded-[14px] bg-emerald-400 px-4 text-xs font-bold text-[#181F29] hover:bg-emerald-300"
                >
                  <Store className="h-4 w-4" strokeWidth={1.75} />
                  <span>Haritada İlk Dükkânımı Kur</span>
                </button>
              )}

              <button
                type="button"
                data-testid="shift-back-listings-btn"
                onClick={() => {
                  soundEngine.playClick();
                  onExitShift();
                }}
                className="flex min-h-[40px] w-full items-center justify-center rounded-[14px] border border-[#334155] bg-[#181F29] px-4 text-xs font-semibold text-slate-200 hover:bg-[#2A3444]"
              >
                İş İlanlarına Dön
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

