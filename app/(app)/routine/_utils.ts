import type { RoutineDay } from "./_types";

export type ExercisePlacement = { dayId: string; name: string };

/** exerciseId -> the routine days that contain it, in routine order. Built once per request. */
export function exercisePlacements(days: RoutineDay[]): Record<string, ExercisePlacement[]> {
  const placements: Record<string, ExercisePlacement[]> = {};
  for (const day of days) {
    for (const { exerciseId } of day.exercises) {
      (placements[exerciseId] ??= []).push({ dayId: day.id, name: day.name });
    }
  }
  return placements;
}

/** Sum of planned sets of a day (no muscle credit applied). */
export function totalPlannedSets(exercises: ReadonlyArray<{ sets: number }>): number {
  return exercises.reduce((total, { sets }) => total + sets, 0);
}

/** Names of the OTHER days that contain `exerciseId` (empty when none). */
export function otherDayNames(
  placements: Record<string, ExercisePlacement[]>,
  exerciseId: string,
  dayId: string,
): string[] {
  return (placements[exerciseId] ?? []).filter((p) => p.dayId !== dayId).map((p) => p.name);
}

export const MIN_PLANNED_SETS = 1;
export const MAX_PLANNED_SETS = 20;
export const DEFAULT_PLANNED_SETS = 3;

/** Integer 1-20 from form data, or null. */
export function parsePlannedSets(value: FormDataEntryValue | null): number | null {
  if (typeof value !== "string" || !/^\d{1,3}$/.test(value.trim())) return null;
  const sets = Number(value);
  return sets >= MIN_PLANNED_SETS && sets <= MAX_PLANNED_SETS ? sets : null;
}

/**
 * Picker order: exercises that already live in OTHER days (`otherDays` keys)
 * first, then the rest. Stable, so each block keeps catalog order.
 */
export function sortStarredFirst<T extends { id: string }>(
  exercises: readonly T[],
  otherDays: Record<string, readonly string[]>,
): T[] {
  const starred = exercises.filter((exercise) => exercise.id in otherDays);
  const rest = exercises.filter((exercise) => !(exercise.id in otherDays));
  return [...starred, ...rest];
}
