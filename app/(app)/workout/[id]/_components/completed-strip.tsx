import { ViewTransition } from "react";
import { t } from "@/lib/texts";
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
    <section aria-label={t("workout.completedLabel")}>
      <ul className="-mx-4 -my-1 flex snap-x scroll-px-4 gap-2 overflow-x-auto overscroll-x-contain px-4 py-1 [scrollbar-width:none] md:-mx-6 md:px-6 md:scroll-px-6 [&::-webkit-scrollbar]:hidden">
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
