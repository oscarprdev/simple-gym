import { formatDecimal } from "@/lib/format";
import { EXERCISE_CATALOG, MUSCLE_GROUPS, type MuscleGroup } from "@/db/exercises";

export { MUSCLE_GROUPS, type MuscleGroup };

/**
 * Credit per logged set: `MUSCLE_CONTRIBUTIONS[group]` lists the muscle groups
 * that receive credit when a set of an exercise in `group` is logged, and how
 * much (1 = full set, 0.5 = half). The single place to edit when the rules change.
 */
export const MUSCLE_CONTRIBUTIONS: Record<
  MuscleGroup,
  Partial<Record<MuscleGroup, number>>
> = {
  chest: { chest: 1, triceps: 0.5 },
  back: { back: 1, biceps: 0.5 },
  shoulders: { shoulders: 1 },
  biceps: { biceps: 1 },
  triceps: { triceps: 1 },
  legs: { legs: 1 },
  glutes: { glutes: 1 },
  abs: { abs: 1 },
  calves: { calves: 1 },
};

/** Spanish labels from the exercise catalog (data stays Spanish). */
export const MUSCLE_LABELS = Object.fromEntries(
  EXERCISE_CATALOG.map(({ muscleGroup, label }) => [muscleGroup, label]),
) as Record<MuscleGroup, string>;

export type MuscleSets = Record<MuscleGroup, number>;

export type MuscleSetsComparison = Record<
  MuscleGroup,
  { sets: number; previousSets: number; delta: number }
>;

function emptyMuscleSets(): MuscleSets {
  return Object.fromEntries(MUSCLE_GROUPS.map((group) => [group, 0])) as MuscleSets;
}

function isMuscleGroup(value: string): value is MuscleGroup {
  return (MUSCLE_GROUPS as readonly string[]).includes(value);
}

/** Raw logged sets per exercise group -> credited sets per muscle group. Unknown groups are ignored. */
export function computeMuscleSets(setsByGroup: Record<string, number>): MuscleSets {
  const credited = emptyMuscleSets();
  for (const [group, sets] of Object.entries(setsByGroup)) {
    if (!isMuscleGroup(group) || !(sets > 0)) continue;
    for (const [target, weight] of Object.entries(MUSCLE_CONTRIBUTIONS[group])) {
      credited[target as MuscleGroup] += sets * weight;
    }
  }
  return credited;
}

export function compareMuscleSets(
  current: MuscleSets,
  previous: MuscleSets,
): MuscleSetsComparison {
  return Object.fromEntries(
    MUSCLE_GROUPS.map((group) => [
      group,
      {
        sets: current[group],
        previousSets: previous[group],
        delta: current[group] - previous[group],
      },
    ]),
  ) as MuscleSetsComparison;
}

/** 12.5 -> "12,5", 12 -> "12". */
export function formatSets(value: number): string {
  return formatDecimal(value, 1);
}

/** "+2", "−1,5" (true minus sign) or "=" when unchanged. */
export function formatSetsDelta(delta: number): string {
  if (delta === 0) return "=";
  return `${delta > 0 ? "+" : "−"}${formatSets(Math.abs(delta))}`;
}

export type PlannedPoint = { group: MuscleGroup; points: number };

/**
 * Planned sets per exercise -> credited points per muscle group, same credit
 * map as the logged sets (`computeMuscleSets`). Only groups with points > 0, in
 * the fixed MUSCLE_GROUPS order. Entries with sets that are not > 0 are ignored.
 */
export function computePlannedPoints(
  entries: ReadonlyArray<{ group: MuscleGroup; sets: number }>,
): PlannedPoint[] {
  const setsByGroup: Record<string, number> = {};
  for (const { group, sets } of entries) {
    if (!(sets > 0)) continue;
    setsByGroup[group] = (setsByGroup[group] ?? 0) + sets;
  }
  const credited = computeMuscleSets(setsByGroup);
  return MUSCLE_GROUPS.filter((group) => credited[group] > 0).map((group) => ({
    group,
    points: credited[group],
  }));
}
