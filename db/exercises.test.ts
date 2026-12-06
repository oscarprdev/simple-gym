import { describe, expect, it } from "vitest";

import { EXERCISES, EXERCISE_CATALOG, MUSCLE_GROUPS } from "./exercises";

const normalize = (name: string) =>
  name
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .trim();

describe("exercise catalog", () => {
  it("has no duplicate names, ignoring case and accents", () => {
    const seen = new Set<string>();
    for (const { name } of EXERCISES) {
      const key = normalize(name);
      expect(seen.has(key), `duplicate: ${name}`).toBe(false);
      seen.add(key);
    }
  });

  it("covers every muscle group exactly once", () => {
    expect(EXERCISE_CATALOG.map((g) => g.muscleGroup)).toEqual([
      ...MUSCLE_GROUPS,
    ]);
  });

  it("has at least 22 exercises per group and 210 in total", () => {
    for (const group of EXERCISE_CATALOG) {
      expect(group.exercises.length, group.muscleGroup).toBeGreaterThanOrEqual(22);
    }
    expect(EXERCISES).toHaveLength(210);
  });
});
