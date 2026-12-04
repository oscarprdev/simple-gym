import { and, count, eq, gte, isNotNull, lt, sql } from "drizzle-orm";
import { db } from "@/db";
import {
  exerciseGoals,
  exercises,
  routineDays,
  workoutExercises,
  workoutSets,
  workouts,
} from "@/db/schema";
import { todayInAppTimezone } from "@/lib/date";
import {
  compareMuscleSets,
  computeMuscleSets,
  type MuscleSetsComparison,
} from "@/lib/muscle-load";
import {
  addDays,
  bucketWeeks,
  compareTotals,
  pickRecentRecords,
  rankGoals,
  ratio,
  trainingStreaks,
  weekStart,
  type PersonalRecord,
  type WeekBucket,
  type TotalComparison,
} from "@/lib/stats";
import { getGoalProgress, type GoalProgress } from "../workout/[id]/_utils";

export const CHART_WEEKS = 8;
const RECORD_WINDOW_DAYS = 30;
const RECORD_LIMIT = 5;
const GOAL_LIMIT = 3;

export type LastWorkout = {
  id: string;
  dayName: string;
  date: string;
  sets: number;
  /** Exercises marked completed in that workout. */
  exercises: number;
};

export type DashboardGoal = {
  exerciseId: string;
  name: string;
  weight: number;
  reps: number;
  progress: GoalProgress;
  reached: boolean;
  fraction: number;
};

export type DashboardData = {
  weeks: WeekBucket[];
  rings: {
    sessions: { done: number; total: number; fraction: number };
    sets: TotalComparison & { current: number; last: number };
    goals: { reached: number; total: number; fraction: number };
  };
  /** Credited sets per muscle group, this week vs last week. */
  muscles: MuscleSetsComparison;
  streak: { current: number; best: number };
  records: PersonalRecord[];
  lastWorkout: LastWorkout | null;
  nextGoals: DashboardGoal[];
};

/** One row per workout that has sets, with its set and completed-exercise counts. */
async function getWorkoutAggregates() {
  const rows = await db
    .select({
      id: workouts.id,
      date: workouts.date,
      dayName: workouts.dayName,
      sets: count(workoutSets.id),
      exercises: sql<number>`(select count(*)::int from ${workoutExercises} where ${workoutExercises.workoutId} = ${workouts.id})`,
    })
    // Inner join drops workouts without sets.
    .from(workouts)
    .innerJoin(workoutSets, eq(workoutSets.workoutId, workouts.id))
    .groupBy(workouts.id);

  return rows;
}

/**
 * Logged sets per exercise muscle group for the current and the previous week
 * in ONE grouped query (FILTER splits the two weeks). Credit rules are applied
 * afterwards in `computeMuscleSets`.
 */
async function getMuscleSetRows(currentWeek: string) {
  const previousWeek = addDays(currentWeek, -7);
  const nextWeek = addDays(currentWeek, 7);
  const rows = await db
    .select({
      muscleGroup: exercises.muscleGroup,
      current: sql<number>`(count(*) filter (where ${workouts.date} >= ${currentWeek}))::int`,
      previous: sql<number>`(count(*) filter (where ${workouts.date} < ${currentWeek}))::int`,
    })
    .from(workoutSets)
    .innerJoin(workouts, eq(workouts.id, workoutSets.workoutId))
    .innerJoin(exercises, eq(exercises.id, workoutSets.exerciseId))
    .where(and(gte(workouts.date, previousWeek), lt(workouts.date, nextWeek)))
    .groupBy(exercises.muscleGroup);

  return rows;
}

/** Goals with lifetime lifts in ONE aggregate query (goals x sets, FILTER). */
async function getGoalRows() {
  const rows = await db
    .select({
      exerciseId: exercises.id,
      name: exercises.name,
      weight: exerciseGoals.targetWeight,
      reps: exerciseGoals.targetReps,
      qualifying: sql<string | null>`max(${workoutSets.weight}) filter (where ${workoutSets.reps} >= ${exerciseGoals.targetReps})`,
      heaviest: sql<string | null>`max(${workoutSets.weight})`,
    })
    .from(exerciseGoals)
    .innerJoin(exercises, eq(exercises.id, exerciseGoals.exerciseId))
    .leftJoin(workoutSets, eq(workoutSets.exerciseId, exerciseGoals.exerciseId))
    .groupBy(exercises.id, exerciseGoals.id);

  const toNumber = (value: string | null) => (value === null ? null : Number(value));
  return rows.map((row) => ({
    exerciseId: row.exerciseId,
    name: row.name,
    weight: Number(row.weight),
    reps: row.reps,
    qualifying: toNumber(row.qualifying),
    heaviest: toNumber(row.heaviest),
  }));
}

/**
 * Personal records since `since` in ONE query. A record is a set heavier than
 * every earlier set of that exercise (ordered by workout date, then set
 * creation); the first-ever set has no previous max, so it is never a record.
 */
async function getRecordRows(since: string): Promise<PersonalRecord[]> {
  const ranked = db
    .select({
      exerciseId: workoutSets.exerciseId,
      weight: workoutSets.weight,
      date: workouts.date,
      previousMax: sql<
        string | null
      >`max(${workoutSets.weight}) over (partition by ${workoutSets.exerciseId} order by ${workouts.date}, ${workoutSets.createdAt}, ${workoutSets.position} rows between unbounded preceding and 1 preceding)`.as(
        "previous_max",
      ),
    })
    .from(workoutSets)
    .innerJoin(workouts, eq(workouts.id, workoutSets.workoutId))
    .as("ranked");

  const rows = await db
    .select({
      exerciseId: ranked.exerciseId,
      name: exercises.name,
      weight: ranked.weight,
      date: ranked.date,
    })
    .from(ranked)
    .innerJoin(exercises, eq(exercises.id, ranked.exerciseId))
    .where(
      and(
        isNotNull(ranked.previousMax),
        gte(ranked.date, since),
        sql`${ranked.weight} > ${ranked.previousMax}`,
      ),
    );

  return rows.map((row) => ({ ...row, weight: Number(row.weight) }));
}

/** Everything the home dashboard shows: 4 aggregate queries in one parallel batch. */
export async function getDashboardData(today: string): Promise<DashboardData> {
  const currentWeek = weekStart(today);
  const [aggregates, dayCount, goalRows, recordRows, muscleRows] = await Promise.all([
    getWorkoutAggregates(),
    db.select({ value: count() }).from(routineDays),
    getGoalRows(),
    getRecordRows(addDays(today, -RECORD_WINDOW_DAYS)),
    getMuscleSetRows(currentWeek),
  ]);

  const weeks = bucketWeeks(aggregates, currentWeek, CHART_WEEKS);
  const thisWeek = weeks.at(-1) ?? { sets: 0, sessions: 0 };
  const lastWeek = weeks.at(-2) ?? { sets: 0, sessions: 0 };
  const totalDays = dayCount[0]?.value ?? 0;

  const goals: DashboardGoal[] = goalRows.map((row) => {
    const progress = getGoalProgress(
      { weight: row.weight, reps: row.reps },
      { qualifying: row.qualifying, heaviest: row.heaviest, previousHeaviest: null },
    );
    return {
      exerciseId: row.exerciseId,
      name: row.name,
      weight: row.weight,
      reps: row.reps,
      progress,
      reached: progress.reached,
      fraction: progress.fraction,
    };
  });
  const reachedGoals = goals.filter((goal) => goal.reached).length;

  const muscles = compareMuscleSets(
    computeMuscleSets(Object.fromEntries(muscleRows.map((row) => [row.muscleGroup, row.current]))),
    computeMuscleSets(Object.fromEntries(muscleRows.map((row) => [row.muscleGroup, row.previous]))),
  );

  const latest = aggregates.reduce<(typeof aggregates)[number] | null>(
    (best, row) => (best === null || row.date > best.date ? row : best),
    null,
  );

  return {
    weeks,
    rings: {
      sessions: {
        done: thisWeek.sessions,
        total: totalDays,
        fraction: ratio(thisWeek.sessions, totalDays),
      },
      sets: {
        ...compareTotals(thisWeek.sets, lastWeek.sets),
        current: thisWeek.sets,
        last: lastWeek.sets,
      },
      goals: {
        reached: reachedGoals,
        total: goals.length,
        fraction: ratio(reachedGoals, goals.length),
      },
    },
    muscles,
    streak: trainingStreaks(
      aggregates.map((row) => weekStart(row.date)),
      currentWeek,
    ),
    records: pickRecentRecords(recordRows, RECORD_LIMIT),
    lastWorkout: latest
      ? {
          id: latest.id,
          dayName: latest.dayName,
          date: latest.date,
          sets: latest.sets,
          exercises: latest.exercises,
        }
      : null,
    nextGoals: rankGoals(goals, GOAL_LIMIT),
  };
}

export { todayInAppTimezone };
