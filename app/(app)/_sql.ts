import { sql } from "drizzle-orm";
import {
  routineDayExercises,
  workoutAddedExercises,
  workouts,
} from "@/db/schema";

/**
 * Correlated count of the exercises a workout has to complete: its day template
 * plus the exercises added on the fly that are not already in the template (a
 * routine edited after the fact must not count one exercise twice). Used by the
 * Home card and the guarded DELETE in `switchWorkout`, so both agree.
 */
export const workoutExerciseTotal = sql<number>`(
  (select count(*) from ${routineDayExercises} where ${routineDayExercises.dayId} = ${workouts.dayId})
  + (
    select count(*) from ${workoutAddedExercises}
    where ${workoutAddedExercises.workoutId} = ${workouts.id}
      and not exists (
        select 1 from ${routineDayExercises}
        where ${routineDayExercises.dayId} = ${workouts.dayId}
          and ${routineDayExercises.exerciseId} = ${workoutAddedExercises.exerciseId}
      )
  )
)::int`;
