import { t } from "@/lib/texts";
import { BentoCard, BentoLabel } from "@/components/ui/bento";
import { LinkChip } from "@/components/ui/link-chip";
import { EXERCISE_CATALOG, type MuscleGroup } from "@/db/exercises";
import {
  RANGES,
  exercisesOfGroup,
  groupsWithData,
  progressHref,
  type ExerciseOption,
  type ProgressSelection,
} from "@/lib/progress";
import { staggerStyle } from "@/lib/stagger";
import { cn } from "@/lib/utils";
import { CHIP_SCROLL_ROW, FILTER_CARD_GAP, FILTER_GROUP, RANGE_CHIP, RANGE_ROW } from "./progress-layout";

/** Spanish muscle group labels (data). */
const GROUP_LABELS = Object.fromEntries(
  EXERCISE_CATALOG.map(({ muscleGroup, label }) => [muscleGroup, label]),
) as Record<MuscleGroup, string>;

/**
 * Server-driven filters: every chip is a link that rewrites the search params
 * (the other params are kept, scroll stays put). No client state.
 */
export function ProgressFilters({
  options,
  selection,
}: {
  options: ExerciseOption[];
  selection: ProgressSelection;
}) {
  const { group, exerciseId, range } = selection;
  const exercises = group ? exercisesOfGroup(options, group) : [];

  return (
    <BentoCard as="section" aria-label={t("progress.filters.label")} size="compact" className={FILTER_CARD_GAP}>
      <div className={FILTER_GROUP}>
        <BentoLabel id="group-label">{t("progress.filters.muscleGroup")}</BentoLabel>
        <div role="group" aria-labelledby="group-label" className={CHIP_SCROLL_ROW}>
          {groupsWithData(options).map((key, index) => (
            <LinkChip
              key={key}
              style={staggerStyle(index)}
              className="animate-list-item"
              href={progressHref({ range, group: key, exerciseId: null })}
              selected={key === group}
            >
              {GROUP_LABELS[key]}
            </LinkChip>
          ))}
        </div>
      </div>

      <div className={FILTER_GROUP}>
        <BentoLabel id="exercise-label">{t("progress.filters.exercise")}</BentoLabel>
        <div role="group" aria-labelledby="exercise-label" className={CHIP_SCROLL_ROW}>
          {exercises.map((exercise, index) => (
            <LinkChip
              key={exercise.id}
              style={staggerStyle(index)}
              className="animate-list-item"
              href={progressHref({ range, group, exerciseId: exercise.id })}
              selected={exercise.id === exerciseId}
            >
              {exercise.name}
            </LinkChip>
          ))}
        </div>
      </div>

      <div className={FILTER_GROUP}>
        <BentoLabel id="range-label">{t("progress.filters.range")}</BentoLabel>
        <div role="group" aria-labelledby="range-label" className={RANGE_ROW}>
          {RANGES.map((key, index) => (
            <LinkChip
              key={key}
              style={staggerStyle(index)}
              href={progressHref({ range: key, group, exerciseId })}
              selected={key === range}
              className={cn("animate-list-item", RANGE_CHIP)}
            >
              {t(`progress.ranges.${key}`)}
            </LinkChip>
          ))}
        </div>
      </div>
    </BentoCard>
  );
}
