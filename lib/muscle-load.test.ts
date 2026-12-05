import { describe, expect, it } from "vitest";
import { MUSCLE_GROUPS } from "@/db/exercises";
import {
  MUSCLE_CONTRIBUTIONS,
  compareMuscleSets,
  computeMuscleSets,
  computePlannedPoints,
  formatSets,
  formatSetsDelta,
} from "./muscle-load";

describe("MUSCLE_CONTRIBUTIONS", () => {
  it("lets every group credit itself with a full set", () => {
    for (const group of MUSCLE_GROUPS) {
      expect(MUSCLE_CONTRIBUTIONS[group][group]).toBe(1);
    }
  });
});

describe("computeMuscleSets", () => {
  it("is zero for every group without data", () => {
    const result = computeMuscleSets({});
    expect(Object.keys(result)).toEqual([...MUSCLE_GROUPS]);
    expect(Object.values(result).every((value) => value === 0)).toBe(true);
  });

  it("credits triceps half for a chest set", () => {
    const result = computeMuscleSets({ chest: 1 });
    expect(result.chest).toBe(1);
    expect(result.triceps).toBe(0.5);
  });

  it("credits biceps half for a back set", () => {
    const result = computeMuscleSets({ back: 1 });
    expect(result.back).toBe(1);
    expect(result.biceps).toBe(0.5);
  });

  it("sums direct and secondary credit", () => {
    const result = computeMuscleSets({ chest: 3, triceps: 4 });
    expect(result.chest).toBe(3);
    expect(result.triceps).toBe(5.5);
  });

  it("gives legs credit only to legs", () => {
    const result = computeMuscleSets({ legs: 5 });
    expect(result.legs).toBe(5);
    const others = MUSCLE_GROUPS.filter((group) => group !== "legs");
    expect(others.every((group) => result[group] === 0)).toBe(true);
  });

  it("ignores unknown groups", () => {
    const result = computeMuscleSets({ cardio: 9, chest: 2 });
    expect(result.chest).toBe(2);
    expect("cardio" in result).toBe(false);
  });
});

describe("compareMuscleSets", () => {
  it("reports sets, previous sets and delta per group", () => {
    const current = computeMuscleSets({ chest: 4 });
    const previous = computeMuscleSets({ chest: 2, back: 3 });
    const result = compareMuscleSets(current, previous);
    expect(result.chest).toEqual({ sets: 4, previousSets: 2, delta: 2 });
    expect(result.triceps).toEqual({ sets: 2, previousSets: 1, delta: 1 });
    expect(result.back).toEqual({ sets: 0, previousSets: 3, delta: -3 });
    expect(result.legs).toEqual({ sets: 0, previousSets: 0, delta: 0 });
  });
});

describe("formatSets", () => {
  it("shows halves and drops the decimal on whole numbers", () => {
    expect(formatSets(12.5)).toBe("12,5");
    expect(formatSets(12)).toBe("12");
    expect(formatSets(0)).toBe("0");
  });
});

describe("formatSetsDelta", () => {
  it("signs changes and marks no change with =", () => {
    expect(formatSetsDelta(2)).toBe("+2");
    expect(formatSetsDelta(-1.5)).toBe("−1,5");
    expect(formatSetsDelta(0)).toBe("=");
  });
});

describe("computePlannedPoints", () => {
  it("is empty for an empty day", () => {
    expect(computePlannedPoints([])).toEqual([]);
  });

  it("credits sets x weight: chest 4+3+3 sets -> chest 10 + triceps 5", () => {
    expect(
      computePlannedPoints([
        { group: "chest", sets: 4 },
        { group: "chest", sets: 3 },
        { group: "chest", sets: 3 },
      ]),
    ).toEqual([
      { group: "chest", points: 10 },
      { group: "triceps", points: 5 },
    ]);
  });

  it("gives biceps half of the back sets on top of direct biceps sets", () => {
    expect(
      computePlannedPoints([
        { group: "back", sets: 3 },
        { group: "biceps", sets: 3 },
      ]),
    ).toEqual([
      { group: "back", points: 3 },
      { group: "biceps", points: 4.5 },
    ]);
  });

  it("sums halves from chest and back with direct triceps", () => {
    expect(
      computePlannedPoints([
        { group: "chest", sets: 3 },
        { group: "back", sets: 3 },
        { group: "triceps", sets: 2 },
      ]),
    ).toEqual([
      { group: "chest", points: 3 },
      { group: "back", points: 3 },
      { group: "biceps", points: 1.5 },
      { group: "triceps", points: 3.5 },
    ]);
  });

  it("ignores sets that are 0, negative or NaN", () => {
    expect(
      computePlannedPoints([
        { group: "legs", sets: 0 },
        { group: "legs", sets: -2 },
        { group: "legs", sets: Number.NaN },
      ]),
    ).toEqual([]);
  });

  it("ignores unknown groups", () => {
    expect(
      computePlannedPoints([
        { group: "cardio" as never, sets: 5 },
        { group: "abs", sets: 2 },
      ]),
    ).toEqual([{ group: "abs", points: 2 }]);
  });

  it("keeps the fixed MUSCLE_GROUPS order whatever the input order", () => {
    const result = computePlannedPoints(
      (["calves", "abs", "glutes", "legs", "chest"] as const).map((group) => ({ group, sets: 1 })),
    );
    expect(result.map((item) => item.group)).toEqual([
      "chest",
      "triceps",
      "legs",
      "glutes",
      "abs",
      "calves",
    ]);
  });
});
