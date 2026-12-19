/**
 * Pure training statistics on 'YYYY-MM-DD' strings. All date math runs in UTC
 * on whole days, so it never drifts with local time or DST.
 */

const DAY_MS = 86_400_000;

function toUtc(date: string): number {
  return Date.parse(`${date}T00:00:00Z`);
}

function fromUtc(ms: number): string {
  return new Date(ms).toISOString().slice(0, 10);
}

export function addDays(date: string, days: number): string {
  return fromUtc(toUtc(date) + days * DAY_MS);
}

/** Whole days from `from` to `to` (negative when `to` is earlier). */
export function daysBetween(from: string, to: string): number {
  return Math.round((toUtc(to) - toUtc(from)) / DAY_MS);
}

/** Monday of the week containing `date`. */
export function weekStart(date: string): string {
  // getUTCDay: 0 = Sunday; shift so Monday = 0.
  const offset = (new Date(toUtc(date)).getUTCDay() + 6) % 7;
  return addDays(date, -offset);
}

/** The last `count` week starts, oldest first, ending with `currentWeekStart`. */
export function weekStarts(currentWeekStart: string, count: number): string[] {
  return Array.from({ length: count }, (_, i) =>
    addDays(currentWeekStart, (i - count + 1) * 7),
  );
}

export type WorkoutDay = { date: string; sets: number };
export type WeekBucket = { weekStart: string; sets: number; sessions: number };

/** Buckets workouts into the last `count` weeks; weeks without data are zeroed. */
export function bucketWeeks(
  workouts: WorkoutDay[],
  currentWeekStart: string,
  count: number,
): WeekBucket[] {
  const buckets = weekStarts(currentWeekStart, count).map((start) => ({
    weekStart: start,
    sets: 0,
    sessions: 0,
  }));
  const byStart = new Map(buckets.map((bucket) => [bucket.weekStart, bucket]));
  for (const workout of workouts) {
    const bucket = byStart.get(weekStart(workout.date));
    if (!bucket) continue;
    bucket.sets += workout.sets;
    bucket.sessions += 1;
  }
  return buckets;
}

/**
 * Streaks in weeks with at least one workout. The current streak survives an
 * empty current week (it is still in progress) but breaks after a missed full week.
 */
export function trainingStreaks(
  trainedWeekStarts: Iterable<string>,
  currentWeekStart: string,
): { current: number; best: number } {
  const trained = new Set(trainedWeekStarts);
  const sorted = [...trained].sort();

  let best = 0;
  let run = 0;
  let previous: string | null = null;
  for (const start of sorted) {
    run = previous !== null && addDays(previous, 7) === start ? run + 1 : 1;
    best = Math.max(best, run);
    previous = start;
  }

  let cursor = trained.has(currentWeekStart)
    ? currentWeekStart
    : addDays(currentWeekStart, -7);
  let current = 0;
  while (trained.has(cursor)) {
    current += 1;
    cursor = addDays(cursor, -7);
  }
  return { current, best };
}

/** value / total clamped to 0..1; 0 when the total is not positive. */
export function ratio(value: number, total: number): number {
  if (!Number.isFinite(value) || !Number.isFinite(total) || total <= 0) return 0;
  return Math.min(1, Math.max(0, value / total));
}

/** Unreached goals closest to completion first. */
export function rankGoals<T extends { reached: boolean; fraction: number }>(
  goals: T[],
  limit: number,
): T[] {
  return goals
    .filter((goal) => !goal.reached)
    .sort((a, b) => b.fraction - a.fraction)
    .slice(0, limit);
}

export type PersonalRecord = {
  exerciseId: string;
  name: string;
  date: string;
  weight: number;
  /** Heaviest weight lifted before that day's first record set. */
  previous: number;
};

/**
 * Best record per exercise and day, newest first (heavier first within a day).
 * `previous` is the lowest previous max of that day's record sets, so a day
 * with several record sets reports its gain over the best lift BEFORE the day.
 */
export function pickRecentRecords(
  records: PersonalRecord[],
  limit: number,
): PersonalRecord[] {
  const best = new Map<string, PersonalRecord>();
  for (const record of records) {
    const key = `${record.exerciseId}|${record.date}`;
    const known = best.get(key);
    if (!known) {
      best.set(key, { ...record });
      continue;
    }
    best.set(key, {
      ...(record.weight > known.weight ? record : known),
      previous: Math.min(known.previous, record.previous),
    });
  }
  return [...best.values()]
    .sort((a, b) => b.date.localeCompare(a.date) || b.weight - a.weight)
    .slice(0, limit);
}

/** Exercises with at least one record on or after `since`. */
export function countRecordExercises(records: PersonalRecord[], since: string): number {
  return new Set(records.filter((r) => r.date >= since).map((r) => r.exerciseId)).size;
}

export type WeekDay = {
  date: string;
  trained: boolean;
  isToday: boolean;
  isFuture: boolean;
};

/** Monday to Sunday of the week containing `today`, flagged against the trained dates. */
export function buildWeekDays(today: string, trainedDates: Iterable<string>): WeekDay[] {
  const trained = new Set(trainedDates);
  const start = weekStart(today);
  return Array.from({ length: 7 }, (_, i) => {
    const date = addDays(start, i);
    return { date, trained: trained.has(date), isToday: date === today, isFuture: date > today };
  });
}

export type WeekPace = {
  /** Sets from Monday to today. */
  current: number;
  /** Sets last week from Monday to the same weekday. */
  previous: number;
  delta: number;
};

/**
 * This week so far vs last week at the same point. Comparing against the whole
 * of last week would make every Monday look like a collapse.
 */
export function compareWeekPace(workouts: WorkoutDay[], today: string): WeekPace {
  const start = weekStart(today);
  const lastStart = addDays(start, -7);
  const lastToday = addDays(today, -7);
  let current = 0;
  let previous = 0;
  for (const workout of workouts) {
    if (workout.date >= start && workout.date <= today) current += workout.sets;
    else if (workout.date >= lastStart && workout.date <= lastToday) previous += workout.sets;
  }
  return { current, previous, delta: current - previous };
}

/** Sessions (workouts with sets) and sets in the calendar month of `today`, up to today. */
export function monthTotals(
  workouts: WorkoutDay[],
  today: string,
): { sessions: number; sets: number } {
  const first = `${today.slice(0, 7)}-01`;
  let sessions = 0;
  let sets = 0;
  for (const workout of workouts) {
    if (workout.date < first || workout.date > today) continue;
    sessions += 1;
    sets += workout.sets;
  }
  return { sessions, sets };
}

/**
 * Average sets per COMPLETE week (the current one is still in progress),
 * counted from the first week with sets so weeks before the user started do
 * not drag it down. Null when no complete week has sets.
 */
export function averageWeeklySets(weeks: WeekBucket[]): number | null {
  const complete = weeks.slice(0, -1);
  const first = complete.findIndex((week) => week.sets > 0);
  if (first === -1) return null;
  const span = complete.slice(first);
  return Math.round(span.reduce((sum, week) => sum + week.sets, 0) / span.length);
}

export type StrengthRow = {
  exerciseId: string;
  name: string;
  /** Sessions (workout dates) with the exercise inside the window. */
  sessions: number;
  firstDate: string;
  /** Heaviest set of the first and of the latest session in the window. */
  first: number;
  latest: number;
};

export type StrengthTrend = StrengthRow & {
  /** latest - first in kg; null with a single session (nothing to compare). */
  change: number | null;
};

/** Same definition as the /progress "change": latest session's best minus the first one's. */
export function toStrengthTrend(row: StrengthRow): StrengthTrend {
  const change = row.sessions > 1 ? Math.round((row.latest - row.first) * 100) / 100 : null;
  return { ...row, change };
}
