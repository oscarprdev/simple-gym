import { asc, desc, eq, isNotNull, sql } from "drizzle-orm";
import { db } from "@/db";
import {
  routineDayExercises,
  routineDays,
  workoutExercises,
  workoutSets,
  workouts,
} from "@/db/schema";
import type { TodayWorkout } from "./_utils";

export type HomeDay = {
  id: string;
  name: string;
  exerciseCount: number;
};

export type HomeCardData = {
  days: HomeDay[];
  /** Every workout dated today, with completion and totals. */
  todays: TodayWorkout[];
  /** Day of the most recent workout (rotation base), if any. */
  lastDayId: string | null;
};

/** One aggregate query: correlated counts per workout, no N+1. */
export async function getTodayWorkouts(today: string): Promise<TodayWorkout[]> {
  const rows = await db
    .select({
      id: workouts.id,
      dayId: workouts.dayId,
      dayName: workouts.dayName,
      createdAt: workouts.createdAt,
      templateCount: sql<number>`(select count(*)::int from ${routineDayExercises} where ${routineDayExercises.dayId} = ${workouts.dayId})`,
      completedCount: sql<number>`(select count(*)::int from ${workoutExercises} where ${workoutExercises.workoutId} = ${workouts.id})`,
      sets: sql<number>`(select count(*)::int from ${workoutSets} where ${workoutSets.workoutId} = ${workouts.id})`,
      volume: sql<string>`(select coalesce(sum(${workoutSets.reps} * ${workoutSets.weight}), 0) from ${workoutSets} where ${workoutSets.workoutId} = ${workouts.id})`,
    })
    .from(workouts)
    .where(eq(workouts.date, today));
  return rows.map((row) => ({
    ...row,
    createdAt: row.createdAt.getTime(),
    volume: Number(row.volume),
  }));
}

export async function getHomeCard(today: string): Promise<HomeCardData> {
  const [days, counts, todays, [last]] = await Promise.all([
    db.select().from(routineDays).orderBy(asc(routineDays.position)),
    db
      .select({
        dayId: routineDayExercises.dayId,
        count: sql<number>`count(*)::int`,
      })
      .from(routineDayExercises)
      .groupBy(routineDayExercises.dayId),
    getTodayWorkouts(today),
    db
      .select({ dayId: workouts.dayId })
      .from(workouts)
      .where(isNotNull(workouts.dayId))
      .orderBy(desc(workouts.date), desc(workouts.createdAt))
      .limit(1),
  ]);

  const countByDay = new Map(counts.map((row) => [row.dayId, row.count]));

  return {
    days: days.map((day) => ({
      id: day.id,
      name: day.name,
      exerciseCount: countByDay.get(day.id) ?? 0,
    })),
    todays,
    lastDayId: last?.dayId ?? null,
  };
}
