import { and, count, desc, eq, gte, lt } from "drizzle-orm";
import { db } from "@/db";
import { workoutSets, workouts } from "@/db/schema";
import { monthRange } from "@/lib/calendar";
import type { MonthWorkout } from "./_types";

/** Workouts with at least one set in a month, newest first (one query). */
export async function getMonthWorkouts(month: string): Promise<MonthWorkout[]> {
  const { start, end } = monthRange(month);

  return db
    .select({
      id: workouts.id,
      date: workouts.date,
      dayName: workouts.dayName,
      setCount: count(workoutSets.id),
    })
    .from(workouts)
    // Inner join drops workouts without sets.
    .innerJoin(workoutSets, eq(workoutSets.workoutId, workouts.id))
    .where(and(gte(workouts.date, start), lt(workouts.date, end)))
    .groupBy(workouts.id)
    .orderBy(desc(workouts.date), desc(workouts.createdAt));
}
