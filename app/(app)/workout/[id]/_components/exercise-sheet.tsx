import { X } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from "@/components/ui/dialog";
import type { WorkoutExercise } from "../_types";
import { getSuggestion } from "../_utils";
import { AddSetForm } from "./add-set-form";
import { GoalRow } from "./goal-row";
import { EditSetRow } from "./edit-set-row";
import { ReopenExerciseButton } from "./reopen-exercise-button";

/** Bottom sheet for a completed exercise; props come from server data, so it stays in sync after each action. */
export function ExerciseSheet({
  workoutId,
  exercise,
}: {
  workoutId: string;
  exercise: WorkoutExercise;
}) {
  const suggestion = getSuggestion(exercise.sets, exercise.history);

  return (
    <DialogContent>
      <div className="flex items-start justify-between gap-3">
        <DialogTitle className="text-pretty">{exercise.name}</DialogTitle>
        <DialogClose
          render={<Button variant="ghost" size="icon" aria-label="Close" />}
        >
          <X aria-hidden />
        </DialogClose>
      </div>
      <DialogDescription className="sr-only">
        Edit, add or delete the sets logged for this exercise, or reopen it.
      </DialogDescription>
      <div className="flex min-h-0 flex-col gap-5 overflow-y-auto">
        <section aria-label="Sets" className="flex flex-col gap-1">
          <h3 className="text-sm font-medium text-muted-foreground">Sets</h3>
          {exercise.sets.length === 0 ? (
            <p className="text-sm text-muted-foreground">No sets logged.</p>
          ) : (
            <ol className="flex flex-col gap-1">
              {exercise.sets.map((set, index) => (
                <EditSetRow
                  // Remount when saved values change so the inputs show them.
                  key={`${set.id}-${set.reps}-${set.weight}`}
                  workoutId={workoutId}
                  set={set}
                  index={index}
                  exerciseName={exercise.name}
                />
              ))}
            </ol>
          )}
        </section>
        <GoalRow
          workoutId={workoutId}
          exerciseId={exercise.exerciseId}
          exerciseName={exercise.name}
          goal={exercise.goal}
          stats={exercise.stats}
        />
        <AddSetForm
          key={exercise.sets.length}
          workoutId={workoutId}
          exerciseId={exercise.exerciseId}
          defaultReps={suggestion?.reps}
          defaultWeight={suggestion?.weight}
        />
      </div>
      <ReopenExerciseButton
        workoutId={workoutId}
        exerciseId={exercise.exerciseId}
      />
    </DialogContent>
  );
}
