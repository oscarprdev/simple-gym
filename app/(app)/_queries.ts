import { asc, eq } from "drizzle-orm";
import { db } from "@/db";
import { routineDayExercises, routineDays, workouts } from "@/db/schema";

export type HomeDay = {
  id: string;
  name: string;
  exerciseCount: number;
  /** Today's workout for this day, if one was already started. */
  workoutId: string | null;
};

export async function getHomeDays(today: string): Promise<HomeDay[]> {
  const [days, entries, todays] = await Promise.all([
    db.select().from(routineDays).orderBy(asc(routineDays.position)),
    db.select({ dayId: routineDayExercises.dayId }).from(routineDayExercises),
    db
      .select({ id: workouts.id, dayId: workouts.dayId })
      .from(workouts)
      .where(eq(workouts.date, today)),
  ]);

  return days.map((day) => ({
    id: day.id,
    name: day.name,
    exerciseCount: entries.filter((entry) => entry.dayId === day.id).length,
    workoutId: todays.find((workout) => workout.dayId === day.id)?.id ?? null,
  }));
}
