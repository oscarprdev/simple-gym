import { X } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from "@/components/ui/dialog";
import { t } from "@/lib/texts";
import type { WorkoutExercise } from "../_types";
import { suggestSet } from "../_utils";
import { AddSetForm } from "./add-set-form";
import { GoalRow } from "./goal-row";
import { EditSetRow } from "./edit-set-row";
import { AddedBadge } from "./added-badge";
import { PlanLine } from "./plan-line";
import { RemoveAddedExerciseDialog } from "./remove-added-exercise-dialog";
import { ReopenExerciseButton } from "./reopen-exercise-button";
import { SetsCounter } from "./sets-counter";

/** Bottom sheet for a completed exercise; props come from server data, so it stays in sync after each action. */
export function ExerciseSheet({
  workoutId,
  exercise,
}: {
  workoutId: string;
  exercise: WorkoutExercise;
}) {
  const suggestion = suggestSet(exercise.sets, exercise.history);

  return (
    <DialogContent>
      <div className="flex items-start justify-between gap-3">
        <DialogTitle className="min-w-0 flex-1 text-pretty">{exercise.name}</DialogTitle>
        <SetsCounter plannedSets={exercise.plannedSets} loggedSets={exercise.sets.length} />
        <DialogClose
          render={<Button variant="ghost" size="icon" aria-label={t("common.close")} />}
        >
          <X aria-hidden />
        </DialogClose>
      </div>
      {exercise.added ? (
        <div>
          <AddedBadge />
        </div>
      ) : null}
      <PlanLine plannedSets={exercise.plannedSets} loggedSets={exercise.sets.length} />
      <DialogDescription className="sr-only">
        {t("workout.sheet.description")}
      </DialogDescription>
      <div className="flex min-h-0 flex-col gap-5 overflow-y-auto overscroll-contain">
        <section aria-label={t("workout.sheet.sets")} className="flex flex-col gap-1">
          <h3 className="text-sm font-medium text-muted-foreground">{t("workout.sheet.sets")}</h3>
          {exercise.sets.length === 0 ? (
            <p className="text-sm text-muted-foreground">{t("workout.sheet.empty")}</p>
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
          defaultReps={suggestion.reps}
          defaultWeight={suggestion.weight}
        />
      </div>
      <ReopenExerciseButton
        workoutId={workoutId}
        exerciseId={exercise.exerciseId}
      />
      {exercise.added ? (
        <RemoveAddedExerciseDialog
          workoutId={workoutId}
          exerciseId={exercise.exerciseId}
          name={exercise.name}
          sets={exercise.sets.length}
        />
      ) : null}
    </DialogContent>
  );
}
