import { Check } from "lucide-react";
import { tn, t } from "@/lib/texts";
import { getPlanProgress } from "../_utils";
import { PLAN_LINE } from "./workout-layout";

/**
 * Planned sets as a quiet hint ("Plan: 3 series · 2 de 3"); renders nothing
 * without a plan. It never limits logging or completing the exercise.
 */
export function PlanLine({
  plannedSets,
  loggedSets,
}: {
  plannedSets: number | null;
  loggedSets: number;
}) {
  const plan = getPlanProgress(plannedSets, loggedSets);
  if (plan.kind === "none") return null;

  const done = plan.kind === "done";
  const spoken = done
    ? tn("workout.plan.ariaDone", plan.planned, { logged: plan.logged })
    : tn("workout.plan.aria", plan.planned, { logged: plan.logged });

  return (
    <p className={PLAN_LINE}>
      <span className="sr-only">{spoken}</span>
      <span aria-hidden className="flex items-center gap-2">
        {done ? (
          <>
            <Check className="size-4 shrink-0" />
            {t("workout.plan.done")}
          </>
        ) : (
          <>
            {tn("workout.plan.label", plan.planned)}
            <span className="size-1 rounded-full bg-current" />
            {t("workout.plan.progress", { logged: plan.logged, planned: plan.planned })}
          </>
        )}
      </span>
    </p>
  );
}
