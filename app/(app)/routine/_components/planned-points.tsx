import { computePlannedPoints, formatSets, MUSCLE_LABELS } from "@/lib/muscle-load";
import { ROW_HOVER } from "@/components/ui/row-hover";
import { MUTABLE_STAGGER, staggerStyle } from "@/lib/stagger";
import { t } from "@/lib/texts";
import type { RoutineExercise } from "../_types";

/** Expanded breakdown rows (not in the collapsed skeleton, so not in routine-layout). */
const PLAN_LIST = "flex flex-col gap-2";
const PLAN_ROW = "grid grid-cols-[6.5rem_1fr_2.5rem] items-center gap-3";
const PLAN_BAR_TRACK = "h-2 w-full rounded-full";
const MIN_BAR_FRACTION = 0.04;

function plannedPointsOf(exercises: RoutineExercise[]) {
  return computePlannedPoints(
    exercises.map((exercise) => ({ group: exercise.muscleGroup, sets: exercise.sets })),
  );
}

/** "Pecho 10 · Tríceps 5" for the collapsed summary (credited planned sets, fixed group order). */
export function plannedPointsLine(exercises: RoutineExercise[]): string {
  return plannedPointsOf(exercises)
    .map(({ group, points }) =>
      t("routine.plan.item", { group: MUSCLE_LABELS[group], points: formatSets(points) }),
    )
    .join(t("routine.plan.separator"));
}

/** Expanded breakdown: label, bar and credited sets per group, plus the rule in one muted line. */
export function PlannedPointsBreakdown({ exercises }: { exercises: RoutineExercise[] }) {
  const points = plannedPointsOf(exercises);
  if (points.length === 0) return null;
  const max = Math.max(...points.map((item) => item.points));

  return (
    <section aria-label={t("routine.plan.label")} className="flex flex-col gap-3">
      <h3 className="text-sm font-medium text-muted-foreground">{t("routine.plan.label")}</h3>
      <ul className={PLAN_LIST}>
        {points.map(({ group, points: value }, index) => (
          <li
            key={group}
            style={staggerStyle(index, MUTABLE_STAGGER)}
            className={`animate-list-item ${PLAN_ROW} ${ROW_HOVER}`}
          >
            <span className="truncate text-sm">{MUSCLE_LABELS[group]}</span>
            <div aria-hidden className={`${PLAN_BAR_TRACK} overflow-hidden bg-field`}>
              {/* scaleX instead of width: compositor-only. */}
              <div
                className="h-full origin-left rounded-full bg-foreground/55 transition-transform duration-(--motion-draw)"
                style={{ transform: `scaleX(${Math.max(MIN_BAR_FRACTION, value / max)})` }}
              />
            </div>
            <span className="text-right text-sm font-medium tabular-nums">{formatSets(value)}</span>
          </li>
        ))}
      </ul>
      <p className="text-xs text-pretty text-muted-foreground">{t("routine.plan.hint")}</p>
    </section>
  );
}
