import { asc, eq } from "drizzle-orm";
import { db } from "@/db";
import { EXERCISE_CATALOG } from "@/db/exercises";
import { exercises, routineDayExercises, routineDays } from "@/db/schema";
import { MUSCLE_LABELS } from "@/lib/muscle-load";
import type { CatalogGroup, RoutineDay } from "./_types";

export async function getRoutineDays(): Promise<RoutineDay[]> {
  const [days, entries] = await Promise.all([
    db.select().from(routineDays).orderBy(asc(routineDays.position)),
    db
      .select({
        entryId: routineDayExercises.id,
        dayId: routineDayExercises.dayId,
        exerciseId: routineDayExercises.exerciseId,
        name: exercises.name,
        muscleGroup: exercises.muscleGroup,
        sets: routineDayExercises.sets,
      })
      .from(routineDayExercises)
      .innerJoin(exercises, eq(exercises.id, routineDayExercises.exerciseId))
      .orderBy(asc(routineDayExercises.position)),
  ]);

  return days.map((day) => ({
    id: day.id,
    name: day.name,
    exercises: entries
      .filter((entry) => entry.dayId === day.id)
      .map((entry) => ({
        entryId: entry.entryId,
        exerciseId: entry.exerciseId,
        name: entry.name,
        muscleGroup: entry.muscleGroup,
        groupLabel: MUSCLE_LABELS[entry.muscleGroup],
        sets: entry.sets,
      })),
  }));
}

export async function getCatalogGroups(): Promise<CatalogGroup[]> {
  const rows = await db
    .select({
      id: exercises.id,
      name: exercises.name,
      muscleGroup: exercises.muscleGroup,
    })
    .from(exercises)
    .orderBy(asc(exercises.name));

  return EXERCISE_CATALOG.map(({ muscleGroup, label }) => ({
    muscleGroup,
    label,
    exercises: rows
      .filter((row) => row.muscleGroup === muscleGroup)
      .map(({ id, name }) => ({ id, name })),
  })).filter((group) => group.exercises.length > 0);
}
