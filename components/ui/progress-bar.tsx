import { PROGRESS_TRACK } from "./control-sizes";

/** Decorative slim bar; `percent` is the already-capped 0..100 from getGoalProgress. The row text carries the status for assistive tech. */
export function ProgressBar({ percent }: { percent: number }) {
  return (
    <div aria-hidden className={`${PROGRESS_TRACK} overflow-hidden bg-field`}>
      {/* scaleX instead of width: compositor-only; grows on mount, eases on later updates. */}
      <div
        className="animate-grow-x h-full origin-left rounded-full bg-primary transition-transform duration-(--motion-draw)"
        style={{ transform: `scaleX(${percent / 100})` }}
      />
    </div>
  );
}
