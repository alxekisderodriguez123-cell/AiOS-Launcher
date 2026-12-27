import React from 'react';

export const AiOSWallpaper: React.FC = () => {
  return (
    <div
      className="fixed inset-0 z-0 aios-wallpaper pointer-events-none overflow-hidden"
      aria-hidden="true"
    >
      <svg
        viewBox="0 0 1000 1600"
        preserveAspectRatio="xMidYMid slice"
        className="w-full h-full"
      >
        <defs>
          <radialGradient id="aios-glow-top-left" cx="13%" cy="19%" r="78%">
            <stop offset="0%" stopColor="rgba(255, 255, 255, 0.82)" />
            <stop offset="100%" stopColor="rgba(255, 255, 255, 0)" />
          </radialGradient>
          <radialGradient id="aios-glow-bottom-right" cx="94%" cy="69%" r="68%">
            <stop offset="0%" stopColor="rgba(229, 185, 238, 0.47)" />
            <stop offset="100%" stopColor="rgba(229, 185, 238, 0)" />
          </radialGradient>
        </defs>
        <rect x="0" y="0" width="1000" height="1600" fill="url(#aios-glow-top-left)" />
        <rect x="0" y="0" width="1000" height="1600" fill="url(#aios-glow-bottom-right)" />
      </svg>
    </div>
  );
};
