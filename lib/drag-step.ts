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

/** The wheel keeps turning for at most this many extra numbers after release. */
export const MAX_MOMENTUM_STEPS = 3;
/** Releases slower than this (px/ms) just stop; no momentum. */
const MIN_FLING_SPEED = 0.25;
/** Coasting time constant (ms): distance travelled after release = speed x tau. */
const MOMENTUM_TAU_MS = 120;
/** A finger that rested this long before release has no velocity. */
const REST_MS = 100;

export type PointerSample = { y: number; t: number };

/**
 * Vertical pointer velocity in px/ms (down positive) from the samples of the
 * last `windowMs` before `now`. 0 when the finger rested or data is too thin.
 */
export function pointerVelocity(samples: PointerSample[], now: number, windowMs = 80): number {
  const last = samples.at(-1);
  if (!last || now - last.t > REST_MS) return 0;
  const recent = samples.filter((sample) => sample.t >= last.t - windowMs);
  const first = recent[0];
  const dt = last.t - first.t;
  if (recent.length < 2 || dt <= 0) return 0;
  return (last.y - first.y) / dt;
}

/**
 * Extra numbers the wheel coasts through after release (signed in value
 * direction: dragging up = positive). Capped at `MAX_MOMENTUM_STEPS`.
 */
export function momentumSteps(velocityPxPerMs: number, stepPx: number, maxSteps = MAX_MOMENTUM_STEPS): number {
  const speed = Math.abs(velocityPxPerMs);
  if (!Number.isFinite(speed) || speed < MIN_FLING_SPEED || stepPx <= 0) return 0;
  const steps = Math.min(maxSteps, Math.round((speed * MOMENTUM_TAU_MS) / stepPx));
  return velocityPxPerMs < 0 ? steps : steps === 0 ? 0 : -steps;
}

/** Grid steps between two values (after clamping): what a coast really travels, not the raw fling estimate. */
export function clampedSteps(from: number, target: number, step: number): number {
  return step > 0 ? Math.round(Math.abs(target - from) / step) : 0;
}

/** Coasting animation length (ms) for a number of extra steps. */
export function momentumDuration(steps: number): number {
  const n = Math.abs(steps);
  return n === 0 ? 0 : 160 + 90 * n;
}

/** Decelerating ease: fast start, gentle stop (t clamped to 0..1). */
export function easeOutCubic(t: number): number {
  const c = Math.min(1, Math.max(0, t));
  return 1 - (1 - c) ** 3;
}

/** Nearest value on the grid `origin + k * step`, clamped to [min, max]. */
export function snapToGrid({
  position,
  origin,
  step = 1,
  min,
  max,
}: {
  position: number;
  origin: number;
  step?: number;
  min: number;
  max: number;
}): number {
  const snapped = cleanNumber(origin + Math.round((position - origin) / step) * step);
  return Math.min(max, Math.max(min, snapped));
}
