import type { LoggedSet, PastSession, PastSet } from "./_types";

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
