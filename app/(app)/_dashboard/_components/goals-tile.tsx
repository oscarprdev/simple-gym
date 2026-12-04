import { Target } from "lucide-react";
import { BentoCard } from "@/components/ui/bento";
import { ProgressBar } from "@/components/ui/progress-bar";
import type { DashboardGoal } from "../_queries";
import { TileLabel } from "./tile-label";
import { GOAL_ITEM, GOAL_LIST, ROW_PRIMARY_TEXT, ROW_SECONDARY_TEXT, TILE_HEADER } from "./tile-layout";

export function GoalsTile({
  goals,
  total,
}: {
  goals: DashboardGoal[];
  /** All goals, reached or not. */
  total: number;
}) {
  return (
    <BentoCard as="section" span="stack" size="compact" aria-labelledby="goals-label">
      <div className={TILE_HEADER}>
        <TileLabel id="goals-label">Next goals</TileLabel>
        <Target className="size-5 text-muted-foreground" aria-hidden />
      </div>
      {goals.length === 0 ? (
        <p className="text-sm text-pretty text-muted-foreground">
          {total === 0 ? "Set goals in a workout." : "Every goal is reached. Time for new ones."}
        </p>
      ) : (
        <ul className={GOAL_LIST}>
          {goals.map((goal) => (
            <li key={goal.exerciseId} className={GOAL_ITEM}>
              <div className="flex items-baseline justify-between gap-3">
                <span className={`truncate ${ROW_PRIMARY_TEXT}`}>{goal.name}</span>
                <span className="shrink-0 text-sm text-muted-foreground tabular-nums">
                  {goal.reps} × {goal.weight} kg
                </span>
              </div>
              <ProgressBar percent={goal.progress.percent} />
              <span className={`${ROW_SECONDARY_TEXT} text-muted-foreground tabular-nums`}>
                {goal.progress.percent}%
                {goal.progress.best === null
                  ? " · not started"
                  : ` · best ${goal.progress.best} kg${goal.progress.repsReached ? "" : ` (under ${goal.reps} reps)`}`}
              </span>
            </li>
          ))}
        </ul>
      )}
    </BentoCard>
  );
}
