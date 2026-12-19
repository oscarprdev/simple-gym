import { neon } from "@neondatabase/serverless";
import { eq, sql } from "drizzle-orm";
import { drizzle } from "drizzle-orm/neon-http";
import { describe, expect, it } from "vitest";
import { workouts } from "@/db/schema";
import { workoutCompletedCount, workoutExerciseTotal } from "./_sql";

// Offline: the client never connects until a query runs; only `.toSQL()` is used.
const db = drizzle(neon("postgres://user:pass@localhost/db"));

function expectQualified(compiled: string) {
  expect(compiled).toContain('"workouts"."day_id"');
  expect(compiled).toContain('"workouts"."id"');
  // The stripped, always-true forms must never come back.
  expect(compiled).not.toMatch(/"day_id" = "day_id"/);
  expect(compiled).not.toMatch(/"workout_id" = "id"/);
}

describe("workout subquery fragments", () => {
  it("stay qualified in the Home select (single-table select)", () => {
    const { sql: compiled } = db
      .select({ total: workoutExerciseTotal, done: workoutCompletedCount })
      .from(workouts)
      .toSQL();
    expectQualified(compiled);
  });

  it("stay qualified in the guarded DELETE of switchWorkout", () => {
    const { sql: compiled } = db
      .delete(workouts)
      .where(sql`${workoutCompletedCount} < greatest(1, ${workoutExerciseTotal})`)
      .toSQL();
    expectQualified(compiled);
  });

  it("leave out template exercises removed from the workout", () => {
    const { sql: compiled } = db.select({ total: workoutExerciseTotal }).from(workouts).toSQL();
    expect(compiled).toMatch(
      /not exists \(\s*select 1 from workout_removed_exercises wr\s+where wr\.workout_id = "workouts"\."id" and wr\.exercise_id = re\.exercise_id/,
    );
  });

  it("do not depend on the select mode", () => {
    const { sql: compiled } = db
      .select({ id: workouts.id })
      .from(workouts)
      .where(eq(workouts.id, sql`${workoutExerciseTotal}`))
      .toSQL();
    expectQualified(compiled);
  });
});
