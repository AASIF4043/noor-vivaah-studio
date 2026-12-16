import React from 'react';
import { WeddingTheme } from '../types';

interface EmblemProps {
  type: 'ganesh' | 'bismillah';
  color: string;
  size?: number;
  className?: string;
}

export const MotifEmblem: React.FC<EmblemProps> = ({
  type,
  color,
  size = 44,
  className = '',
}) => {
  if (type === 'bismillah') {
    return (
      <svg
        width={size}
        height={size}
        viewBox="0 0 80 80"
        fill="none"
        className={className}
        aria-label="Islamic Crescent & Star Emblem"
      >
        <circle cx="40" cy="40" r="35" stroke={color} strokeWidth="1.2" opacity="0.55" />
        <circle cx="40" cy="40" r="30" stroke={color} strokeWidth="0.7" strokeDasharray="2 3" opacity="0.5" />
        <path
          d="M45.5 21.5a18.5 18.5 0 1 0 13.8 30.8A14.8 14.8 0 1 1 45.5 21.5Z"
          fill={color}
        />
        <path
          d="M53.5 26.5l1.7 4 4 1.7-4 1.7-1.7 4-1.7-4-4-1.7 4-1.7 1.7-4Z"
          fill={color}
        />
        <circle cx="40" cy="10" r="1.4" fill={color} />
        <circle cx="40" cy="70" r="1.4" fill={color} />
      </svg>
    );
  }

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 80 80"
      fill="none"
      className={className}
      aria-label="Minimalist Ganesh Emblem"
    >
      <circle cx="40" cy="40" r="35" stroke={color} strokeWidth="1.2" opacity="0.55" />
      <path
        d="M40 16c-5 0-8.5 3.6-8.5 8.2 0 2.8 1.6 5.2 3.8 6.4-5.8 2.2-10.3 7.6-10.3 14.4 0 5.4 3.6 9.8 9 11.2"
        stroke={color}
        strokeWidth="1.8"
        strokeLinecap="round"
      />
      <path
        d="M40 16c5 0 8.5 3.6 8.5 8.2 0 2.8-1.6 5.2-3.8 6.4 5.8 2.2 10.3 7.6 10.3 14.4 0 5.4-3.6 9.8-9 11.2"
        stroke={color}
        strokeWidth="1.8"
        strokeLinecap="round"
      />
      <path
        d="M40 30c0 10.5-1 18.5 4.2 21.8 2.8 1.8 6.8.8 6.8-2.2 0-2-1.8-3.2-3.8-2.4"
        stroke={color}
        strokeWidth="2.1"
        strokeLinecap="round"
      />
      <path d="M36 23.5h8" stroke={color} strokeWidth="1.4" strokeLinecap="round" />
      <circle cx="40" cy="20" r="1.7" fill={color} />
    </svg>
  );
};

interface MiniCoverProps {
  theme: WeddingTheme;
}

export const ThemeMiniCover: React.FC<MiniCoverProps> = ({ theme }) => {
  const { palette, openingType, headerEmblem, coverHeading, backdropImage } = theme;
  const borderCol = palette.accent;

  // Bespoke luxury painted architectural cover preview across all 36 themes
  if (backdropImage) {
    const isRibbonBox =
      openingType === 'satin-ribbon-box' || openingType === 'shagun-box';
    const hasDoorSeam =
      openingType === 'lace-palace-doors' ||
      openingType === 'olive-curtain-garden' ||
      openingType === 'white-jali-arch' ||
      openingType === 'rose-doors' ||
      openingType === 'jharokha-shutters' ||
      openingType === 'marble-doors' ||
      openingType === 'mughal-jali' ||
      openingType === 'mashrabiya-doors' ||
      openingType === 'velvet-curtain' ||
      openingType === 'zardozi-curtain';

    const overlayGradient =
      openingType === 'olive-curtain-garden'
        ? 'linear-gradient(180deg, rgba(78,95,62,0.58) 0%, rgba(78,95,62,0.28) 48%, rgba(44,54,35,0.62) 100%)'
        : openingType === 'peony-silk-curtains'
          ? 'linear-gradient(90deg, rgba(235,198,205,0.72) 0%, rgba(255,250,248,0.18) 50%, rgba(235,198,205,0.72) 100%)'
          : openingType === 'satin-ribbon-box'
            ? 'linear-gradient(180deg, rgba(245,228,230,0.45) 0%, rgba(255,255,255,0.12) 55%, rgba(122,37,56,0.34) 100%)'
            : palette.isDark
              ? `linear-gradient(180deg, ${palette.bg}66 0%, ${palette.bg}2E 46%, ${palette.bg}99 100%)`
              : 'linear-gradient(180deg, rgba(255,252,246,0.22) 0%, rgba(255,252,246,0.08) 50%, rgba(24,20,16,0.38) 100%)';

    const editionKicker = theme.isRoyalCinema
      ? 'ROYAL CINEMA'
      : theme.collection === 'muslim'
        ? 'NIKAH EDITION'
        : 'ROYAL INVITE';

    return (
      <div
        className="relative w-full aspect-[4/5] overflow-hidden flex items-center justify-center select-none"
        style={{ background: palette.bg }}
      >
        <img
          src={backdropImage}
          alt={theme.name}
          className="absolute inset-0 w-full h-full object-cover"
        />
        <div
          className="absolute inset-0"
          style={{ background: overlayGradient }}
        />
        {isRibbonBox && (
          <>
            <div
              className="absolute inset-y-0 left-1/2 -translate-x-1/2 w-3 shadow-sm opacity-85"
              style={{
                background:
                  openingType === 'satin-ribbon-box' ? '#7A8E74' : borderCol,
              }}
            />
            <div
              className="absolute inset-x-0 top-1/2 -translate-y-1/2 h-3 shadow-sm opacity-85"
              style={{
                background:
                  openingType === 'satin-ribbon-box' ? '#7A8E74' : borderCol,
              }}
            />
          </>
        )}
        {hasDoorSeam && (
          <div
            className="absolute inset-y-0 left-1/2 -translate-x-1/2 w-px opacity-75"
            style={{ background: borderCol }}
          />
        )}
        <div
          className="relative z-10 w-[74%] rounded-t-[76px] rounded-b-xl border px-3 py-4 flex flex-col items-center text-center backdrop-blur-[3px] shadow-md"
          style={{
            background: palette.isDark
              ? 'rgba(14,17,24,0.80)'
              : 'rgba(252,250,245,0.87)',
            borderColor: borderCol,
          }}
        >
          <MotifEmblem type={headerEmblem} color={palette.accent} size={28} />
          <p
            className="font-display text-sm font-semibold mt-1.5 leading-tight"
            style={{ color: palette.isDark ? '#FAF5EB' : palette.primary }}
          >
            {coverHeading}
          </p>
          <span
            className="text-[8px] tracking-[0.18em] mt-1 uppercase"
            style={{ color: palette.isDark ? '#E4D2B3' : palette.textMuted }}
          >
            {editionKicker}
          </span>
        </div>
      </div>
    );
  }

  return (
    <div
      className="relative w-full aspect-[4/5] overflow-hidden flex items-center justify-center select-none"
      style={{
        background: `radial-gradient(circle at 50% 30%, ${palette.bgSecondary}, ${palette.bg})`,
      }}
    >
      {/* Ambient floating corner blooms */}
      <span
        className="absolute -top-4 -left-4 w-16 h-16 rounded-full opacity-35 blur-md"
        style={{ background: palette.petalColors[0] }}
      />
      <span
        className="absolute -bottom-5 -right-5 w-20 h-20 rounded-full opacity-30 blur-md"
        style={{ background: palette.petalColors[1] }}
      />

      {/* Distinct architectural silhouette based on openingType */}
      {openingType === 'marigold-curtain' || openingType === 'dholki-canopy' ? (
        <div className="relative w-[78%] h-[82%] rounded-t-[84px] rounded-b-xl border flex flex-col items-center justify-center px-3 overflow-hidden"
          style={{ background: palette.surface, borderColor: borderCol }}>
          {/* Vertical garlands */}
          <div className="absolute inset-y-0 left-2 flex flex-col justify-around py-1">
            {[0, 1, 2, 3, 4, 5, 6].map((i) => (
              <span key={i} className="w-2.5 h-2.5 rounded-full" style={{ background: palette.petalColors[i % 2] }} />
            ))}
          </div>
          <div className="absolute inset-y-0 right-2 flex flex-col justify-around py-1">
            {[0, 1, 2, 3, 4, 5, 6].map((i) => (
              <span key={i} className="w-2.5 h-2.5 rounded-full" style={{ background: palette.petalColors[(i + 1) % 2] }} />
            ))}
          </div>
          <MotifEmblem type={headerEmblem} color={palette.accent} size={32} />
          <p className="font-display text-sm mt-2 text-center leading-tight" style={{ color: palette.primary }}>
            {coverHeading}
          </p>
        </div>
      ) : openingType === 'shagun-box' || openingType === 'noir-envelope' || openingType === 'crescent-envelope' ? (
        <div
          className="relative w-[80%] h-[56%] rounded-lg border flex flex-col items-center justify-center px-3 shadow-md"
          style={{
            background: palette.surface,
            borderColor: borderCol,
          }}
        >
          {openingType === 'shagun-box' ? (
            <>
              <div className="absolute inset-y-0 left-1/2 -translate-x-1/2 w-2.5 opacity-80" style={{ background: borderCol }} />
              <div className="absolute -top-3 left-1/2 -translate-x-1/2 w-10 h-4 rounded-full border-2" style={{ borderColor: borderCol }} />
            </>
          ) : (
            <svg viewBox="0 0 200 110" className="absolute inset-0 w-full h-full opacity-55" preserveAspectRatio="none">
              <path d="M0 0 L100 62 L200 0" stroke={borderCol} strokeWidth="1.5" fill="none" />
            </svg>
          )}
          <div className="relative z-10 flex flex-col items-center">
            <MotifEmblem type={headerEmblem} color={palette.accent} size={30} />
            <p className="font-display text-sm mt-2 text-center" style={{ color: palette.primary }}>
              {coverHeading}
            </p>
          </div>
        </div>
      ) : openingType === 'camera-iris' || openingType === 'botanical-wreath' || openingType === 'rangoli-draw' || openingType === 'moon-clouds' ? (
        <div
          className="relative w-[74%] aspect-square rounded-full border-2 flex flex-col items-center justify-center px-3 shadow-sm"
          style={{
            background: openingType === 'camera-iris'
              ? `conic-gradient(from 40deg, ${palette.surface}, ${palette.bgSecondary}, ${palette.surface})`
              : palette.surface,
            borderColor: borderCol,
          }}
        >
          <div
            className="absolute inset-2 rounded-full border border-dashed opacity-55"
            style={{ borderColor: borderCol }}
          />
          <MotifEmblem type={headerEmblem} color={palette.accent} size={32} />
          <p className="font-display text-xs mt-1.5 text-center leading-tight" style={{ color: palette.primary }}>
            {coverHeading}
          </p>
        </div>
      ) : openingType === 'oyster-pearl' || openingType === 'lotus-bloom' ? (
        <div className="relative flex flex-col items-center justify-center w-full px-4">
          <div
            className="w-28 h-28 rounded-full border flex flex-col items-center justify-center shadow-lg"
            style={{
              background: `radial-gradient(circle at 35% 30%, #FFFFFF, ${palette.petalColors[0]} 75%, ${palette.bgSecondary})`,
              borderColor: borderCol,
            }}
          >
            <MotifEmblem type={headerEmblem} color={palette.primary} size={28} />
            <p className="font-display text-[11px] mt-1 text-center px-2" style={{ color: palette.isDark ? '#113038' : palette.primary }}>
              {coverHeading}
            </p>
          </div>
          <div className="mt-2.5 flex items-center gap-1.5">
            <span className="w-6 h-1.5 rounded-full opacity-70" style={{ background: palette.accent }} />
            <span className="w-10 h-1.5 rounded-full opacity-90" style={{ background: palette.accent }} />
            <span className="w-6 h-1.5 rounded-full opacity-70" style={{ background: palette.accent }} />
          </div>
        </div>
      ) : (
        /* Classic Mughal / Palace Arch silhouette (Rose Doors, Jharokha, Velvet Curtain, Glass Dome, Marble Doors, Mughal Jali, Zardozi, etc.) */
        <div
          className="relative w-[72%] h-[80%] rounded-t-[96px] rounded-b-lg border flex flex-col items-center justify-center px-3 overflow-hidden shadow-sm"
          style={{
            background:
              openingType === 'rose-doors' || openingType === 'velvet-curtain' || openingType === 'zardozi-curtain'
                ? palette.primary
                : openingType === 'jharokha-shutters' || openingType === 'mughal-jali'
                  ? palette.bgSecondary
                  : palette.surface,
            borderColor: borderCol,
          }}
        >
          {/* Center seam for double doors / shutters / curtains */}
          {(openingType === 'rose-doors' ||
            openingType === 'jharokha-shutters' ||
            openingType === 'marble-doors' ||
            openingType === 'mughal-jali' ||
            openingType === 'mashrabiya-doors' ||
            openingType === 'velvet-curtain' ||
            openingType === 'zardozi-curtain') && (
            <div
              className="absolute inset-y-0 left-1/2 -translate-x-1/2 w-px opacity-55"
              style={{ background: borderCol }}
            />
          )}
          {/* Inner hairline arch */}
          <div
            className="absolute inset-2 rounded-t-[86px] rounded-b border opacity-55 pointer-events-none"
            style={{ borderColor: borderCol }}
          />
          <MotifEmblem
            type={headerEmblem}
            color={
              openingType === 'rose-doors' || openingType === 'velvet-curtain' || openingType === 'zardozi-curtain'
                ? palette.accent
                : palette.accent
            }
            size={34}
          />
          <p
            className="font-display text-sm mt-2 text-center leading-tight relative z-10"
            style={{
              color:
                openingType === 'rose-doors' || openingType === 'velvet-curtain' || openingType === 'zardozi-curtain'
                  ? '#FAF5EC'
                  : palette.primary,
            }}
          >
            {coverHeading}
          </p>
          <span
            className="text-[9px] tracking-[0.18em] mt-1 opacity-75 relative z-10 text-center"
            style={{
              color:
                openingType === 'rose-doors' || openingType === 'velvet-curtain' || openingType === 'zardozi-curtain'
                  ? '#F3DFC1'
                  : palette.textMuted,
            }}
          >
            {theme.collection === 'muslim' ? 'NIKAH EDITION' : 'ROYAL INVITE'}
          </span>
        </div>
      )}
    </div>
  );
};
