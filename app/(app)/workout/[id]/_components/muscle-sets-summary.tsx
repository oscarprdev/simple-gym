import { Bento, BentoCard, BentoLabel } from "@/components/ui/bento";
import { formatSets, MUSCLE_LABELS } from "@/lib/muscle-load";
import { t } from "@/lib/texts";
import type { WorkoutExercise } from "../_types";
import { getLoggedMuscleSets } from "../_utils";

/**
 * Sets logged so far per muscle group (dashboard credit map, fixed group order).
 * Renders nothing until a set exists. Its height depends on the data (the line
 * wraps), so the workout skeleton has no placeholder for it.
 */
export function MuscleSetsSummary({ exercises }: { exercises: WorkoutExercise[] }) {
  const points = getLoggedMuscleSets(exercises);
  if (points.length === 0) return null;

  return (
    <Bento>
      <BentoCard as="section" aria-labelledby="workout-muscles-label" size="compact">
        <BentoLabel id="workout-muscles-label">{t("workout.muscles.label")}</BentoLabel>
        <p className="text-base text-pretty tabular-nums">
          {points
            .map(({ group, points: value }) =>
              t("workout.muscles.item", { group: MUSCLE_LABELS[group], points: formatSets(value) }),
            )
            .join(t("workout.muscles.separator"))}
        </p>
      </BentoCard>
    </Bento>
  );
}
