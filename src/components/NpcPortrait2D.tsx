import {
  generateNpcPortraitSpec,
  type NpcPortraitRole,
} from '../game/visualScenesEngine';

interface NpcPortrait2DProps {
  seedKey: string;
  role: NpcPortraitRole;
  name?: string;
  size?: number;
  className?: string;
}

const INK = '#0F172A';

export function NpcPortrait2D({
  seedKey,
  role,
  name,
  size = 44,
  className = '',
}: NpcPortrait2DProps) {
  const spec = generateNpcPortraitSpec(seedKey, role, name);

  return (
    <div
      data-testid={`npc-portrait-${seedKey}`}
      style={{ width: size, height: size }}
      className={`relative shrink-0 overflow-hidden rounded-xl border border-[#334155] ${className}`}
    >
      <svg
        viewBox="0 0 84 84"
        className="block h-full w-full"
        role="img"
        aria-label={name ? `${name} portresi` : 'Personel portresi'}
      >
        {/* Background */}
        <rect x="0" y="0" width="84" height="84" fill={spec.bgTint} />
        <circle cx="42" cy="36" r="30" fill="#FFFFFF" fillOpacity="0.04" />

        {/* Back hair for female hairstyles */}
        {spec.gender === 'female' && (
          <path
            d={
              spec.hairStyle === 0
                ? 'M20 36 Q20 14 42 14 Q64 14 64 36 L66 64 Q42 70 18 64 Z'
                : spec.hairStyle === 1
                ? 'M22 34 Q22 14 42 14 Q62 14 62 34 L60 54 Q42 58 24 54 Z'
                : 'M22 34 Q22 14 42 14 Q62 14 62 34 L58 48 L26 48 Z'
            }
            fill={spec.hairColor}
            stroke={INK}
            strokeWidth="2"
          />
        )}
        {spec.gender === 'female' && spec.hairStyle === 3 && (
          <circle cx="42" cy="13" r="9" fill={spec.hairColor} stroke={INK} strokeWidth="2" />
        )}

        {/* Shoulders & Role-Specific Attire */}
        <path
          d="M12 84 C12 64 24 56 42 56 C60 56 72 64 72 84 Z"
          fill={spec.jacketColor}
          stroke={INK}
          strokeWidth="2.2"
        />

        {/* Inner Shirt / Collar */}
        <polygon points="34,56 50,56 42,72" fill={spec.shirtColor} stroke={INK} strokeWidth="1.5" />

        {/* Role Uniform Details */}
        {spec.attireKind === 'apron' && (
          <g>
            <rect x="26" y="64" width="32" height="20" rx="3" fill={spec.accentColor} stroke={INK} strokeWidth="1.8" />
            <line x1="31" y1="58" x2="31" y2="66" stroke={spec.accentColor} strokeWidth="3" />
            <line x1="53" y1="58" x2="53" y2="66" stroke={spec.accentColor} strokeWidth="3" />
          </g>
        )}

        {(spec.attireKind === 'blazer' || spec.attireKind === 'suit' || spec.attireKind === 'tuxedo' || spec.attireKind === 'accountant') && (
          <g>
            {/* Tie / Bowtie */}
            <polygon
              points="40,62 44,62 46,79 42,83 38,79"
              fill={spec.accentColor}
              stroke={INK}
              strokeWidth="1.3"
            />
            {/* Executive Lapel Pin */}
            {(spec.attireKind === 'tuxedo' || spec.attireKind === 'suit') && (
              <circle cx="54" cy="70" r="2.6" fill="#C8AE7D" stroke={INK} strokeWidth="1" />
            )}
          </g>
        )}

        {spec.attireKind === 'polo' && (
          <rect x="50" y="68" width="10" height="5" rx="1.5" fill={spec.accentColor} stroke={INK} strokeWidth="1" />
        )}

        {/* Neck */}
        <rect x="36" y="48" width="12" height="12" rx="4" fill={spec.skinColor} stroke={INK} strokeWidth="1.8" />

        {/* Ears */}
        <circle cx="24" cy="37" r="4" fill={spec.skinColor} stroke={INK} strokeWidth="1.8" />
        <circle cx="60" cy="37" r="4" fill={spec.skinColor} stroke={INK} strokeWidth="1.8" />
        {spec.hasEarrings && (
          <>
            <circle cx="24" cy="42" r="2.2" fill="#C8AE7D" stroke={INK} strokeWidth="1" />
            <circle cx="60" cy="42" r="2.2" fill="#C8AE7D" stroke={INK} strokeWidth="1" />
          </>
        )}

        {/* Head */}
        <rect
          x="25"
          y="19"
          width="34"
          height="35"
          rx="16"
          fill={spec.skinColor}
          stroke={INK}
          strokeWidth="2.1"
        />

        {/* Hair Front / Crown */}
        {spec.gender === 'male' ? (
          <path
            d={
              spec.hairStyle === 0
                ? 'M24 32 C24 18 32 14 42 14 C52 14 60 18 60 32 C54 24 46 23 42 23 C36 23 30 25 24 32 Z'
                : spec.hairStyle === 1
                ? 'M24 33 C22 17 34 12 44 13 C54 14 62 19 60 33 C52 26 42 22 24 33 Z'
                : 'M25 30 C25 18 33 15 42 15 C51 15 59 18 59 30 C52 25 32 25 25 30 Z'
            }
            fill={spec.hairColor}
            stroke={INK}
            strokeWidth="2"
          />
        ) : (
          <path
            d="M24 33 C25 18 33 14 42 14 C51 14 59 18 60 33 C52 24 46 22 42 22 C37 22 32 25 24 33 Z"
            fill={spec.hairColor}
            stroke={INK}
            strokeWidth="2"
          />
        )}

        {/* Eyes & Eyebrows */}
        <path d="M31 32 Q35 30 38 32" fill="none" stroke={INK} strokeWidth="1.5" strokeLinecap="round" />
        <path d="M46 32 Q49 30 53 32" fill="none" stroke={INK} strokeWidth="1.5" strokeLinecap="round" />
        <circle cx="35" cy="36.5" r="2.2" fill={INK} />
        <circle cx="49" cy="36.5" r="2.2" fill={INK} />
        <circle cx="35.7" cy="35.8" r="0.7" fill="#FFFFFF" />
        <circle cx="49.7" cy="35.8" r="0.7" fill="#FFFFFF" />

        {/* Glasses */}
        {spec.hasGlasses && (
          <g stroke="#CBD5E1" strokeWidth="1.6" fill="#38BDF8" fillOpacity="0.14">
            <rect x="29" y="33" width="11" height="7" rx="2.5" />
            <rect x="44" y="33" width="11" height="7" rx="2.5" />
            <line x1="40" y1="36" x2="44" y2="36" />
          </g>
        )}

        {/* Facial Hair (for male profiles) */}
        {spec.hasFacialHair && (
          <path
            d="M31 44 Q42 56 53 44 Q50 53 42 54 Q34 53 31 44 Z"
            fill={spec.hairColor}
            opacity="0.78"
          />
        )}

        {/* Smile */}
        <path
          d="M37 45 Q42 48.5 47 45"
          fill="none"
          stroke={INK}
          strokeWidth="1.7"
          strokeLinecap="round"
        />
      </svg>
    </div>
  );
}
