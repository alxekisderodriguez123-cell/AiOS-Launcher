import type { OpticalQuality } from '../model/types';

const mapCache = new Map<string, string>();
const MAX_CACHE_ENTRIES = 16;

function qualityToSize(quality: OpticalQuality): number {
  switch (quality) {
    case 'low':
      return 64;
    case 'balanced':
      return 128;
    case 'high':
      return 192;
    case 'ultra':
      return 256;
  }
}

/**
 * Generates a real rounded-rect convex optical lens normal/displacement map
 * encoded as PNG data URL for SVG <feDisplacementMap>.
 *
 * R channel: horizontal UV displacement (128 = neutral)
 * G channel: vertical UV displacement (128 = neutral)
 * B channel: bevel curvature magnitude
 */
export function getLensDisplacementMap(
  quality: OpticalQuality,
  distortion: number,
  magnification: number
): string {
  const size = qualityToSize(quality);
  const qDist = Math.round(distortion / 10) * 10;
  const qMag = Math.round(magnification / 10) * 10;
  const key = `${size}-${qDist}-${qMag}`;

  const cached = mapCache.get(key);
  if (cached) return cached;

  if (typeof document === 'undefined') return '';

  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (!ctx) return '';

  const imageData = ctx.createImageData(size, size);
  const data = imageData.data;

  const half = size / 2;
  const cornerRadius = size * 0.22;
  const bevelWidth = 0.22 + (qDist / 100) * 0.26;
  const magFactor = (qMag / 100) * 0.42;
  const edgeFactor = (qDist / 100) * 0.95;

  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      // Normalized centered coords [-1, 1]
      const nx = (x - half + 0.5) / half;
      const ny = (y - half + 0.5) / half;

      // Rounded-box SDF (normalized)
      const rNorm = cornerRadius / half;
      const qx = Math.abs(nx) - (1 - rNorm);
      const qy = Math.abs(ny) - (1 - rNorm);
      const ox = Math.max(qx, 0);
      const oy = Math.max(qy, 0);
      const distOutside = Math.sqrt(ox * ox + oy * oy);
      const distInside = Math.min(Math.max(qx, qy), 0);
      const sdf = distOutside + distInside - rNorm; // negative inside, 0 at edge

      // Surface normal approximation for convex bezel refraction
      let dirX = 0;
      let dirY = 0;
      if (ox > 0 || oy > 0) {
        const len = Math.max(distOutside, 0.0001);
        dirX = (ox / len) * Math.sign(nx);
        dirY = (oy / len) * Math.sign(ny);
      } else if (qx > qy) {
        dirX = Math.sign(nx);
      } else {
        dirY = Math.sign(ny);
      }

      // Bevel falloff: strong curve near edge, flat dome inside
      const depth = Math.max(0, -sdf);
      const bevelT = Math.max(0, 1 - Math.min(depth / bevelWidth, 1));
      const bevelSlope = Math.pow(bevelT, 1.85) * edgeFactor;

      // Radial lens magnification vector (pulls UV inward toward center)
      const radLen = Math.sqrt(nx * nx + ny * ny);
      const magSlope = Math.min(radLen, 1) * (1 - bevelT * 0.45) * magFactor;
      const magX = -nx * magSlope;
      const magY = -ny * magSlope;

      // Combine bezel refraction (Snell inward bend) and central magnification
      const dx = -dirX * bevelSlope + magX;
      const dy = -dirY * bevelSlope + magY;

      const idx = (y * size + x) * 4;
      data[idx] = Math.max(0, Math.min(255, Math.round(128 + dx * 127)));
      data[idx + 1] = Math.max(0, Math.min(255, Math.round(128 + dy * 127)));
      data[idx + 2] = Math.max(0, Math.min(255, Math.round(bevelT * 255)));
      data[idx + 3] = 255;
    }
  }

  ctx.putImageData(imageData, 0, 0);
  const url = canvas.toDataURL('image/png');

  if (mapCache.size >= MAX_CACHE_ENTRIES) {
    const oldestKey = mapCache.keys().next().value;
    if (oldestKey) mapCache.delete(oldestKey);
  }
  mapCache.set(key, url);
  return url;
}

/**
 * Detects whether the current browser likely supports SVG url() inside CSS backdrop-filter.
 * Chromium-based browsers apply full displacement maps; others receive our enhanced
 * multi-layer CSS refraction fallback cleanly without console noise or broken rendering.
 */
export function supportsSvgBackdropFilter(): boolean {
  if (typeof navigator === 'undefined') return false;
  const ua = navigator.userAgent;
  const isChromium = /Chrome|Chromium|Edg|OPR|SamsungBrowser/.test(ua);
  const isFirefox = /Firefox/.test(ua);
  return isChromium && !isFirefox;
}
