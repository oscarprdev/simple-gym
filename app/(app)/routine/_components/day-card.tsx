import { ChevronDown, Dumbbell } from "lucide-react";
import { BentoCard } from "@/components/ui/bento";
import type { CatalogGroup, RoutineDay } from "../_types";
import { DeleteDayDialog } from "./delete-day-dialog";
import { ExercisePickerDialog } from "./exercise-picker-dialog";
import { RemoveExerciseButton } from "./remove-exercise-button";
import { RenameDayDialog } from "./rename-day-dialog";

/**
 * Collapsible day tile built on native `<details>` (no JS state). Collapsed it
 * shows name and exercise count; the body holds the list and the day actions.
 * `open` only sets the initial state, so a single day starts expanded.
 */
export function DayCard({
  day,
  groups,
  defaultOpen = false,
}: {
  day: RoutineDay;
  groups: CatalogGroup[];
  defaultOpen?: boolean;
}) {
  const count = day.exercises.length;

  return (
    <BentoCard as="li" span="stack" className="p-0">
      <details open={defaultOpen} className="group">
        <summary className="flex min-h-14 cursor-pointer list-none items-center justify-between gap-3 rounded-card p-5 outline-none focus-visible:ring-2 focus-visible:ring-ring [&::-webkit-details-marker]:hidden">
          <span className="flex min-w-0 flex-col gap-1">
            <h2 className="truncate text-xl font-semibold">{day.name}</h2>
            <span className="text-sm text-muted-foreground tabular-nums">
              {count === 1 ? "1 exercise" : `${count} exercises`}
            </span>
          </span>
          <ChevronDown
            className="size-5 shrink-0 text-muted-foreground group-open:rotate-180"
            aria-hidden
          />
        </summary>
        <div className="flex flex-col gap-4 px-5 pb-5">
          {count === 0 ? (
            <p className="flex items-center gap-2 text-sm text-muted-foreground">
              <Dumbbell className="size-5" aria-hidden />
              No exercises yet.
            </p>
          ) : (
            <ul className="flex flex-col gap-1">
              {day.exercises.map((exercise) => (
                // A left-side drag handle will slot in before the name.
                <li
                  key={exercise.entryId}
                  className="flex min-h-12 items-center justify-between gap-2 py-1"
                >
                  <span className="min-w-0 text-base leading-snug text-pretty">
                    {exercise.name}
                  </span>
                  <span className="-mr-2 shrink-0">
                    <RemoveExerciseButton
                      entryId={exercise.entryId}
                      name={exercise.name}
                    />
                  </span>
                </li>
              ))}
            </ul>
          )}
          <div className="flex items-center gap-1">
            <div className="flex-1 [&>button]:w-full">
              <ExercisePickerDialog
                dayId={day.id}
                dayName={day.name}
                groups={groups}
                addedIds={day.exercises.map((exercise) => exercise.exerciseId)}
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
