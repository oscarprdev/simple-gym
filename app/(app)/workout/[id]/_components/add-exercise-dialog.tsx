import { ExercisePickerDialog } from "@/app/(app)/routine/_components/exercise-picker-dialog";
import type { CatalogGroup } from "@/app/(app)/routine/_types";
import { t } from "@/lib/texts";
import { addWorkoutExercises } from "../actions";

/**
 * The routine's exercise picker pointed at THIS workout: it adds to
 * `workout_added_exercises`, never to the day template. Exercises already in
 * the workout (template, added or logged) are not offered.
 */
export function AddExerciseDialog({
  workoutId,
  groups,
  presentExerciseIds,
}: {
  workoutId: string;
  groups: CatalogGroup[];
  presentExerciseIds: string[];
}) {
  return (
    <div className="[&>button]:w-full">
      <ExercisePickerDialog
        title={t("workout.addExercise.title")}
        triggerLabel={t("workout.addExercise.trigger")}
        action={addWorkoutExercises}
        fields={{ workoutId }}
        allAddedText={t("workout.addExercise.allAdded")}
        groups={groups}
        addedIds={presentExerciseIds}
        otherDays={{}}
      />
    </div>
  );
}
