import { Target, Trophy } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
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
        Set a goal
      </GoalDialog>
    );
  }

  const progress = getGoalProgress(goal, stats);
  const target = `${goal.weight} kg × ${goal.reps}`;

  let status: string;
  let detail: string;
  if (progress.reached) {
    status = "Goal reached";
    detail = `${target} done. Tap to set a new goal.`;
  } else if (progress.best === null) {
    status = "No best yet";
    detail = "Log a set to start";
  } else if (progress.repsReached) {
    status = `Best: ${progress.best} kg × ${goal.reps}`;
    detail = `${progress.remaining} kg to go`;
  } else {
    status = `Best: ${progress.best} kg`;
    detail =
      progress.remaining > 0
        ? `${progress.remaining} kg to go · ${goal.reps} reps not reached yet`
        : `${goal.reps} reps not reached yet`;
  }

  const Icon = progress.reached ? Trophy : Target;

  return (
    <GoalDialog
      {...dialog}
      triggerClassName={cn(
        triggerClass,
        GOAL_ROW_LAYOUT,
      )}
      triggerLabel={`Goal ${target}. ${progress.reached ? status : `${status}, ${detail}`}. Edit goal`}
    >
      <span className="flex items-center gap-2">
        <Icon className="size-5 shrink-0" aria-hidden />
        <span className="font-semibold tabular-nums">
          {progress.reached ? "Goal reached" : target}
        </span>
        {progress.reached ? null : (
          <span className="ml-auto text-sm text-muted-foreground tabular-nums">
            {progress.percent}%
          </span>
        )}
      </span>
      <ProgressBar percent={progress.percent} />
      <span className="text-sm text-pretty text-muted-foreground">
        {progress.reached ? detail : `${status} · ${detail}`}
      </span>
    </GoalDialog>
  );
}
