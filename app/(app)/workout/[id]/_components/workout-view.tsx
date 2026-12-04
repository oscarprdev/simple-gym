import { CalendarDays } from "lucide-react";
import { Bento, BentoCard } from "@/components/ui/bento";
import { Page } from "@/components/ui/page";
import { formatDateLabel } from "@/lib/date";
import type { WorkoutDetail } from "../_types";
import { DeleteWorkoutDialog } from "./delete-workout-dialog";
import { ExerciseCard } from "./exercise-card";

export function WorkoutView({ workout }: { workout: WorkoutDetail }) {
  return (
    <Page>
      <Bento>
        <BentoCard as="section" size="compact" className="gap-1 px-5">
          <p className="flex items-center gap-2 text-sm text-muted-foreground tabular-nums">
            <CalendarDays className="size-5" aria-hidden />
            {formatDateLabel(workout.date)}
          </p>
          <h1 className="text-3xl font-semibold text-balance">
            {workout.dayName}
          </h1>
        </BentoCard>
        {workout.exercises.length === 0 ? (
          <BentoCard as="section" size="compact">
            <p className="text-sm text-pretty text-muted-foreground">
              This day has no exercises. Add some in your routine.
            </p>
          </BentoCard>
        ) : null}
      </Bento>
      {workout.exercises.length > 0 ? (
        <Bento as="ul">
          {workout.exercises.map((exercise) => (
            <ExerciseCard
              key={exercise.exerciseId}
              workoutId={workout.id}
              exercise={exercise}
            />
          ))}
        </Bento>
      ) : null}
      <div>
        <DeleteWorkoutDialog workoutId={workout.id} />
      </div>
    </Page>
  );
}
