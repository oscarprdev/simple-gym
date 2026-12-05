import { formatDecimal } from "@/lib/format";
import { t } from "@/lib/texts";
import type {
  Goal,
  LiftStats,
  LoggedSet,
  PastSession,
  PastSet,
  WorkoutExercise,
} from "./_types";

export function formatSet({ reps, weight }: PastSet): string {
  return weight === 0
    ? t("workout.set.bodyweight", { reps })
    : t("workout.set.weighted", { reps, weight: formatDecimal(weight) });
}

/**
 * Suggested numbers for the next set: the previous session's set at the same
 * position, else the last set logged today, else the last set of the previous
 * session.
 */
export function getSuggestion(
  sets: LoggedSet[],
  history: PastSession[],
): PastSet | null {
  const previous = history[0]?.sets ?? [];
  return previous[sets.length] ?? sets.at(-1) ?? previous.at(-1) ?? null;
}

/** Pending exercises keep template order; completed ones follow completion order. */
export function splitExercises(exercises: WorkoutExercise[]) {
  const pending = exercises.filter((e) => e.completedAt === null);
  const completed = exercises
    .filter((e) => e.completedAt !== null)
    .sort((a, b) => a.completedAt! - b.completedAt!);
  return { pending, completed };
}

export function getTotals(exercises: WorkoutExercise[]) {
  const sets = exercises.flatMap((exercise) => exercise.sets);
  return {
    exercises: exercises.length,
    sets: sets.length,
  };
}

export type GoalProgress = {
  /** Best weight so far (kg), or null when nothing is logged yet. */
  best: number | null;
  /** True when `best` was lifted for at least the goal reps. */
  repsReached: boolean;
  /** 0..1, best / target weight. */
  fraction: number;
  /** Whole percent; never 100 until the goal is actually reached. */
  percent: number;
  /** Weight left to the target (kg, 2 decimals), 0 when none. */
  remaining: number;
  reached: boolean;
};

/**
 * Progress is derived, never stored: best = heaviest weight lifted for at
 * least the goal reps (all history); without one, fall back to the heaviest
 * weight at any reps. Reached = a set with weight >= target and reps >= target.
 */
export function getGoalProgress(goal: Goal, stats: LiftStats): GoalProgress {
  const repsReached = stats.qualifying !== null;
  const best = stats.qualifying ?? stats.heaviest;
  const reached = stats.qualifying !== null && stats.qualifying >= goal.weight;
  const fraction = best === null ? 0 : Math.min(1, best / goal.weight);
  const percent = reached ? 100 : Math.min(99, Math.round(fraction * 100));
  const remaining =
    best === null ? goal.weight : Math.max(0, Math.round((goal.weight - best) * 100) / 100);
  return { best, repsReached, fraction, percent, remaining, reached };
}

/** Today's heaviest set beats the previous heaviest ever (needs some history). */
export function isNewPr(sets: LoggedSet[], previousHeaviest: number | null): boolean {
  if (previousHeaviest === null) return false;
  const today = Math.max(0, ...sets.map((set) => set.weight));
  return today > previousHeaviest;
}

export type PlanProgress =
  | { kind: "none" }
  | { kind: "in-progress"; planned: number; logged: number }
  | { kind: "done"; planned: number; logged: number };

/** Planned sets are a hint only: it never limits logging or completing. */
export function getPlanProgress(
  plannedSets: number | null,
  loggedSets: number,
): PlanProgress {
  if (plannedSets === null || plannedSets <= 0) return { kind: "none" };
  return {
    kind: loggedSets >= plannedSets ? "done" : "in-progress",
    planned: plannedSets,
    logged: loggedSets,
  };
}
