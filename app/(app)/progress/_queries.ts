import { and, asc, desc, eq, gte, sql } from "drizzle-orm";
import { db } from "@/db";
import { exercises, workoutSets, workouts } from "@/db/schema";
import type { ExerciseOption, SeriesPoint } from "@/lib/progress";

/**
 * Every exercise with at least one logged set and its last training date, most
 * recent first (one query; the inner joins drop exercises without sets).
 */
export async function getExerciseOptions(): Promise<ExerciseOption[]> {
  const lastDate = sql<string>`to_char(max(${workouts.date}), 'YYYY-MM-DD')`;
  return db
    .select({
      id: exercises.id,
      name: exercises.name,
      muscleGroup: exercises.muscleGroup,
      lastDate,
    })
    .from(workoutSets)
    .innerJoin(workouts, eq(workouts.id, workoutSets.workoutId))
    .innerJoin(exercises, eq(exercises.id, workoutSets.exerciseId))
    .groupBy(exercises.id)
    .orderBy(desc(sql`max(${workouts.date})`), asc(exercises.name));
}

/** Heaviest set per workout date for one exercise since `from` (null = all), ascending. */
export async function getExerciseSeries(
  exerciseId: string,
  from: string | null,
): Promise<SeriesPoint[]> {
  const rows = await db
    .select({
      date: sql<string>`to_char(${workouts.date}, 'YYYY-MM-DD')`,
      // numeric comes back as a string.
      weight: sql<string>`max(${workoutSets.weight})`,
    })
    .from(workoutSets)
    .innerJoin(workouts, eq(workouts.id, workoutSets.workoutId))
    .where(
      and(
        eq(workoutSets.exerciseId, exerciseId),
        from ? gte(workouts.date, from) : undefined,
      ),
    )
    .groupBy(workouts.date)
    .orderBy(asc(workouts.date));

  return rows.flatMap(({ date, weight }) => {
    const value = Number(weight);
    return Number.isFinite(value) ? [{ date, weight: value }] : [];
  });
}
