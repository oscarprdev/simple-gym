/** Rounds away float noise (0.1 + 0.2) so values stay on their decimal grid. */
export function cleanNumber(value: number): number {
  return Number(value.toFixed(6));
}

type DragArgs = {
  startValue: number;
  deltaY: number;
  /** Pixels of finger travel per step. */
  stepPx: number;
  min: number;
  max: number;
  /** Value increment per step (may be fractional). Default 1. */
  step?: number;
};

/** Value after dragging `deltaY` px from `startValue`: up (negative dy) increases, clamped to [min, max]. */
export function dragStepValue({ startValue, deltaY, stepPx, min, max, step = 1 }: DragArgs): number {
  const steps = Math.round(-deltaY / stepPx) || 0;
  return Math.min(max, Math.max(min, cleanNumber(startValue + steps * step)));
}

/**
 * Continuous wheel position (in value units) after dragging `deltaY` px from
 * `startValue` (up = negative dy = increase), clamped to [min, max], plus the
 * nearest step value.
 */
export function dragPosition({ startValue, deltaY, stepPx, min, max, step = 1 }: DragArgs): {
  position: number;
  value: number;
} {
  const raw = startValue + (-deltaY / stepPx) * step;
  const position = Math.min(max, Math.max(min, Number.isFinite(raw) ? raw : startValue));
  return { position, value: dragStepValue({ startValue, deltaY, stepPx, min, max, step }) };
}

/** Visual weight of a wheel number by its (signed) distance in steps from the centre. */
export function wheelPose(distance: number): { scale: number; opacity: number } {
  const d = Math.abs(distance);
  return {
    scale: Math.max(0.6, 1.8 - 0.7 * d),
    opacity: Math.max(0, 1 - 0.4 * d),
  };
}

const WHEEL_RADIUS = 2;

/**
 * Numbers to render around `position` (value units), each with its translateY
 * offset, scale and opacity. Values sit on the grid `origin + k * step`.
 */
export function wheelItems({
  position,
  min,
  max,
  stepPx,
  step = 1,
  origin = 0,
}: {
  position: number;
  min: number;
  max: number;
  stepPx: number;
  step?: number;
  origin?: number;
}): { value: number; offsetY: number; scale: number; opacity: number }[] {
  const center = Math.round((position - origin) / step);
  const items = [];
  for (let k = center - WHEEL_RADIUS; k <= center + WHEEL_RADIUS; k++) {
    const value = cleanNumber(origin + k * step);
    if (value < min || value > max) continue;
    const distance = (value - position) / step;
    items.push({ value, offsetY: distance * stepPx, ...wheelPose(distance) });
  }
  return items;
}
