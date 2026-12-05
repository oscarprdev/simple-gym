import { Target } from "lucide-react";
import { BentoCard } from "@/components/ui/bento";
import { ProgressBar } from "@/components/ui/progress-bar";
import { formatDecimal } from "@/lib/format";
import { ROW_HOVER } from "@/components/ui/row-hover";
import { staggerStyle } from "@/lib/stagger";
import { t } from "@/lib/texts";
import type { DashboardGoal } from "../_queries";
import { TileLabel } from "./tile-label";
import {
  GOAL_ITEM,
  GOAL_LIST,
  GOAL_TARGET_TEXT,
  ROW_PRIMARY_TEXT,
  ROW_SECONDARY_TEXT,
  SPLIT_ROW,
  TILE_HEADER,
} from "./tile-layout";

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
        <TileLabel id="goals-label">{t("dashboard.goals.label")}</TileLabel>
        <Target className="size-5 text-muted-foreground" aria-hidden />
      </div>
      {goals.length === 0 ? (
        <p className="text-sm text-pretty text-muted-foreground">
          {total === 0 ? t("dashboard.goals.none") : t("dashboard.goals.allReached")}
        </p>
      ) : (
        <ul className={GOAL_LIST}>
          {goals.map((goal, index) => (
            <li
              key={goal.exerciseId}
              style={staggerStyle(index)}
              className={`animate-list-item ${GOAL_ITEM} ${ROW_HOVER}`}
            >
              <div className={SPLIT_ROW}>
                <span className={`truncate ${ROW_PRIMARY_TEXT}`}>{goal.name}</span>
                <span className={`${GOAL_TARGET_TEXT} text-muted-foreground tabular-nums`}>
                  {t("dashboard.goals.target", { reps: goal.reps, weight: formatDecimal(goal.weight) })}
                </span>
              </div>
              <ProgressBar percent={goal.progress.percent} />
              <span className={`${ROW_SECONDARY_TEXT} text-muted-foreground tabular-nums`}>
                {t("dashboard.goals.progress", {
                  percent: goal.progress.percent,
                  detail:
                    goal.progress.best === null
                      ? t("dashboard.goals.notStarted")
                      : goal.progress.repsReached
                        ? t("dashboard.goals.best", { weight: formatDecimal(goal.progress.best) })
                        : t("dashboard.goals.bestUnderReps", {
                            weight: formatDecimal(goal.progress.best),
                            reps: goal.reps,
                          }),
                })}
              </span>
            </li>
          ))}
        </ul>
      )}
    </BentoCard>
  );
}
