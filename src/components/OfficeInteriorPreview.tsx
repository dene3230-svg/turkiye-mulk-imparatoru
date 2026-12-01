import type { OfficeEquipmentId, OfficeTierId } from '../types/game';
import { getOfficeVisualStage } from '../game/officeEngine';

interface OfficeInteriorPreviewProps {
  tierId: OfficeTierId;
  equipmentLevels?: Partial<Record<OfficeEquipmentId, number>>;
  ownedUpgradeIds?: string[];
  previewEquipmentId?: OfficeEquipmentId | null;
  justUpgradedId?: OfficeEquipmentId | null;
  className?: string;
}

const EQUIP_CALLOUT_ZONES: Record<
  OfficeEquipmentId,
  { x: number; y: number; w: number; h: number; label: string; color: string }
> = {
  exec_desk: {
    x: 68,
    y: 90,
    w: 150,
    h: 72,
    label: 'Yönetici Masası',
    color: '#38BDF8',
  },
  meeting_room: {
    x: 6,
    y: 96,
    w: 78,
    h: 68,
    label: 'Toplantı Salonu',
    color: '#A78BFA',
  },
  guest_hospitality: {
    x: 244,
    y: 98,
    w: 110,
    h: 68,
    label: 'Misafir Ağırlama',
    color: '#F59E0B',
  },
  security_secretariat: {
    x: 246,
    y: 22,
    w: 108,
    h: 72,
    label: 'Güvenlik & Sekreterya',
    color: '#10B981',
  },
};

function resolveLevel(
  equipmentLevels: Partial<Record<OfficeEquipmentId, number>> | undefined,
  id: OfficeEquipmentId
): number {
  const raw = equipmentLevels?.[id];
  if (typeof raw !== 'number' || !Number.isFinite(raw)) return 1;
  return Math.max(1, Math.min(10, Math.round(raw)));
}

/**
 * Reactive 2D Architectural Office Interior Illustration.
 * Renders the 4 office tier backdrops (Home Office, Plaza Floor, Bosphorus Suite, Holding Tower)
 * PLUS dynamic 4-stage modular furniture overlays for:
 * - Yönetici Masası (exec_desk)
 * - Toplantı Salonu (meeting_room)
 * - Misafir Ağırlama (guest_hospitality)
 * - Güvenlik & Sekreterya (security_secretariat)
 * Supports live hover/click preview (`previewEquipmentId`) showing the next visual tier before upgrading.
 */
export function OfficeInteriorPreview({
  tierId,
  equipmentLevels,
  ownedUpgradeIds = [],
  previewEquipmentId = null,
  justUpgradedId = null,
  className = '',
}: OfficeInteriorPreviewProps) {
  const ownedSet = new Set(ownedUpgradeIds);

  const getEffectiveLevel = (id: OfficeEquipmentId): number => {
    const base = resolveLevel(equipmentLevels, id);
    // Bonus visual bump if legacy upgrade card was purchased in OfficeModal
    const legacyBoost =
      (id === 'exec_desk' && ownedSet.has('exec_desk')) ||
      (id === 'meeting_room' && ownedSet.has('meeting_room')) ||
      (id === 'guest_hospitality' && ownedSet.has('vip_lounge')) ||
      (id === 'security_secretariat' && ownedSet.has('reception'))
        ? 1
        : 0;
    const current = Math.min(10, base + legacyBoost);
    if (previewEquipmentId === id) {
      return Math.min(10, current + 1);
    }
    return current;
  };

  const deskStage = getOfficeVisualStage(getEffectiveLevel('exec_desk'));
  const meetingStage = getOfficeVisualStage(getEffectiveLevel('meeting_room'));
  const guestStage = getOfficeVisualStage(getEffectiveLevel('guest_hospitality'));
  const securityStage = getOfficeVisualStage(getEffectiveLevel('security_secretariat'));

  const renderBackdrop = () => {
    if (tierId === 'bosphorus_suite') {
      return (
        <>
          <defs>
            <linearGradient id="bosphSky" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#93C5FD" />
              <stop offset="48%" stopColor="#DBEAFE" />
              <stop offset="100%" stopColor="#FDE68A" />
            </linearGradient>
            <linearGradient id="bosphSea" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#1D4ED8" />
              <stop offset="50%" stopColor="#0284C7" />
              <stop offset="100%" stopColor="#0E7490" />
            </linearGradient>
            <linearGradient id="bosphFloor" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#334155" />
              <stop offset="50%" stopColor="#475569" />
              <stop offset="100%" stopColor="#1E293B" />
            </linearGradient>
            <linearGradient id="bosphCeil" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#0F172A" />
              <stop offset="100%" stopColor="#1E293B" />
            </linearGradient>
          </defs>
          <rect x="0" y="0" width="360" height="175" fill="url(#bosphSky)" />
          <ellipse cx="90" cy="36" rx="42" ry="8" fill="#FFFFFF" opacity="0.55" />
          <ellipse cx="260" cy="28" rx="52" ry="9" fill="#FFFFFF" opacity="0.5" />
          <path d="M0 78 Q55 62 120 72 T240 68 T360 76 L360 95 L0 95 Z" fill="#64748B" opacity="0.52" />
          <rect x="0" y="82" width="360" height="38" fill="url(#bosphSea)" />
          <path d="M115 92 L245 92" stroke="#BAE6FD" strokeWidth="1.2" opacity="0.55" />
          <g stroke="#E2E8F0" strokeLinecap="round" fill="none">
            <line x1="128" y1="45" x2="128" y2="85" strokeWidth="2.6" />
            <line x1="234" y1="45" x2="234" y2="85" strokeWidth="2.6" />
            <path d="M72 78 Q100 66 128 46 Q181 78 234 46 Q262 66 290 78" strokeWidth="1.4" />
            <line x1="72" y1="78" x2="290" y2="78" strokeWidth="1.6" stroke="#F8FAFC" />
          </g>
          <polygon points="0,0 360,0 340,22 20,22" fill="url(#bosphCeil)" />
          <line x1="20" y1="22" x2="340" y2="22" stroke="#38BDF8" strokeWidth="1" opacity="0.55" />
          <g stroke="#1E293B" strokeWidth="3">
            <line x1="60" y1="20" x2="60" y2="120" />
            <line x1="140" y1="20" x2="140" y2="120" />
            <line x1="220" y1="20" x2="220" y2="120" />
            <line x1="300" y1="20" x2="300" y2="120" />
          </g>
          {[90, 180, 270].map((cx) => (
            <ellipse key={cx} cx={cx} cy="11" rx="14" ry="2.5" fill="#FDE68A" opacity="0.75" />
          ))}
          <polygon points="0,118 360,118 360,175 0,175" fill="url(#bosphFloor)" />
          <polygon points="56,118 304,118 338,175 22,175" fill="#93C5FD" opacity="0.14" />
        </>
      );
    }

    if (tierId === 'holding_tower') {
      return (
        <>
          <defs>
            <linearGradient id="towerSky" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#1E1B4B" />
              <stop offset="48%" stopColor="#4C1D95" />
              <stop offset="85%" stopColor="#C2410C" />
              <stop offset="100%" stopColor="#F59E0B" />
            </linearGradient>
            <linearGradient id="towerFloor" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#0F172A" />
              <stop offset="50%" stopColor="#1E293B" />
              <stop offset="100%" stopColor="#090D18" />
            </linearGradient>
          </defs>
          <rect x="0" y="0" width="360" height="175" fill="url(#towerSky)" />
          <g fill="#0F172A" opacity="0.65">
            <rect x="28" y="72" width="22" height="50" />
            <rect x="58" y="54" width="18" height="68" />
            <rect x="82" y="64" width="24" height="58" />
            <rect x="242" y="58" width="20" height="64" />
            <rect x="270" y="46" width="26" height="76" />
            <rect x="304" y="66" width="24" height="56" />
          </g>
          <g fill="#FDE68A" opacity="0.8">
            {[62, 72, 82, 92].map((y) => (
              <g key={y}>
                <rect x="62" y={y} width="4" height="3" />
                <rect x="69" y={y} width="4" height="3" />
                <rect x="275" y={y - 6} width="5" height="3" />
                <rect x="284" y={y - 6} width="5" height="3" />
              </g>
            ))}
          </g>
          <polygon points="0,0 360,0 338,22 22,22" fill="#090D18" />
          <line x1="22" y1="22" x2="338" y2="22" stroke="#FBBF24" strokeWidth="1.4" opacity="0.85" />
          <g stroke="#090D18" strokeWidth="3.5">
            <line x1="62" y1="20" x2="62" y2="120" />
            <line x1="150" y1="20" x2="150" y2="120" />
            <line x1="224" y1="20" x2="224" y2="120" />
            <line x1="302" y1="20" x2="302" y2="120" />
          </g>
          <polygon points="0,118 360,118 360,175 0,175" fill="url(#towerFloor)" />
          <polygon points="70,118 290,118 328,175 32,175" fill="#F59E0B" opacity="0.1" />
        </>
      );
    }

    if (tierId === 'plaza_floor') {
      return (
        <>
          <defs>
            <linearGradient id="plazaSky" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#0C4A6E" />
              <stop offset="55%" stopColor="#0284C7" />
              <stop offset="100%" stopColor="#7DD3FC" />
            </linearGradient>
            <linearGradient id="plazaFloor" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#1E293B" />
              <stop offset="100%" stopColor="#0F172A" />
            </linearGradient>
          </defs>
          <rect x="0" y="0" width="360" height="175" fill="url(#plazaSky)" />
          <g fill="#0F172A" opacity="0.58">
            <rect x="20" y="42" width="34" height="80" />
            <rect x="64" y="28" width="28" height="94" />
            <rect x="102" y="52" width="32" height="70" />
            <rect x="220" y="34" width="36" height="88" />
            <rect x="266" y="48" width="30" height="74" />
            <rect x="304" y="26" width="34" height="96" />
          </g>
          <g fill="#BAE6FD" opacity="0.55">
            {[40, 52, 64, 76, 88].map((y) => (
              <g key={y}>
                <rect x="70" y={y} width="16" height="4" />
                <rect x="228" y={y + 4} width="20" height="4" />
                <rect x="312" y={y} width="18" height="4" />
              </g>
            ))}
          </g>
          <polygon points="0,0 360,0 342,20 18,20" fill="#0B1221" />
          <line x1="18" y1="20" x2="342" y2="20" stroke="#22D3EE" strokeWidth="1.2" opacity="0.7" />
          <g stroke="#1E293B" strokeWidth="3">
            <line x1="72" y1="18" x2="72" y2="122" />
            <line x1="180" y1="18" x2="180" y2="122" />
            <line x1="288" y1="18" x2="288" y2="122" />
          </g>
          <polygon points="0,118 360,118 360,175 0,175" fill="url(#plazaFloor)" />
        </>
      );
    }

    // Default: home_office
    return (
      <>
        <defs>
          <linearGradient id="homeWall" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#1E293B" />
            <stop offset="100%" stopColor="#0F172A" />
          </linearGradient>
          <linearGradient id="homeWindow" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#1D4ED8" />
            <stop offset="60%" stopColor="#3B82F6" />
            <stop offset="100%" stopColor="#F59E0B" />
          </linearGradient>
        </defs>
        <rect x="0" y="0" width="360" height="120" fill="url(#homeWall)" />
        <rect x="108" y="18" width="132" height="74" rx="4" fill="url(#homeWindow)" stroke="#475569" strokeWidth="3" />
        <line x1="174" y1="18" x2="174" y2="92" stroke="#334155" strokeWidth="2.2" />
        <path d="M110 78 L130 68 L150 76 L172 64 L198 72 L222 66 L238 74 L238 90 L110 90 Z" fill="#0F172A" opacity="0.62" />
        {/* Wall Shelf */}
        <rect x="16" y="34" width="68" height="4.5" rx="1.5" fill="#78350F" />
        <rect x="22" y="21" width="7" height="13" rx="1" fill="#38BDF8" />
        <rect x="31" y="23" width="6.5" height="11" rx="1" fill="#F59E0B" />
        <rect x="40" y="20" width="8" height="14" rx="1" fill="#10B981" />
        {/* Warm Floor */}
        <rect x="0" y="120" width="360" height="55" fill="#1E1B18" />
        <line x1="0" y1="120" x2="360" y2="120" stroke="#334155" strokeWidth="1" />
      </>
    );
  };

  /* ============================================================================
     MODULAR EQUIPMENT LAYER 1: GÜVENLİK & SEKRETERYA (TOP-RIGHT ZONE)
     ============================================================================ */
  const renderSecuritySecretariat = () => {
    if (securityStage === 1) {
      return (
        <g data-equip="security_secretariat" data-stage="1">
          {/* Simple Goal Corkboard */}
          <rect x="264" y="34" width="68" height="40" rx="3" fill="#0B1221" stroke="#475569" strokeWidth="1" />
          <polyline points="272,64 286,56 300,59 322,43" fill="none" stroke="#34D399" strokeWidth="1.8" />
        </g>
      );
    }
    if (securityStage === 2) {
      return (
        <g data-equip="security_secretariat" data-stage="2">
          {/* Smart CCTV Dome + Wall Intercom Panel */}
          <path d="M322 22 L338 22 L335 30 L325 30 Z" fill="#1E293B" stroke="#10B981" strokeWidth="1" />
          <circle cx="330" cy="31" r="4.5" fill="#090D16" stroke="#34D399" strokeWidth="1" />
          <circle cx="331" cy="31" r="1.4" fill="#10B981" />
          {/* Intercom + Access Keypad */}
          <rect x="266" y="40" width="44" height="32" rx="3" fill="#0F172A" stroke="#38BDF8" strokeWidth="1.1" />
          <rect x="272" y="45" width="32" height="14" rx="1.5" fill="#0B2948" />
          <circle cx="277" cy="65" r="2" fill="#10B981" />
          <circle cx="285" cy="65" r="2" fill="#38BDF8" />
          <rect x="293" y="63" width="11" height="4" rx="1" fill="#64748B" />
        </g>
      );
    }
    if (securityStage === 3) {
      return (
        <g data-equip="security_secretariat" data-stage="3">
          {/* Smart CCTV + Biometric Gate + Secretariat Kiosk */}
          <path d="M324 22 L342 22 L339 30 L327 30 Z" fill="#0F172A" stroke="#10B981" strokeWidth="1.1" />
          <circle cx="333" cy="32" r="4.8" fill="#064E3B" stroke="#34D399" strokeWidth="1" />
          <circle cx="334" cy="32" r="1.6" fill="#34D399" />
          {/* Biometric Security Console */}
          <rect x="256" y="38" width="58" height="46" rx="4" fill="#0B1220" stroke="#10B981" strokeWidth="1.2" />
          <rect x="262" y="44" width="46" height="22" rx="2" fill="#0F2937" stroke="#38BDF8" strokeWidth="0.9" />
          <polyline points="267,60 276,52 286,56 302,48" fill="none" stroke="#34D399" strokeWidth="1.6" />
          <rect x="264" y="70" width="18" height="8" rx="1.5" fill="#10B981" opacity="0.28" stroke="#10B981" strokeWidth="0.8" />
          <rect x="286" y="70" width="20" height="8" rx="1.5" fill="#1E293B" />
        </g>
      );
    }
    // Stage 4: Full Security Command & Golden Holding Emblem + Reception Screen
    return (
      <g data-equip="security_secretariat" data-stage="4">
        {/* Dual Security Cameras */}
        <circle cx="266" cy="27" r="4.5" fill="#090D16" stroke="#10B981" strokeWidth="1.2" />
        <circle cx="266" cy="27" r="1.5" fill="#34D399" />
        <circle cx="336" cy="27" r="4.5" fill="#090D16" stroke="#10B981" strokeWidth="1.2" />
        <circle cx="336" cy="27" r="1.5" fill="#34D399" />
        {/* Illuminated Golden Holding Emblem Plaque & Live Secretariat Monitor */}
        <rect x="254" y="36" width="92" height="50" rx="5" fill="#0B1120" stroke="#C8AE7D" strokeWidth="1.4" />
        <rect x="260" y="42" width="48" height="24" rx="2" fill="#111C2D" stroke="#34D399" strokeWidth="0.9" />
        <polyline points="265,61 274,52 284,56 293,48 303,50" fill="none" stroke="#34D399" strokeWidth="1.7" />
        {/* Holding Crown Emblem */}
        <polygon points="318,58 322,47 328,53 334,47 338,58" fill="#C8AE7D" />
        <rect x="318" y="60" width="20" height="3" rx="1" fill="#FDE68A" />
        <rect x="260" y="71" width="80" height="9" rx="2" fill="#1E293B" stroke="#10B981" strokeWidth="0.8" />
        <circle cx="268" cy="75.5" r="2" fill="#34D399" />
        <line x1="275" y1="75.5" x2="332" y2="75.5" stroke="#94A3B8" strokeWidth="1.5" />
      </g>
    );
  };

  /* ============================================================================
     MODULAR EQUIPMENT LAYER 2: TOPLANTI SALONU (LEFT ZONE)
     ============================================================================ */
  const renderMeetingRoom = () => {
    if (meetingStage === 1) {
      return (
        <g data-equip="meeting_room" data-stage="1">
          {/* Compact Filing Credenza */}
          <rect x="10" y="102" width="38" height="44" rx="2.5" fill="#1E293B" stroke="#475569" strokeWidth="1" />
          <line x1="14" y1="117" x2="44" y2="117" stroke="#64748B" strokeWidth="1" />
          <line x1="14" y1="132" x2="44" y2="132" stroke="#64748B" strokeWidth="1" />
        </g>
      );
    }
    if (meetingStage === 2) {
      return (
        <g data-equip="meeting_room" data-stage="2">
          {/* Compact Round Glass Meeting Table + 2 Chairs */}
          <circle cx="22" cy="128" r="9" fill="#1E293B" stroke="#A78BFA" strokeWidth="1" />
          <circle cx="66" cy="128" r="9" fill="#1E293B" stroke="#A78BFA" strokeWidth="1" />
          <ellipse cx="44" cy="130" rx="22" ry="10" fill="#0F172A" stroke="#38BDF8" strokeWidth="1.2" />
          <ellipse cx="44" cy="129" rx="16" ry="6" fill="#38BDF8" opacity="0.18" />
          <rect x="41" y="140" width="6" height="14" fill="#475569" />
          <ellipse cx="44" cy="154" rx="12" ry="3" fill="#334155" />
        </g>
      );
    }
    if (meetingStage === 3) {
      return (
        <g data-equip="meeting_room" data-stage="3">
          {/* Wall Presentation Screen */}
          <rect x="12" y="64" width="54" height="30" rx="2.5" fill="#0B1120" stroke="#A78BFA" strokeWidth="1.2" />
          <rect x="18" y="80" width="7" height="9" fill="#38BDF8" />
          <rect x="29" y="75" width="7" height="14" fill="#A78BFA" />
          <rect x="40" y="71" width="7" height="18" fill="#10B981" />
          <rect x="51" y="73" width="7" height="16" fill="#F59E0B" />
          {/* Oval Boardroom Table + 4 Chairs */}
          {[22, 44, 66].map((cx) => (
            <rect key={cx} x={cx - 6} y="114" width="12" height="10" rx="3" fill="#1E293B" stroke="#A78BFA" strokeWidth="0.9" />
          ))}
          <ellipse cx="44" cy="134" rx="32" ry="12" fill="#3F2E21" stroke="#C8AE7D" strokeWidth="1.2" />
          <ellipse cx="44" cy="133" rx="22" ry="6" fill="#1E293B" opacity="0.4" />
          <rect x="30" y="145" width="28" height="10" rx="2" fill="#1E1B18" />
        </g>
      );
    }
    // Stage 4: Executive Marble Conference Suite + Illuminated Chart Wall
    return (
      <g data-equip="meeting_room" data-stage="4">
        {/* Illuminated Strategy Display Wall */}
        <rect x="8" y="58" width="64" height="36" rx="3" fill="#090D18" stroke="#C8AE7D" strokeWidth="1.3" />
        <polyline points="14,86 26,76 38,80 50,68 65,64" fill="none" stroke="#38BDF8" strokeWidth="2" />
        <circle cx="65" cy="64" r="2.6" fill="#FDE68A" />
        {/* 6 Leather Boardroom Chairs */}
        {[18, 36, 54, 70].map((cx) => (
          <rect key={cx} x={cx - 5.5} y="112" width="11" height="12" rx="3.5" fill="#18181B" stroke="#C8AE7D" strokeWidth="1" />
        ))}
        {/* Marble Conference Table with Gold Inlay */}
        <ellipse cx="44" cy="135" rx="35" ry="13" fill="#1E293B" stroke="#C8AE7D" strokeWidth="1.5" />
        <ellipse cx="44" cy="134" rx="24" ry="7" fill="none" stroke="#FDE68A" strokeWidth="0.9" opacity="0.7" />
        <rect x="26" y="146" width="36" height="11" rx="2.5" fill="#0F172A" stroke="#C8AE7D" strokeWidth="0.9" />
      </g>
    );
  };

  /* ============================================================================
     MODULAR EQUIPMENT LAYER 3: YÖNETİCİ MASASI (CENTER FOCAL ZONE)
     ============================================================================ */
  const renderExecutiveDesk = () => {
    if (deskStage === 1) {
      return (
        <g data-equip="exec_desk" data-stage="1">
          {/* Starter Chair */}
          <rect x="132" y="102" width="24" height="24" rx="6" fill="#1E293B" stroke="#64748B" strokeWidth="1.1" />
          {/* Starter Compact Desk */}
          <rect x="92" y="122" width="116" height="9" rx="2" fill="#7C4D2B" stroke="#B45309" strokeWidth="0.9" />
          <rect x="98" y="131" width="7" height="28" fill="#475569" />
          <rect x="195" y="131" width="7" height="28" fill="#475569" />
          {/* Single Laptop & Lamp */}
          <rect x="132" y="106" width="32" height="16" rx="2" fill="#0F172A" stroke="#38BDF8" strokeWidth="1.1" />
          <rect x="136" y="109" width="24" height="10" rx="1" fill="#1E3A8A" opacity="0.65" />
          <path d="M104 122 L107 104 L116 99" fill="none" stroke="#94A3B8" strokeWidth="1.8" />
          <circle cx="118" cy="100" r="4.5" fill="#FDE68A" opacity="0.85" />
        </g>
      );
    }
    if (deskStage === 2) {
      return (
        <g data-equip="exec_desk" data-stage="2">
          {/* Ergonomic Executive Chair */}
          <rect x="132" y="96" width="26" height="28" rx="6" fill="#0F172A" stroke="#38BDF8" strokeWidth="1.1" />
          {/* Walnut Executive Desk */}
          <polygon points="88,122 212,122 222,131 78,131" fill="#8C5A34" />
          <rect x="84" y="131" width="132" height="25" rx="2.5" fill="#5C3A21" stroke="#B45309" strokeWidth="0.9" />
          <rect x="96" y="136" width="108" height="13" rx="1.5" fill="#2E1A0E" opacity="0.45" />
          {/* Dual Monitors */}
          <rect x="116" y="104" width="32" height="16" rx="1.5" fill="#090D18" stroke="#22D3EE" strokeWidth="1.1" />
          <rect x="152" y="105" width="30" height="15" rx="1.5" fill="#090D18" stroke="#38BDF8" strokeWidth="1.1" />
          <rect x="130" y="120" width="4" height="3" fill="#94A3B8" />
          <rect x="165" y="120" width="4" height="3" fill="#94A3B8" />
        </g>
      );
    }
    if (deskStage === 3) {
      return (
        <g data-equip="exec_desk" data-stage="3">
          {/* High-Back Leather CEO Chair */}
          <rect x="134" y="90" width="28" height="34" rx="7" fill="#18181B" stroke="#C8AE7D" strokeWidth="1.2" />
          <rect x="139" y="95" width="18" height="16" rx="3" fill="#27272A" />
          {/* L-Shaped Executive Command Desk */}
          <polygon points="82,120 218,120 230,132 72,132" fill="#334155" stroke="#38BDF8" strokeWidth="1" />
          <rect x="78" y="132" width="146" height="26" rx="3" fill="#1E293B" stroke="#64748B" strokeWidth="1" />
          {/* LED Accent Bar */}
          <line x1="90" y1="143" x2="212" y2="143" stroke="#38BDF8" strokeWidth="1.4" opacity="0.8" />
          {/* Curved Ultrawide + Side Tablet */}
          <path d="M116 102 Q150 96 184 102 L184 118 Q150 113 116 118 Z" fill="#090D18" stroke="#38BDF8" strokeWidth="1.3" />
          <polyline points="124,113 138,107 152,110 174,104" fill="none" stroke="#34D399" strokeWidth="1.5" />
          <rect x="192" y="112" width="16" height="8" rx="1.5" fill="#0F172A" stroke="#C8AE7D" strokeWidth="0.9" />
        </g>
      );
    }
    // Stage 4: Obsidian & Marble Command Desk + Triple Curved Displays + Gold Throne
    return (
      <g data-equip="exec_desk" data-stage="4">
        {/* Imperial CEO Throne */}
        <rect x="133" y="86" width="30" height="38" rx="8" fill="#111113" stroke="#F59E0B" strokeWidth="1.4" />
        <rect x="139" y="92" width="18" height="18" rx="4" fill="#1F1D1B" stroke="#C8AE7D" strokeWidth="0.7" />
        {/* Marble & Gold Command Desk */}
        <polygon points="74,119 226,119 238,132 64,132" fill="#1E293B" stroke="#FBBF24" strokeWidth="1.2" />
        <rect x="72" y="132" width="158" height="28" rx="3.5" fill="#0B1120" stroke="#C8AE7D" strokeWidth="1.2" />
        <line x1="86" y1="144" x2="216" y2="144" stroke="#FBBF24" strokeWidth="1.6" />
        <rect x="132" y="139" width="36" height="10" rx="2" fill="#1E293B" stroke="#FDE68A" strokeWidth="0.9" />
        {/* Triple Curved Command Screens */}
        <rect x="98" y="103" width="26" height="15" rx="2" fill="#090D18" stroke="#A78BFA" strokeWidth="1.1" />
        <path d="M127 100 Q150 95 173 100 L173 118 Q150 114 127 118 Z" fill="#090D18" stroke="#38BDF8" strokeWidth="1.3" />
        <rect x="176" y="103" width="26" height="15" rx="2" fill="#090D18" stroke="#10B981" strokeWidth="1.1" />
        <polyline points="133,113 145,106 156,109 167,103" fill="none" stroke="#FDE68A" strokeWidth="1.6" />
      </g>
    );
  };

  /* ============================================================================
     MODULAR EQUIPMENT LAYER 4: MİSAFİR AĞIRLAMA (BOTTOM-RIGHT ZONE)
     ============================================================================ */
  const renderGuestHospitality = () => {
    if (guestStage === 1) {
      return (
        <g data-equip="guest_hospitality" data-stage="1">
          {/* Small Side Table & Coffee Mug */}
          <rect x="284" y="128" width="32" height="6" rx="1.5" fill="#78350F" />
          <rect x="298" y="134" width="4" height="20" fill="#475569" />
          <rect x="294" y="120" width="8" height="8" rx="1.5" fill="#F59E0B" />
        </g>
      );
    }
    if (guestStage === 2) {
      return (
        <g data-equip="guest_hospitality" data-stage="2">
          {/* Potted Plant + Designer Visitor Chair */}
          <rect x="330" y="134" width="16" height="16" rx="3" fill="#475569" />
          <path d="M338 134 Q330 118 326 112 M338 134 Q338 114 338 106 M338 134 Q346 118 350 112" stroke="#10B981" strokeWidth="2.4" strokeLinecap="round" fill="none" />
          <rect x="266" y="122" width="34" height="24" rx="6" fill="#3F2E21" stroke="#F59E0B" strokeWidth="1" />
          <ellipse cx="283" cy="154" rx="16" ry="4" fill="#0F172A" stroke="#64748B" strokeWidth="0.8" />
        </g>
      );
    }
    if (guestStage === 3) {
      return (
        <g data-equip="guest_hospitality" data-stage="3">
          {/* Velvet VIP Sofa + Espresso Machine Corner */}
          <rect x="252" y="118" width="64" height="26" rx="7" fill="#3B1D36" stroke="#F59E0B" strokeWidth="1.1" />
          <rect x="258" y="125" width="24" height="14" rx="3" fill="#4C1D42" />
          <rect x="286" y="125" width="24" height="14" rx="3" fill="#4C1D42" />
          {/* Espresso Station */}
          <rect x="322" y="124" width="26" height="26" rx="3" fill="#1E293B" stroke="#C8AE7D" strokeWidth="1" />
          <rect x="327" y="114" width="16" height="10" rx="2" fill="#0F172A" stroke="#F59E0B" strokeWidth="0.9" />
          <ellipse cx="284" cy="155" rx="26" ry="5" fill="#0F172A" stroke="#C8AE7D" strokeWidth="0.9" />
        </g>
      );
    }
    // Stage 4: Full VIP Investor Lounge + Marble Bar + Brass Floor Lamp
    return (
      <g data-equip="guest_hospitality" data-stage="4">
        {/* Brass Arc Floor Lamp */}
        <path d="M342 152 L342 106 Q342 98 330 100" fill="none" stroke="#FDE68A" strokeWidth="1.8" />
        <ellipse cx="326" cy="103" rx="8" ry="4" fill="#FDE68A" opacity="0.85" />
        {/* Imperial Leather VIP Sofa */}
        <rect x="250" y="116" width="70" height="26" rx="7" fill="#291E16" stroke="#FBBF24" strokeWidth="1.3" />
        <rect x="256" y="123" width="27" height="14" rx="3" fill="#3F2E21" />
        <rect x="287" y="123" width="27" height="14" rx="3" fill="#3F2E21" />
        {/* Marble Hospitality Coffee Table + Decanter */}
        <ellipse cx="286" cy="154" rx="30" ry="6" fill="#1E293B" stroke="#FBBF24" strokeWidth="1.1" />
        <rect x="281" y="144" width="6" height="8" rx="1.5" fill="#F59E0B" />
        <rect x="291" y="147" width="4" height="5" rx="1" fill="#BAE6FD" />
      </g>
    );
  };

  const activeHighlight = previewEquipmentId ?? justUpgradedId;
  const zone = activeHighlight ? EQUIP_CALLOUT_ZONES[activeHighlight] : null;
  const isPreview = Boolean(previewEquipmentId);

  return (
    <svg
      viewBox="0 0 360 175"
      preserveAspectRatio="xMidYMid meet"
      className={`block h-full w-full ${className}`}
      role="img"
      aria-label="Dinamik 2D Ofis İç Mekan Önizlemesi"
      data-tier={tierId}
      data-desk-stage={deskStage}
      data-meeting-stage={meetingStage}
      data-guest-stage={guestStage}
      data-security-stage={securityStage}
      data-preview-equip={previewEquipmentId ?? ''}
    >
      {renderBackdrop()}

      {/* Dynamic 4-Track Modular Office Equipment */}
      {renderSecuritySecretariat()}
      {renderMeetingRoom()}
      {renderExecutiveDesk()}
      {renderGuestHospitality()}

      {/* Live Preview or Just-Upgraded Callout Frame */}
      {zone && (
        <g data-testid="office-preview-callout">
          <rect
            x={zone.x}
            y={zone.y}
            width={zone.w}
            height={zone.h}
            rx="8"
            fill={zone.color}
            fillOpacity={isPreview ? 0.16 : 0.2}
            stroke={zone.color}
            strokeWidth="2.2"
            strokeDasharray={isPreview ? '5 3' : undefined}
          />
          <rect
            x={Math.min(238, Math.max(6, zone.x + 2))}
            y={Math.max(4, zone.y - 16)}
            width="116"
            height="14"
            rx="4"
            fill="#0F172A"
            stroke={zone.color}
            strokeWidth="1"
          />
          <text
            x={Math.min(238, Math.max(6, zone.x + 2)) + 58}
            y={Math.max(4, zone.y - 16) + 10}
            textAnchor="middle"
            fontSize="7.5"
            fontWeight="800"
            fill={zone.color}
          >
            {isPreview ? `ÖNİZLEME · ${zone.label}` : `YÜKSELTİLDİ · ${zone.label}`}
          </text>
        </g>
      )}

      {/* Subtle Framing Border */}
      <rect
        x="0"
        y="0"
        width="360"
        height="175"
        fill="none"
        stroke={tierId === 'bosphorus_suite' || tierId === 'holding_tower' ? 'rgba(251,191,36,0.28)' : 'rgba(56,189,248,0.18)'}
        strokeWidth="2"
      />
    </svg>
  );
}
