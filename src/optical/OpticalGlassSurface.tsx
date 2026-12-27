import React, { useMemo } from 'react';
import { useOptical } from './OpticalContext';

interface OpticalGlassSurfaceProps {
  children: React.ReactNode;
  className?: string;
  radiusClass?: string;
  elevated?: boolean;
  interactive?: boolean;
  onClick?: (e: React.MouseEvent<HTMLDivElement>) => void;
  onContextMenu?: (e: React.MouseEvent<HTMLDivElement>) => void;
  role?: string;
  ariaLabel?: string;
  /** Override surface opacity tint when needed (e.g., dense modal readability) */
  tintStrength?: 'subtle' | 'normal' | 'strong';
}

export const OpticalGlassSurface: React.FC<OpticalGlassSurfaceProps> = ({
  children,
  className = '',
  radiusClass = 'rounded-[28px]',
  elevated = true,
  interactive = false,
  onClick,
  onContextMenu,
  role,
  ariaLabel,
  tintStrength = 'normal',
}) => {
  const { config, isDark, svgFilterSupported, displacementMapUrl, filterId } = useOptical();

  const isOff = config.preset === 'off';
  const useSvgRefraction =
    !isOff &&
    svgFilterSupported &&
    displacementMapUrl.length > 0 &&
    config.quality !== 'low' &&
    config.refraction > 0;

  const styles = useMemo(() => {
    if (isOff) {
      return {
        container: {
          backgroundColor: isDark
            ? tintStrength === 'strong'
              ? 'rgba(24, 26, 40, 0.95)'
              : 'rgba(28, 31, 48, 0.88)'
            : tintStrength === 'strong'
              ? 'rgba(248, 248, 253, 0.96)'
              : 'rgba(255, 255, 255, 0.86)',
          border: isDark ? '1px solid rgba(255,255,255,0.12)' : '1px solid rgba(31,32,51,0.1)',
          boxShadow: elevated
            ? isDark
              ? '0 14px 32px -12px rgba(0, 0, 0, 0.45)'
              : '0 12px 28px -12px rgba(31, 32, 51, 0.14)'
            : 'none',
        } as React.CSSProperties,
        backdrop: undefined as React.CSSProperties | undefined,
        sheen: undefined as React.CSSProperties | undefined,
        chromatic: undefined as React.CSSProperties | undefined,
        bevel: undefined as React.CSSProperties | undefined,
      };
    }

    const alphaBase =
      tintStrength === 'strong'
        ? Math.max(0.58, config.transparency / 100)
        : tintStrength === 'subtle'
          ? Math.max(0.12, (config.transparency / 100) * 0.72)
          : Math.max(0.16, config.transparency / 100);

    const blurPx = config.blur;
    const saturatePct = 115 + Math.round((config.reflections / 100) * 55);
    const brightnessVal = isDark
      ? 0.94 + (config.reflections / 100) * 0.1
      : 1.01 + (config.reflections / 100) * 0.08;
    const contrastVal = 1 + (config.refraction / 100) * 0.08;

    // Combine real SVG displacement map refraction (Chromium) with progressive blur/saturation
    const backdropFilterValue = useSvgRefraction
      ? `url(#${filterId}) blur(${Math.round(blurPx * 0.55)}px) saturate(${saturatePct}%) brightness(${brightnessVal.toFixed(2)}) contrast(${contrastVal.toFixed(2)})`
      : `blur(${blurPx}px) saturate(${saturatePct}%) brightness(${brightnessVal.toFixed(2)}) contrast(${contrastVal.toFixed(2)})`;

    const edgeAlpha = (config.edgeIntensity / 100) * (isDark ? 0.42 : 0.78);
    const reflectAlpha = (config.reflections / 100) * (isDark ? 0.28 : 0.58);
    const magScale = 1 + (config.magnification / 100) * 0.045;
    const distortSkew = (config.distortion / 100) * 1.4;
    const motionMult = config.motionResponse / 100;

    // Chromatic rim aberration strength on higher quality profiles
    const showChromatic =
      (config.quality === 'high' || config.quality === 'ultra') && config.refraction >= 25;
    const chromaAlpha = showChromatic ? (config.refraction / 100) * (isDark ? 0.22 : 0.18) : 0;

    return {
      container: {
        background: isDark
          ? `linear-gradient(155deg, rgba(255,255,255,${(alphaBase * 0.28 + reflectAlpha * 0.18).toFixed(3)}) 0%, rgba(28,31,52,${(alphaBase * 0.85).toFixed(3)}) 45%, rgba(16,18,32,${(alphaBase * 0.96).toFixed(3)}) 100%)`
          : `linear-gradient(155deg, rgba(255,255,255,${Math.min(0.95, alphaBase + reflectAlpha * 0.34).toFixed(3)}) 0%, rgba(248,248,255,${Math.max(0.14, alphaBase * 0.74).toFixed(3)}) 52%, rgba(226,228,250,${Math.max(0.16, alphaBase * 0.68).toFixed(3)}) 100%)`,
        boxShadow: elevated
          ? isDark
            ? `0 22px 46px -14px rgba(0,0,0,0.52), inset 0 1px 0 rgba(255,255,255,${edgeAlpha.toFixed(2)}), inset 0 -1px 0 rgba(255,255,255,${(edgeAlpha * 0.35).toFixed(2)})`
            : `0 18px 38px -14px rgba(31,32,51,0.18), inset 0 1.5px 0 rgba(255,255,255,${edgeAlpha.toFixed(2)}), inset 0 -1px 0 rgba(119,121,232,${(edgeAlpha * 0.28).toFixed(2)})`
          : `inset 0 1px 0 rgba(255,255,255,${edgeAlpha.toFixed(2)})`,
      } as React.CSSProperties,
      backdrop: {
        backdropFilter: backdropFilterValue,
        WebkitBackdropFilter: `blur(${blurPx}px) saturate(${saturatePct}%) brightness(${brightnessVal.toFixed(2)})`,
        transform: `translate3d(calc(var(--aios-mx, 0) * ${(-motionMult * 6).toFixed(2)}px), calc(var(--aios-my, 0) * ${(-motionMult * 6).toFixed(2)}px), 0) scale(${magScale.toFixed(3)})`,
      } as React.CSSProperties,
      sheen: {
        background: `radial-gradient(120% 85% at calc(24% + var(--aios-mx, 0) * ${(26 * motionMult).toFixed(1)}%) calc(12% + var(--aios-my, 0) * ${(24 * motionMult).toFixed(1)}%), rgba(255,255,255,${reflectAlpha.toFixed(3)}) 0%, rgba(255,255,255,${(reflectAlpha * 0.16).toFixed(3)}) 38%, transparent 72%)`,
        transform: `skewX(calc(var(--aios-mx, 0) * ${(-distortSkew * motionMult).toFixed(2)}deg))`,
      } as React.CSSProperties,
      chromatic: showChromatic
        ? ({
            boxShadow: `inset 1.5px 1.5px 3px rgba(105, 195, 255, ${chromaAlpha.toFixed(3)}), inset -1.5px -1.5px 3px rgba(240, 130, 225, ${(chromaAlpha * 0.92).toFixed(3)})`,
          } as React.CSSProperties)
        : undefined,
      bevel: {
        border: `1px solid ${
          isDark
            ? `rgba(255,255,255,${Math.min(0.45, edgeAlpha * 0.72).toFixed(3)})`
            : `rgba(255,255,255,${Math.min(0.95, edgeAlpha * 0.98).toFixed(3)})`
        }`,
        boxShadow:
          config.distortion > 15
            ? `inset 0 0 ${Math.round(6 + (config.distortion / 100) * 18)}px rgba(255,255,255,${(
                (config.edgeIntensity / 100) *
                (isDark ? 0.14 : 0.34)
              ).toFixed(3)})`
            : undefined,
      } as React.CSSProperties,
    };
  }, [config, isDark, isOff, useSvgRefraction, filterId, tintStrength, elevated]);

  return (
    <div
      onClick={onClick}
      onContextMenu={onContextMenu}
      role={role}
      aria-label={ariaLabel}
      className={`relative overflow-hidden ${radiusClass} ${
        interactive
          ? 'cursor-pointer transition-transform duration-150 ease-out active:scale-[0.98]'
          : ''
      } ${className}`}
      style={styles.container}
    >
      {/* Layer 1: Refracted & magnified optical backdrop */}
      {!isOff && (
        <div
          aria-hidden="true"
          className={`pointer-events-none absolute -inset-3 ${radiusClass} will-change-transform`}
          style={styles.backdrop}
        />
      )}

      {/* Layer 2: Dynamic specular lens reflection responding to motion velocity */}
      {!isOff && config.reflections > 0 && (
        <div
          aria-hidden="true"
          className={`pointer-events-none absolute inset-0 ${radiusClass} will-change-transform`}
          style={styles.sheen}
        />
      )}

      {/* Layer 3: Chromatic edge dispersion rim on High/Ultra profiles */}
      {styles.chromatic && (
        <div
          aria-hidden="true"
          className={`pointer-events-none absolute inset-0 ${radiusClass}`}
          style={styles.chromatic}
        />
      )}

      {/* Layer 4: Inner optical bevel ring */}
      {styles.bevel && (
        <div
          aria-hidden="true"
          className={`pointer-events-none absolute inset-0 ${radiusClass}`}
          style={styles.bevel}
        />
      )}

      {/* Content */}
      <div className="relative z-10 w-full h-full">{children}</div>
    </div>
  );
};
