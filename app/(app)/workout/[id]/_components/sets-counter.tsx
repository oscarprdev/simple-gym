import { Check } from "lucide-react";
import { tn } from "@/lib/texts";
import { cn } from "@/lib/utils";
import { getPlanProgress } from "../_utils";
import { SETS_COUNTER } from "./workout-layout";

/**
 * Sets logged in this workout for one exercise, pinned top right of its tile:
 * "3", or "3/5" when the day plan sets a target (check once met). Quiet and
 * muted; the plan is only a hint so it never blocks anything.
 */
export function SetsCounter({
  plannedSets,
  loggedSets,
}: {
  plannedSets: number | null;
  loggedSets: number;
}) {
  const plan = getPlanProgress(plannedSets, loggedSets);
  const done = plan.kind === "done";
  const text = plan.kind === "none" ? String(loggedSets) : `${loggedSets}/${plan.planned}`;
  const spoken =
    plan.kind === "none"
      ? tn("workout.counter.aria", loggedSets)
      : tn("workout.counter.ariaPlan", loggedSets, { planned: plan.planned });

  return (
    <span
      role="img"
      aria-label={spoken}
      className={cn(SETS_COUNTER, done ? "text-foreground" : "text-muted-foreground")}
    >
      {done ? <Check className="size-4 shrink-0" aria-hidden /> : null}
      {text}
    </span>
  );
}
