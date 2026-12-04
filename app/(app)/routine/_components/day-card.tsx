import { Card } from "@/components/ui/card";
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
    <Card className="gap-6 p-6">
      <div className="flex items-center justify-between gap-2">
        <h2 className="min-w-0 truncate text-2xl font-semibold">{day.name}</h2>
        <div className="flex shrink-0">
          <RenameDayDialog dayId={day.id} name={day.name} />
          <DeleteDayDialog dayId={day.id} name={day.name} />
        </div>
      </div>
      {day.exercises.length === 0 ? (
        <p className="text-sm text-muted-foreground">No exercises yet.</p>
      ) : (
        <ul className="flex flex-col">
          {day.exercises.map((exercise) => (
            <li
              key={exercise.entryId}
              className="flex min-h-11 items-center justify-between gap-2"
            >
              <span className="text-base text-pretty">{exercise.name}</span>
              <RemoveExerciseButton
                entryId={exercise.entryId}
                name={exercise.name}
              />
            </li>
          ))}
        </ul>
      )}
      <div>
        <ExercisePickerDialog
          dayId={day.id}
          dayName={day.name}
          groups={groups}
          addedIds={day.exercises.map((exercise) => exercise.exerciseId)}
        />
      </div>
    </Card>
  );
}
