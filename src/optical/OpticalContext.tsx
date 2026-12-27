import React, {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useRef,
} from 'react';
import type { OpticalGlassConfig } from '../model/types';
import { getLensDisplacementMap, supportsSvgBackdropFilter } from './displacementMap';

interface OpticalContextValue {
  config: OpticalGlassConfig;
  isDark: boolean;
  displacementMapUrl: string;
  svgFilterSupported: boolean;
  filterId: string;
  pushImpulse: (dx: number, dy: number) => void;
}

const OpticalContext = createContext<OpticalContextValue | null>(null);

export const useOptical = (): OpticalContextValue => {
  const ctx = useContext(OpticalContext);
  if (!ctx) {
    throw new Error('useOptical must be used inside OpticalProvider');
  }
  return ctx;
};

interface OpticalProviderProps {
  config: OpticalGlassConfig;
  isDark: boolean;
  children: React.ReactNode;
}

export const OpticalProvider: React.FC<OpticalProviderProps> = ({
  config,
  isDark,
  children,
}) => {
  const rootRef = useRef<HTMLDivElement | null>(null);
  const targetRef = useRef({ x: 0, y: 0, speed: 0 });
  const currentRef = useRef({ x: 0, y: 0, speed: 0 });
  const lastPointerRef = useRef<{ x: number; y: number; t: number } | null>(null);
  const rafRef = useRef<number | null>(null);

  const svgFilterSupported = useMemo(() => supportsSvgBackdropFilter(), []);
  const filterId = 'aios-optical-refract-filter';

  const displacementMapUrl = useMemo(() => {
    if (config.preset === 'off' || config.quality === 'low') return '';
    return getLensDisplacementMap(
      config.quality,
      config.distortion,
      config.magnification
    );
  }, [config.preset, config.quality, config.distortion, config.magnification]);

  const pushImpulse = useMemo(() => {
    return (dx: number, dy: number) => {
      if (config.preset === 'off' || config.motionResponse <= 0) return;
      const gain = config.motionResponse / 100;
      const clampedX = Math.max(-1, Math.min(1, dx * 0.045)) * gain;
      const clampedY = Math.max(-1, Math.min(1, dy * 0.045)) * gain;
      const speed = Math.min(1, Math.hypot(clampedX, clampedY));
      targetRef.current.x = clampedX;
      targetRef.current.y = clampedY;
      targetRef.current.speed = Math.max(targetRef.current.speed, speed);
    };
  }, [config.preset, config.motionResponse]);

  // Physics spring loop updating CSS custom properties without React re-renders
  useEffect(() => {
    const el = rootRef.current;
    if (!el) return;

    const handlePointerMove = (e: PointerEvent) => {
      if (config.preset === 'off' || config.motionResponse <= 0) return;
      const now = performance.now();
      const prev = lastPointerRef.current;
      if (prev && now - prev.t > 0) {
        const dt = Math.max(now - prev.t, 8);
        const vx = ((e.clientX - prev.x) / dt) * 16;
        const vy = ((e.clientY - prev.y) / dt) * 16;
        const gain = config.motionResponse / 100;
        const normX = (e.clientX / Math.max(window.innerWidth, 1) - 0.5) * 2;
        const normY = (e.clientY / Math.max(window.innerHeight, 1) - 0.5) * 2;
        targetRef.current.x = Math.max(-1, Math.min(1, (normX * 0.55 + vx * 0.04) * gain));
        targetRef.current.y = Math.max(-1, Math.min(1, (normY * 0.55 + vy * 0.04) * gain));
        targetRef.current.speed = Math.min(1, Math.hypot(vx, vy) * 0.045 * gain);
      }
      lastPointerRef.current = { x: e.clientX, y: e.clientY, t: now };
    };

    window.addEventListener('pointermove', handlePointerMove, { passive: true });

    let active = true;
    const tick = () => {
      if (!active) return;
      const stiffness = 0.04 + (config.reactionSpeed / 100) * 0.22;
      const cur = currentRef.current;
      const tgt = targetRef.current;

      cur.x += (tgt.x - cur.x) * stiffness;
      cur.y += (tgt.y - cur.y) * stiffness;
      cur.speed += (tgt.speed - cur.speed) * (stiffness * 0.9);
      tgt.speed *= 0.88;

      el.style.setProperty('--aios-mx', cur.x.toFixed(4));
      el.style.setProperty('--aios-my', cur.y.toFixed(4));
      el.style.setProperty('--aios-mspeed', cur.speed.toFixed(4));

      rafRef.current = window.requestAnimationFrame(tick);
    };

    rafRef.current = window.requestAnimationFrame(tick);

    return () => {
      active = false;
      window.removeEventListener('pointermove', handlePointerMove);
      if (rafRef.current !== null) {
        window.cancelAnimationFrame(rafRef.current);
      }
    };
  }, [config.preset, config.motionResponse, config.reactionSpeed]);

  const refractionScale = useMemo(() => {
    if (config.preset === 'off' || config.refraction <= 0) return 0;
    return Math.round((config.refraction / 100) * (18 + (config.distortion / 100) * 34));
  }, [config.preset, config.refraction, config.distortion]);

  const specularBlur = useMemo(() => {
    return Math.max(0.4, (config.blur / 40) * 3.5);
  }, [config.blur]);

  const value = useMemo<OpticalContextValue>(
    () => ({
      config,
      isDark,
      displacementMapUrl,
      svgFilterSupported,
      filterId,
      pushImpulse,
    }),
    [config, isDark, displacementMapUrl, svgFilterSupported, filterId, pushImpulse]
  );

  return (
    <OpticalContext.Provider value={value}>
      <div
        ref={rootRef}
        className="w-full h-full relative"
        style={
          {
            '--aios-mx': '0',
            '--aios-my': '0',
            '--aios-mspeed': '0',
          } as React.CSSProperties
        }
      >
        {/* Global shared SVG optical displacement filter definition */}
        {svgFilterSupported && displacementMapUrl && config.preset !== 'off' && (
          <svg
            width="0"
            height="0"
            className="absolute pointer-events-none"
            aria-hidden="true"
          >
            <defs>
              <filter
                id={filterId}
                x="-12%"
                y="-12%"
                width="124%"
                height="124%"
                colorInterpolationFilters="sRGB"
              >
                <feImage
                  href={displacementMapUrl}
                  x="0%"
                  y="0%"
                  width="100%"
                  height="100%"
                  preserveAspectRatio="none"
                  result="lensMap"
                />
                <feDisplacementMap
                  in="SourceGraphic"
                  in2="lensMap"
                  scale={refractionScale}
                  xChannelSelector="R"
                  yChannelSelector="G"
                  result="refracted"
                />
                {config.blur > 0 ? (
                  <feGaussianBlur
                    in="refracted"
                    stdDeviation={specularBlur}
                    result="final"
                  />
                ) : (
                  <feMerge result="final">
                    <feMergeNode in="refracted" />
                  </feMerge>
                )}
              </filter>
            </defs>
          </svg>
        )}

        {children}
      </div>
    </OpticalContext.Provider>
  );
};
