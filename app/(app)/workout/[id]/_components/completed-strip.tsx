import { ViewTransition } from "react";
import { BentoLabel } from "@/components/ui/bento";
import type { WorkoutExercise } from "../_types";
import { CompletedChip } from "./completed-chip";

export function CompletedStrip({
  workoutId,
  exercises,
}: {
  workoutId: string;
  exercises: WorkoutExercise[];
}) {
  if (exercises.length === 0) return null;

  return (
    <section aria-label="Completed" className="flex flex-col gap-2">
      <BentoLabel>Completed</BentoLabel>
      <ul className="-mx-4 flex snap-x gap-2 overflow-x-auto px-4 md:-mx-6 md:px-6">
        {exercises.map((exercise) => (
          <ViewTransition
            key={exercise.exerciseId}
            enter="chip-enter"
            default="none"
          >
            <CompletedChip workoutId={workoutId} exercise={exercise} />
          </ViewTransition>
        ))}
      </ul>
    </section>
  );
}
