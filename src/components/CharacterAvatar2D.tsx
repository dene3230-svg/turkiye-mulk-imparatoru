import type { CharacterOutfitId, CharacterProfile } from '../types/game';
import {
  resolveCharacterAccessories,
  resolveCharacterClothing,
} from '../game/characterEngine';

interface CharacterAvatar2DProps {
  profile: CharacterProfile;
  effectiveOutfit?: CharacterOutfitId;
  mode?: 'full' | 'bust';
  showBackdrop?: boolean;
  className?: string;
}

/**
 * Clean 2D vector character renderer matching the matte dark-slate reference style.
 * Supports 13 hairstyles, 4 simultaneously combinable accessory slots (eyewear, earring,
 * hat, facial hair), independent layered clothing (top + bottom + shoes with separate colors),
 * and automatic executive Takım Elbise progression.
 */
export function CharacterAvatar2D({
  profile,
  effectiveOutfit,
  mode = 'full',
  showBackdrop = false,
  className = 'h-full w-full',
}: CharacterAvatar2DProps) {
  const isExecutiveSuit = effectiveOutfit === 'takim_elbise';
  const accessories = resolveCharacterAccessories(profile);
  const clothing = resolveCharacterClothing(profile);

  const isFemale = profile.gender === 'female';
  const skin = profile.skinTone;
  const hair = profile.hairColor;
  const topStyle = clothing.top;
  const topColor = clothing.topColor;
  const bottomStyle = clothing.bottom;
  const bottomColor = clothing.bottomColor;
  const shoesStyle = clothing.shoes;
  const shoesColor = clothing.shoesColor;
  const stroke = '#181F29';

  const isShortSleeveTop = !isExecutiveSuit && topStyle === 'tisort';
  const sleeveFill = isExecutiveSuit
    ? '#232C3A'
    : topStyle === 'barista_onlugu'
    ? '#7A9285'
    : topStyle === 'isci_tulumu'
    ? '#D8DEE6'
    : topColor;

  const torsoBaseFill = isExecutiveSuit
    ? '#232C3A'
    : topStyle === 'barista_onlugu'
    ? '#7A9285'
    : topStyle === 'isci_tulumu'
    ? '#D8DEE6'
    : topColor;

  const effectiveBottomColor = isExecutiveSuit
    ? '#232C3A'
    : topStyle === 'isci_tulumu' &&
      (bottomStyle === 'klasik_pantolon' || bottomStyle === 'kot_pantolon')
    ? topColor
    : bottomColor;

  const effectiveShoeColor = isExecutiveSuit ? '#1D2532' : shoesColor;
  const hasExposedLowerLegs =
    !isExecutiveSuit &&
    (bottomStyle === 'kumas_sort' ||
      bottomStyle === 'kalem_etek' ||
      bottomStyle === 'pileli_etek');

  const isBunHair = profile.hairStyle === 'uzun_topuz' || profile.hairStyle === 'topuz';
  const hasFullBeard =
    profile.gender === 'male' && accessories.facialHair === 'bakimli_sakal';

  // Slightly taller top headroom so hats and high buns never clip
  const viewBox = mode === 'bust' ? '56 26 128 140' : '0 0 240 278';

  return (
    <svg
      viewBox={viewBox}
      className={`${className} select-none`}
      role="img"
      aria-label={`${profile.name || 'Karakter'} 2D görünüm önizlemesi`}
    >
      {/* Subtle architectural shop/cafe interior silhouette */}
      {showBackdrop && mode === 'full' && (
        <g aria-hidden="true">
          <rect x="0" y="0" width="240" height="278" rx="14" fill="#25303F" />
          <rect
            x="16"
            y="40"
            width="62"
            height="42"
            rx="4"
            fill="#202A37"
            stroke="#313E50"
            strokeWidth="1.5"
          />
          <rect
            x="176"
            y="44"
            width="52"
            height="68"
            rx="3"
            fill="#202A37"
            stroke="#313E50"
            strokeWidth="1.5"
          />
          <rect
            x="146"
            y="148"
            width="86"
            height="12"
            rx="2"
            fill="#202A37"
            stroke="#313E50"
            strokeWidth="1.5"
          />
          <rect
            x="156"
            y="160"
            width="68"
            height="58"
            fill="#1E2734"
            stroke="#313E50"
            strokeWidth="1.5"
          />
          <line x1="0" y1="226" x2="240" y2="226" stroke="#313E50" strokeWidth="1.5" />
          <rect x="0" y="227" width="240" height="51" fill="#1F2937" />
          <ellipse cx="120" cy="252" rx="34" ry="7" fill="#141A23" opacity="0.7" />
        </g>
      )}

      {/* ==================== 1. BACK HAIR LAYER ==================== */}
      {profile.hairStyle === 'uzun' && (
        <path
          d={
            isFemale
              ? 'M 94 74 Q 90 120 96 146 L 144 146 Q 150 120 146 74 Q 140 50 120 50 Q 100 50 94 74 Z'
              : 'M 96 76 Q 94 114 98 134 L 142 134 Q 146 114 144 76 Q 138 52 120 52 Q 102 52 96 76 Z'
          }
          fill={hair}
          stroke={stroke}
          strokeWidth="2.2"
          strokeLinejoin="round"
        />
      )}
      {profile.hairStyle === 'dalgali' && (
        <path
          d="M 93 74 Q 87 98 94 116 Q 89 132 97 142 L 143 142 Q 151 132 146 116 Q 153 98 147 74 Q 140 49 120 49 Q 100 49 93 74 Z"
          fill={hair}
          stroke={stroke}
          strokeWidth="2.2"
          strokeLinejoin="round"
        />
      )}
      {profile.hairStyle === 'kut' && (
        <path
          d="M 94 74 Q 91 105 97 116 L 143 116 Q 149 105 146 74 Q 139 50 120 50 Q 101 50 94 74 Z"
          fill={hair}
          stroke={stroke}
          strokeWidth="2.2"
          strokeLinejoin="round"
        />
      )}
      {isBunHair && accessories.hat === 'yok' && (
        <g>
          <circle cx="120" cy="43" r="14" fill={hair} stroke={stroke} strokeWidth="2.2" />
          <path
            d="M 109 48 Q 120 53 131 48"
            fill="none"
            stroke="#C8AE7D"
            strokeWidth="2.4"
            strokeLinecap="round"
          />
        </g>
      )}
      {profile.hairStyle === 'at_kuyrugu' && (
        <g>
          <path
            d="M 134 59 Q 156 64 156 96 Q 156 122 146 138 Q 140 124 143 100 Q 144 79 131 72 Z"
            fill={hair}
            stroke={stroke}
            strokeWidth="2.1"
            strokeLinejoin="round"
          />
          <rect
            x="136"
            y="63"
            width="6"
            height="7"
            rx="2.5"
            fill="#C8AE7D"
            stroke={stroke}
            strokeWidth="1.2"
          />
        </g>
      )}
      {profile.hairStyle === 'orgulu' && (
        <g>
          {/* Left braid */}
          <path
            d="M 96 78 C 88 92 98 102 92 114 C 86 126 96 136 92 146 L 101 146 C 105 135 97 125 103 114 C 108 102 101 90 103 78 Z"
            fill={hair}
            stroke={stroke}
            strokeWidth="2"
            strokeLinejoin="round"
          />
          <line x1="93" y1="100" x2="102" y2="103" stroke={stroke} strokeWidth="1.3" />
          <line x1="92" y1="118" x2="101" y2="121" stroke={stroke} strokeWidth="1.3" />
          <rect x="92" y="138" width="9" height="3.5" rx="1.5" fill="#C8AE7D" stroke={stroke} strokeWidth="1" />
          {/* Right braid */}
          <path
            d="M 144 78 C 152 92 142 102 148 114 C 154 126 144 136 148 146 L 139 146 C 135 135 143 125 137 114 C 132 102 139 90 137 78 Z"
            fill={hair}
            stroke={stroke}
            strokeWidth="2"
            strokeLinejoin="round"
          />
          <line x1="147" y1="100" x2="138" y2="103" stroke={stroke} strokeWidth="1.3" />
          <line x1="148" y1="118" x2="139" y2="121" stroke={stroke} strokeWidth="1.3" />
          <rect x="139" y="138" width="9" height="3.5" rx="1.5" fill="#C8AE7D" stroke={stroke} strokeWidth="1" />
        </g>
      )}
      {profile.hairStyle === 'kivircik' && (
        <g fill={hair} stroke={stroke} strokeWidth="2.1">
          <circle cx="95" cy="70" r="11" />
          <circle cx="145" cy="70" r="11" />
          <circle cx="91" cy="86" r="11" />
          <circle cx="149" cy="86" r="11" />
          <circle cx="96" cy="102" r="10" />
          <circle cx="144" cy="102" r="10" />
          <circle cx="105" cy="54" r="12" />
          <circle cx="135" cy="54" r="12" />
          <circle cx="120" cy="49" r="13" />
        </g>
      )}

      {/* ==================== 2. LAYERED BOTTOMS & SHOES (Full-body) ==================== */}
      {mode === 'full' && (
        <g>
          {/* Exposed skin lower legs for shorts & skirts */}
          {hasExposedLowerLegs && (
            <g>
              <path
                d="M 105 204 L 106 242 L 116 242 L 117 204 Z"
                fill={skin}
                stroke={stroke}
                strokeWidth="2"
                strokeLinejoin="round"
              />
              <path
                d="M 123 204 L 124 242 L 134 242 L 135 204 Z"
                fill={skin}
                stroke={stroke}
                strokeWidth="2"
                strokeLinejoin="round"
              />
            </g>
          )}

          {/* Bottom 1: Klasik Pantolon (or Executive Suit Trousers) */}
          {(isExecutiveSuit || bottomStyle === 'klasik_pantolon') && (
            <g>
              <path
                d={
                  isFemale
                    ? 'M 102 182 L 105 242 L 117 242 L 119 194 L 121 194 L 123 242 L 135 242 L 138 182 Z'
                    : 'M 99 180 L 102 242 L 116 242 L 119 194 L 121 194 L 124 242 L 138 242 L 141 180 Z'
                }
                fill={effectiveBottomColor}
                stroke={stroke}
                strokeWidth="2.2"
                strokeLinejoin="round"
              />
              {/* Subtle tailored crease */}
              <line x1="110" y1="196" x2="111" y2="238" stroke="#000000" strokeOpacity="0.16" strokeWidth="1.2" />
              <line x1="130" y1="196" x2="129" y2="238" stroke="#000000" strokeOpacity="0.16" strokeWidth="1.2" />
            </g>
          )}

          {/* Bottom 2: Kot Pantolon */}
          {!isExecutiveSuit && bottomStyle === 'kot_pantolon' && (
            <g>
              <path
                d={
                  isFemale
                    ? 'M 102 182 L 104 242 L 117 242 L 119 195 L 121 195 L 123 242 L 136 242 L 138 182 Z'
                    : 'M 99 180 L 101 242 L 116 242 L 119 195 L 121 195 L 124 242 L 139 242 L 141 180 Z'
                }
                fill={effectiveBottomColor}
                stroke={stroke}
                strokeWidth="2.2"
                strokeLinejoin="round"
              />
              {/* Contrast denim stitching & pockets */}
              <path d="M 103 189 Q 110 194 114 184" fill="none" stroke="#C8AE7D" strokeOpacity="0.65" strokeWidth="1.2" />
              <path d="M 137 189 Q 130 194 126 184" fill="none" stroke="#C8AE7D" strokeOpacity="0.65" strokeWidth="1.2" />
              <line x1="120" y1="182" x2="120" y2="195" stroke="#C8AE7D" strokeOpacity="0.6" strokeWidth="1.2" />
              {/* Turned cuffs */}
              <rect x="103" y="236" width="14" height="5" fill="#000000" fillOpacity="0.18" />
              <rect x="123" y="236" width="14" height="5" fill="#000000" fillOpacity="0.18" />
            </g>
          )}

          {/* Bottom 3: Kumaş Şort */}
          {!isExecutiveSuit && bottomStyle === 'kumas_sort' && (
            <g>
              <path
                d={
                  isFemale
                    ? 'M 102 181 L 103 211 L 117 211 L 119 197 L 121 197 L 123 211 L 137 211 L 138 181 Z'
                    : 'M 99 180 L 100 212 L 117 212 L 119 197 L 121 197 L 123 212 L 140 212 L 141 180 Z'
                }
                fill={effectiveBottomColor}
                stroke={stroke}
                strokeWidth="2.2"
                strokeLinejoin="round"
              />
              <line x1="102" y1="186" x2="138" y2="186" stroke={stroke} strokeWidth="1.3" strokeOpacity="0.55" />
            </g>
          )}

          {/* Bottom 4: Kalem Etek */}
          {!isExecutiveSuit && bottomStyle === 'kalem_etek' && (
            <g>
              <path
                d="M 102 180 L 138 180 L 136 220 L 104 220 Z"
                fill={effectiveBottomColor}
                stroke={stroke}
                strokeWidth="2.2"
                strokeLinejoin="round"
              />
              <line x1="103" y1="186" x2="137" y2="186" stroke={stroke} strokeWidth="1.4" />
              <line x1="120" y1="210" x2="120" y2="220" stroke={stroke} strokeWidth="1.4" />
            </g>
          )}

          {/* Bottom 5: Pileli Etek */}
          {!isExecutiveSuit && bottomStyle === 'pileli_etek' && (
            <g>
              <path
                d="M 103 180 L 137 180 L 145 216 Q 120 220 95 216 Z"
                fill={effectiveBottomColor}
                stroke={stroke}
                strokeWidth="2.2"
                strokeLinejoin="round"
              />
              <line x1="112" y1="185" x2="108" y2="216" stroke={stroke} strokeWidth="1.3" strokeOpacity="0.65" />
              <line x1="120" y1="185" x2="120" y2="218" stroke={stroke} strokeWidth="1.3" strokeOpacity="0.65" />
              <line x1="128" y1="185" x2="132" y2="216" stroke={stroke} strokeWidth="1.3" strokeOpacity="0.65" />
            </g>
          )}

          {/* Shoes Layer */}
          {(isExecutiveSuit || shoesStyle === 'klasik') && (
            <g>
              <path
                d="M 101 241 Q 96 249 104 251 L 118 251 L 118 241 Z"
                fill={effectiveShoeColor}
                stroke={stroke}
                strokeWidth="2"
                strokeLinejoin="round"
              />
              <path
                d="M 122 241 L 122 251 L 136 251 Q 144 249 139 241 Z"
                fill={effectiveShoeColor}
                stroke={stroke}
                strokeWidth="2"
                strokeLinejoin="round"
              />
              <line x1="105" y1="244" x2="114" y2="244" stroke="#C8AE7D" strokeWidth="1.4" strokeLinecap="round" />
              <line x1="126" y1="244" x2="135" y2="244" stroke="#C8AE7D" strokeWidth="1.4" strokeLinecap="round" />
            </g>
          )}

          {!isExecutiveSuit && shoesStyle === 'spor' && (
            <g>
              <path
                d="M 101 240 Q 95 247 102 251 L 118 251 L 118 240 Z"
                fill={effectiveShoeColor}
                stroke={stroke}
                strokeWidth="2"
                strokeLinejoin="round"
              />
              <path
                d="M 122 240 L 122 251 L 138 251 Q 145 247 139 240 Z"
                fill={effectiveShoeColor}
                stroke={stroke}
                strokeWidth="2"
                strokeLinejoin="round"
              />
              {/* Crisp off-white sneaker soles */}
              <rect x="99" y="248" width="19" height="3.2" rx="1.5" fill="#E2E8F0" stroke={stroke} strokeWidth="1.1" />
              <rect x="122" y="248" width="19" height="3.2" rx="1.5" fill="#E2E8F0" stroke={stroke} strokeWidth="1.1" />
              {/* Laces */}
              <line x1="106" y1="243" x2="112" y2="243" stroke="#E2E8F0" strokeWidth="1.3" strokeLinecap="round" />
              <line x1="128" y1="243" x2="134" y2="243" stroke="#E2E8F0" strokeWidth="1.3" strokeLinecap="round" />
            </g>
          )}

          {!isExecutiveSuit && shoesStyle === 'bot' && (
            <g>
              <path
                d="M 104 233 L 117 233 L 118 251 L 101 251 Q 96 247 103 241 Z"
                fill={effectiveShoeColor}
                stroke={stroke}
                strokeWidth="2"
                strokeLinejoin="round"
              />
              <path
                d="M 123 233 L 136 233 L 137 241 Q 144 247 139 251 L 122 251 Z"
                fill={effectiveShoeColor}
                stroke={stroke}
                strokeWidth="2"
                strokeLinejoin="round"
              />
              <rect x="99" y="248" width="19" height="3.5" rx="1" fill="#141A23" />
              <rect x="122" y="248" width="19" height="3.5" rx="1" fill="#141A23" />
              <line x1="106" y1="237" x2="114" y2="237" stroke="#C8AE7D" strokeWidth="1.2" />
              <line x1="126" y1="237" x2="134" y2="237" stroke="#C8AE7D" strokeWidth="1.2" />
            </g>
          )}

          {!isExecutiveSuit && shoesStyle === 'babet' && (
            <g>
              <path
                d="M 101 243 Q 97 250 105 251 L 118 251 L 117 243 Q 111 247 105 243 Z"
                fill={effectiveShoeColor}
                stroke={stroke}
                strokeWidth="1.9"
                strokeLinejoin="round"
              />
              <path
                d="M 123 243 L 122 251 L 135 251 Q 143 250 139 243 Q 133 247 123 243 Z"
                fill={effectiveShoeColor}
                stroke={stroke}
                strokeWidth="1.9"
                strokeLinejoin="round"
              />
            </g>
          )}
        </g>
      )}

      {/* ==================== 3. ARMS & HANDS ==================== */}
      <g>
        {isShortSleeveTop ? (
          <>
            {/* Skin forearms */}
            <path
              d={
                isFemale
                  ? 'M 94 134 Q 90 150 89 166 L 98 166 Q 99 152 102 136 Z'
                  : 'M 90 133 Q 87 150 86 168 L 96 168 Q 97 152 100 136 Z'
              }
              fill={skin}
              stroke={stroke}
              strokeWidth="2.1"
              strokeLinejoin="round"
            />
            <path
              d={
                isFemale
                  ? 'M 146 134 Q 150 150 151 166 L 142 166 Q 141 152 138 136 Z'
                  : 'M 150 133 Q 153 150 154 168 L 144 168 Q 143 152 140 136 Z'
              }
              fill={skin}
              stroke={stroke}
              strokeWidth="2.1"
              strokeLinejoin="round"
            />
            {/* Short T-shirt sleeves */}
            <path
              d={
                isFemale
                  ? 'M 99 114 Q 92 124 91 138 L 102 140 L 105 124 Z'
                  : 'M 94 112 Q 87 123 87 138 L 99 140 L 102 124 Z'
              }
              fill={sleeveFill}
              stroke={stroke}
              strokeWidth="2.2"
              strokeLinejoin="round"
            />
            <path
              d={
                isFemale
                  ? 'M 141 114 Q 148 124 149 138 L 138 140 L 135 124 Z'
                  : 'M 146 112 Q 153 123 153 138 L 141 140 L 138 124 Z'
              }
              fill={sleeveFill}
              stroke={stroke}
              strokeWidth="2.2"
              strokeLinejoin="round"
            />
          </>
        ) : (
          <>
            {/* Long sleeves */}
            <path
              d={
                isFemale
                  ? 'M 99 114 Q 90 138 89 166 L 98 166 Q 100 144 105 126 Z'
                  : 'M 94 112 Q 86 138 86 168 L 96 168 Q 98 144 102 126 Z'
              }
              fill={sleeveFill}
              stroke={stroke}
              strokeWidth="2.2"
              strokeLinejoin="round"
            />
            <path
              d={
                isFemale
                  ? 'M 141 114 Q 150 138 151 166 L 142 166 Q 140 144 135 126 Z'
                  : 'M 146 112 Q 154 138 154 168 L 144 168 Q 142 144 138 126 Z'
              }
              fill={sleeveFill}
              stroke={stroke}
              strokeWidth="2.2"
              strokeLinejoin="round"
            />
          </>
        )}

        {/* Hands */}
        <ellipse
          cx={isFemale ? 93.5 : 91}
          cy={isFemale ? 172 : 174}
          rx="5"
          ry="7.5"
          fill={skin}
          stroke={stroke}
          strokeWidth="2"
        />
        <ellipse
          cx={isFemale ? 146.5 : 149}
          cy={isFemale ? 172 : 174}
          rx="5"
          ry="7.5"
          fill={skin}
          stroke={stroke}
          strokeWidth="2"
        />
      </g>

      {/* ==================== 4. TORSO / LAYERED TOPS ==================== */}
      <g>
        <path
          d={
            isFemale
              ? 'M 98 114 Q 120 107 142 114 L 139 184 L 101 184 Z'
              : 'M 94 112 Q 120 105 146 112 L 142 184 L 98 184 Z'
          }
          fill={torsoBaseFill}
          stroke={stroke}
          strokeWidth="2.2"
          strokeLinejoin="round"
        />

        {/* TOP 1: BARISTA ÖNLÜĞÜ */}
        {!isExecutiveSuit && topStyle === 'barista_onlugu' && (
          <g>
            <path
              d="M 109 111 L 109 128 M 131 111 L 131 128"
              stroke={topColor}
              strokeWidth="4.5"
              strokeLinecap="round"
            />
            <path
              d="M 109 111 L 109 128 M 131 111 L 131 128"
              stroke={stroke}
              strokeWidth="1.4"
              strokeLinecap="round"
            />
            <path
              d={
                isFemale
                  ? 'M 105 127 L 135 127 L 140 198 L 100 198 Z'
                  : 'M 103 127 L 137 127 L 142 198 L 98 198 Z'
              }
              fill={topColor}
              stroke={stroke}
              strokeWidth="2.2"
              strokeLinejoin="round"
            />
            <rect x="112" y="135" width="16" height="11" rx="2" fill="none" stroke={stroke} strokeWidth="1.5" />
            <line x1="103" y1="156" x2="137" y2="156" stroke={stroke} strokeWidth="1.6" />
          </g>
        )}

        {/* TOP 2: TİŞÖRT */}
        {!isExecutiveSuit && topStyle === 'tisort' && (
          <g>
            <path
              d="M 110 111 Q 120 121 130 111"
              fill={skin}
              stroke={stroke}
              strokeWidth="1.9"
              strokeLinejoin="round"
            />
            {/* Minimalist chest stripe & pocket */}
            <line
              x1="101"
              y1="142"
              x2="139"
              y2="142"
              stroke="#E2E8F0"
              strokeOpacity="0.24"
              strokeWidth="5"
            />
            <rect
              x="124"
              y="130"
              width="10"
              height="10"
              rx="1.5"
              fill="#000000"
              fillOpacity="0.12"
              stroke={stroke}
              strokeWidth="1.3"
            />
          </g>
        )}

        {/* TOP 3: OFİS GÖMLEĞİ */}
        {!isExecutiveSuit && topStyle === 'ofis_gomlegi' && (
          <g>
            <polygon
              points="110,111 120,124 114,125 106,115"
              fill="#F1F5F9"
              stroke={stroke}
              strokeWidth="1.6"
              strokeLinejoin="round"
            />
            <polygon
              points="130,111 120,124 126,125 134,115"
              fill="#F1F5F9"
              stroke={stroke}
              strokeWidth="1.6"
              strokeLinejoin="round"
            />
            <line x1="120" y1="124" x2="120" y2="183" stroke={stroke} strokeWidth="1.4" />
            {[134, 148, 162, 174].map((by) => (
              <circle key={by} cx="120" cy={by} r="1.6" fill="#E2E8F0" stroke={stroke} strokeWidth="0.9" />
            ))}
            <rect
              x="125"
              y="134"
              width="11"
              height="10"
              rx="1.5"
              fill="#000000"
              fillOpacity="0.1"
              stroke={stroke}
              strokeWidth="1.3"
            />
          </g>
        )}

        {/* TOP 4: KAPÜŞONLU */}
        {!isExecutiveSuit && topStyle === 'kapusonlu' && (
          <g>
            <path d="M 105 112 Q 120 124 135 112" fill="none" stroke={stroke} strokeWidth="2" strokeLinecap="round" />
            <line x1="115" y1="118" x2="115" y2="136" stroke="#E2E8F0" strokeWidth="1.8" strokeLinecap="round" />
            <line x1="125" y1="118" x2="125" y2="136" stroke="#E2E8F0" strokeWidth="1.8" strokeLinecap="round" />
            <path
              d="M 107 156 L 133 156 L 135 174 L 105 174 Z"
              fill="#000000"
              fillOpacity="0.14"
              stroke={stroke}
              strokeWidth="1.6"
              strokeLinejoin="round"
            />
            <rect x="100" y="178" width="40" height="6" rx="2" fill="#000000" fillOpacity="0.18" />
          </g>
        )}

        {/* TOP 5: BLAZER CEKET */}
        {!isExecutiveSuit && topStyle === 'blazer_ceket' && (
          <g>
            {/* Open inner crew tee */}
            <polygon
              points="111,111 129,111 126,183 114,183"
              fill="#E2E8F0"
              stroke={stroke}
              strokeWidth="1.4"
            />
            {/* Tailored lapels */}
            <polygon
              points="109,112 117,150 105,142"
              fill="#000000"
              fillOpacity="0.16"
              stroke={stroke}
              strokeWidth="1.5"
              strokeLinejoin="round"
            />
            <polygon
              points="131,112 123,150 135,142"
              fill="#000000"
              fillOpacity="0.16"
              stroke={stroke}
              strokeWidth="1.5"
              strokeLinejoin="round"
            />
            {/* Pocket square & button */}
            <polygon points="127,137 135,137 133,133" fill="#C8AE7D" />
            <circle cx="115" cy="158" r="1.8" fill="#C8AE7D" stroke={stroke} strokeWidth="0.9" />
            <circle cx="115" cy="170" r="1.8" fill="#C8AE7D" stroke={stroke} strokeWidth="0.9" />
          </g>
        )}

        {/* TOP 6: KOT CEKET */}
        {!isExecutiveSuit && topStyle === 'kot_ceket' && (
          <g>
            {/* Light inner tee */}
            <polygon
              points="112,111 128,111 127,183 113,183"
              fill="#DCE3EC"
              stroke={stroke}
              strokeWidth="1.4"
            />
            {/* Pointed denim jacket collar */}
            <polygon points="110,111 116,123 105,119" fill={topColor} stroke={stroke} strokeWidth="1.5" />
            <polygon points="130,111 124,123 135,119" fill={topColor} stroke={stroke} strokeWidth="1.5" />
            {/* Twin chest flap pockets */}
            <rect x="103" y="131" width="9" height="10" rx="1.5" fill="#000000" fillOpacity="0.12" stroke={stroke} strokeWidth="1.3" />
            <rect x="128" y="131" width="9" height="10" rx="1.5" fill="#000000" fillOpacity="0.12" stroke={stroke} strokeWidth="1.3" />
            {/* Brass buttons */}
            {[132, 148, 164].map((by) => (
              <circle key={by} cx="112" cy={by} r="1.6" fill="#C8AE7D" stroke={stroke} strokeWidth="0.8" />
            ))}
          </g>
        )}

        {/* TOP 7: İŞÇİ TULUMU */}
        {!isExecutiveSuit && topStyle === 'isci_tulumu' && (
          <g>
            <rect x="106" y="111" width="6" height="22" fill={topColor} stroke={stroke} strokeWidth="1.6" />
            <rect x="128" y="111" width="6" height="22" fill={topColor} stroke={stroke} strokeWidth="1.6" />
            <circle cx="109" cy="131" r="2.1" fill="#C8AE7D" stroke={stroke} strokeWidth="1" />
            <circle cx="131" cy="131" r="2.1" fill="#C8AE7D" stroke={stroke} strokeWidth="1" />
            <path
              d="M 104 131 L 136 131 L 138 154 L 142 188 L 98 188 L 102 154 Z"
              fill={topColor}
              stroke={stroke}
              strokeWidth="2.2"
              strokeLinejoin="round"
            />
            <rect
              x="111"
              y="138"
              width="18"
              height="12"
              rx="2"
              fill="#000000"
              fillOpacity="0.14"
              stroke={stroke}
              strokeWidth="1.4"
            />
            <line x1="101" y1="164" x2="139" y2="164" stroke={stroke} strokeWidth="1.5" />
          </g>
        )}

        {/* EXECUTIVE PROGRESSION OVERRIDE: TAKIM ELBİSE */}
        {isExecutiveSuit && (
          <g>
            <polygon points="110,111 130,111 120,145" fill="#F1F5F9" stroke={stroke} strokeWidth="1.5" />
            <polygon points="118,116 122,116 124,138 120,145 116,138" fill="#C8AE7D" stroke={stroke} strokeWidth="1.2" />
            <polygon points="109,112 118,144 106,138" fill="#2F3B4E" stroke={stroke} strokeWidth="1.4" />
            <polygon points="131,112 122,144 134,138" fill="#2F3B4E" stroke={stroke} strokeWidth="1.4" />
            <polygon points="127,138 135,138 133,134" fill="#C8AE7D" />
          </g>
        )}
      </g>

      {/* ==================== 5. NECK, EARS & EARRINGS ==================== */}
      <rect x="113" y="99" width="14" height="16" rx="5" fill={skin} stroke={stroke} strokeWidth="2" />
      <circle cx="98" cy="83" r="5" fill={skin} stroke={stroke} strokeWidth="2" />
      <circle cx="142" cy="83" r="5" fill={skin} stroke={stroke} strokeWidth="2" />

      {accessories.earring === 'altin_halka' && (
        <g>
          <circle cx="96.5" cy="90" r="3.4" fill="none" stroke="#C8AE7D" strokeWidth="2.2" />
          <circle cx="143.5" cy="90" r="3.4" fill="none" stroke="#C8AE7D" strokeWidth="2.2" />
        </g>
      )}
      {accessories.earring === 'inci_kupe' && (
        <g>
          <circle cx="96.8" cy="88.5" r="2.7" fill="#F1EFEA" stroke={stroke} strokeWidth="1.2" />
          <circle cx="143.2" cy="88.5" r="2.7" fill="#F1EFEA" stroke={stroke} strokeWidth="1.2" />
        </g>
      )}

      {/* ==================== 6. HEAD & FACIAL FEATURES ==================== */}
      <path
        d={
          isFemale
            ? 'M 99 78 Q 99 56 120 56 Q 141 56 141 78 Q 141 102 120 105 Q 99 102 99 78 Z'
            : 'M 98 77 Q 98 55 120 55 Q 142 55 142 77 L 140 94 Q 134 105 120 106 Q 106 105 100 94 Z'
        }
        fill={skin}
        stroke={stroke}
        strokeWidth="2.2"
      />

      <g>
        {/* Eyebrows */}
        <path
          d={isFemale ? 'M 106 74 Q 111 71.5 115 73.5' : 'M 105 73 L 116 73.5'}
          fill="none"
          stroke={hair}
          strokeWidth={isFemale ? '1.8' : '2.4'}
          strokeLinecap="round"
        />
        <path
          d={isFemale ? 'M 125 73.5 Q 129 71.5 134 74' : 'M 124 73.5 L 135 73'}
          fill="none"
          stroke={hair}
          strokeWidth={isFemale ? '1.8' : '2.4'}
          strokeLinecap="round"
        />
        {/* Eyes */}
        <circle cx="111" cy="81" r="2.3" fill={stroke} />
        <circle cx="129" cy="81" r="2.3" fill={stroke} />
        {isFemale && (
          <>
            <line x1="107.5" y1="79.5" x2="109" y2="80.5" stroke={stroke} strokeWidth="1.2" strokeLinecap="round" />
            <line x1="132.5" y1="79.5" x2="131" y2="80.5" stroke={stroke} strokeWidth="1.2" strokeLinecap="round" />
          </>
        )}
        {/* Cheek blush */}
        <ellipse cx="105" cy="87.5" rx="3.4" ry="1.8" fill="#D98B7C" opacity={isFemale ? '0.45' : '0.2'} />
        <ellipse cx="135" cy="87.5" rx="3.4" ry="1.8" fill="#D98B7C" opacity={isFemale ? '0.45' : '0.2'} />
        {/* Nose */}
        <path d="M 120 82 L 119 88 L 121.5 88" fill="none" stroke={stroke} strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round" opacity="0.65" />

        {/* FACIAL HAIR (3 styles, male only) */}
        {profile.gender === 'male' && accessories.facialHair === 'kirli_sakal' && (
          <path
            d="M 101 89 Q 104 104 120 106 Q 136 104 139 89 Q 133 95 120 95 Q 107 95 101 89 Z"
            fill={hair}
            opacity="0.34"
          />
        )}
        {profile.gender === 'male' && accessories.facialHair === 'bakimli_sakal' && (
          <g>
            <path
              d="M 101 89 Q 103 105 120 107 Q 137 105 139 89 Q 133 96 120 96 Q 107 96 101 89 Z"
              fill={hair}
              opacity="0.9"
              stroke={stroke}
              strokeWidth="1.3"
            />
            <path
              d="M 111 91 Q 120 88 129 91 Q 124 94.5 120 93 Q 116 94.5 111 91 Z"
              fill={hair}
              stroke={stroke}
              strokeWidth="1.2"
            />
          </g>
        )}
        {profile.gender === 'male' && accessories.facialHair === 'klasik_biyik' && (
          <path
            d="M 109 91.5 Q 115 88 120 90 Q 125 88 131 91.5 Q 126 94.5 120 92.6 Q 114 94.5 109 91.5 Z"
            fill={hair}
            stroke={stroke}
            strokeWidth="1.2"
          />
        )}

        {/* Smile */}
        <path
          d="M 114 94 Q 120 98.8 126 94"
          fill="none"
          stroke={hasFullBeard ? '#F1F5F9' : stroke}
          strokeWidth="1.8"
          strokeLinecap="round"
        />

        {/* EYEWEAR (3 styles) */}
        {accessories.eyewear === 'klasik_gozluk' && (
          <g>
            <rect x="103" y="76" width="14.5" height="10.5" rx="3" fill="#7E96B0" fillOpacity="0.18" stroke="#181F29" strokeWidth="1.8" />
            <rect x="122.5" y="76" width="14.5" height="10.5" rx="3" fill="#7E96B0" fillOpacity="0.18" stroke="#181F29" strokeWidth="1.8" />
            <line x1="117.5" y1="80.5" x2="122.5" y2="80.5" stroke="#181F29" strokeWidth="1.8" />
            <line x1="99" y1="80" x2="103" y2="80" stroke="#181F29" strokeWidth="1.6" />
            <line x1="137" y1="80" x2="141" y2="80" stroke="#181F29" strokeWidth="1.6" />
          </g>
        )}
        {accessories.eyewear === 'yuvarlak_gozluk' && (
          <g>
            <circle cx="110.5" cy="81" r="6.5" fill="#7E96B0" fillOpacity="0.15" stroke="#C8AE7D" strokeWidth="1.9" />
            <circle cx="129.5" cy="81" r="6.5" fill="#7E96B0" fillOpacity="0.15" stroke="#C8AE7D" strokeWidth="1.9" />
            <line x1="117" y1="80.5" x2="123" y2="80.5" stroke="#C8AE7D" strokeWidth="1.7" />
            <line x1="99" y1="80" x2="104" y2="80" stroke="#C8AE7D" strokeWidth="1.6" />
            <line x1="136" y1="80" x2="141" y2="80" stroke="#C8AE7D" strokeWidth="1.6" />
          </g>
        )}
        {accessories.eyewear === 'gunes_gozlugu' && (
          <g>
            <path d="M 102 76.5 L 117.5 76.5 L 116.5 85.5 Q 110 88 103.5 85 Z" fill="#18202B" fillOpacity="0.92" stroke="#181F29" strokeWidth="1.8" />
            <path d="M 122.5 76.5 L 138 76.5 L 136.5 85 Q 130 88 123.5 85.5 Z" fill="#18202B" fillOpacity="0.92" stroke="#181F29" strokeWidth="1.8" />
            <line x1="117.5" y1="79" x2="122.5" y2="79" stroke="#181F29" strokeWidth="2" />
            <line x1="99" y1="78.5" x2="102.5" y2="78.5" stroke="#181F29" strokeWidth="1.8" />
            <line x1="137.5" y1="78.5" x2="141" y2="78.5" stroke="#181F29" strokeWidth="1.8" />
            {/* Subtle reflection line */}
            <line x1="106" y1="79" x2="110" y2="83.5" stroke="#94A3B8" strokeWidth="1.1" strokeOpacity="0.55" strokeLinecap="round" />
            <line x1="126" y1="79" x2="130" y2="83.5" stroke="#94A3B8" strokeWidth="1.1" strokeOpacity="0.55" strokeLinecap="round" />
          </g>
        )}
      </g>

      {/* ==================== 7. FRONT HAIR LAYER ==================== */}
      {profile.hairStyle === 'uzun' && (
        <path
          d="M 97 78 Q 98 51 120 51 Q 142 51 143 78 Q 134 65 122 64 Q 108 64 97 78 Z"
          fill={hair}
          stroke={stroke}
          strokeWidth="2.2"
          strokeLinejoin="round"
        />
      )}
      {isBunHair && (
        <path
          d="M 98 78 Q 98 52 120 52 Q 142 52 142 78 Q 132 64 120 64 Q 108 64 98 78 Z"
          fill={hair}
          stroke={stroke}
          strokeWidth="2.2"
          strokeLinejoin="round"
        />
      )}
      {profile.hairStyle === 'kut' && (
        <path
          d="M 96 79 Q 97 51 120 51 Q 143 51 144 79 Q 136 66 120 66 Q 104 66 96 79 Z"
          fill={hair}
          stroke={stroke}
          strokeWidth="2.2"
          strokeLinejoin="round"
        />
      )}
      {profile.hairStyle === 'dalgali' && (
        <path
          d="M 96 78 Q 98 49 120 50 Q 143 49 144 78 Q 134 63 124 67 Q 112 61 96 78 Z"
          fill={hair}
          stroke={stroke}
          strokeWidth="2.2"
          strokeLinejoin="round"
        />
      )}
      {profile.hairStyle === 'at_kuyrugu' && (
        <path
          d="M 98 77 Q 98 51 120 51 Q 142 51 142 77 Q 132 62 120 63 Q 107 62 98 77 Z"
          fill={hair}
          stroke={stroke}
          strokeWidth="2.2"
          strokeLinejoin="round"
        />
      )}
      {profile.hairStyle === 'orgulu' && (
        <path
          d="M 97 78 Q 98 51 120 51 Q 142 51 143 78 Q 133 65 120 63 Q 107 65 97 78 Z"
          fill={hair}
          stroke={stroke}
          strokeWidth="2.2"
          strokeLinejoin="round"
        />
      )}
      {profile.hairStyle === 'kivircik' && (
        <path
          d="M 97 75 Q 98 54 120 54 Q 142 54 143 75 Q 134 64 126 67 Q 120 61 114 67 Q 106 64 97 75 Z"
          fill={hair}
          stroke={stroke}
          strokeWidth="2.1"
          strokeLinejoin="round"
        />
      )}
      {profile.hairStyle === 'modern' && (
        <path
          d="M 98 76 Q 97 51 116 46 Q 138 45 144 66 L 142 76 Q 133 61 118 62 Q 106 63 98 76 Z"
          fill={hair}
          stroke={stroke}
          strokeWidth="2.2"
          strokeLinejoin="round"
        />
      )}
      {profile.hairStyle === 'kisa' && (
        <path
          d="M 98 76 Q 97 50 120 50 Q 143 50 142 76 Q 136 62 120 62 Q 104 62 98 76 Z"
          fill={hair}
          stroke={stroke}
          strokeWidth="2.2"
          strokeLinejoin="round"
        />
      )}
      {profile.hairStyle === 'yan_ayrik' && (
        <path
          d="M 97 77 Q 96 49 122 49 Q 144 50 142 76 Q 135 63 115 62 Q 105 64 97 77 Z"
          fill={hair}
          stroke={stroke}
          strokeWidth="2.2"
          strokeLinejoin="round"
        />
      )}
      {profile.hairStyle === 'daginik' && (
        <path
          d="M 97 76 L 94 64 L 104 54 L 114 47 L 122 52 L 132 48 L 141 58 L 145 69 L 142 76 Q 131 62 120 64 Q 108 61 97 76 Z"
          fill={hair}
          stroke={stroke}
          strokeWidth="2.2"
          strokeLinejoin="round"
        />
      )}
      {profile.hairStyle === 'kisa_kesim' && (
        <path
          d="M 99 73 Q 99 53 120 53 Q 141 53 141 73 Q 133 64 120 64 Q 107 64 99 73 Z"
          fill={hair}
          stroke={stroke}
          strokeWidth="2"
          strokeLinejoin="round"
        />
      )}

      {/* ==================== 8. HAT LAYER (ABOVE FRONT HAIR) ==================== */}
      {accessories.hat === 'kep' && (
        <g>
          {/* Cap dome */}
          <path
            d="M 96 63 Q 97 41 120 41 Q 143 41 144 63 Z"
            fill="#344256"
            stroke={stroke}
            strokeWidth="2.1"
            strokeLinejoin="round"
          />
          {/* Cap top button */}
          <circle cx="120" cy="40.5" r="2.5" fill="#C8AE7D" stroke={stroke} strokeWidth="1.2" />
          {/* Curved visor */}
          <path
            d="M 94 63 Q 122 57 152 64 Q 143 69 120 66 Q 102 66 94 63 Z"
            fill="#273344"
            stroke={stroke}
            strokeWidth="2"
            strokeLinejoin="round"
          />
          {/* Minimalist crest patch */}
          <rect x="115" y="49" width="10" height="7" rx="1.5" fill="#C8AE7D" stroke={stroke} strokeWidth="1.1" />
        </g>
      )}
      {accessories.hat === 'bere' && (
        <g>
          <path
            d="M 96 63 Q 96 39 120 39 Q 144 39 144 63 Z"
            fill="#5E738B"
            stroke={stroke}
            strokeWidth="2.1"
            strokeLinejoin="round"
          />
          {/* Ribbed fold cuff */}
          <rect x="95" y="56" width="50" height="10" rx="4" fill="#4B5F75" stroke={stroke} strokeWidth="2" />
          {[103, 111, 120, 129, 137].map((rx) => (
            <line key={rx} x1={rx} y1="57" x2={rx} y2="65" stroke={stroke} strokeWidth="1.2" strokeOpacity="0.55" />
          ))}
        </g>
      )}
      {accessories.hat === 'fotr' && (
        <g>
          {/* Indented fedora crown */}
          <path
            d="M 101 59 L 105 40 Q 120 44 135 40 L 139 59 Z"
            fill="#2C3646"
            stroke={stroke}
            strokeWidth="2.1"
            strokeLinejoin="round"
          />
          {/* Matte gold ribbon band */}
          <rect x="101.5" y="53" width="37" height="5" fill="#C8AE7D" stroke={stroke} strokeWidth="1.2" />
          {/* Wide fedora brim */}
          <path
            d="M 88 61 Q 120 55 152 61 Q 120 66 88 61 Z"
            fill="#232B38"
            stroke={stroke}
            strokeWidth="2"
            strokeLinejoin="round"
          />
        </g>
      )}
    </svg>
  );
}
