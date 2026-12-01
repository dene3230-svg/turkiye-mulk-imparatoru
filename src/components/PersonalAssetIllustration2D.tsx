import type { PersonalAssetDef } from '../types/game';

interface PersonalAssetIllustration2DProps {
  asset: PersonalAssetDef;
  owned?: boolean;
  className?: string;
}

/**
 * Procedural 2D Vector Showroom Artwork for all 15 Personal Assets.
 * Zero external images — crisp vector silhouettes, metallic gradients, water/sky backdrops.
 */
export function PersonalAssetIllustration2D({
  asset,
  owned = false,
  className = '',
}: PersonalAssetIllustration2DProps) {
  const uid = `asset-svg-${asset.id}`;
  const accent = asset.accentColor || '#C8AE7D';

  const renderArtwork = () => {
    switch (asset.illustrationKey) {
      /* ================================================================
         1. SAAT & AKSESUAR
         ================================================================ */
      case 'watch_tourbillon':
        return (
          <>
            <defs>
              <linearGradient id={`${uid}-bg`} x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor="#1B2230" />
                <stop offset="100%" stopColor="#10151F" />
              </linearGradient>
              <linearGradient id={`${uid}-gold`} x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor="#FDE68A" />
                <stop offset="50%" stopColor="#C8AE7D" />
                <stop offset="100%" stopColor="#855E2B" />
              </linearGradient>
            </defs>
            <rect width="280" height="120" fill={`url(#${uid}-bg)`} />
            <circle cx="140" cy="60" r="54" fill={accent} opacity="0.08" />
            {/* Leather Strap */}
            <path d="M120 4 L160 4 L156 32 L124 32 Z" fill="#2A1D17" stroke="#5C4033" strokeWidth="1.2" />
            <path d="M124 88 L156 88 L160 116 L120 116 Z" fill="#2A1D17" stroke="#5C4033" strokeWidth="1.2" />
            <line x1="127" y1="10" x2="127" y2="28" stroke="#C8AE7D" strokeWidth="0.9" strokeDasharray="3 2" opacity="0.7" />
            <line x1="153" y1="10" x2="153" y2="28" stroke="#C8AE7D" strokeWidth="0.9" strokeDasharray="3 2" opacity="0.7" />
            <line x1="127" y1="92" x2="127" y2="110" stroke="#C8AE7D" strokeWidth="0.9" strokeDasharray="3 2" opacity="0.7" />
            <line x1="153" y1="92" x2="153" y2="110" stroke="#C8AE7D" strokeWidth="0.9" strokeDasharray="3 2" opacity="0.7" />
            {/* Crown */}
            <rect x="176" y="55" width="7" height="10" rx="2" fill={`url(#${uid}-gold)`} />
            {/* Case & Bezel */}
            <circle cx="140" cy="60" r="36" fill={`url(#${uid}-gold)`} />
            <circle cx="140" cy="60" r="30" fill="#0F172A" stroke="#FDE68A" strokeWidth="0.9" />
            {/* Hour markers */}
            {[0, 30, 60, 90, 120, 150, 180, 210, 240, 270, 300, 330].map((deg) => {
              const rad = (deg * Math.PI) / 180;
              const x1 = 140 + Math.cos(rad) * 23;
              const y1 = 60 + Math.sin(rad) * 23;
              const x2 = 140 + Math.cos(rad) * 27;
              const y2 = 60 + Math.sin(rad) * 27;
              return (
                <line
                  key={deg}
                  x1={x1}
                  y1={y1}
                  x2={x2}
                  y2={y2}
                  stroke={deg % 90 === 0 ? '#FDE68A' : '#94A3B8'}
                  strokeWidth={deg % 90 === 0 ? 1.8 : 1}
                />
              );
            })}
            {/* Tourbillon Open Heart */}
            <circle cx="140" cy="74" r="7" fill="#1E293B" stroke="#C8AE7D" strokeWidth="1" />
            <circle cx="140" cy="74" r="3" fill="none" stroke="#F59E0B" strokeWidth="1" strokeDasharray="2 1" />
            {/* Hands */}
            <line x1="140" y1="60" x2="140" y2="41" stroke="#F8FAFC" strokeWidth="2.2" strokeLinecap="round" />
            <line x1="140" y1="60" x2="156" y2="54" stroke="#FDE68A" strokeWidth="1.6" strokeLinecap="round" />
            <circle cx="140" cy="60" r="2.6" fill="#FDE68A" />
            {/* Subtle Glass Reflection */}
            <path d="M118 46 Q135 32 162 44" fill="none" stroke="#FFFFFF" strokeWidth="1.6" opacity="0.22" />
          </>
        );

      /* ================================================================
         2. LÜKS ARAÇLAR (SEDAN, ZIRHLI SUV, GT SPYDER, W16 HYPERCAR)
         ================================================================ */
      case 'sedan_executive':
        return (
          <>
            <defs>
              <linearGradient id={`${uid}-bg`} x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#162235" />
                <stop offset="68%" stopColor="#1E293B" />
                <stop offset="100%" stopColor="#0F172A" />
              </linearGradient>
              <linearGradient id={`${uid}-body`} x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor="#64748B" />
                <stop offset="45%" stopColor="#334155" />
                <stop offset="100%" stopColor="#0F172A" />
              </linearGradient>
            </defs>
            <rect width="280" height="120" fill={`url(#${uid}-bg)`} />
            {/* Showroom Floor Glow */}
            <ellipse cx="140" cy="96" rx="108" ry="9" fill="#38BDF8" opacity="0.14" />
            <line x1="18" y1="95" x2="262" y2="95" stroke="#334155" strokeWidth="1" />
            {/* Executive Long-Wheelbase Sedan Silhouette */}
            <path
              d="M34 84 L40 67 L78 63 L112 45 L178 45 L210 62 L244 67 L248 84 Z"
              fill={`url(#${uid}-body)`}
              stroke="#94A3B8"
              strokeWidth="1.2"
            />
            {/* Cabin Glass */}
            <path d="M88 62 L116 49 L172 49 L198 62 Z" fill="#0B1220" stroke="#38BDF8" strokeWidth="0.9" />
            <line x1="145" y1="49" x2="145" y2="62" stroke="#475569" strokeWidth="2" />
            {/* Chrome Shoulder Trim */}
            <line x1="48" y1="71" x2="236" y2="71" stroke="#CBD5E1" strokeWidth="1" opacity="0.7" />
            {/* Headlight & Taillight */}
            <path d="M234 69 L246 70 L244 75 L232 74 Z" fill="#BAE6FD" />
            <path d="M36 70 L48 70 L48 75 L35 75 Z" fill="#F43F5E" />
            {/* Alloy Wheels */}
            {[82, 200].map((cx) => (
              <g key={cx}>
                <circle cx={cx} cy="85" r="14" fill="#0B1120" stroke="#334155" strokeWidth="2" />
                <circle cx={cx} cy="85" r="8.5" fill="#1E293B" stroke="#CBD5E1" strokeWidth="1.2" />
                <circle cx={cx} cy="85" r="3" fill="#38BDF8" />
              </g>
            ))}
          </>
        );

      case 'suv_armored':
        return (
          <>
            <defs>
              <linearGradient id={`${uid}-bg`} x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#1B2432" />
                <stop offset="100%" stopColor="#0E141E" />
              </linearGradient>
              <linearGradient id={`${uid}-body`} x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor="#475569" />
                <stop offset="55%" stopColor="#1E293B" />
                <stop offset="100%" stopColor="#0F172A" />
              </linearGradient>
            </defs>
            <rect width="280" height="120" fill={`url(#${uid}-bg)`} />
            <ellipse cx="140" cy="98" rx="104" ry="8" fill="#94A3B8" opacity="0.14" />
            {/* Muscular Armored SUV Silhouette */}
            <path
              d="M42 84 L46 46 L56 38 L178 38 L204 56 L236 60 L240 84 Z"
              fill={`url(#${uid}-body)`}
              stroke="#94A3B8"
              strokeWidth="1.3"
            />
            {/* Roof Rack */}
            <line x1="62" y1="35" x2="174" y2="35" stroke="#CBD5E1" strokeWidth="1.6" />
            {/* Armored Tinted Windows */}
            <rect x="54" y="44" width="38" height="15" rx="2" fill="#090F1A" stroke="#64748B" strokeWidth="0.9" />
            <rect x="98" y="44" width="36" height="15" rx="2" fill="#090F1A" stroke="#64748B" strokeWidth="0.9" />
            <path d="M140 44 L174 44 L194 59 L140 59 Z" fill="#090F1A" stroke="#64748B" strokeWidth="0.9" />
            {/* Armored Skid Plate & Bumper */}
            <rect x="40" y="79" width="202" height="6" rx="2" fill="#0B1120" />
            <rect x="230" y="63" width="10" height="7" rx="1.5" fill="#FDE68A" />
            <rect x="42" y="63" width="6" height="10" rx="1" fill="#F43F5E" />
            {/* Heavy Duty Wheels */}
            {[84, 198].map((cx) => (
              <g key={cx}>
                <circle cx={cx} cy="85" r="16" fill="#090D16" stroke="#475569" strokeWidth="2.4" />
                <circle cx={cx} cy="85" r="9.5" fill="#1E293B" stroke="#CBD5E1" strokeWidth="1.4" />
                <circle cx={cx} cy="85" r="3" fill="#C8AE7D" />
              </g>
            ))}
          </>
        );

      case 'supercar_gt':
        return (
          <>
            <defs>
              <linearGradient id={`${uid}-bg`} x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor="#261724" />
                <stop offset="100%" stopColor="#121822" />
              </linearGradient>
              <linearGradient id={`${uid}-red`} x1="0" y1="0" x2="1" y2="0.8">
                <stop offset="0%" stopColor="#FB7185" />
                <stop offset="48%" stopColor="#E11D48" />
                <stop offset="100%" stopColor="#881337" />
              </linearGradient>
            </defs>
            <rect width="280" height="120" fill={`url(#${uid}-bg)`} />
            <ellipse cx="140" cy="96" rx="112" ry="8" fill="#F43F5E" opacity="0.16" />
            {/* Low-Slung GT Spyder Body */}
            <path
              d="M32 84 L42 66 L76 62 L114 48 L156 50 L194 62 L244 70 L250 84 Z"
              fill={`url(#${uid}-red)`}
              stroke="#FDA4AF"
              strokeWidth="1.1"
            />
            {/* Spyder Open Cockpit & Windshield */}
            <path d="M108 61 L128 49 L154 51 L176 61 Z" fill="#0F172A" stroke="#CBD5E1" strokeWidth="1" />
            {/* Side Air Intake */}
            <path d="M90 70 L122 68 L114 78 L86 78 Z" fill="#0F172A" opacity="0.85" />
            {/* Rear Spoiler */}
            <path d="M36 65 L48 56 L58 58 L46 66 Z" fill="#0F172A" stroke="#FB7185" strokeWidth="0.9" />
            {/* Sharp LED Headlight */}
            <path d="M226 70 L246 73 L238 77 L222 74 Z" fill="#FEF08A" />
            {/* Sport Forged Wheels */}
            {[82, 200].map((cx) => (
              <g key={cx}>
                <circle cx={cx} cy="85" r="14.5" fill="#090D16" stroke="#334155" strokeWidth="2" />
                <circle cx={cx} cy="85" r="9" fill="#1E293B" stroke="#F8FAFC" strokeWidth="1.2" />
                <circle cx={cx} cy="85" r="3" fill="#F43F5E" />
              </g>
            ))}
          </>
        );

      case 'hypercar_w16':
        return (
          <>
            <defs>
              <linearGradient id={`${uid}-bg`} x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor="#231D15" />
                <stop offset="100%" stopColor="#0E131D" />
              </linearGradient>
              <linearGradient id={`${uid}-gold`} x1="0" y1="0" x2="1" y2="0.6">
                <stop offset="0%" stopColor="#FDE68A" />
                <stop offset="45%" stopColor="#D97706" />
                <stop offset="100%" stopColor="#1E293B" />
              </linearGradient>
            </defs>
            <rect width="280" height="120" fill={`url(#${uid}-bg)`} />
            <ellipse cx="140" cy="96" rx="116" ry="8" fill="#F59E0B" opacity="0.18" />
            {/* Active Aero Wing */}
            <path d="M30 57 L60 59 L56 64 L32 62 Z" fill="#F59E0B" />
            {/* Hypercar Teardrop Carbon Silhouette */}
            <path
              d="M28 84 L40 65 L86 58 L124 44 L172 46 L210 62 L248 70 L254 84 Z"
              fill={`url(#${uid}-gold)`}
              stroke="#FDE68A"
              strokeWidth="1.1"
            />
            {/* Signature C-Curve Intake */}
            <path d="M126 52 C142 52 146 80 124 81" fill="none" stroke="#FEF3C7" strokeWidth="2.4" />
            {/* Teardrop Glass Canopy */}
            <path d="M116 58 L136 47 L174 49 L196 61 Z" fill="#090D16" stroke="#FBBF24" strokeWidth="0.9" />
            {/* Laser Headlight */}
            <path d="M230 71 L250 74 L242 78 L226 75 Z" fill="#E0F2FE" />
            {/* Carbon Center-Lock Wheels */}
            {[82, 202].map((cx) => (
              <g key={cx}>
                <circle cx={cx} cy="85" r="15" fill="#090D16" stroke="#F59E0B" strokeWidth="1.6" />
                <circle cx={cx} cy="85" r="9" fill="#181F29" stroke="#FDE68A" strokeWidth="1.2" />
                <circle cx={cx} cy="85" r="3" fill="#F59E0B" />
              </g>
            ))}
          </>
        );

      /* ================================================================
         3. DENİZ TAŞITLARI (SPORT CRUISER, KATAMARAN, 38M YAT, 72M SÜPERYAT)
         ================================================================ */
      case 'boat_cruiser':
        return (
          <>
            <defs>
              <linearGradient id={`${uid}-sky`} x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#0C2A45" />
                <stop offset="65%" stopColor="#164E63" />
                <stop offset="100%" stopColor="#0E7490" />
              </linearGradient>
            </defs>
            <rect width="280" height="82" fill={`url(#${uid}-sky)`} />
            <rect y="82" width="280" height="38" fill="#0B3B59" />
            <path d="M24 92 Q80 87 140 92 T256 92" fill="none" stroke="#67E8F9" strokeWidth="1.2" opacity="0.5" />
            {/* Sleek Sport Cruiser Hull */}
            <path d="M46 84 L224 84 L244 68 L60 72 Z" fill="#F8FAFC" stroke="#94A3B8" strokeWidth="1" />
            <path d="M52 79 L232 76 L236 72 L56 76 Z" fill="#22D3EE" />
            {/* Aerodynamic Windshield & Hardtop */}
            <path d="M98 71 L130 56 L174 58 L194 70 Z" fill="#0F172A" stroke="#67E8F9" strokeWidth="1" />
            <path d="M88 58 L156 54 L146 62 L96 63 Z" fill="#CBD5E1" />
            {/* Wake Foam */}
            <path d="M18 88 L50 85 L44 92 Z" fill="#E0F2FE" opacity="0.7" />
          </>
        );

      case 'catamaran_sail':
        return (
          <>
            <defs>
              <linearGradient id={`${uid}-sky`} x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#0F2A3F" />
                <stop offset="70%" stopColor="#134E4A" />
                <stop offset="100%" stopColor="#0F766E" />
              </linearGradient>
            </defs>
            <rect width="280" height="86" fill={`url(#${uid}-sky)`} />
            <rect y="86" width="280" height="34" fill="#0B3B49" />
            {/* Mast & Tall Racing Sails */}
            <line x1="146" y1="14" x2="146" y2="76" stroke="#E2E8F0" strokeWidth="2.2" />
            <path d="M148 16 Q198 42 204 72 L148 72 Z" fill="#F8FAFC" opacity="0.95" />
            <path d="M144 20 Q106 46 88 72 L144 72 Z" fill="#A7F3D0" opacity="0.88" />
            {/* Twin Catamaran Hulls & Bridge Deck */}
            <path d="M56 88 L224 88 L234 78 L66 78 Z" fill="#F1F5F9" stroke="#64748B" strokeWidth="1" />
            <rect x="94" y="70" width="96" height="10" rx="3" fill="#0F172A" stroke="#10B981" strokeWidth="1" />
            <line x1="60" y1="84" x2="226" y2="84" stroke="#10B981" strokeWidth="2" />
            <path d="M36 96 L246 96" stroke="#6EE7B7" strokeWidth="1" opacity="0.45" />
          </>
        );

      case 'motoryacht_38':
        return (
          <>
            <defs>
              <linearGradient id={`${uid}-sky`} x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#0F1E3A" />
                <stop offset="70%" stopColor="#1D4ED8" />
                <stop offset="100%" stopColor="#38BDF8" />
              </linearGradient>
            </defs>
            <rect width="280" height="82" fill={`url(#${uid}-sky)`} />
            <rect y="82" width="280" height="38" fill="#0C2D52" />
            {/* Tri-Deck 38M Motoryacht */}
            <path d="M34 84 L232 84 L252 66 L44 68 Z" fill="#F8FAFC" stroke="#94A3B8" strokeWidth="1" />
            <path d="M40 78 L238 75 L242 71 L42 74 Z" fill="#1E293B" />
            {/* Main Deck Cabin */}
            <path d="M68 68 L210 66 L194 52 L82 54 Z" fill="#E2E8F0" />
            <path d="M88 63 L194 61 L186 55 L94 56 Z" fill="#0F172A" stroke="#38BDF8" strokeWidth="0.8" />
            {/* Upper Flybridge Deck */}
            <path d="M104 52 L176 51 L166 40 L114 41 Z" fill="#F8FAFC" />
            <rect x="122" y="43" width="38" height="6" rx="2" fill="#0F172A" />
            {/* Radar Arch */}
            <path d="M128 40 L138 30 L152 30" fill="none" stroke="#CBD5E1" strokeWidth="2" />
            <circle cx="152" cy="29" r="3" fill="#F8FAFC" />
            {/* Sea Reflection */}
            <path d="M42 93 L238 93" stroke="#7DD3FC" strokeWidth="1.2" opacity="0.55" />
          </>
        );

      case 'superyacht_72':
        return (
          <>
            <defs>
              <linearGradient id={`${uid}-sky`} x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#1B1936" />
                <stop offset="65%" stopColor="#4338CA" />
                <stop offset="100%" stopColor="#D97706" />
              </linearGradient>
            </defs>
            <rect width="280" height="82" fill={`url(#${uid}-sky)`} />
            <circle cx="232" cy="40" r="14" fill="#FDE68A" opacity="0.6" />
            <rect y="82" width="280" height="38" fill="#0B1F3A" />
            {/* 72M Megayacht Hull */}
            <path d="M20 84 L244 84 L264 62 L26 68 Z" fill="#0F172A" stroke="#C8AE7D" strokeWidth="1.1" />
            <line x1="26" y1="74" x2="254" y2="70" stroke="#C8AE7D" strokeWidth="1.8" />
            {/* Deck 1, 2, 3 Tiered Superstructure */}
            <path d="M48 67 L224 63 L210 51 L62 54 Z" fill="#F8FAFC" />
            <path d="M74 53 L198 50 L186 39 L86 41 Z" fill="#E2E8F0" />
            <path d="M104 40 L170 38 L162 29 L114 30 Z" fill="#F8FAFC" />
            {/* Illuminated Panoramic Deck Glass */}
            <rect x="68" y="57" width="136" height="5" rx="1.5" fill="#1E293B" stroke="#FDE68A" strokeWidth="0.6" />
            <rect x="92" y="43" width="90" height="5" rx="1.5" fill="#1E293B" stroke="#38BDF8" strokeWidth="0.6" />
            {/* Foredeck Helipad Circle */}
            <ellipse cx="232" cy="61" rx="12" ry="3" fill="#334155" stroke="#FDE68A" strokeWidth="0.9" />
            {/* Mast */}
            <line x1="138" y1="16" x2="138" y2="30" stroke="#FDE68A" strokeWidth="1.8" />
            <path d="M36 94 L244 94" stroke="#FDE68A" strokeWidth="1.2" opacity="0.45" />
          </>
        );

      /* ================================================================
         4. HAVA ARAÇLARI (HELİKOPTER, LIGHT JET, G650 İŞ JETİ, VIP AIRLINER)
         ================================================================ */
      case 'heli_vip':
        return (
          <>
            <defs>
              <linearGradient id={`${uid}-sky`} x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor="#1E1B4B" />
                <stop offset="100%" stopColor="#0F172A" />
              </linearGradient>
            </defs>
            <rect width="280" height="120" fill={`url(#${uid}-sky)`} />
            <ellipse cx="70" cy="34" rx="34" ry="8" fill="#A78BFA" opacity="0.12" />
            <ellipse cx="220" cy="86" rx="44" ry="10" fill="#38BDF8" opacity="0.1" />
            {/* Main Rotor Blades */}
            <line x1="68" y1="32" x2="232" y2="32" stroke="#E2E8F0" strokeWidth="2.8" strokeLinecap="round" />
            <line x1="148" y1="32" x2="148" y2="46" stroke="#94A3B8" strokeWidth="3.2" />
            {/* Tail Boom & Fenestron Rotor */}
            <path d="M110 58 L46 56 L38 42 L48 42 L56 52 L114 52 Z" fill="#334155" stroke="#A78BFA" strokeWidth="1" />
            <circle cx="44" cy="52" r="7" fill="#0F172A" stroke="#C4B5FD" strokeWidth="1.4" />
            {/* Sleek Fuselage */}
            <path
              d="M104 64 C104 46 138 44 174 48 C202 52 220 62 222 72 C216 80 186 82 142 82 C116 82 104 75 104 64 Z"
              fill="#1E293B"
              stroke="#C4B5FD"
              strokeWidth="1.3"
            />
            {/* VIP Cockpit & Cabin Windows */}
            <path d="M174 52 C196 54 210 61 214 68 L176 68 Z" fill="#0B1120" stroke="#38BDF8" strokeWidth="1" />
            <rect x="136" y="54" width="32" height="13" rx="3" fill="#0B1120" stroke="#A78BFA" strokeWidth="0.9" />
            {/* Landing Skids */}
            <line x1="126" y1="82" x2="122" y2="93" stroke="#94A3B8" strokeWidth="2.2" />
            <line x1="184" y1="82" x2="188" y2="93" stroke="#94A3B8" strokeWidth="2.2" />
            <path d="M106 93 L206 93 Q214 93 216 88" fill="none" stroke="#CBD5E1" strokeWidth="2.6" strokeLinecap="round" />
          </>
        );

      case 'jet_light':
        return (
          <>
            <defs>
              <linearGradient id={`${uid}-sky`} x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#0C2A4C" />
                <stop offset="100%" stopColor="#164E63" />
              </linearGradient>
            </defs>
            <rect width="280" height="120" fill={`url(#${uid}-sky)`} />
            <ellipse cx="72" cy="88" rx="46" ry="8" fill="#BAE6FD" opacity="0.16" />
            <ellipse cx="210" cy="30" rx="40" ry="7" fill="#BAE6FD" opacity="0.14" />
            {/* Tail Fin */}
            <path d="M56 58 L36 28 L54 28 L82 54 Z" fill="#F8FAFC" stroke="#38BDF8" strokeWidth="1" />
            <path d="M40 31 L56 31 L64 42 L48 42 Z" fill="#38BDF8" />
            {/* Fuselage */}
            <path
              d="M52 60 Q146 50 236 60 Q248 63 238 68 Q154 74 58 68 Z"
              fill="#F8FAFC"
              stroke="#94A3B8"
              strokeWidth="1"
            />
            {/* Stripe & Windows */}
            <path d="M62 64 Q150 58 232 64" fill="none" stroke="#0284C7" strokeWidth="2.2" />
            {[112, 128, 144, 160, 176, 192].map((x) => (
              <rect key={x} x={x} y="56.5" width="7" height="4.5" rx="2" fill="#0F172A" />
            ))}
            <path d="M208 57 L224 58 L220 62 L208 61 Z" fill="#0F172A" />
            {/* Swept Wing & Rear Engine Pod */}
            <path d="M126 65 L98 86 L124 86 L162 66 Z" fill="#CBD5E1" stroke="#64748B" strokeWidth="0.9" />
            <rect x="74" y="54" width="22" height="8" rx="3" fill="#334155" stroke="#94A3B8" strokeWidth="0.9" />
          </>
        );

      case 'jet_business':
        return (
          <>
            <defs>
              <linearGradient id={`${uid}-sky`} x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor="#1A1F36" />
                <stop offset="60%" stopColor="#2D2345" />
                <stop offset="100%" stopColor="#7C2D12" />
              </linearGradient>
            </defs>
            <rect width="280" height="120" fill={`url(#${uid}-sky)`} />
            <ellipse cx="222" cy="84" rx="52" ry="9" fill="#FDE68A" opacity="0.16" />
            {/* T-Tail Long-Range Jet */}
            <path d="M52 56 L30 22 L52 22 L80 52 Z" fill="#F8FAFC" stroke="#F59E0B" strokeWidth="1" />
            <rect x="24" y="20" width="34" height="5" rx="2" fill="#F59E0B" />
            {/* Long-Range Fuselage */}
            <path
              d="M46 58 Q146 46 244 58 Q258 62 246 68 Q154 75 54 67 Z"
              fill="#F8FAFC"
              stroke="#CBD5E1"
              strokeWidth="1"
            />
            {/* Gold Executive Livery */}
            <path d="M56 63 Q150 56 242 63" fill="none" stroke="#D97706" strokeWidth="2.6" />
            {/* Oval Panoramic G650 Windows */}
            {[102, 118, 134, 150, 166, 182, 198].map((x) => (
              <ellipse key={x} cx={x} cy="57" rx="4.2" ry="3" fill="#0F172A" stroke="#FDE68A" strokeWidth="0.6" />
            ))}
            <path d="M214 55 L234 57 L228 62 L214 60 Z" fill="#0F172A" />
            {/* Wide Wing + Winglet */}
            <path d="M128 64 L92 89 L122 89 L168 65 Z" fill="#E2E8F0" stroke="#64748B" strokeWidth="0.9" />
            <path d="M92 89 L84 80 L92 82 Z" fill="#F59E0B" />
            {/* Dual Rear Turbofan */}
            <rect x="68" y="51" width="26" height="9" rx="4" fill="#1E293B" stroke="#F59E0B" strokeWidth="0.9" />
          </>
        );

      case 'jet_airliner':
        return (
          <>
            <defs>
              <linearGradient id={`${uid}-sky`} x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#0F172A" />
                <stop offset="65%" stopColor="#1E293B" />
                <stop offset="100%" stopColor="#854D0E" />
              </linearGradient>
            </defs>
            <rect width="280" height="120" fill={`url(#${uid}-sky)`} />
            {/* Stars */}
            <circle cx="48" cy="20" r="1.2" fill="#FDE68A" />
            <circle cx="194" cy="18" r="1.4" fill="#E0F2FE" />
            <circle cx="242" cy="28" r="1.1" fill="#FDE68A" />
            {/* Presidential BBJ Tall Tail */}
            <path d="M44 54 L22 14 L46 14 L76 50 Z" fill="#0F172A" stroke="#C8AE7D" strokeWidth="1.2" />
            <path d="M30 22 L44 22 L56 42 L42 42 Z" fill="#C8AE7D" opacity="0.85" />
            {/* Widebody VIP Fuselage */}
            <path
              d="M40 54 Q146 40 248 54 Q264 60 250 68 Q154 77 48 66 Z"
              fill="#F8FAFC"
              stroke="#C8AE7D"
              strokeWidth="1.1"
            />
            <path d="M48 62 Q150 56 246 62" fill="none" stroke="#C8AE7D" strokeWidth="3.2" />
            {/* Row of Windows */}
            {[84, 96, 108, 120, 132, 144, 156, 168, 180, 192, 204].map((x) => (
              <rect key={x} x={x} y="53" width="5.5" height="4" rx="1.5" fill="#0F172A" />
            ))}
            <path d="M220 53 L240 56 L236 60 L220 58 Z" fill="#0F172A" />
            {/* Massive Swept Wing & Under-Wing Engines */}
            <path d="M132 64 L88 94 L126 94 L176 66 Z" fill="#CBD5E1" stroke="#475569" strokeWidth="0.9" />
            <rect x="116" y="74" width="26" height="10" rx="4" fill="#1E293B" stroke="#C8AE7D" strokeWidth="1" />
            <rect x="148" y="68" width="22" height="9" rx="3.5" fill="#1E293B" stroke="#C8AE7D" strokeWidth="1" />
          </>
        );

      /* ================================================================
         5. GAYRİMENKUL (BEBEK PENTHOUSE & TARİHİ BOĞAZ YALISI)
         ================================================================ */
      case 'property_penthouse':
        return (
          <>
            <defs>
              <linearGradient id={`${uid}-sky`} x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#0C2A4C" />
                <stop offset="68%" stopColor="#0369A1" />
                <stop offset="100%" stopColor="#FDE68A" />
              </linearGradient>
            </defs>
            <rect width="280" height="84" fill={`url(#${uid}-sky)`} />
            {/* Distant Bridge */}
            <path d="M16 68 Q62 48 110 68" fill="none" stroke="#E2E8F0" strokeWidth="1.2" opacity="0.65" />
            <line x1="42" y1="48" x2="42" y2="74" stroke="#E2E8F0" strokeWidth="1.6" opacity="0.7" />
            <line x1="86" y1="48" x2="86" y2="74" stroke="#E2E8F0" strokeWidth="1.6" opacity="0.7" />
            <rect y="84" width="280" height="36" fill="#0C4A6E" />
            {/* Modern Glass Penthouse Building */}
            <rect x="108" y="22" width="136" height="92" rx="4" fill="#0F172A" stroke="#38BDF8" strokeWidth="1.2" />
            {/* Rooftop Infinity Pool Terrace */}
            <rect x="116" y="28" width="120" height="12" rx="2" fill="#38BDF8" opacity="0.45" />
            {/* Illuminated Panoramic Floors */}
            {[46, 66, 86].map((y) => (
              <g key={y}>
                <rect x="118" y={y} width="54" height="14" rx="2" fill="#1E293B" stroke="#7DD3FC" strokeWidth="0.9" />
                <rect x="178" y={y} width="56" height="14" rx="2" fill="#1E293B" stroke="#FDE68A" strokeWidth="0.9" />
              </g>
            ))}
          </>
        );

      case 'property_mansion':
      default:
        return (
          <>
            <defs>
              <linearGradient id={`${uid}-sky`} x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#1E1B4B" />
                <stop offset="70%" stopColor="#312E81" />
                <stop offset="100%" stopColor="#B45309" />
              </linearGradient>
            </defs>
            <rect width="280" height="82" fill={`url(#${uid}-sky)`} />
            <rect y="82" width="280" height="38" fill="#0B2948" />
            {/* Waterfront Quay & Private Pier */}
            <rect x="18" y="80" width="244" height="8" rx="1.5" fill="#475569" stroke="#C8AE7D" strokeWidth="0.8" />
            {/* Historic Ottoman Waterfront Yalı */}
            <rect x="52" y="42" width="176" height="38" fill="#F1E6D2" stroke="#C8AE7D" strokeWidth="1.2" />
            {/* Sloped Mansion Roof & Center Pediment */}
            <polygon points="44,42 140,22 236,42" fill="#7C2D12" stroke="#C8AE7D" strokeWidth="1" />
            <polygon points="110,42 140,28 170,42" fill="#F1E6D2" stroke="#C8AE7D" strokeWidth="1" />
            {/* Warm Illuminated Arched Windows */}
            {[64, 86, 108, 134, 160, 182, 204].map((x) => (
              <g key={x}>
                <rect x={x} y="48" width="11" height="12" rx="2" fill="#FDE68A" opacity="0.88" />
                <rect x={x} y="64" width="11" height="12" rx="2" fill="#F59E0B" opacity="0.78" />
              </g>
            ))}
            {/* Water Reflection */}
            <rect x="64" y="92" width="152" height="14" rx="4" fill="#FDE68A" opacity="0.16" />
          </>
        );
    }
  };

  return (
    <div
      className={`relative overflow-hidden rounded-xl border ${
        owned ? 'border-emerald-400/50' : 'border-[#334155]'
      } bg-[#101722] ${className}`}
    >
      <svg
        viewBox="0 0 280 120"
        preserveAspectRatio="xMidYMid slice"
        className="block h-full w-full"
        role="img"
        aria-label={`${asset.brand} ${asset.model} görsel önizlemesi`}
      >
        {renderArtwork()}
      </svg>
    </div>
  );
}
