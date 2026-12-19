import { formatDecimal } from "@/lib/format";
import { computePlannedPoints, type MuscleGroup, type PlannedPoint } from "@/lib/muscle-load";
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

/** Prefill used when an exercise has no history and nothing logged yet. */
export const DEFAULT_SET: PastSet = { reps: 10, weight: 20 };

/**
 * Prefill for the add-set wheels: the last set logged today, else the last set
 * of the most recent past session, else `DEFAULT_SET`.
 */
export function suggestSet(sets: LoggedSet[], history: PastSession[]): PastSet {
  const last = sets.at(-1) ?? history.find((session) => session.sets.length > 0)?.sets.at(-1);
  return last ? { reps: last.reps, weight: last.weight } : DEFAULT_SET;
}

type BaseExercise = { exerciseId: string; name: string; muscleGroup: MuscleGroup };

/**
 * The exercises of a workout: template first (routine order), then the ones
 * added on the fly (creation order, flagged `added`), then leftovers that have
 * sets or a completion but are in neither list (e.g. the day was deleted), so
 * logged data never disappears. Each exercise appears once; an exercise that is
 * both in the template and in the added list counts as a template one.
 * `removed` hides template exercises dropped from THIS workout only (the
 * routine keeps them); added and logged entries are never hidden by it.
 */
export function mergeWorkoutExercises({
  template,
  added,
  extra,
  removed = [],
}: {
  template: BaseExercise[];
  added: BaseExercise[];
  extra: BaseExercise[];
  removed?: string[];
}): (BaseExercise & { added: boolean })[] {
  const hidden = new Set(removed);
  const seen = new Set<string>();
  const merged: (BaseExercise & { added: boolean })[] = [];
  const push = (list: BaseExercise[], isAdded: boolean) => {
    for (const { exerciseId, name, muscleGroup } of list) {
      if (seen.has(exerciseId)) continue;
      seen.add(exerciseId);
      merged.push({ exerciseId, name, muscleGroup, added: isAdded });
    }
  };
  push(
    template.filter((entry) => !hidden.has(entry.exerciseId)),
    false,
  );
  push(added, true);
  push(extra, false);
  return merged;
}

/**
 * What adding `requested` exercises to a workout does. Still in the template or
 * already added = conflict (nothing is written). Otherwise every removal row
 * for them is cleared (`restore`: a removed template exercise comes back as a
 * template one) and the ones outside the template are inserted as added.
 */
export function planAddExercises({
  requested,
  inTemplate,
  added,
  removed,
}: {
  requested: string[];
  inTemplate: string[];
  added: string[];
  removed: string[];
}): { conflict: boolean; restore: string[]; insert: string[] } {
  const template = new Set(inTemplate);
  const removedSet = new Set(removed);
  const addedSet = new Set(added);
  const conflict = requested.some(
    (id) => addedSet.has(id) || (template.has(id) && !removedSet.has(id)),
  );
  if (conflict) return { conflict, restore: [], insert: [] };
  return {
    conflict,
    restore: requested.filter((id) => removedSet.has(id)),
    insert: requested.filter((id) => !template.has(id)),
  };
}

/** Pending exercises keep template order; completed ones follow completion order. */
export function splitExercises(exercises: WorkoutExercise[]) {
  const pending = exercises.filter((e) => e.completedAt === null);
  const completed = exercises
    .filter((e) => e.completedAt !== null)
    .sort((a, b) => a.completedAt! - b.completedAt!);
  return { pending, completed };
}

/**
 * Sets logged so far in this workout -> credited points per muscle group, with
 * the same credit map and group order as the dashboard (`computePlannedPoints`
 * is the shared "sets per group" math). Only groups with points > 0.
 */
export function getLoggedMuscleSets(exercises: WorkoutExercise[]): PlannedPoint[] {
  return computePlannedPoints(
    exercises.map((exercise) => ({ group: exercise.muscleGroup, sets: exercise.sets.length })),
  );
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
