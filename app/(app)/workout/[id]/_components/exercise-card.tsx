import { BentoCard } from "@/components/ui/bento";
import type { WorkoutExercise } from "../_types";
import { getSuggestion } from "../_utils";
import { AddSetForm } from "./add-set-form";
import { LoggedSets } from "./logged-sets";
import { PreviousSessions } from "./previous-sessions";

export function ExerciseCard({
  workoutId,
  exercise,
}: {
  workoutId: string;
  exercise: WorkoutExercise;
}) {
  const suggestion = getSuggestion(exercise.sets, exercise.history);

  return (
    <BentoCard as="li" span="stack">
      <h2 className="text-xl font-semibold text-pretty">{exercise.name}</h2>
      <PreviousSessions sessions={exercise.history} />
      <LoggedSets sets={exercise.sets} exerciseName={exercise.name} />
      <AddSetForm
        // Remount after each add/delete so defaultValue reflects the new suggestion.
        key={exercise.sets.length}
        workoutId={workoutId}
        exerciseId={exercise.exerciseId}
        defaultReps={suggestion?.reps}
        defaultWeight={suggestion?.weight}
      />
    </BentoCard>
  );
}
