import { and, asc, eq, inArray, lte, ne, or, sql, type AnyColumn } from "drizzle-orm";
import { db } from "@/db";
import {
  exerciseGoals,
  exercises,
  routineDayExercises,
  workoutAddedExercises,
  workoutExercises,
  workoutRemovedExercises,
  workoutSets,
  workouts,
} from "@/db/schema";
import type { Goal, LiftStats, PastSession, WorkoutDetail } from "./_types";
import { mergeWorkoutExercises } from "./_utils";

const HISTORY_SESSIONS = 3;

/** Exercises of the day template plus anything added to or already logged in this workout. */
function relevantExercises(
  column: AnyColumn,
  workoutId: string,
  dayId: string | null,
) {
  return or(
    dayId
      ? inArray(
          column,
          db
            .select({ id: routineDayExercises.exerciseId })
            .from(routineDayExercises)
            .where(eq(routineDayExercises.dayId, dayId)),
        )
      : undefined,
    inArray(
      column,
      db
        .select({ id: workoutSets.exerciseId })
        .from(workoutSets)
        .where(eq(workoutSets.workoutId, workoutId)),
    ),
    inArray(
      column,
      db
        .select({ id: workoutAddedExercises.exerciseId })
        .from(workoutAddedExercises)
        .where(eq(workoutAddedExercises.workoutId, workoutId)),
    ),
  );
}

/** Last sessions per exercise in ONE query (window function, no N+1). */
async function getHistory(
  workoutId: string,
  dayId: string | null,
): Promise<Map<string, PastSession[]>> {
  const relevant = relevantExercises(workoutSets.exerciseId, workoutId, dayId);

  const ranked = db
    .select({
      exerciseId: workoutSets.exerciseId,
      workoutId: workoutSets.workoutId,
      date: workouts.date,
      position: workoutSets.position,
      reps: workoutSets.reps,
      weight: workoutSets.weight,
      createdAt: workoutSets.createdAt,
      rank: sql<number>`dense_rank() over (
        partition by ${workoutSets.exerciseId}
        order by ${workouts.date} desc, ${workouts.createdAt} desc, ${workouts.id}
      )`.as("rank"),
    })
    .from(workoutSets)
    .innerJoin(workouts, eq(workouts.id, workoutSets.workoutId))
    .where(and(ne(workoutSets.workoutId, workoutId), relevant))
    .as("ranked");

  const rows = await db
    .select()
    .from(ranked)
    .where(lte(ranked.rank, HISTORY_SESSIONS))
    .orderBy(
      asc(ranked.exerciseId),
      asc(ranked.rank),
      asc(ranked.position),
      asc(ranked.createdAt),
    );

  const byExercise = new Map<string, PastSession[]>();
  for (const row of rows) {
    const sessions = byExercise.get(row.exerciseId) ?? [];
    let session = sessions.find((s) => s.workoutId === row.workoutId);
    if (!session) {
      session = { workoutId: row.workoutId, date: row.date, sets: [] };
      sessions.push(session);
    }
    session.sets.push({ reps: row.reps, weight: row.weight });
    byExercise.set(row.exerciseId, sessions);
  }
  return byExercise;
}

const NO_STATS: LiftStats = {
  qualifying: null,
  heaviest: null,
  previousHeaviest: null,
};

type GoalAndStats = { goal: Goal | null; stats: LiftStats };

/**
 * Goals plus lifetime weights for every relevant exercise in ONE aggregate
 * query (no N+1): exercises left join their goal and all their sets.
 */
async function getGoalsAndStats(
  workoutId: string,
  dayId: string | null,
): Promise<Map<string, GoalAndStats>> {
  const weight = (filter?: ReturnType<typeof sql>) =>
    filter
      ? sql<string | null>`max(${workoutSets.weight}) filter (where ${filter})`
      : sql<string | null>`max(${workoutSets.weight})`;

  const rows = await db
    .select({
      exerciseId: exercises.id,
      goalWeight: exerciseGoals.targetWeight,
      goalReps: exerciseGoals.targetReps,
      qualifying: weight(sql`${workoutSets.reps} >= ${exerciseGoals.targetReps}`),
      heaviest: weight(),
      previousHeaviest: weight(sql`${workoutSets.workoutId} <> ${workoutId}`),
    })
    .from(exercises)
    .leftJoin(exerciseGoals, eq(exerciseGoals.exerciseId, exercises.id))
    .leftJoin(workoutSets, eq(workoutSets.exerciseId, exercises.id))
    .where(relevantExercises(exercises.id, workoutId, dayId))
    .groupBy(
      exercises.id,
      exerciseGoals.id,
      exerciseGoals.targetWeight,
      exerciseGoals.targetReps,
    );

  const toNumber = (value: string | null) =>
    value === null ? null : Number(value);
  return new Map(
    rows.map((row) => [
      row.exerciseId,
      {
        goal:
          row.goalWeight !== null && row.goalReps !== null
            ? { weight: row.goalWeight, reps: row.goalReps }
            : null,
        stats: {
          qualifying: toNumber(row.qualifying),
          heaviest: toNumber(row.heaviest),
          previousHeaviest: toNumber(row.previousHeaviest),
        },
      },
    ]),
  );
}

export async function getWorkoutDetail(
  id: string,
): Promise<WorkoutDetail | null> {
  const [workout] = await db.select().from(workouts).where(eq(workouts.id, id));
  if (!workout) return null;

  const [template, added, removed, sets, completions, history, goalsAndStats] = await Promise.all([
    workout.dayId
      ? db
          .select({
            exerciseId: exercises.id,
            name: exercises.name,
            muscleGroup: exercises.muscleGroup,
            plannedSets: routineDayExercises.sets,
          })
          .from(routineDayExercises)
          .innerJoin(exercises, eq(exercises.id, routineDayExercises.exerciseId))
          .where(eq(routineDayExercises.dayId, workout.dayId))
          .orderBy(asc(routineDayExercises.position))
      : Promise.resolve([]),
    db
      .select({
        exerciseId: exercises.id,
        name: exercises.name,
        muscleGroup: exercises.muscleGroup,
      })
      .from(workoutAddedExercises)
      .innerJoin(exercises, eq(exercises.id, workoutAddedExercises.exerciseId))
      .where(eq(workoutAddedExercises.workoutId, id))
      .orderBy(asc(workoutAddedExercises.position), asc(workoutAddedExercises.createdAt)),
    db
      .select({ exerciseId: workoutRemovedExercises.exerciseId })
      .from(workoutRemovedExercises)
      .where(eq(workoutRemovedExercises.workoutId, id)),
    db
      .select({
        id: workoutSets.id,
        exerciseId: workoutSets.exerciseId,
        name: exercises.name,
        muscleGroup: exercises.muscleGroup,
        reps: workoutSets.reps,
        weight: workoutSets.weight,
      })
      .from(workoutSets)
      .innerJoin(exercises, eq(exercises.id, workoutSets.exerciseId))
      .where(eq(workoutSets.workoutId, id))
      .orderBy(asc(workoutSets.position), asc(workoutSets.createdAt)),
    db
      .select({
        exerciseId: workoutExercises.exerciseId,
        name: exercises.name,
        muscleGroup: exercises.muscleGroup,
        completedAt: workoutExercises.completedAt,
      })
      .from(workoutExercises)
      .innerJoin(exercises, eq(exercises.id, workoutExercises.exerciseId))
      .where(eq(workoutExercises.workoutId, id)),
    getHistory(id, workout.dayId),
    getGoalsAndStats(id, workout.dayId),
  ]);

  // Template first (minus the ones removed from this workout), then added
  // exercises; logged or completed leftovers (e.g. the day was deleted) come
  // last so logged data never disappears.
  const base = mergeWorkoutExercises({
    template,
    added,
    extra: [...sets, ...completions],
    removed: removed.map((row) => row.exerciseId),
  });
  const plannedSets = new Map(
    template.map((entry) => [entry.exerciseId, entry.plannedSets]),
  );
  const completedAt = new Map(
    completions.map((c) => [c.exerciseId, c.completedAt.getTime()]),
  );

  return {
    id: workout.id,
    dayName: workout.dayName,
    fromRoutine: workout.dayId !== null,
    date: workout.date,
    presentExerciseIds: base.map((exercise) => exercise.exerciseId),
    exercises: base.map(({ exerciseId, name, muscleGroup, added }) => ({
      exerciseId,
      name,
      muscleGroup,
      added,
      sets: sets
        .filter((set) => set.exerciseId === exerciseId)
        .map(({ id, reps, weight }) => ({ id, reps, weight })),
      history: history.get(exerciseId) ?? [],
      completedAt: completedAt.get(exerciseId) ?? null,
      plannedSets: plannedSets.get(exerciseId) ?? null,
      goal: goalsAndStats.get(exerciseId)?.goal ?? null,
      stats: goalsAndStats.get(exerciseId)?.stats ?? NO_STATS,
    })),
  };
}
