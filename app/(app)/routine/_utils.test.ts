import { describe, expect, it } from "vitest";
import type { RoutineDay } from "./_types";
import {
  exercisePlacements,
  otherDayNames,
  parsePlannedSets,
  sortStarredFirst,
  totalPlannedSets,
} from "./_utils";

function day(id: string, name: string, exerciseIds: string[]): RoutineDay {
  return {
    id,
    name,
    exercises: exerciseIds.map((exerciseId) => ({
      entryId: `${id}-${exerciseId}`,
      exerciseId,
      name: exerciseId,
      muscleGroup: "chest",
      groupLabel: "Pecho",
      sets: 3,
    })),
  };
}

describe("exercisePlacements", () => {
  it("is empty without days", () => {
    expect(exercisePlacements([])).toEqual({});
  });

  it("maps each exercise to the days that contain it, in routine order", () => {
    const placements = exercisePlacements([
      day("d1", "Pull 1", ["a", "b"]),
      day("d2", "Leg 1", ["b", "c"]),
      day("d3", "Push", ["b"]),
    ]);
    expect(placements).toEqual({
      a: [{ dayId: "d1", name: "Pull 1" }],
      b: [
        { dayId: "d1", name: "Pull 1" },
        { dayId: "d2", name: "Leg 1" },
        { dayId: "d3", name: "Push" },
      ],
      c: [{ dayId: "d2", name: "Leg 1" }],
    });
  });
});

describe("totalPlannedSets", () => {
  it("sums sets without credits", () => {
    expect(totalPlannedSets([])).toBe(0);
    expect(totalPlannedSets([{ sets: 4 }, { sets: 3 }, { sets: 3 }])).toBe(10);
  });
});

describe("otherDayNames", () => {
  const placements = exercisePlacements([
    day("d1", "Pull 1", ["a", "b"]),
    day("d2", "Leg 1", ["b"]),
  ]);
  it("excludes the current day and keeps routine order", () => {
    expect(otherDayNames(placements, "b", "d1")).toEqual(["Leg 1"]);
    expect(otherDayNames(placements, "b", "d3")).toEqual(["Pull 1", "Leg 1"]);
    expect(otherDayNames(placements, "a", "d1")).toEqual([]);
    expect(otherDayNames(placements, "zzz", "d1")).toEqual([]);
  });
});

describe("parsePlannedSets", () => {
  it("accepts integers 1-20 only", () => {
    expect(parsePlannedSets("1")).toBe(1);
    expect(parsePlannedSets("20")).toBe(20);
    for (const bad of ["0", "21", "-1", "2.5", "", "abc", "1e1"]) {
      expect(parsePlannedSets(bad)).toBeNull();
    }
    expect(parsePlannedSets(null)).toBeNull();
  });
});

describe("sortStarredFirst", () => {
  const list = ["a", "b", "c", "d"].map((id) => ({ id }));

  it("puts starred exercises first, keeping catalog order in both blocks", () => {
    const sorted = sortStarredFirst(list, { d: ["Push"], b: ["Pull"] });
    expect(sorted.map((e) => e.id)).toEqual(["b", "d", "a", "c"]);
  });
  it("keeps the order when nothing is starred", () => {
    expect(sortStarredFirst(list, {})).toEqual(list);
  });
  it("does not mutate the input", () => {
    sortStarredFirst(list, { c: ["x"] });
    expect(list.map((e) => e.id)).toEqual(["a", "b", "c", "d"]);
  });
});
