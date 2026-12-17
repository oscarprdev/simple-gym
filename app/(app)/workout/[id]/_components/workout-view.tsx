import { ViewTransition } from "react";
import { Bento, BentoCard } from "@/components/ui/bento";
import { Page } from "@/components/ui/page";
import { t } from "@/lib/texts";
import type { CatalogGroup } from "@/app/(app)/routine/_types";
import type { WorkoutDetail } from "../_types";
import { getTotals, splitExercises } from "../_utils";
import { AddExerciseDialog } from "./add-exercise-dialog";
import { ClosingTile } from "./closing-tile";
import { CompletedStrip } from "./completed-strip";
import { DeleteWorkoutDialog } from "./delete-workout-dialog";
import { ExerciseTile } from "./exercise-tile";
import { MuscleSetsSummary } from "./muscle-sets-summary";
import { WorkoutHeader } from "./workout-header";
import { WORKOUT_PAGE_PADDING } from "./workout-layout";

export function WorkoutView({
  workout,
  groups,
}: {
  workout: WorkoutDetail;
  groups: CatalogGroup[];
}) {
  const { pending, completed } = splitExercises(workout.exercises);
  const total = workout.exercises.length;

  return (
    <Page className={WORKOUT_PAGE_PADDING}>
      <WorkoutHeader
        dayName={workout.dayName}
        date={workout.date}
        done={completed.length}
        total={total}
        allDone={total > 0 && pending.length === 0}
      />
      <CompletedStrip workoutId={workout.id} exercises={completed} />
      <MuscleSetsSummary exercises={workout.exercises} />
      {total === 0 ? (
        <Bento>
          <BentoCard as="section" size="compact">
            <p className="text-sm text-pretty text-muted-foreground">
              {workout.fromRoutine ? t("workout.emptyDay") : t("workout.emptyFree")}
            </p>
          </BentoCard>
        </Bento>
      ) : null}
      {pending.length > 0 ? (
        <Bento as="ul">
          {pending.map((exercise) => (
            <ViewTransition
              key={exercise.exerciseId}
              exit="exercise-exit"
              default="none"
            >
              <ExerciseTile workoutId={workout.id} exercise={exercise} />
            </ViewTransition>
          ))}
        </Bento>
      ) : null}
      {total > 0 && pending.length === 0 ? (
        <Bento>
          <ClosingTile totals={getTotals(workout.exercises)} />
        </Bento>
      ) : null}
      <AddExerciseDialog
        workoutId={workout.id}
        groups={groups}
        presentExerciseIds={workout.presentExerciseIds}
      />
      <DeleteWorkoutDialog workoutId={workout.id} />
    </Page>
  );
}
