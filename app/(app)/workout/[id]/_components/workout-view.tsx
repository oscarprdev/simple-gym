import { formatDateLabel } from "@/lib/date";
import type { WorkoutDetail } from "../_types";
import { DeleteWorkoutDialog } from "./delete-workout-dialog";
import { ExerciseCard } from "./exercise-card";

export function WorkoutView({ workout }: { workout: WorkoutDetail }) {
  return (
    <main className="mx-auto flex min-h-dvh max-w-md flex-col gap-10 p-6 pb-28">
      <header className="flex flex-col gap-2 pt-6">
        <p className="text-sm text-muted-foreground tabular-nums">
          {formatDateLabel(workout.date)}
        </p>
        <h1 className="text-4xl font-semibold text-balance">
          {workout.dayName}
        </h1>
      </header>
      {workout.exercises.length === 0 ? (
        <p className="text-sm text-pretty text-muted-foreground">
          This day has no exercises. Add some in your routine.
        </p>
      ) : (
        <ul className="flex flex-col gap-4">
          {workout.exercises.map((exercise) => (
            <li key={exercise.exerciseId}>
              <ExerciseCard workoutId={workout.id} exercise={exercise} />
            </li>
          ))}
        </ul>
      )}
      <div>
        <DeleteWorkoutDialog workoutId={workout.id} />
      </div>
    </main>
  );
}
