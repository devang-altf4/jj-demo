/**
 * Shared 1:1 geometric calibration between the 1920x1080 daytime aerial frame
 * (public/frames/miami-day-hd/frame_120.webp) and the circular rooftop pie overlay.
 *
 * Verified measurements on miami-day-hd/frame_120.webp (1920x1080):
 * - Circular dome center: (962.5, 542.5) -> (0.5013, 0.5023)
 * - Inner silver dome: 548x551px (0.509 * H); dark perimeter ring: 565x565px (0.523 * H)
 * - Outer white architectural rim: 598px (0.554 * H); full roof platform: ~622px (0.576 * H)
 */
export const NIGHT_FRAME_W = 1920;
export const NIGHT_FRAME_H = 1080;
export const ROOF_CENTER_X_NORM = 0.5013;
export const ROOF_CENTER_Y_NORM = 0.5023;
export const ROOF_OUTER_DIAM_FRACTION_H = 0.576;
/** Covers the stadium roof's crisp outer circular perimeter uniformly 360° */
export const ROOF_PIE_DIAM_FRACTION_H = 0.562;

export interface NightStageRect {
  dx: number;
  dy: number;
  dw: number;
  dh: number;
  roofCx: number;
  roofCy: number;
  /** Exact 1:1 diameter matching the building's glowing circumference */
  roofDiam: number;
  /** True when portrait mobile gently zooms out at progress -> 1 so the full circular building fits cleanly */
  isPortraitFit: boolean;
}

function clamp01(v: number): number {
  return Math.max(0, Math.min(1, v));
}

function smoothstep(x: number, edge0: number, edge1: number): number {
  const t = clamp01((x - edge0) / (edge1 - edge0));
  return t * t * (3 - 2 * t);
}

/**
 * Computes the EXACT canvas draw rect (dx, dy, dw, dh) AND matching circular roof diameter
 * at any viewport (vw, vh) and scroll progress (0..1).
 *
 * - On desktop/landscape: full-bleed object-cover, pie diameter = dh * 0.664 (1:1 locked to the real building rim).
 * - On narrow portrait mobile / extreme ultrawide: smoothly blends scale during the descent so the
 *   ENTIRE circular building circumference fits inside the viewport AND the pie stays 1:1 proportional.
 */
export function computeNightStageRect(
  vw: number,
  vh: number,
  progress: number
): NightStageRect {
  const safeW = Math.max(1, vw);
  const safeH = Math.max(1, vh);

  const coverScale = Math.max(safeW / NIGHT_FRAME_W, safeH / NIGHT_FRAME_H);

  // Max diameter so the circular building always fits cleanly inside viewport with breathing room for nav + Contact CTA
  const maxAllowedRoofDiam = Math.min(safeW * 0.88, safeH * 0.72);
  const fitScale =
    maxAllowedRoofDiam / (NIGHT_FRAME_H * ROOF_OUTER_DIAM_FRACTION_H);

  // Only scale down below object-cover if the building circumference would otherwise clip outside the viewport
  const needsFit = fitScale < coverScale;
  const fitBlend = needsFit ? smoothstep(progress, 0.35, 0.92) : 0;
  const scale = coverScale + (fitScale - coverScale) * fitBlend;

  const dw = NIGHT_FRAME_W * scale;
  const dh = NIGHT_FRAME_H * scale;
  const dx = (safeW - dw) * 0.5;
  const dy = (safeH - dh) * 0.5;
  const roofDiam = dh * ROOF_PIE_DIAM_FRACTION_H;

  return {
    dx,
    dy,
    dw,
    dh,
    roofCx: dx + dw * ROOF_CENTER_X_NORM,
    roofCy: dy + dh * ROOF_CENTER_Y_NORM,
    roofDiam,
    isPortraitFit: needsFit && fitBlend > 0.02,
  };
}
