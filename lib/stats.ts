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

export type WorkoutDay = { date: string; volume: number };
export type WeekBucket = { weekStart: string; volume: number; sessions: number };

/** Buckets workouts into the last `count` weeks; weeks without data are zeroed. */
export function bucketWeeks(
  workouts: WorkoutDay[],
  currentWeekStart: string,
  count: number,
): WeekBucket[] {
  const buckets = weekStarts(currentWeekStart, count).map((start) => ({
    weekStart: start,
    volume: 0,
    sessions: 0,
  }));
  const byStart = new Map(buckets.map((bucket) => [bucket.weekStart, bucket]));
  for (const workout of workouts) {
    const bucket = byStart.get(weekStart(workout.date));
    if (!bucket) continue;
    bucket.volume += workout.volume;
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

export type VolumeComparison = {
  /** Ring fill, 0..1 (capped). */
  fraction: number;
  /** current / last as a whole percent, null without a baseline. */
  percent: number | null;
  /** Change vs last week in whole percent, null without a baseline. */
  deltaPercent: number | null;
};

export function compareVolume(current: number, last: number): VolumeComparison {
  if (last <= 0) {
    return { fraction: current > 0 ? 1 : 0, percent: null, deltaPercent: null };
  }
  return {
    fraction: ratio(current, last),
    percent: Math.round((current / last) * 100),
    deltaPercent: Math.round(((current - last) / last) * 100),
  };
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
};

/** Best record per exercise and day, newest first (heavier first within a day). */
export function pickRecentRecords(
  records: PersonalRecord[],
  limit: number,
): PersonalRecord[] {
  const best = new Map<string, PersonalRecord>();
  for (const record of records) {
    const key = `${record.exerciseId}|${record.date}`;
    const known = best.get(key);
    if (!known || record.weight > known.weight) best.set(key, record);
  }
  return [...best.values()]
    .sort((a, b) => b.date.localeCompare(a.date) || b.weight - a.weight)
    .slice(0, limit);
}
