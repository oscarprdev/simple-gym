/** Value after dragging `deltaY` px from `startValue`: up (negative dy) increases, clamped to [min, max]. */
export function dragStepValue({
  startValue,
  deltaY,
  stepPx,
  min,
  max,
}: {
  startValue: number;
  deltaY: number;
  stepPx: number;
  min: number;
  max: number;
}): number {
  const steps = Math.round(-deltaY / stepPx) || 0;
  return Math.min(max, Math.max(min, startValue + steps));
}

/**
 * Continuous wheel position after dragging `deltaY` px from `startValue`
 * (up = negative dy = increase), clamped to [min, max], plus the nearest integer.
 */
export function dragPosition({
  startValue,
  deltaY,
  stepPx,
  min,
  max,
}: {
  startValue: number;
  deltaY: number;
  stepPx: number;
  min: number;
  max: number;
}): { position: number; value: number } {
  const position = Math.min(max, Math.max(min, startValue + -deltaY / stepPx || startValue));
  return { position, value: dragStepValue({ startValue, deltaY, stepPx, min, max }) };
}

/** Visual weight of a wheel number by its (signed) distance in steps from the centre. */
export function wheelPose(distance: number): { scale: number; opacity: number } {
  const d = Math.abs(distance);
  return {
    scale: Math.max(0.6, 1.25 - 0.3 * d),
    opacity: Math.max(0, 1 - 0.4 * d),
  };
}

const WHEEL_RADIUS = 2;

/** Numbers to render around `position`, each with its translateY offset, scale and opacity. */
export function wheelItems({
  position,
  min,
  max,
  stepPx,
}: {
  position: number;
  min: number;
  max: number;
  stepPx: number;
}): { value: number; offsetY: number; scale: number; opacity: number }[] {
  const center = Math.round(position);
  const items = [];
  for (let n = center - WHEEL_RADIUS; n <= center + WHEEL_RADIUS; n++) {
    if (n < min || n > max) continue;
    const distance = n - position;
    items.push({ value: n, offsetY: distance * stepPx, ...wheelPose(distance) });
  }
  return items;
}
