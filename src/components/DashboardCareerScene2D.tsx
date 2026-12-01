import type { CharacterOutfitId, CharacterProfile, EmpireState } from '../types/game';
import { formatTL } from '../game/economy';
import { resolveDashboardSceneSpec } from '../game/visualScenesEngine';
import { CharacterAvatar2D } from './CharacterAvatar2D';

interface DashboardCareerScene2DProps {
  state: EmpireState;
  netWorth: number;
  characterProfile: CharacterProfile;
  effectiveOutfit: CharacterOutfitId;
  activeJobWorkplace?: string;
}

const INK = '#0F172A';

function CoinStackGroup({ x, y, count }: { x: number; y: number; count: number }) {
  const stacks = Array.from({ length: Math.max(1, Math.min(4, count)) }, (_, idx) => idx);
  return (
    <g transform={`translate(${x}, ${y})`}>
      {stacks.map((s) => {
        const coins = 2 + s;
        return (
          <g key={s} transform={`translate(${s * 18}, 0)`}>
            {Array.from({ length: coins }).map((_, c) => (
              <g key={c} transform={`translate(0, ${-c * 5})`}>
                <ellipse
                  cx="0"
                  cy="0"
                  rx="8"
                  ry="3.4"
                  fill={c === coins - 1 ? '#E6C88C' : '#C8AE7D'}
                  stroke={INK}
                  strokeWidth="1.5"
                />
              </g>
            ))}
          </g>
        );
      })}
    </g>
  );
}

export function DashboardCareerScene2D({
  state,
  netWorth,
  characterProfile,
  effectiveOutfit,
  activeJobWorkplace,
}: DashboardCareerScene2DProps) {
  const spec = resolveDashboardSceneSpec(state, netWorth);
  const moodBadgeColor =
    spec.cashLabelTone === 'danger'
      ? 'border-[#E07A5F]/60 bg-[#E07A5F]/15 text-[#F4A28C]'
      : spec.cashLabelTone === 'emerald'
      ? 'border-[#7A9E7E]/60 bg-[#7A9E7E]/15 text-[#9CC4A1]'
      : 'border-[#C8AE7D]/60 bg-[#C8AE7D]/15 text-[#E3CA9B]';

  const heroTitle =
    spec.stage === 'employee' && activeJobWorkplace
      ? `${activeJobWorkplace} · ${spec.title}`
      : spec.title;

  return (
    <div
      data-testid="dashboard-career-scene"
      data-career-stage={spec.stage}
      data-wealth-mood={spec.wealthMood}
      className="relative shrink-0 overflow-hidden rounded-[20px] border border-[#334155] bg-[#1C2430]"
    >
      {/* 2D Vector Scene Banner */}
      <div
        className="relative h-[142px] w-full overflow-hidden lg:h-[154px]"
        style={{ background: `linear-gradient(180deg, ${spec.skyTop} 0%, ${spec.skyBottom} 100%)` }}
      >
        <svg
          viewBox="0 0 720 148"
          preserveAspectRatio="xMidYMid meet"
          className="h-full w-full block"
          role="img"
          aria-label={`Kariyer Sahnesi: ${heroTitle}`}
        >
          <defs>
            <linearGradient id="dashSceneSky" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={spec.skyTop} />
              <stop offset="100%" stopColor={spec.skyBottom} />
            </linearGradient>
            <linearGradient id="dashWarmGlow" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={spec.accentColor} stopOpacity="0.24" />
              <stop offset="100%" stopColor={spec.accentColor} stopOpacity="0" />
            </linearGradient>
          </defs>

          {/* Backdrop Fill (full-bleed across wide viewports) */}
          <rect x="-360" y="0" width="1440" height="148" fill="url(#dashSceneSky)" />

          {/* ================= STAGE 1: EMPLOYEE (ÇALIŞAN) ================= */}
          {spec.stage === 'employee' && (
            <g>
              {/* Warm Cafe / Workplace Wall Panels */}
              <rect x="-360" y="0" width="1440" height="106" fill="#2A3444" />
              <rect x="-360" y="104" width="1440" height="44" fill="#1E2735" />
              {/* Cozy Window looking out at Istanbul skyline */}
              <rect
                x="28"
                y="16"
                width="176"
                height="74"
                rx="8"
                fill="#182232"
                stroke={INK}
                strokeWidth="2"
              />
              {/* City silhouettes outside window */}
              <rect x="42" y="48" width="24" height="40" fill="#25354B" />
              <rect x="70" y="34" width="28" height="54" fill="#2B3D57" />
              <rect x="104" y="54" width="22" height="34" fill="#233247" />
              <rect x="132" y="40" width="32" height="48" fill="#2D405B" />
              <rect x="168" y="56" width="24" height="32" fill="#25354B" />
              {/* Tiny glowing windows */}
              <rect x="76" y="42" width="4" height="5" fill="#C8AE7D" opacity="0.85" />
              <rect x="85" y="42" width="4" height="5" fill="#C8AE7D" opacity="0.65" />
              <rect x="140" y="48" width="5" height="5" fill="#7A9E7E" opacity="0.85" />
              <rect x="150" y="58" width="5" height="5" fill="#C8AE7D" opacity="0.75" />
              {/* Window Mullion */}
              <line x1="116" y1="16" x2="116" y2="90" stroke={INK} strokeWidth="2" />
              <line x1="28" y1="54" x2="204" y2="54" stroke={INK} strokeWidth="1.5" />

              {/* Chalkboard Menu on Back Wall */}
              <rect
                x="228"
                y="14"
                width="148"
                height="62"
                rx="6"
                fill="#181F29"
                stroke="#64748B"
                strokeWidth="2"
              />
              <circle cx="252" cy="36" r="10" fill="none" stroke="#C8AE7D" strokeWidth="1.8" />
              <path d="M247 36 Q252 44 257 36" fill="#C8AE7D" />
              <line x1="274" y1="28" x2="356" y2="28" stroke="#94A3B8" strokeWidth="2.5" strokeLinecap="round" />
              <line x1="274" y1="40" x2="342" y2="40" stroke="#64748B" strokeWidth="2" strokeLinecap="round" />
              <line x1="274" y1="52" x2="350" y2="52" stroke="#7A9E7E" strokeWidth="2" strokeLinecap="round" />
              <line x1="274" y1="62" x2="326" y2="62" stroke="#C8AE7D" strokeWidth="2" strokeLinecap="round" />

              {/* Hanging Pendant Lamps */}
              <line x1="420" y1="0" x2="420" y2="22" stroke={INK} strokeWidth="2" />
              <path d="M406 22 L434 22 L428 32 L412 32 Z" fill="#C8AE7D" stroke={INK} strokeWidth="1.8" />
              <polygon points="410,32 430,32 456,104 384,104" fill="url(#dashWarmGlow)" />

              <line x1="600" y1="0" x2="600" y2="22" stroke={INK} strokeWidth="2" />
              <path d="M586 22 L614 22 L608 32 L592 32 Z" fill="#C8AE7D" stroke={INK} strokeWidth="1.8" />
              <polygon points="590,32 610,32 636,104 564,104" fill="url(#dashWarmGlow)" />

              {/* Tip Jar & Goal Board on Right Wall */}
              <rect
                x="536"
                y="24"
                width="156"
                height="62"
                rx="10"
                fill="#181F29"
                stroke="#334155"
                strokeWidth="1.8"
              />
              <text x="550" y="42" fill="#94A3B8" fontSize="9.5" fontWeight="700">
                İLK DÜKKÂN HEDEFİ
              </text>
              <text x="550" y="61" fill="#C8AE7D" fontSize="14" fontWeight="800" fontFamily="monospace">
                ₺20.000
              </text>
              <rect x="550" y="70" width="128" height="7" rx="3.5" fill="#263142" />
              <rect
                x="550"
                y="70"
                width={Math.max(10, Math.min(128, Math.round((Math.max(0, state.cash) / 20_000) * 128)))}
                height="7"
                rx="3.5"
                fill="#7A9E7E"
              />

              {/* Player Avatar standing behind the counter */}
              <svg x="380" y="28" width="84" height="106" viewBox="0 0 220 300">
                <CharacterAvatar2D
                  profile={characterProfile}
                  effectiveOutfit={effectiveOutfit}
                  mode="full"
                />
              </svg>

              {/* Wooden Cafe Service Counter */}
              <rect
                x="220"
                y="94"
                width="316"
                height="48"
                rx="6"
                fill="#7C5E44"
                stroke={INK}
                strokeWidth="2"
              />
              <rect
                x="214"
                y="90"
                width="328"
                height="10"
                rx="4"
                fill="#A4805F"
                stroke={INK}
                strokeWidth="2"
              />
              {/* Espresso Machine on Counter Left */}
              <rect x="236" y="62" width="54" height="28" rx="4" fill="#CBD5E1" stroke={INK} strokeWidth="2" />
              <rect x="242" y="68" width="22" height="12" rx="2" fill="#334155" />
              <circle cx="274" cy="72" r="4" fill="#C8AE7D" stroke={INK} strokeWidth="1.2" />
              <rect x="248" y="81" width="10" height="9" rx="1.5" fill="#F8FAFC" stroke={INK} strokeWidth="1.2" />

              {/* Tip Jar & Coins */}
              <rect x="478" y="70" width="26" height="20" rx="4" fill="#38BDF8" fillOpacity="0.22" stroke="#94A3B8" strokeWidth="1.6" />
              <text x="485" y="84" fill="#C8AE7D" fontSize="11" fontWeight="900">
                ₺
              </text>
              <CoinStackGroup x={568} y={132} count={spec.showCoinStacks} />

              {/* Floating +₺ & +XP speech badges */}
              <g transform="translate(332, 42)">
                <rect x="0" y="0" width="38" height="20" rx="10" fill="#E6C88C" stroke={INK} strokeWidth="1.6" />
                <text x="19" y="13.5" textAnchor="middle" fill={INK} fontSize="10" fontWeight="900">
                  +₺
                </text>
              </g>
              <g transform="translate(466, 36)">
                <rect x="0" y="0" width="44" height="20" rx="10" fill="#9CC4A1" stroke={INK} strokeWidth="1.6" />
                <text x="22" y="13.5" textAnchor="middle" fill={INK} fontSize="9.5" fontWeight="900">
                  +XP
                </text>
              </g>
            </g>
          )}

          {/* ================= STAGE 2: SHOPKEEPER (ESNAF & GİRİŞİMCİ) ================= */}
          {spec.stage === 'shopkeeper' && (
            <g>
              {/* Street Sky & Distant Buildings */}
              <rect x="24" y="28" width="76" height="94" rx="4" fill="#233042" stroke={INK} strokeWidth="1.8" />
              <rect x="614" y="22" width="84" height="100" rx="4" fill="#233042" stroke={INK} strokeWidth="1.8" />
              <rect x="36" y="42" width="14" height="16" rx="2" fill="#334861" />
              <rect x="62" y="42" width="14" height="16" rx="2" fill="#C8AE7D" opacity="0.55" />
              <rect x="630" y="38" width="16" height="18" rx="2" fill="#334861" />
              <rect x="658" y="38" width="16" height="18" rx="2" fill="#7A9E7E" opacity="0.55" />

              {/* Sidewalk */}
              <rect x="-360" y="118" width="1440" height="30" fill="#2B3545" stroke={INK} strokeWidth="1.8" />
              <line x1="-360" y1="126" x2="1080" y2="126" stroke="#3B475C" strokeWidth="1.5" strokeDasharray="18 12" />

              {/* Trees */}
              <g transform="translate(128, 84)">
                <rect x="-4" y="16" width="8" height="22" fill="#6B4F3B" stroke={INK} strokeWidth="1.5" />
                <circle cx="0" cy="6" r="20" fill="#5D8767" stroke={INK} strokeWidth="1.8" />
                <circle cx="10" cy="14" r="14" fill="#7A9E7E" stroke={INK} strokeWidth="1.6" />
              </g>
              <g transform="translate(578, 86)">
                <rect x="-4" y="14" width="8" height="22" fill="#6B4F3B" stroke={INK} strokeWidth="1.5" />
                <circle cx="0" cy="4" r="19" fill="#5D8767" stroke={INK} strokeWidth="1.8" />
                <circle cx="-10" cy="14" r="13" fill="#7A9E7E" stroke={INK} strokeWidth="1.6" />
              </g>

              {/* Main Branded Storefront */}
              <rect x="184" y="28" width="334" height="92" rx="6" fill="#344256" stroke={INK} strokeWidth="2" />
              {/* Signboard */}
              <rect x="210" y="16" width="282" height="22" rx="6" fill="#181F29" stroke="#C8AE7D" strokeWidth="1.8" />
              <text x="351" y="31" textAnchor="middle" fill="#E6C88C" fontSize="10.5" fontWeight="800">
                {state.businesses[0]?.customName?.toLocaleUpperCase('tr-TR') || 'AKTİF ŞUBE MERKEZİ'}
              </text>

              {/* Striped Awning */}
              {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => (
                <path
                  key={i}
                  d={`M ${186 + i * 41} 40 L ${227 + i * 41} 40 L ${222 + i * 41} 58 Q ${206 + i * 41} 64 ${190 + i * 41} 58 Z`}
                  fill={i % 2 === 0 ? '#C8AE7D' : '#1E293B'}
                  stroke={INK}
                  strokeWidth="1.6"
                />
              ))}

              {/* Glass Window & Open Door */}
              <rect x="206" y="66" width="114" height="44" rx="4" fill="#1E2C3E" stroke={INK} strokeWidth="1.8" />
              <rect x="242" y="78" width="42" height="18" rx="3" fill="#7A9E7E" stroke={INK} strokeWidth="1.4" />
              <text x="263" y="90" textAnchor="middle" fill={INK} fontSize="9" fontWeight="900">
                AÇIK
              </text>
              <rect x="336" y="66" width="56" height="54" rx="3" fill="#24354A" stroke={INK} strokeWidth="1.8" />
              <rect x="408" y="66" width="92" height="44" rx="4" fill="#1E2C3E" stroke={INK} strokeWidth="1.8" />

              {/* Player Character greeting outside storefront */}
              <svg x="318" y="42" width="76" height="92" viewBox="0 0 220 300">
                <CharacterAvatar2D
                  profile={characterProfile}
                  effectiveOutfit={effectiveOutfit}
                  mode="full"
                />
              </svg>

              {/* Delivery Boxes & Coin Stacks */}
              <rect x="444" y="102" width="24" height="18" rx="2" fill="#C49A6C" stroke={INK} strokeWidth="1.6" />
              <rect x="466" y="106" width="20" height="14" rx="2" fill="#B08456" stroke={INK} strokeWidth="1.6" />
              <CoinStackGroup x={596} y={134} count={spec.showCoinStacks} />
            </g>
          )}

          {/* ================= STAGE 3: HOLDING PATRONU ================= */}
          {spec.stage === 'holding' && (
            <g>
              {/* Panoramic Night/Dusk Skyscraper Window */}
              <rect x="24" y="12" width="268" height="114" rx="10" fill="#162030" stroke={INK} strokeWidth="2" />
              {/* City Skyscrapers */}
              <rect x="42" y="46" width="34" height="80" fill="#233248" stroke={INK} strokeWidth="1.5" />
              <rect x="84" y="26" width="42" height="100" fill="#2B3D57" stroke={INK} strokeWidth="1.5" />
              <polygon points="105,16 122,26 88,26" fill="#C8AE7D" stroke={INK} strokeWidth="1.4" />
              <rect x="136" y="54" width="36" height="72" fill="#223045" stroke={INK} strokeWidth="1.5" />
              <rect x="180" y="34" width="46" height="92" fill="#2E425E" stroke={INK} strokeWidth="1.5" />
              <rect x="234" y="60" width="40" height="66" fill="#25354C" stroke={INK} strokeWidth="1.5" />
              {/* Tower lights */}
              {[36, 48, 60, 72].map((wy) => (
                <g key={wy}>
                  <rect x="92" y={wy} width="8" height="5" fill="#C8AE7D" opacity="0.85" />
                  <rect x="108" y={wy} width="8" height="5" fill="#7A9E7E" opacity="0.7" />
                  <rect x="190" y={wy + 8} width="10" height="5" fill="#38BDF8" opacity="0.7" />
                </g>
              ))}

              {/* BIST Ticker Display Board */}
              <rect x="454" y="14" width="114" height="56" rx="8" fill="#141C27" stroke="#334155" strokeWidth="1.8" />
              <text x="466" y="29" fill="#C8AE7D" fontSize="9" fontWeight="800">
                BIST 100 · HOLDİNG
              </text>
              <rect x="468" y="48" width="10" height="14" rx="1.5" fill="#B86B5E" />
              <rect x="484" y="42" width="10" height="20" rx="1.5" fill="#7A9E7E" />
              <rect x="500" y="46" width="10" height="16" rx="1.5" fill="#7A9E7E" />
              <rect x="516" y="36" width="10" height="26" rx="1.5" fill="#34D399" />
              <rect x="532" y="32" width="10" height="30" rx="1.5" fill="#38BDF8" />
              <polyline
                points="472,46 488,40 504,44 520,34 538,28"
                fill="none"
                stroke="#C8AE7D"
                strokeWidth="2"
                strokeLinecap="round"
              />

              {/* Turkey Expansion Mini-Map Board */}
              <rect x="578" y="14" width="118" height="68" rx="8" fill="#141C27" stroke="#334155" strokeWidth="1.8" />
              <path
                d="M590,46 Q604,30 634,34 Q662,32 684,42 Q682,58 660,62 Q630,66 604,60 Q588,58 590,46 Z"
                fill="#293A52"
                stroke="#7E96B0"
                strokeWidth="1.5"
              />
              {/* Branch pins across Turkey */}
              <circle cx="606" cy="42" r="4" fill="#E07A5F" stroke={INK} strokeWidth="1.2" />
              <circle cx="632" cy="46" r="4" fill="#C8AE7D" stroke={INK} strokeWidth="1.2" />
              <circle cx="614" cy="54" r="3.5" fill="#7A9E7E" stroke={INK} strokeWidth="1.2" />
              <circle cx="658" cy="48" r="4" fill="#38BDF8" stroke={INK} strokeWidth="1.2" />
              <circle cx="672" cy="44" r="3.5" fill="#C8AE7D" stroke={INK} strokeWidth="1.2" />

              {/* Executive Character at Mahogany Desk */}
              <svg x="330" y="24" width="88" height="106" viewBox="0 0 220 300">
                <CharacterAvatar2D
                  profile={characterProfile}
                  effectiveOutfit={effectiveOutfit}
                  mode="full"
                />
              </svg>

              {/* Mahogany Executive Desk */}
              <rect x="292" y="96" width="166" height="44" rx="6" fill="#6D4B34" stroke={INK} strokeWidth="2" />
              <rect x="284" y="90" width="182" height="10" rx="4" fill="#8C6245" stroke={INK} strokeWidth="2" />
              {/* Monitor & Gold Nameplate on Desk */}
              <rect x="412" y="64" width="38" height="24" rx="3" fill="#1E293B" stroke={INK} strokeWidth="1.8" />
              <rect x="427" y="88" width="8" height="4" fill="#475569" />
              <rect x="348" y="106" width="54" height="12" rx="3" fill="#C8AE7D" stroke={INK} strokeWidth="1.4" />
              <text x="375" y="114.5" textAnchor="middle" fill={INK} fontSize="7.5" fontWeight="900">
                HOLDİNG CEO
              </text>

              <CoinStackGroup x={592} y={132} count={spec.showCoinStacks} />
            </g>
          )}
        </svg>

        {/* Bottom Caption Overlay Bar (Zero-overlap dark frosted strip) */}
        <div className="pointer-events-none absolute inset-x-0 bottom-0 flex items-center justify-between gap-2 bg-gradient-to-t from-[#141B24] via-[#141B24]/88 to-transparent px-3.5 pb-2 pt-5">
          <div className="min-w-0">
            <div className="flex items-center gap-1.5">
              <span
                className="inline-block h-2 w-2 shrink-0 rounded-full"
                style={{ backgroundColor: spec.accentColor }}
              />
              <span className="truncate text-[10px] font-bold tracking-wider text-slate-300">
                {spec.stageBadge}
              </span>
            </div>
            <div className="truncate text-xs font-extrabold text-white lg:text-sm">
              {heroTitle}
            </div>
          </div>

          <div
            className={`shrink-0 rounded-xl border px-2.5 py-1 text-right font-mono-num text-[11px] font-bold ${moodBadgeColor}`}
          >
            <div>{formatTL(state.cash)}</div>
            <div className="text-[9px] font-medium opacity-85">
              Net: {formatTL(netWorth, true)}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
