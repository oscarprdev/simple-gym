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
