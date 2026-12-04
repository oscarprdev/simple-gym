import { BentoCard, BentoLabel } from "@/components/ui/bento";
import { LinkChip } from "@/components/ui/link-chip";
import { EXERCISE_CATALOG, type MuscleGroup } from "@/db/exercises";
import {
  RANGES,
  RANGE_LABELS,
  exercisesOfGroup,
  groupsWithData,
  progressHref,
  type ExerciseOption,
  type ProgressSelection,
} from "@/lib/progress";
import { cn } from "@/lib/utils";
import { CHIP_SCROLL_ROW, FILTER_GROUP, RANGE_CHIP, RANGE_ROW } from "./progress-layout";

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
    <BentoCard as="section" aria-label="Filters" size="compact" className="gap-4">
      <div className={FILTER_GROUP}>
        <BentoLabel id="group-label">Muscle group</BentoLabel>
        <div role="group" aria-labelledby="group-label" className={CHIP_SCROLL_ROW}>
          {groupsWithData(options).map((key) => (
            <LinkChip
              key={key}
              href={progressHref({ range, group: key, exerciseId: null })}
              selected={key === group}
            >
              {GROUP_LABELS[key]}
            </LinkChip>
          ))}
        </div>
      </div>

      <div className={FILTER_GROUP}>
        <BentoLabel id="exercise-label">Exercise</BentoLabel>
        <div role="group" aria-labelledby="exercise-label" className={CHIP_SCROLL_ROW}>
          {exercises.map((exercise) => (
            <LinkChip
              key={exercise.id}
              href={progressHref({ range, group, exerciseId: exercise.id })}
              selected={exercise.id === exerciseId}
            >
              {exercise.name}
            </LinkChip>
          ))}
        </div>
      </div>

      <div className={FILTER_GROUP}>
        <BentoLabel id="range-label">Range</BentoLabel>
        <div role="group" aria-labelledby="range-label" className={RANGE_ROW}>
          {RANGES.map((key) => (
            <LinkChip
              key={key}
              href={progressHref({ range: key, group, exerciseId })}
              selected={key === range}
              className={cn(RANGE_CHIP)}
            >
              {RANGE_LABELS[key]}
            </LinkChip>
          ))}
        </div>
      </div>
    </BentoCard>
  );
}
