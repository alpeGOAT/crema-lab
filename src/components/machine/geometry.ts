import type { CupSize } from '../../simulation';

/** Shared SVG coordinates (viewBox 0 0 420 620) so parts line up and HTML overlays can be placed in %. */
export const VIEW_W = 420;
export const VIEW_H = 620;

export const DISPLAY_BOX = { x: 70, y: 82, w: 280, h: 180 };
export const POWER = { cx: 362, cy: 45, r: 15 };

export const CUP_CX = 210;
export const CUP_BOTTOM = 544;
export const CUP_DIMENSIONS: Record<CupSize, { w: number; h: number }> = {
  small: { w: 58, h: 48 },
  medium: { w: 76, h: 72 },
  large: { w: 88, h: 96 },
};

export const SPOUT_TIPS = { left: 196, right: 224, center: 210, y: 354 };
export const TANK_BOX = { x: 350, y: 304, w: 22, h: 228 };
export const HOPPER_BOX = { x: 48, y: 304, w: 22, h: 228 };

export const pct = (value: number, total: number) => `${(value / total) * 100}%`;

/** y coordinate of the liquid surface for a given cup and fill (0..1). */
export function liquidTopY(size: CupSize, fill: number): number {
  const { h } = CUP_DIMENSIONS[size];
  return CUP_BOTTOM - 3 - fill * (h - 6);
}

/** Phase 2: LatteCrema carafe sits on the left of the drip tray, its tube reaching over the cup. */
export const CARAFE = { x: 92, w: 56, top: 418, bottom: 540, lidH: 18 };
export const MILK_SPOUT = { x: 210, y: 374 };
