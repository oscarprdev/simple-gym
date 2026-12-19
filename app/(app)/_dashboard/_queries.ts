import { and, count, desc, eq, gte, isNotNull, lt, sql } from "drizzle-orm";
import { db } from "@/db";
import {
  exerciseGoals,
  exercises,
  routineDayExercises,
  routineDays,
  workoutSets,
  workouts,
} from "@/db/schema";
import { todayInAppTimezone } from "@/lib/date";
import { computeMuscleSets, pairWithPlan, type MusclePlan } from "@/lib/muscle-load";
import {
  addDays,
  averageWeeklySets,
  bucketWeeks,
  buildWeekDays,
  compareWeekPace,
  countRecordExercises,
  monthTotals,
  pickRecentRecords,
  rankGoals,
  toStrengthTrend,
  trainingStreaks,
  weekStart,
  type PersonalRecord,
  type StrengthTrend,
  type WeekBucket,
  type WeekDay,
  type WeekPace,
} from "@/lib/stats";
import { getGoalProgress, type GoalProgress } from "../workout/[id]/_utils";
import { CHART_WEEKS, STRENGTH_WEEKS } from "./_config";

const STRENGTH_LIMIT = 5;
const RECORD_WINDOW_DAYS = 30;
const RECORD_LIMIT = 5;
const GOAL_LIMIT = 3;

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
  week: {
    /** Monday to Sunday of the current week. */
    days: WeekDay[];
    /** Workouts with at least one set this week. */
    sessions: number;
    /** Routine days: the weekly session plan (0 without a routine). */
    plannedSessions: number;
    pace: WeekPace;
    /** Exercises with a new record this week. */
    records: number;
  };
  /** Current month ('YYYY-MM') up to today. */
  month: { month: string; sessions: number; sets: number };
  streak: { current: number; best: number };
  weeks: WeekBucket[];
  /** Average sets per complete week since the user started (null without one). */
  averageSets: number | null;
  /** Credited sets per muscle group this week vs the routine's weekly plan. */
  muscles: MusclePlan;
  /** Most trained exercises in the last STRENGTH_WEEKS weeks with their weight trend. */
  strength: StrengthTrend[];
  records: PersonalRecord[];
  nextGoals: DashboardGoal[];
  goalsTotal: number;
};

/** One row per workout that has sets, with its set count. */
async function getWorkoutAggregates() {
  return (
    db
      .select({ date: workouts.date, sets: count(workoutSets.id) })
      // Inner join drops workouts without sets.
      .from(workouts)
      .innerJoin(workoutSets, eq(workoutSets.workoutId, workouts.id))
      .groupBy(workouts.id)
  );
}

/** Logged sets per exercise muscle group this week (credit applied in `computeMuscleSets`). */
async function getMuscleSetRows(currentWeek: string) {
  return db
    .select({ muscleGroup: exercises.muscleGroup, sets: sql<number>`count(*)::int` })
    .from(workoutSets)
    .innerJoin(workouts, eq(workouts.id, workoutSets.workoutId))
    .innerJoin(exercises, eq(exercises.id, workoutSets.exerciseId))
    .where(and(gte(workouts.date, currentWeek), lt(workouts.date, addDays(currentWeek, 7))))
    .groupBy(exercises.muscleGroup);
}

/** Planned sets per exercise muscle group across every routine day: the weekly plan. */
async function getPlannedSetRows() {
  return db
    .select({
      muscleGroup: exercises.muscleGroup,
      sets: sql<number>`sum(${routineDayExercises.sets})::int`,
    })
    .from(routineDayExercises)
    .innerJoin(exercises, eq(exercises.id, routineDayExercises.exerciseId))
    .groupBy(exercises.muscleGroup);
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
 * every set of that exercise on EARLIER days (same rule as the workout's "New
 * PR" badge): warm-up ramps inside one session never count, and the first day
 * of an exercise has no previous max, so it is never a record. The previous
 * max comes along so the tile can show the gain.
 */
async function getRecordRows(since: string): Promise<PersonalRecord[]> {
  const ranked = db
    .select({
      exerciseId: workoutSets.exerciseId,
      weight: workoutSets.weight,
      date: workouts.date,
      previousMax: sql<
        string | null
      >`max(${workoutSets.weight}) over (partition by ${workoutSets.exerciseId} order by ${workouts.date} range between unbounded preceding and interval '1 day' preceding)`.as(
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
      previousMax: ranked.previousMax,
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

  return rows.map((row) => ({
    exerciseId: row.exerciseId,
    name: row.name,
    date: row.date,
    weight: Number(row.weight),
    previous: Number(row.previousMax),
  }));
}

/**
 * The most trained exercises since `since` (by sessions, then sets) with the
 * heaviest set of their first and latest session in the window, in ONE query:
 * a per-exercise-per-day subquery, then ordered array_agg picks both ends.
 */
async function getStrengthRows(since: string): Promise<StrengthTrend[]> {
  const daily = db
    .select({
      exerciseId: workoutSets.exerciseId,
      date: workouts.date,
      best: sql<string>`max(${workoutSets.weight})`.as("best"),
      sets: sql<number>`count(*)::int`.as("sets"),
    })
    .from(workoutSets)
    .innerJoin(workouts, eq(workouts.id, workoutSets.workoutId))
    .where(gte(workouts.date, since))
    .groupBy(workoutSets.exerciseId, workouts.date)
    .as("daily");

  const rows = await db
    .select({
      exerciseId: exercises.id,
      name: exercises.name,
      sessions: sql<number>`count(*)::int`,
      firstDate: sql<string>`to_char(min(${daily.date}), 'YYYY-MM-DD')`,
      first: sql<string>`(array_agg(${daily.best} order by ${daily.date}))[1]`,
      latest: sql<string>`(array_agg(${daily.best} order by ${daily.date} desc))[1]`,
    })
    .from(daily)
    .innerJoin(exercises, eq(exercises.id, daily.exerciseId))
    .groupBy(exercises.id)
    .orderBy(desc(sql`count(*)`), desc(sql`sum(${daily.sets})`), exercises.name)
    .limit(STRENGTH_LIMIT);

  return rows.map((row) =>
    toStrengthTrend({ ...row, first: Number(row.first), latest: Number(row.latest) }),
  );
}

/** Raw sets per exercise group -> credited sets per muscle group. */
const creditByGroup = (rows: { muscleGroup: string; sets: number }[]) =>
  computeMuscleSets(Object.fromEntries(rows.map((row) => [row.muscleGroup, row.sets])));

/** Everything the home dashboard shows: 7 aggregate queries in one parallel batch. */
export async function getDashboardData(today: string): Promise<DashboardData> {
  const currentWeek = weekStart(today);
  const [aggregates, dayCount, goalRows, recordRows, muscleRows, plannedRows, strength] =
    await Promise.all([
      getWorkoutAggregates(),
      db.select({ value: count() }).from(routineDays),
      getGoalRows(),
      getRecordRows(addDays(today, -RECORD_WINDOW_DAYS)),
      getMuscleSetRows(currentWeek),
      getPlannedSetRows(),
      getStrengthRows(addDays(currentWeek, -(STRENGTH_WEEKS - 1) * 7)),
    ]);

  const weeks = bucketWeeks(aggregates, currentWeek, CHART_WEEKS);
  // All records in the window (deduped per exercise and day): the weekly count
  // needs every one, the tile only the newest few.
  const records = pickRecentRecords(recordRows, Number.POSITIVE_INFINITY);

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

  return {
    week: {
      days: buildWeekDays(
        today,
        aggregates.map((row) => row.date),
      ),
      sessions: weeks.at(-1)?.sessions ?? 0,
      plannedSessions: dayCount[0]?.value ?? 0,
      pace: compareWeekPace(aggregates, today),
      records: countRecordExercises(records, currentWeek),
    },
    month: { month: today.slice(0, 7), ...monthTotals(aggregates, today) },
    streak: trainingStreaks(
      aggregates.map((row) => weekStart(row.date)),
      currentWeek,
    ),
    weeks,
    averageSets: averageWeeklySets(weeks),
    muscles: pairWithPlan(creditByGroup(muscleRows), creditByGroup(plannedRows)),
    strength,
    records: records.slice(0, RECORD_LIMIT),
    nextGoals: rankGoals(goals, GOAL_LIMIT),
    goalsTotal: goals.length,
  };
}

export { todayInAppTimezone };
