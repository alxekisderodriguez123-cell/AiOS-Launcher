import React, { useMemo } from 'react';
import { WALLPAPERS } from '../data/presets';

interface AiOSWallpaperProps {
  wallpaperId: string;
  customWallpaperDataUrl: string | null;
  isDark: boolean;
}

export const AiOSWallpaper: React.FC<AiOSWallpaperProps> = ({
  wallpaperId,
  customWallpaperDataUrl,
  isDark,
}) => {
  const preset = useMemo(
    () => WALLPAPERS.find((w) => w.id === wallpaperId) ?? WALLPAPERS[0],
    [wallpaperId]
  );

  if (customWallpaperDataUrl) {
    return (
      <div className="fixed inset-0 z-0 pointer-events-none overflow-hidden" aria-hidden="true">
        <img
          src={customWallpaperDataUrl}
          alt=""
          className="w-full h-full object-cover scale-[1.03]"
        />
        <div
          className={`absolute inset-0 ${
            isDark ? 'bg-black/28' : 'bg-white/10'
          }`}
        />
      </div>
    );
  }

  return (
    <div
      className="fixed inset-0 z-0 pointer-events-none overflow-hidden"
      style={{ background: preset.background }}
      aria-hidden="true"
    >
      <svg
        viewBox="0 0 1000 1600"
        preserveAspectRatio="xMidYMid slice"
        className="w-full h-full"
      >
        <defs>
          {preset.accentOrbs.map((orb, idx) => (
            <radialGradient
              key={`${preset.id}-orb-${idx}`}
              id={`${preset.id}-orb-${idx}`}
              cx={orb.cx}
              cy={orb.cy}
              r={orb.r}
            >
              <stop offset="0%" stopColor={orb.color} />
              <stop offset="100%" stopColor="rgba(0,0,0,0)" />
            </radialGradient>
          ))}
        </defs>

        {preset.accentOrbs.map((_, idx) => (
          <rect
            key={`${preset.id}-rect-${idx}`}
            x="0"
            y="0"
            width="1000"
            height="1600"
            fill={`url(#${preset.id}-orb-${idx})`}
          />
        ))}

        {/* Subtle geometric waves so optical refraction and lens curvature read unmistakably */}
        {preset.hasOpticalGrid && (
          <g
            stroke={
              preset.tone === 'dark'
                ? 'rgba(255,255,255,0.08)'
                : 'rgba(119,121,232,0.12)'
            }
            strokeWidth="1.2"
            fill="none"
          >
            {Array.from({ length: 14 }).map((_, i) => {
              const y = 80 + i * 115;
              const amp = 46 + (i % 3) * 18;
              return (
                <path
                  key={`wave-${i}`}
                  d={`M -40 ${y} Q 260 ${y - amp}, 520 ${y} T 1040 ${y}`}
                />
              );
            })}
          </g>
        )}
      </svg>

      {/* Subtle ambient depth scrim when theme mode differs from wallpaper tone */}
      {isDark && preset.tone === 'light' && (
        <div className="absolute inset-0 bg-[#101222]/62 transition-colors duration-300" />
      )}
      {!isDark && preset.tone === 'dark' && (
        <div className="absolute inset-0 bg-white/12 transition-colors duration-300" />
      )}
    </div>
  );
};
