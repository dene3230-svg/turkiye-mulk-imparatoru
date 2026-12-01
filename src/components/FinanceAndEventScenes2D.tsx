import {
  resolveEventVisualKey,
  resolveFinanceSectorSpec,
  type EventSceneKey,
  type FinanceSectorKey,
} from '../game/visualScenesEngine';

const INK = '#0F172A';

/* ============================================================================
   1. FINANCE, STOCKS, BANKING & TAX 2D VISUAL HEADERS
   ============================================================================ */

interface FinanceSectorScene2DProps {
  sectorOrKey: string;
  title?: string;
  compact?: boolean;
  className?: string;
}

function renderFinanceArtwork(key: FinanceSectorKey, accent: string, secondary: string) {
  switch (key) {
    case 'aviation':
      return (
        <g>
          {/* Runway & Clouds */}
          <path d="M22 24 Q34 16 48 24 Q58 20 66 28 L20 28 Z" fill="#334155" opacity="0.65" />
          <path d="M206 20 Q218 12 232 20 Q242 16 250 24 L204 24 Z" fill="#334155" opacity="0.65" />
          {/* Stylized Jet Plane */}
          <path
            d="M84 44 L154 32 L192 22 Q204 20 198 28 L164 42 L182 54 L168 56 L142 46 L112 52 L106 60 L96 60 L100 48 L84 44 Z"
            fill={accent}
            stroke={INK}
            strokeWidth="1.8"
          />
          <line x1="20" y1="64" x2="260" y2="64" stroke="#475569" strokeWidth="2" strokeDasharray="10 8" />
        </g>
      );

    case 'tech':
    case 'telecom':
      return (
        <g>
          {/* Circuit Board Traces */}
          <polyline points="20,56 54,56 72,38 110,38" fill="none" stroke={secondary} strokeWidth="2.2" />
          <polyline points="260,24 224,24 206,42 168,42" fill="none" stroke={accent} strokeWidth="2.2" />
          <circle cx="54" cy="56" r="4" fill={accent} />
          <circle cx="224" cy="24" r="4" fill={accent} />
          {/* Central Microchip / Radar Core */}
          <rect x="114" y="16" width="52" height="44" rx="8" fill="#1E293B" stroke={accent} strokeWidth="2" />
          <rect x="126" y="26" width="28" height="24" rx="4" fill={accent} fillOpacity="0.25" stroke={accent} strokeWidth="1.5" />
          <circle cx="140" cy="38" r="5" fill={accent} />
        </g>
      );

    case 'energy':
      return (
        <g>
          {/* Wind Turbine + Solar Array */}
          <line x1="80" y1="24" x2="80" y2="68" stroke="#CBD5E1" strokeWidth="3" />
          <path d="M80 24 L62 12 M80 24 L98 14 M80 24 L80 42" stroke={accent} strokeWidth="2.8" strokeLinecap="round" />
          <circle cx="80" cy="24" r="4" fill="#F8FAFC" stroke={INK} strokeWidth="1.4" />
          {/* Solar Panel */}
          <polygon points="136,58 152,32 222,32 206,58" fill="#1E3A5F" stroke={accent} strokeWidth="1.8" />
          <line x1="144" y1="45" x2="214" y2="45" stroke={accent} strokeWidth="1.2" />
          <line x1="172" y1="32" x2="156" y2="58" stroke={accent} strokeWidth="1.2" />
          <line x1="196" y1="32" x2="180" y2="58" stroke={accent} strokeWidth="1.2" />
        </g>
      );

    case 'industry':
    case 'automotive':
      return (
        <g>
          {/* Factory Silhouette / EV Profile */}
          <rect x="34" y="34" width="70" height="34" rx="4" fill="#2A3648" stroke={INK} strokeWidth="1.8" />
          <rect x="44" y="16" width="12" height="20" fill="#475569" stroke={INK} strokeWidth="1.4" />
          <rect x="64" y="20" width="12" height="16" fill="#475569" stroke={INK} strokeWidth="1.4" />
          {/* Precision Gear */}
          <circle cx="176" cy="38" r="18" fill="none" stroke={accent} strokeWidth="5" strokeDasharray="7 5" />
          <circle cx="176" cy="38" r="9" fill="#181F29" stroke={accent} strokeWidth="2" />
          <circle cx="216" cy="48" r="11" fill="none" stroke={secondary} strokeWidth="4" strokeDasharray="5 4" />
        </g>
      );

    case 'retail':
      return (
        <g>
          {/* Shopping Cart & Store Shelves */}
          <rect x="44" y="22" width="76" height="44" rx="5" fill="#233242" stroke={INK} strokeWidth="1.6" />
          <rect x="54" y="32" width="16" height="12" rx="2" fill={accent} />
          <rect x="76" y="32" width="16" height="12" rx="2" fill="#C8AE7D" />
          <rect x="98" y="32" width="14" height="12" rx="2" fill="#38BDF8" />
          {/* Trend Arrow */}
          <polyline points="148,56 176,42 198,48 232,24" fill="none" stroke={accent} strokeWidth="3" strokeLinecap="round" />
          <polygon points="236,21 224,22 232,32" fill={accent} />
        </g>
      );

    case 'credit_vault':
    case 'banking':
      return (
        <g>
          {/* Classical Bank Columns + Vault Door */}
          <polygon points="34,26 84,12 134,26" fill={accent} stroke={INK} strokeWidth="1.8" />
          <rect x="42" y="26" width="12" height="36" fill="#CBD5E1" stroke={INK} strokeWidth="1.5" />
          <rect x="78" y="26" width="12" height="36" fill="#CBD5E1" stroke={INK} strokeWidth="1.5" />
          <rect x="114" y="26" width="12" height="36" fill="#CBD5E1" stroke={INK} strokeWidth="1.5" />
          <rect x="34" y="60" width="100" height="8" rx="2" fill="#475569" stroke={INK} strokeWidth="1.5" />
          {/* Steel Bank Vault Wheel */}
          <circle cx="204" cy="40" r="22" fill="#273446" stroke={accent} strokeWidth="2.4" />
          <circle cx="204" cy="40" r="10" fill="#181F29" stroke={accent} strokeWidth="1.8" />
          <line x1="204" y1="24" x2="204" y2="56" stroke={accent} strokeWidth="2" />
          <line x1="188" y1="40" x2="220" y2="40" stroke={accent} strokeWidth="2" />
        </g>
      );

    case 'tax_ledger':
      return (
        <g transform="translate(22, 0)">
          {/* Ledger Document + Stamp + Balance Bars */}
          <rect x="40" y="12" width="66" height="54" rx="5" fill="#E2E8F0" stroke={INK} strokeWidth="1.8" />
          <line x1="52" y1="26" x2="94" y2="26" stroke="#475569" strokeWidth="2.5" strokeLinecap="round" />
          <line x1="52" y1="36" x2="88" y2="36" stroke="#64748B" strokeWidth="2" strokeLinecap="round" />
          <line x1="52" y1="46" x2="92" y2="46" stroke="#7A9E7E" strokeWidth="2.2" strokeLinecap="round" />
          <circle cx="88" cy="54" r="7" fill="#C8AE7D" stroke={INK} strokeWidth="1.4" />
          {/* Fiscal Bars */}
          <rect x="142" y="42" width="18" height="24" rx="3" fill="#7A9E7E" stroke={INK} strokeWidth="1.4" />
          <rect x="168" y="30" width="18" height="36" rx="3" fill="#38BDF8" stroke={INK} strokeWidth="1.4" />
          <rect x="194" y="48" width="18" height="18" rx="3" fill="#E07A5F" stroke={INK} strokeWidth="1.4" />
          <rect x="220" y="22" width="18" height="44" rx="3" fill="#C8AE7D" stroke={INK} strokeWidth="1.4" />
        </g>
      );

    default:
      return (
        <g>
          {/* BIST Candlestick & Gold Coin */}
          {[42, 70, 98, 126, 154, 182].map((x, i) => {
            const h = [22, 34, 26, 40, 32, 46][i];
            const fill = i % 3 === 1 ? '#E07A5F' : '#7A9E7E';
            return (
              <g key={x}>
                <line x1={x + 6} y1={66 - h - 8} x2={x + 6} y2={68} stroke={fill} strokeWidth="1.8" />
                <rect x={x} y={64 - h} width="12" height={h - 6} rx="2" fill={fill} stroke={INK} strokeWidth="1.3" />
              </g>
            );
          })}
          <circle cx="232" cy="38" r="18" fill={accent} stroke={INK} strokeWidth="2" />
          <text x="232" y="44" textAnchor="middle" fill={INK} fontSize="16" fontWeight="900">
            ₺
          </text>
        </g>
      );
  }
}

export function FinanceSectorScene2D({
  sectorOrKey,
  title,
  compact = false,
  className = '',
}: FinanceSectorScene2DProps) {
  const spec = resolveFinanceSectorSpec(sectorOrKey);
  return (
    <div
      data-testid={`finance-scene-${spec.key}`}
      className={`relative overflow-hidden rounded-[12px] border border-[#334155] bg-[#161E2B] ${
        compact ? 'h-[56px]' : 'h-[72px]'
      } ${className}`}
    >
      <svg
        viewBox="0 0 280 76"
        preserveAspectRatio="xMidYMid meet"
        className="block h-full w-full"
        role="img"
        aria-label={title || spec.label}
      >
        <rect x="0" y="0" width="280" height="76" fill="#161E2B" />
        {renderFinanceArtwork(spec.key, spec.accent, spec.secondary)}
      </svg>
      <span
        className="pointer-events-none absolute left-2 top-1.5 rounded-md border border-[#334155] bg-[#181F29]/90 px-1.5 py-0.5 text-[9px] font-bold uppercase tracking-wider"
        style={{ color: spec.accent }}
      >
        {title || spec.label}
      </span>
    </div>
  );
}

/* ============================================================================
   2. EVENT, OPPORTUNITY, CRISIS & PROMO 2D ILLUSTRATIONS
   ============================================================================ */

interface EventIllustration2DProps {
  kindOrText: string;
  badge?: string;
  className?: string;
}

function renderEventScene(key: EventSceneKey) {
  switch (key) {
    case 'supply_discount':
      return (
        <g>
          <rect x="0" y="0" width="340" height="104" fill="#1C2736" />
          <rect x="0" y="80" width="340" height="24" fill="#141C27" />
          {/* Delivery Truck */}
          <rect x="52" y="34" width="114" height="44" rx="5" fill="#7A9E7E" stroke={INK} strokeWidth="2" />
          <path d="M166 46 L204 46 L216 62 L216 78 L166 78 Z" fill="#C8AE7D" stroke={INK} strokeWidth="2" />
          <rect x="174" y="52" width="24" height="12" rx="2" fill="#1E293B" />
          <circle cx="88" cy="80" r="10" fill="#1E293B" stroke="#94A3B8" strokeWidth="2.5" />
          <circle cx="192" cy="80" r="10" fill="#1E293B" stroke="#94A3B8" strokeWidth="2.5" />
          {/* Discount Tag */}
          <g transform="translate(248, 22)">
            <rect x="0" y="0" width="66" height="36" rx="10" fill="#E6C88C" stroke={INK} strokeWidth="2" />
            <text x="33" y="23" textAnchor="middle" fill={INK} fontSize="14" fontWeight="900">
              -%30
            </text>
          </g>
        </g>
      );

    case 'partnership_bonus':
      return (
        <g>
          <rect x="0" y="0" width="340" height="104" fill="#1E2837" />
          {/* Handshake / Contract Emblem */}
          <rect x="44" y="18" width="96" height="68" rx="8" fill="#E2E8F0" stroke={INK} strokeWidth="2" />
          <line x1="60" y1="36" x2="122" y2="36" stroke="#334155" strokeWidth="3" strokeLinecap="round" />
          <line x1="60" y1="48" x2="112" y2="48" stroke="#64748B" strokeWidth="2.5" strokeLinecap="round" />
          <circle cx="114" cy="68" r="10" fill="#C8AE7D" stroke={INK} strokeWidth="1.6" />
          {/* Rising Coins & Star */}
          <circle cx="222" cy="52" r="26" fill="#7A9E7E" fillOpacity="0.22" stroke="#7A9E7E" strokeWidth="2" />
          <text x="222" y="60" textAnchor="middle" fill="#9CC4A1" fontSize="24" fontWeight="900">
            +₺
          </text>
          <circle cx="278" cy="34" r="14" fill="#C8AE7D" stroke={INK} strokeWidth="1.8" />
          <text x="278" y="39" textAnchor="middle" fill={INK} fontSize="13" fontWeight="900">
            ★
          </text>
        </g>
      );

    case 'discount_property':
      return (
        <g>
          <rect x="0" y="0" width="340" height="104" fill="#1C2634" />
          <rect x="0" y="82" width="340" height="22" fill="#253142" />
          {/* Discounted Commercial Building */}
          <rect x="64" y="20" width="124" height="64" rx="5" fill="#2F3F55" stroke={INK} strokeWidth="2" />
          <rect x="78" y="34" width="22" height="18" rx="2" fill="#C8AE7D" opacity="0.7" />
          <rect x="114" y="34" width="22" height="18" rx="2" fill="#38BDF8" opacity="0.55" />
          <rect x="150" y="34" width="22" height="18" rx="2" fill="#C8AE7D" opacity="0.7" />
          <rect x="112" y="60" width="28" height="24" rx="2" fill="#181F29" stroke={INK} strokeWidth="1.5" />
          {/* Golden Key */}
          <circle cx="240" cy="48" r="14" fill="none" stroke="#C8AE7D" strokeWidth="4" />
          <line x1="254" y1="48" x2="294" y2="48" stroke="#C8AE7D" strokeWidth="4" strokeLinecap="round" />
          <line x1="278" y1="48" x2="278" y2="58" stroke="#C8AE7D" strokeWidth="3.5" />
          <line x1="290" y1="48" x2="290" y2="58" stroke="#C8AE7D" strokeWidth="3.5" />
        </g>
      );

    case 'promo_local':
    case 'promo_social':
    case 'promo_tv':
      return (
        <g>
          <rect x="0" y="0" width="340" height="104" fill="#222538" />
          {/* Megaphone & Broadcast Waves */}
          <path d="M74 52 L148 26 L148 78 L74 62 Z" fill="#C8AE7D" stroke={INK} strokeWidth="2" />
          <rect x="60" y="48" width="18" height="18" rx="4" fill="#A59BB8" stroke={INK} strokeWidth="1.8" />
          <path d="M168 38 Q186 52 168 66" fill="none" stroke="#7A9E7E" strokeWidth="3.5" strokeLinecap="round" />
          <path d="M186 28 Q212 52 186 76" fill="none" stroke="#38BDF8" strokeWidth="3.5" strokeLinecap="round" />
          <path d="M206 20 Q238 52 206 84" fill="none" stroke="#C8AE7D" strokeWidth="3.5" strokeLinecap="round" />
          {/* Growth badge */}
          <rect x="246" y="28" width="68" height="46" rx="10" fill="#181F29" stroke="#7A9E7E" strokeWidth="1.8" />
          <polyline points="256,62 272,50 284,54 304,36" fill="none" stroke="#7A9E7E" strokeWidth="3" strokeLinecap="round" />
        </g>
      );

    case 'crisis_audit':
      return (
        <g>
          <rect x="0" y="0" width="340" height="104" fill="#2A1F26" />
          {/* Inspection Clipboard + Magnifying Glass */}
          <rect x="76" y="14" width="84" height="76" rx="6" fill="#E2E8F0" stroke={INK} strokeWidth="2" />
          <rect x="100" y="8" width="36" height="12" rx="4" fill="#B86B5E" stroke={INK} strokeWidth="1.6" />
          <line x1="90" y1="36" x2="144" y2="36" stroke="#334155" strokeWidth="2.6" />
          <line x1="90" y1="50" x2="136" y2="50" stroke="#64748B" strokeWidth="2.2" />
          <line x1="90" y1="64" x2="142" y2="64" stroke="#B86B5E" strokeWidth="2.6" />
          {/* Alert Triangle */}
          <polygon points="244,22 284,84 204,84" fill="#E07A5F" fillOpacity="0.22" stroke="#E07A5F" strokeWidth="2.5" />
          <text x="244" y="72" textAnchor="middle" fill="#F4A28C" fontSize="28" fontWeight="900">
            !
          </text>
        </g>
      );

    case 'crisis_breakdown':
    case 'crisis_supply':
    case 'crisis_labor':
      return (
        <g>
          <rect x="0" y="0" width="340" height="104" fill="#291E24" />
          {/* Warning Lightning / Broken Gear */}
          <circle cx="110" cy="52" r="28" fill="#181F29" stroke="#E07A5F" strokeWidth="2.4" />
          <path d="M114 30 L96 54 L110 54 L104 74 L126 48 L112 48 Z" fill="#F59E0B" stroke={INK} strokeWidth="1.5" />
          {/* Red Hazard Stripes */}
          <rect x="168" y="30" width="128" height="44" rx="10" fill="#181F29" stroke="#B86B5E" strokeWidth="2" />
          <polyline points="184,60 206,42 224,56 248,40 278,62" fill="none" stroke="#E07A5F" strokeWidth="3" strokeLinecap="round" />
        </g>
      );

    default:
      return (
        <g>
          <rect x="0" y="0" width="340" height="104" fill="#1B2434" />
          {/* Mega Project Crane & Tower */}
          <rect x="52" y="28" width="54" height="62" rx="4" fill="#2A3B52" stroke={INK} strokeWidth="1.8" />
          <rect x="114" y="16" width="62" height="74" rx="4" fill="#344966" stroke={INK} strokeWidth="1.8" />
          {/* Tower Crane */}
          <line x1="214" y1="14" x2="214" y2="90" stroke="#C8AE7D" strokeWidth="4" />
          <line x1="172" y1="22" x2="294" y2="22" stroke="#C8AE7D" strokeWidth="3.5" />
          <line x1="268" y1="22" x2="268" y2="54" stroke="#94A3B8" strokeWidth="2" />
          <rect x="256" y="54" width="24" height="16" rx="2" fill="#7A9E7E" stroke={INK} strokeWidth="1.5" />
        </g>
      );
  }
}

export function EventIllustration2D({
  kindOrText,
  badge,
  className = '',
}: EventIllustration2DProps) {
  const key = resolveEventVisualKey(kindOrText);
  return (
    <div
      data-testid={`event-scene-${key}`}
      className={`relative overflow-hidden rounded-[14px] border border-[#334155] bg-[#181F29] ${className}`}
    >
      <svg
        viewBox="0 0 340 104"
        preserveAspectRatio="xMidYMid meet"
        className="block h-full w-full"
        role="img"
        aria-label={badge || kindOrText}
      >
        {renderEventScene(key)}
      </svg>
      {badge && (
        <span className="pointer-events-none absolute left-2.5 top-2 rounded-md border border-[#334155] bg-[#181F29]/90 px-2 py-0.5 text-[9.5px] font-bold text-slate-200">
          {badge}
        </span>
      )}
    </div>
  );
}
