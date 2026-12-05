import { ChevronDown, Dumbbell } from "lucide-react";
import { BentoCard } from "@/components/ui/bento";
import { t, tn } from "@/lib/texts";
import type { CatalogGroup, RoutineDay } from "../_types";
import { otherDayNames, totalPlannedSets, type ExercisePlacement } from "../_utils";
import { addExercises } from "../actions";
import { DeleteDayDialog } from "./delete-day-dialog";
import { PlannedPointsBreakdown, plannedPointsLine } from "./planned-points";
import { ExercisePickerDialog } from "./exercise-picker-dialog";
import { RenameDayDialog } from "./rename-day-dialog";
import {
  DAY_COUNT_TEXT,
  DAY_NAME_TEXT,
  DAY_POINTS_TEXT,
  DAY_SUMMARY_LAYOUT,
  DAY_SUMMARY_TEXT,
} from "./routine-layout";
import { SortableExerciseList } from "./sortable-exercise-list";

/**
 * Collapsible day tile built on native `<details>` (no JS state). Collapsed it
 * shows name and exercise count; the body holds the list and the day actions.
 * `open` only sets the initial state, so a single day starts expanded.
 */
export function DayCard({
  day,
  groups,
  placements,
  defaultOpen = false,
}: {
  day: RoutineDay;
  groups: CatalogGroup[];
  /** exerciseId -> every day containing it, built once for the whole routine. */
  placements: Record<string, ExercisePlacement[]>;
  defaultOpen?: boolean;
}) {
  const count = day.exercises.length;
  const addedIds = day.exercises.map((exercise) => exercise.exerciseId);
  // Only exercises that live in OTHER days (the picker hides this day's own).
  const otherDays: Record<string, string[]> = {};
  for (const exerciseId of Object.keys(placements)) {
    const names = otherDayNames(placements, exerciseId, day.id);
    if (names.length > 0) otherDays[exerciseId] = names;
  }

  return (
    <BentoCard as="li" span="stack" className="p-0">
      <details open={defaultOpen} className="group">
        <summary className={`${DAY_SUMMARY_LAYOUT} cursor-pointer list-none rounded-card outline-none focus-visible:ring-2 focus-visible:ring-ring [&::-webkit-details-marker]:hidden`}>
          <span className={DAY_SUMMARY_TEXT}>
            <h2 className={`truncate ${DAY_NAME_TEXT}`}>{day.name}</h2>
            {count === 0 ? (
              <span className={`${DAY_COUNT_TEXT} text-muted-foreground`}>
                {t("routine.summary.empty")}
              </span>
            ) : (
              <>
                <span className={`${DAY_COUNT_TEXT} text-muted-foreground tabular-nums`}>
                  {t("routine.summary.counts", {
                    exercises: tn("units.exercise", count),
                    sets: tn("units.set", totalPlannedSets(day.exercises)),
                  })}
                </span>
                <span className="ui-swap-out">
                  <span className={`${DAY_POINTS_TEXT} text-muted-foreground tabular-nums`}>
                    {plannedPointsLine(day.exercises)}
                  </span>
                </span>
              </>
            )}
          </span>
          <ChevronDown
            className="size-5 shrink-0 text-muted-foreground transition-[rotate] duration-(--motion-enter) group-open:rotate-180"
            aria-hidden
          />
        </summary>
        <div className="flex flex-col gap-4 px-5 pb-5">
          {count === 0 ? (
            <p className="flex items-center gap-2 text-sm text-muted-foreground">
              <Dumbbell className="size-5" aria-hidden />
              {t("routine.noExercises")}
            </p>
          ) : (
            <>
              {/* Takes the summary points line's place when open: it fades out, this slides in. */}
              <div className="group-open:animate-enter group-open:[animation-delay:60ms]">
                <PlannedPointsBreakdown exercises={day.exercises} />
              </div>
              <SortableExerciseList dayId={day.id} exercises={day.exercises} />
            </>
          )}
          {/* Wraps below ~304px: the 200px add button plus two 44px icons does not fit a 360px tile. */}
          <div className="flex flex-wrap items-center gap-2">
            <div className="min-w-50 flex-1 [&>button]:w-full">
              <ExercisePickerDialog
                title={t("routine.picker.title", { day: day.name })}
                action={addExercises}
                fields={{ dayId: day.id }}
                allAddedText={t("routine.picker.allAdded")}
                groups={groups}
                addedIds={addedIds}
                otherDays={otherDays}
              />
            </div>
            <RenameDayDialog dayId={day.id} name={day.name} />
            <DeleteDayDialog dayId={day.id} name={day.name} />
          </div>
        </div>
      </details>
    </BentoCard>
  );
}
