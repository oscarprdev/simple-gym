import { Target, Trophy } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { formatDecimal } from "@/lib/format";
import { t } from "@/lib/texts";
import { cn } from "@/lib/utils";
import type { Goal, LiftStats } from "../_types";
import { getGoalProgress } from "../_utils";
import { GoalDialog } from "./goal-dialog";
import { ProgressBar } from "@/components/ui/progress-bar";
import { GOAL_ROW_LAYOUT } from "./workout-layout";

const triggerClass =
  "w-full cursor-pointer rounded-xl text-left transition-[scale] duration-(--motion-press) outline-none active:scale-[0.99] focus-visible:ring-2 focus-visible:ring-ring";

/** Goal summary + progress; the whole row opens the goal dialog. Without a goal it is a quiet ghost button. */
export function GoalRow({
  workoutId,
  exerciseId,
  exerciseName,
  goal,
  stats,
}: {
  workoutId: string;
  exerciseId: string;
  exerciseName: string;
  goal: Goal | null;
  stats: LiftStats;
}) {
  const dialog = { workoutId, exerciseId, exerciseName, goal };

  if (!goal) {
    return (
      <GoalDialog
        {...dialog}
        triggerClassName={cn(
          buttonVariants({ variant: "ghost" }),
          "-ml-3 self-start px-3",
        )}
      >
        <Target aria-hidden />
        {t("workout.goal.set")}
      </GoalDialog>
    );
  }

  const progress = getGoalProgress(goal, stats);
  const target = t("workout.goal.target", {
    weight: formatDecimal(goal.weight),
    reps: goal.reps,
  });
  const remaining = t("workout.goal.remaining", {
    weight: formatDecimal(progress.remaining),
  });

  let status: string;
  let detail: string;
  if (progress.reached) {
    status = t("workout.goal.reached");
    detail = t("workout.goal.reachedDetail", { target });
  } else if (progress.best === null) {
    status = t("workout.goal.noBest");
    detail = t("workout.goal.noBestDetail");
  } else if (progress.repsReached) {
    status = t("workout.goal.bestWithReps", {
      weight: formatDecimal(progress.best),
      reps: goal.reps,
    });
    detail = remaining;
  } else {
    status = t("workout.goal.best", { weight: formatDecimal(progress.best) });
    const repsNotReached = t("workout.goal.repsNotReached", { reps: goal.reps });
    detail =
      progress.remaining > 0
        ? t("workout.goal.remainingAndReps", {
            remaining,
            reps: repsNotReached,
          })
        : repsNotReached;
  }

  const Icon = progress.reached ? Trophy : Target;

  return (
    <GoalDialog
      {...dialog}
      triggerClassName={cn(
        triggerClass,
        GOAL_ROW_LAYOUT,
      )}
      triggerLabel={
        progress.reached
          ? t("workout.goal.ariaReached", { target, status })
          : t("workout.goal.aria", { target, status, detail })
      }
    >
      <span className="flex items-center gap-2">
        <Icon className="size-5 shrink-0" aria-hidden />
        <span className="font-semibold tabular-nums">
          {progress.reached ? status : target}
        </span>
        {progress.reached ? null : (
          <span className="ml-auto text-sm text-muted-foreground tabular-nums">
            {progress.percent}%
          </span>
        )}
      </span>
      <ProgressBar percent={progress.percent} />
      <span className="text-sm text-pretty text-muted-foreground">
        {progress.reached ? detail : t("workout.goal.statusDetail", { status, detail })}
      </span>
    </GoalDialog>
  );
}
