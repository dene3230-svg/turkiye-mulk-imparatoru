import type { JobListing } from '../types/game';
import {
  resolveBusinessVisualSpec,
  resolveJobSceneVariant,
  type BusinessVisualKey,
  type JobSceneVariant,
} from '../game/visualScenesEngine';

const INK = '#0F172A';

/* ============================================================================
   1. JOB WORKPLACE INTERIOR 2D SCENE (İş İlanları Kataloğu & Sözleşme Ekranı)
   ============================================================================ */

interface JobWorkplaceScene2DProps {
  job: Pick<JobListing, 'id' | 'category' | 'title' | 'workplaceName'>;
  className?: string;
}

function renderJobInteriorArt(variant: JobSceneVariant) {
  switch (variant) {
    case 'espresso_bar':
      return (
        <g>
          <rect x="-240" y="0" width="800" height="104" fill="#2A2422" />
          <rect x="-240" y="76" width="800" height="28" fill="#1D1A1A" />
          {/* Warm brick accent */}
          <rect x="14" y="14" width="110" height="44" rx="5" fill="#181F29" stroke="#64748B" strokeWidth="1.6" />
          <circle cx="34" cy="34" r="9" fill="none" stroke="#C8AE7D" strokeWidth="1.6" />
          <path d="M29 34 Q34 42 39 34" fill="#C8AE7D" />
          <line x1="52" y1="26" x2="112" y2="26" stroke="#94A3B8" strokeWidth="2.2" strokeLinecap="round" />
          <line x1="52" y1="36" x2="104" y2="36" stroke="#7A9E7E" strokeWidth="2" strokeLinecap="round" />
          <line x1="52" y1="46" x2="96" y2="46" stroke="#C8AE7D" strokeWidth="2" strokeLinecap="round" />
          {/* Pendant lights */}
          <line x1="176" y1="0" x2="176" y2="18" stroke={INK} strokeWidth="2" />
          <path d="M164 18 L188 18 L183 27 L169 27 Z" fill="#C8AE7D" stroke={INK} strokeWidth="1.6" />
          <line x1="256" y1="0" x2="256" y2="18" stroke={INK} strokeWidth="2" />
          <path d="M244 18 L268 18 L263 27 L249 27 Z" fill="#C8AE7D" stroke={INK} strokeWidth="1.6" />
          {/* Pastry Display + Espresso Machine */}
          <rect x="136" y="42" width="52" height="26" rx="4" fill="#CBD5E1" stroke={INK} strokeWidth="1.8" />
          <rect x="142" y="48" width="22" height="12" rx="2" fill="#334155" />
          <rect x="206" y="44" width="66" height="24" rx="4" fill="#38BDF8" fillOpacity="0.16" stroke="#94A3B8" strokeWidth="1.6" />
          <ellipse cx="224" cy="60" rx="8" ry="4" fill="#D99B4E" stroke={INK} strokeWidth="1.2" />
          <ellipse cx="244" cy="60" rx="8" ry="4" fill="#E6C88C" stroke={INK} strokeWidth="1.2" />
          <ellipse cx="260" cy="60" rx="6" ry="4" fill="#B86B5E" stroke={INK} strokeWidth="1.2" />
          {/* Counter */}
          <rect x="18" y="68" width="284" height="32" rx="5" fill="#7D5D42" stroke={INK} strokeWidth="2" />
          <rect x="12" y="64" width="296" height="8" rx="3" fill="#A98261" stroke={INK} strokeWidth="1.8" />
        </g>
      );

    case 'gourmet_restaurant':
      return (
        <g>
          <rect x="-240" y="0" width="800" height="104" fill="#2A2024" />
          <rect x="-240" y="76" width="800" height="28" fill="#1A171B" />
          {/* Kitchen Pass Window */}
          <rect x="20" y="14" width="160" height="46" rx="6" fill="#3B2B2E" stroke={INK} strokeWidth="1.8" />
          <rect x="28" y="22" width="144" height="32" rx="3" fill="#1F2937" />
          {/* Hanging pans */}
          <circle cx="54" cy="36" r="7" fill="#94A3B8" stroke={INK} strokeWidth="1.4" />
          <circle cx="76" cy="36" r="8" fill="#C8AE7D" stroke={INK} strokeWidth="1.4" />
          <circle cx="100" cy="36" r="7" fill="#94A3B8" stroke={INK} strokeWidth="1.4" />
          {/* Serving Cloche */}
          <path d="M126 52 A16 14 0 0 1 158 52 Z" fill="#E2E8F0" stroke={INK} strokeWidth="1.6" />
          <circle cx="142" cy="37" r="2.5" fill="#C8AE7D" />
          {/* Dining Table with Candle */}
          <rect x="210" y="64" width="88" height="8" rx="3" fill="#E2E8F0" stroke={INK} strokeWidth="1.8" />
          <rect x="220" y="72" width="68" height="28" fill="#8C3D39" stroke={INK} strokeWidth="1.8" />
          <rect x="251" y="52" width="6" height="12" fill="#F8FAFC" stroke={INK} strokeWidth="1.2" />
          <circle cx="254" cy="49" r="3.5" fill="#FBBF24" />
          {/* Wine glasses */}
          <path d="M226 56 L234 56 L230 64 Z" fill="#38BDF8" fillOpacity="0.4" stroke="#CBD5E1" strokeWidth="1.2" />
          <path d="M274 56 L282 56 L278 64 Z" fill="#38BDF8" fillOpacity="0.4" stroke="#CBD5E1" strokeWidth="1.2" />
        </g>
      );

    case 'fashion_boutique':
      return (
        <g>
          <rect x="-240" y="0" width="800" height="104" fill="#232A38" />
          <rect x="-240" y="76" width="800" height="28" fill="#18202B" />
          {/* Spotlight tracks */}
          <line x1="20" y1="10" x2="300" y2="10" stroke="#475569" strokeWidth="2.5" />
          <circle cx="80" cy="14" r="4" fill="#C8AE7D" />
          <circle cx="170" cy="14" r="4" fill="#C8AE7D" />
          <circle cx="250" cy="14" r="4" fill="#C8AE7D" />
          {/* Clothing Rack */}
          <line x1="28" y1="36" x2="156" y2="36" stroke="#CBD5E1" strokeWidth="2.5" />
          <line x1="34" y1="36" x2="34" y2="82" stroke="#94A3B8" strokeWidth="2.5" />
          <line x1="150" y1="36" x2="150" y2="82" stroke="#94A3B8" strokeWidth="2.5" />
          {[
            { x: 48, c: '#E07A5F' },
            { x: 74, c: '#7A9E7E' },
            { x: 100, c: '#C8AE7D' },
            { x: 126, c: '#7E96B0' },
          ].map((g) => (
            <path
              key={g.x}
              d={`M ${g.x - 10} 44 L ${g.x + 10} 44 L ${g.x + 12} 72 L ${g.x - 12} 72 Z`}
              fill={g.c}
              stroke={INK}
              strokeWidth="1.6"
            />
          ))}
          {/* Boutique Mirror & Checkout */}
          <rect x="182" y="24" width="44" height="58" rx="22" fill="#334861" stroke="#C8AE7D" strokeWidth="2" />
          <rect x="242" y="58" width="60" height="36" rx="4" fill="#2F3B4E" stroke={INK} strokeWidth="1.8" />
          <rect x="252" y="42" width="24" height="16" rx="3" fill="#181F29" stroke="#7A9E7E" strokeWidth="1.4" />
        </g>
      );

    case 'supermarket_aisle':
      return (
        <g>
          <rect x="-240" y="0" width="800" height="104" fill="#1E2B36" />
          <rect x="-240" y="78" width="800" height="26" fill="#253240" />
          {/* Supermarket Shelving Unit */}
          <rect x="18" y="16" width="164" height="62" rx="4" fill="#2A394A" stroke={INK} strokeWidth="1.8" />
          {[32, 48, 64].map((y) => (
            <g key={y}>
              <line x1="22" y1={y} x2="178" y2={y} stroke="#64748B" strokeWidth="2" />
              {[30, 48, 66, 86, 108, 128, 150].map((x, idx) => (
                <rect
                  key={x}
                  x={x}
                  y={y - 11}
                  width="12"
                  height="10"
                  rx="2"
                  fill={['#7A9E7E', '#C8AE7D', '#E07A5F', '#38BDF8', '#A78BFA'][idx % 5]}
                  stroke={INK}
                  strokeWidth="1.1"
                />
              ))}
            </g>
          ))}
          {/* Checkout Conveyor + POS Scanner */}
          <rect x="200" y="60" width="104" height="32" rx="5" fill="#334155" stroke={INK} strokeWidth="1.8" />
          <rect x="206" y="56" width="58" height="8" rx="2" fill="#111827" />
          <rect x="272" y="40" width="22" height="18" rx="3" fill="#0F172A" stroke="#34D399" strokeWidth="1.5" />
          <line x1="252" y1="48" x2="262" y2="56" stroke="#F43F5E" strokeWidth="2" />
        </g>
      );

    case 'corporate_office':
      return (
        <g>
          <rect x="-240" y="0" width="800" height="104" fill="#1C2636" />
          <rect x="-240" y="78" width="800" height="26" fill="#161E2B" />
          {/* Tall Glass Window with Skyline */}
          <rect x="18" y="12" width="128" height="60" rx="5" fill="#131D2B" stroke="#475569" strokeWidth="1.8" />
          <rect x="30" y="34" width="22" height="38" fill="#25354B" />
          <rect x="58" y="22" width="26" height="50" fill="#2F4461" />
          <rect x="90" y="38" width="24" height="34" fill="#24344B" />
          <rect x="118" y="28" width="20" height="44" fill="#2A3E59" />
          {/* Wall KPI Screen */}
          <rect x="164" y="14" width="136" height="44" rx="6" fill="#141C27" stroke="#334155" strokeWidth="1.6" />
          <polyline
            points="176,48 196,40 216,44 240,28 264,32 288,22"
            fill="none"
            stroke="#38BDF8"
            strokeWidth="2.4"
            strokeLinecap="round"
          />
          <circle cx="288" cy="22" r="3" fill="#34D399" />
          {/* Modern Desk + Dual Monitors */}
          <rect x="160" y="70" width="144" height="28" rx="4" fill="#334155" stroke={INK} strokeWidth="1.8" />
          <rect x="180" y="50" width="34" height="20" rx="2.5" fill="#0F172A" stroke="#7E96B0" strokeWidth="1.5" />
          <rect x="220" y="50" width="34" height="20" rx="2.5" fill="#0F172A" stroke="#C8AE7D" strokeWidth="1.5" />
          <rect x="264" y="60" width="26" height="10" rx="1.5" fill="#E2E8F0" stroke={INK} strokeWidth="1.2" />
        </g>
      );

    case 'grand_hotel':
      return (
        <g>
          <rect x="-240" y="0" width="800" height="104" fill="#24222D" />
          <rect x="-240" y="78" width="800" height="26" fill="#1A1922" />
          {/* Grand Chandelier */}
          <line x1="160" y1="0" x2="160" y2="14" stroke="#C8AE7D" strokeWidth="2" />
          <path d="M132 16 Q160 32 188 16" fill="none" stroke="#C8AE7D" strokeWidth="2" />
          <circle cx="136" cy="18" r="3" fill="#FDE68A" />
          <circle cx="160" cy="24" r="3.5" fill="#FDE68A" />
          <circle cx="184" cy="18" r="3" fill="#FDE68A" />
          {/* Key Rack Wall */}
          <rect x="24" y="18" width="94" height="44" rx="5" fill="#181F29" stroke="#C8AE7D" strokeWidth="1.5" />
          {[36, 54, 72, 90, 106].map((x) => (
            <g key={x}>
              <circle cx={x} cy="32" r="3.5" fill="#C8AE7D" />
              <circle cx={x} cy="48" r="3.5" fill="#7E96B0" />
            </g>
          ))}
          {/* Reception Desk & Brass Bell */}
          <rect x="132" y="64" width="166" height="32" rx="6" fill="#4C3B31" stroke={INK} strokeWidth="2" />
          <rect x="126" y="60" width="178" height="8" rx="3" fill="#C8AE7D" stroke={INK} strokeWidth="1.8" />
          <path d="M196 60 A10 8 0 0 1 216 60 Z" fill="#FBBF24" stroke={INK} strokeWidth="1.4" />
          {/* Luggage Trolley */}
          <rect x="44" y="62" width="32" height="24" rx="4" fill="#B86B5E" stroke={INK} strokeWidth="1.6" />
          <path d="M36 90 L86 90 M42 90 L42 52 Q61 42 80 52 L80 90" fill="none" stroke="#C8AE7D" strokeWidth="2" />
        </g>
      );

    case 'logistics_factory':
      return (
        <g>
          <rect x="-240" y="0" width="800" height="104" fill="#1D2530" />
          <rect x="-240" y="78" width="800" height="26" fill="#161D26" />
          {/* Steel Trusses */}
          <line x1="0" y1="16" x2="320" y2="16" stroke="#334155" strokeWidth="3" />
          <polyline points="10,16 40,4 70,16 100,4 130,16 160,4 190,16 220,4 250,16 280,4 310,16" fill="none" stroke="#475569" strokeWidth="1.6" />
          {/* Conveyor Belt & Crates */}
          <rect x="18" y="66" width="194" height="12" rx="6" fill="#334155" stroke={INK} strokeWidth="1.8" />
          {[32, 64, 96, 128, 160, 192].map((cx) => (
            <circle key={cx} cx={cx} cy="72" r="3.5" fill="#94A3B8" />
          ))}
          <rect x="38" y="42" width="28" height="24" rx="3" fill="#C49A6C" stroke={INK} strokeWidth="1.6" />
          <rect x="108" y="42" width="28" height="24" rx="3" fill="#B08456" stroke={INK} strokeWidth="1.6" />
          <rect x="164" y="46" width="24" height="20" rx="3" fill="#D99B4E" stroke={INK} strokeWidth="1.6" />
          {/* Mini Forklift / Control Panel */}
          <rect x="234" y="44" width="66" height="44" rx="6" fill="#F59E0B" stroke={INK} strokeWidth="1.8" />
          <rect x="244" y="52" width="28" height="18" rx="2" fill="#181F29" />
          <circle cx="248" cy="88" r="8" fill="#1E293B" stroke="#94A3B8" strokeWidth="2" />
          <circle cx="286" cy="88" r="8" fill="#1E293B" stroke="#94A3B8" strokeWidth="2" />
        </g>
      );
  }
}

export function JobWorkplaceScene2D({ job, className = '' }: JobWorkplaceScene2DProps) {
  const variant = resolveJobSceneVariant(job);
  return (
    <div
      data-testid={`job-scene-${job.id}`}
      data-scene-variant={variant}
      className={`relative overflow-hidden rounded-[14px] border border-[#334155] bg-[#181F29] ${className}`}
    >
      <svg
        viewBox="0 0 320 104"
        preserveAspectRatio="xMidYMid meet"
        className="block h-full w-full"
        role="img"
        aria-label={`${job.workplaceName} çalışma ortamı`}
      >
        {renderJobInteriorArt(variant)}
      </svg>
    </div>
  );
}

/* ============================================================================
   2. BUSINESS & REAL ESTATE PROPERTY 2D SCENE (Exterior & Interior Cutaway)
   ============================================================================ */

interface BusinessPropertyScene2DProps {
  typeOrKind: string;
  label?: string;
  viewMode?: 'exterior' | 'interior' | 'split';
  className?: string;
}

function renderPropertyBuilding(key: BusinessVisualKey, accent: string, roof: string, wall: string) {
  switch (key) {
    case 'cafe':
    case 'restaurant':
    case 'shop_rental':
      return (
        <g>
          {/* Sidewalk */}
          <rect x="0" y="92" width="280" height="20" fill="#232D3B" />
          {/* Building Body */}
          <rect x="48" y="24" width="184" height="70" rx="6" fill={wall} stroke={INK} strokeWidth="2" />
          {/* Roof Sign */}
          <rect x="68" y="14" width="144" height="16" rx="4" fill="#181F29" stroke={accent} strokeWidth="1.6" />
          <rect x="82" y="20" width="116" height="4" rx="2" fill={accent} opacity="0.8" />
          {/* Awning */}
          {[0, 1, 2, 3, 4, 5].map((i) => (
            <path
              key={i}
              d={`M ${50 + i * 30} 34 L ${80 + i * 30} 34 L ${76 + i * 30} 48 Q ${65 + i * 30} 52 ${54 + i * 30} 48 Z`}
              fill={i % 2 === 0 ? accent : '#181F29'}
              stroke={INK}
              strokeWidth="1.4"
            />
          ))}
          {/* Illuminated Interior Display Window */}
          <rect x="62" y="54" width="84" height="32" rx="3" fill="#172334" stroke={INK} strokeWidth="1.6" />
          {/* Warm interior glow props */}
          <rect x="70" y="72" width="68" height="12" rx="2" fill="#8C6245" />
          <circle cx="84" cy="64" r="4" fill="#C8AE7D" />
          <circle cx="104" cy="64" r="4" fill="#7A9E7E" />
          {/* Entrance Door */}
          <rect x="160" y="54" width="38" height="40" rx="3" fill="#1D2B3E" stroke={INK} strokeWidth="1.6" />
          <circle cx="192" cy="75" r="2.2" fill={accent} />
          {/* Plant Pot */}
          <rect x="206" y="78" width="14" height="14" rx="2" fill="#8B5A3C" stroke={INK} strokeWidth="1.4" />
          <circle cx="213" cy="71" r="9" fill="#5D8767" stroke={INK} strokeWidth="1.4" />
        </g>
      );

    case 'supermarket':
      return (
        <g>
          <rect x="0" y="92" width="280" height="20" fill="#232D3B" />
          <rect x="30" y="24" width="220" height="70" rx="6" fill={wall} stroke={INK} strokeWidth="2" />
          <rect x="30" y="22" width="220" height="16" rx="4" fill={roof} stroke={INK} strokeWidth="1.8" />
          <rect x="94" y="26" width="92" height="8" rx="3" fill={accent} />
          {/* Wide glass doors & visible aisles */}
          <rect x="44" y="46" width="110" height="44" rx="3" fill="#172434" stroke={INK} strokeWidth="1.6" />
          <rect x="52" y="58" width="22" height="24" rx="2" fill="#34D399" opacity="0.55" />
          <rect x="82" y="58" width="22" height="24" rx="2" fill="#C8AE7D" opacity="0.55" />
          <rect x="112" y="58" width="32" height="24" rx="2" fill="#E07A5F" opacity="0.55" />
          <rect x="168" y="52" width="66" height="40" rx="3" fill="#1E3046" stroke={INK} strokeWidth="1.6" />
          <line x1="201" y1="52" x2="201" y2="92" stroke="#64748B" strokeWidth="1.8" />
        </g>
      );

    case 'gaming':
      return (
        <g>
          <rect x="0" y="92" width="280" height="20" fill="#1E2436" />
          <rect x="42" y="22" width="196" height="72" rx="6" fill={wall} stroke={INK} strokeWidth="2" />
          {/* Neon strip sign */}
          <rect x="58" y="14" width="164" height="16" rx="5" fill="#141827" stroke={accent} strokeWidth="1.8" />
          <line x1="74" y1="22" x2="206" y2="22" stroke="#38BDF8" strokeWidth="3" strokeLinecap="round" />
          {/* Visible RGB PC desks inside */}
          <rect x="56" y="42" width="168" height="42" rx="4" fill="#121828" stroke="#4F46E5" strokeWidth="1.5" />
          {[70, 108, 146, 184].map((mx) => (
            <g key={mx}>
              <rect x={mx} y="54" width="24" height="16" rx="2" fill="#1E293B" stroke="#38BDF8" strokeWidth="1.4" />
              <rect x={mx - 2} y="72" width="28" height="5" rx="1" fill="#8B5CF6" />
            </g>
          ))}
        </g>
      );

    case 'parking':
      return (
        <g>
          <rect x="0" y="92" width="280" height="20" fill="#1F2937" />
          <rect x="34" y="20" width="212" height="74" rx="5" fill={wall} stroke={INK} strokeWidth="2" />
          {/* Multi-level parking decks */}
          <line x1="36" y1="44" x2="244" y2="44" stroke="#64748B" strokeWidth="3" />
          <line x1="36" y1="68" x2="244" y2="68" stroke="#64748B" strokeWidth="3" />
          {/* P Sign */}
          <rect x="44" y="10" width="28" height="28" rx="6" fill="#2563EB" stroke={INK} strokeWidth="1.8" />
          <text x="58" y="30" textAnchor="middle" fill="#FFFFFF" fontSize="16" fontWeight="900">
            P
          </text>
          {/* Cars inside decks */}
          <rect x="92" y="32" width="32" height="10" rx="3" fill="#C8AE7D" stroke={INK} strokeWidth="1.2" />
          <rect x="148" y="32" width="32" height="10" rx="3" fill="#7A9E7E" stroke={INK} strokeWidth="1.2" />
          <rect x="86" y="56" width="34" height="10" rx="3" fill="#38BDF8" stroke={INK} strokeWidth="1.2" />
          {/* Entry Barrier */}
          <rect x="184" y="78" width="12" height="16" fill="#F59E0B" stroke={INK} strokeWidth="1.4" />
          <line x1="196" y1="82" x2="236" y2="74" stroke="#E07A5F" strokeWidth="3" strokeLinecap="round" />
        </g>
      );

    case 'hotel':
    case 'apartment_rental':
    case 'office_rental':
    case 'mall':
      return (
        <g>
          <rect x="0" y="92" width="280" height="20" fill="#202B3A" />
          {/* Main Tower */}
          <rect x="54" y="12" width="172" height="82" rx="6" fill={wall} stroke={INK} strokeWidth="2" />
          <rect x="54" y="12" width="172" height="12" rx="4" fill={roof} stroke={INK} strokeWidth="1.8" />
          {/* Window Grid */}
          {[32, 50, 68].map((wy) =>
            [68, 96, 124, 152, 180].map((wx, idx) => (
              <rect
                key={`${wx}-${wy}`}
                x={wx}
                y={wy}
                width="20"
                height="12"
                rx="2"
                fill={(wx + wy) % 3 === 0 ? accent : '#192638'}
                fillOpacity={(wx + wy) % 3 === 0 ? 0.55 : 1}
                stroke={INK}
                strokeWidth="1.2"
              />
            ))
          )}
          {/* Grand Entrance Canopy */}
          <rect x="114" y="80" width="52" height="14" rx="2" fill="#181F29" stroke={accent} strokeWidth="1.6" />
          <circle cx="140" cy="87" r="3" fill={accent} />
        </g>
      );

    case 'factory':
    case 'energy':
      return (
        <g>
          <rect x="0" y="92" width="280" height="20" fill="#1E2530" />
          {/* Smokestacks or Turbines */}
          <rect x="56" y="14" width="16" height="44" rx="2" fill="#475569" stroke={INK} strokeWidth="1.6" />
          <rect x="82" y="20" width="14" height="38" rx="2" fill="#475569" stroke={INK} strokeWidth="1.6" />
          <circle cx="64" cy="10" r="5" fill="#94A3B8" opacity="0.45" />
          <circle cx="72" cy="6" r="4" fill="#94A3B8" opacity="0.3" />
          {/* Sawtooth Factory Roof */}
          <polygon
            points="44,54 88,36 88,54 132,36 132,54 176,36 176,54 226,36 226,54 238,54 238,94 44,94"
            fill={wall}
            stroke={INK}
            strokeWidth="2"
          />
          {/* Loading Bay */}
          <rect x="64" y="64" width="52" height="30" rx="3" fill="#141C27" stroke={accent} strokeWidth="1.6" />
          <line x1="66" y1="72" x2="114" y2="72" stroke="#475569" strokeWidth="1.5" />
          <line x1="66" y1="80" x2="114" y2="80" stroke="#475569" strokeWidth="1.5" />
          {/* Solar / Power Indicator */}
          <rect x="138" y="62" width="80" height="22" rx="4" fill="#181F29" stroke={accent} strokeWidth="1.5" />
          <path d="M174 66 L168 74 L175 74 L172 80 L184 72 L177 72 Z" fill={accent} />
        </g>
      );

    case 'land_plot':
      return (
        <g>
          <rect x="0" y="70" width="280" height="42" fill="#263A2E" />
          <polygon points="36,96 76,66 224,66 248,96" fill="#36533D" stroke="#A3E635" strokeWidth="1.8" strokeDasharray="6 4" />
          <rect x="122" y="42" width="44" height="24" rx="4" fill="#181F29" stroke="#C8AE7D" strokeWidth="1.6" />
          <text x="144" y="57" textAnchor="middle" fill="#C8AE7D" fontSize="9" fontWeight="800">
            İMARLI
          </text>
          <line x1="144" y1="66" x2="144" y2="82" stroke="#C8AE7D" strokeWidth="2.5" />
        </g>
      );
  }
}

export function BusinessPropertyScene2D({
  typeOrKind,
  label,
  viewMode = 'exterior',
  className = '',
}: BusinessPropertyScene2DProps) {
  const spec = resolveBusinessVisualSpec(typeOrKind);

  return (
    <div
      data-testid={`property-scene-${spec.key}`}
      className={`relative overflow-hidden rounded-[14px] border border-[#334155] bg-[#181F29] ${className}`}
    >
      <svg
        viewBox="0 0 280 112"
        preserveAspectRatio="xMidYMid meet"
        className="block h-full w-full"
        role="img"
        aria-label={label || spec.label}
      >
        <defs>
          <linearGradient id={`propBg-${spec.key}`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#17202E" />
            <stop offset="100%" stopColor="#232E3F" />
          </linearGradient>
        </defs>
        <rect x="-240" y="0" width="760" height="112" fill={`url(#propBg-${spec.key})`} />
        <rect x="-240" y="92" width="760" height="20" fill="#1B2433" />
        {renderPropertyBuilding(spec.key, spec.accent, spec.roofColor, spec.wallColor)}
      </svg>

      <div className="pointer-events-none absolute right-2 top-2 rounded-md border border-[#334155]/90 bg-[#181F29]/90 px-2 py-0.5 text-[9.5px] font-bold text-slate-200">
        {viewMode === 'interior' ? 'İç Mekan' : label || spec.label}
      </div>
    </div>
  );
}
