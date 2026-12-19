import { sql } from "drizzle-orm";

/**
 * Correlated subqueries over the OUTER `workouts` row.
 *
 * Column references are hand-qualified on purpose: drizzle strips table
 * qualifiers from column objects in single-table selects and deletes, which
 * turned `routine_day_exercises.day_id = workouts.day_id` into the always-true
 * `"day_id" = "day_id"`. Raw identifiers survive every query mode.
 *
 * Exercises of a workout = the day template minus the ones removed from this
 * workout (`workout_removed_exercises`), the ones added on the fly, and any
 * with logged sets or a completion (e.g. the day was deleted or the exercise
 * left the template). It is the same set `getWorkoutDetail` shows on the
 * workout page, so Home and `/workout/[id]` agree on "n/total".
 */
export const workoutExerciseTotal = sql<number>`(
  select count(*) from (
    select re.exercise_id from routine_day_exercises re where re.day_id = "workouts"."day_id"
      and not exists (
        select 1 from workout_removed_exercises wr
        where wr.workout_id = "workouts"."id" and wr.exercise_id = re.exercise_id
      )
    union
    select wa.exercise_id from workout_added_exercises wa where wa.workout_id = "workouts"."id"
    union
    select ws.exercise_id from workout_sets ws where ws.workout_id = "workouts"."id"
    union
    select we.exercise_id from workout_exercises we where we.workout_id = "workouts"."id"
  ) as exercises_of_workout
)::int`;

/** Completed exercises of the outer workout (a `workout_exercises` row each). */
export const workoutCompletedCount = sql<number>`(
  select count(*) from workout_exercises wc where wc.workout_id = "workouts"."id"
)::int`;
