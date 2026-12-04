/** Decorative slim bar; `percent` is the already-capped 0..100 from getGoalProgress. The row text carries the status for assistive tech. */
export function GoalProgress({ percent }: { percent: number }) {
  return (
    <div aria-hidden className="h-1.5 overflow-hidden rounded-full bg-field">
      <div
        className="h-full rounded-full bg-primary"
        style={{ width: `${percent}%` }}
      />
    </div>
  );
}
