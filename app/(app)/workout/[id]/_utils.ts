import type { LoggedSet, PastSession, PastSet, WorkoutExercise } from "./_types";

export function formatSet({ reps, weight }: PastSet): string {
  return weight === 0 ? `${reps} reps` : `${reps} × ${weight} kg`;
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

/** Compact chip summary: `3 × 12 · 60 kg` for uniform sets, else the set count. */
export function summarizeSets(sets: LoggedSet[]): string {
  if (sets.length === 0) return "No sets";
  const [first] = sets;
  const uniform = sets.every(
    (set) => set.reps === first.reps && set.weight === first.weight,
  );
  if (!uniform) return `${sets.length} ${sets.length === 1 ? "set" : "sets"}`;
  return first.weight === 0
    ? `${sets.length} × ${first.reps}`
    : `${sets.length} × ${first.reps} · ${first.weight} kg`;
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
    volume: Math.round(sets.reduce((sum, s) => sum + s.reps * s.weight, 0)),
  };
}
