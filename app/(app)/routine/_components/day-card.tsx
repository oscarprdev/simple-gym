import { ChevronDown, Dumbbell } from "lucide-react";
import { BentoCard } from "@/components/ui/bento";
import type { CatalogGroup, RoutineDay } from "../_types";
import { DeleteDayDialog } from "./delete-day-dialog";
import { ExercisePickerDialog } from "./exercise-picker-dialog";
import { RenameDayDialog } from "./rename-day-dialog";
import { SortableExerciseList } from "./sortable-exercise-list";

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
            className="size-5 shrink-0 text-muted-foreground transition-[rotate] duration-(--motion-enter) group-open:rotate-180"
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
            <SortableExerciseList dayId={day.id} exercises={day.exercises} />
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
