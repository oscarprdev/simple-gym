import { Dumbbell } from "lucide-react";
import { BentoCard } from "@/components/ui/bento";
import type { CatalogGroup, RoutineDay } from "../_types";
import { DeleteDayDialog } from "./delete-day-dialog";
import { ExercisePickerDialog } from "./exercise-picker-dialog";
import { RemoveExerciseButton } from "./remove-exercise-button";
import { RenameDayDialog } from "./rename-day-dialog";

export function DayCard({
  day,
  groups,
}: {
  day: RoutineDay;
  groups: CatalogGroup[];
}) {
  return (
    <BentoCard as="li" span="stack">
      <div className="flex items-center justify-between gap-2">
        <h2 className="min-w-0 truncate text-xl font-semibold">{day.name}</h2>
        <div className="-mr-2 flex shrink-0">
          <RenameDayDialog dayId={day.id} name={day.name} />
          <DeleteDayDialog dayId={day.id} name={day.name} />
        </div>
      </div>
      {day.exercises.length === 0 ? (
        <p className="flex items-center gap-2 text-sm text-muted-foreground">
          <Dumbbell className="size-5" aria-hidden />
          No exercises yet.
        </p>
      ) : (
        <ul className="flex flex-col">
          {day.exercises.map((exercise) => (
            <li
              key={exercise.entryId}
              className="flex min-h-11 items-center justify-between gap-2"
            >
              <span className="text-base text-pretty">{exercise.name}</span>
              <span className="-mr-2">
                <RemoveExerciseButton
                  entryId={exercise.entryId}
                  name={exercise.name}
                />
              </span>
            </li>
          ))}
        </ul>
      )}
      <ExercisePickerDialog
        dayId={day.id}
        dayName={day.name}
        groups={groups}
        addedIds={day.exercises.map((exercise) => exercise.exerciseId)}
      />
    </BentoCard>
  );
}
