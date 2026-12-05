import { BentoCard } from "@/components/ui/bento";
import type { WorkoutExercise } from "../_types";
import { suggestSet, isNewPr } from "../_utils";
import { AddedBadge } from "./added-badge";
import { AddSetForm } from "./add-set-form";
import { CompleteExerciseButton } from "./complete-exercise-button";
import { GoalRow } from "./goal-row";
import { LoggedSets } from "./logged-sets";
import { PlanLine } from "./plan-line";
import { PrBadge } from "./pr-badge";
import { RemoveAddedExerciseDialog } from "./remove-added-exercise-dialog";
import { SetsCounter } from "./sets-counter";
import { ACTIONS_STACK, TILE_HEADER, TILE_TITLE_ROW, TILE_TITLE_TEXT } from "./workout-layout";
import { PreviousSessions } from "./previous-sessions";

export function ExerciseTile({
  workoutId,
  exercise,
}: {
  workoutId: string;
  exercise: WorkoutExercise;
}) {
  const suggestion = suggestSet(exercise.sets, exercise.history);

  return (
    <BentoCard as="li" span="stack">
      <div className={TILE_TITLE_ROW}>
        <div className={TILE_HEADER}>
          <h2 className={`${TILE_TITLE_TEXT} text-pretty wrap-break-word`}>{exercise.name}</h2>
          {exercise.added ? <AddedBadge /> : null}
          {isNewPr(exercise.sets, exercise.stats.previousHeaviest) ? <PrBadge /> : null}
          <PlanLine plannedSets={exercise.plannedSets} loggedSets={exercise.sets.length} />
        </div>
        <SetsCounter plannedSets={exercise.plannedSets} loggedSets={exercise.sets.length} />
      </div>
      <GoalRow
        workoutId={workoutId}
        exerciseId={exercise.exerciseId}
        exerciseName={exercise.name}
        goal={exercise.goal}
        stats={exercise.stats}
      />
      <PreviousSessions sessions={exercise.history} />
      <LoggedSets
        workoutId={workoutId}
        sets={exercise.sets}
        exerciseName={exercise.name}
      />
      <div className={ACTIONS_STACK}>
        <AddSetForm
          // Remount after each add/delete so defaultValue reflects the new suggestion.
          key={exercise.sets.length}
          workoutId={workoutId}
          exerciseId={exercise.exerciseId}
          defaultReps={suggestion.reps}
          defaultWeight={suggestion.weight}
        />
        <CompleteExerciseButton
          workoutId={workoutId}
          exerciseId={exercise.exerciseId}
          disabled={exercise.sets.length === 0}
        />
        {exercise.added ? (
          <RemoveAddedExerciseDialog
            workoutId={workoutId}
            exerciseId={exercise.exerciseId}
            name={exercise.name}
            sets={exercise.sets.length}
          />
        ) : null}
      </div>
    </BentoCard>
  );
}
