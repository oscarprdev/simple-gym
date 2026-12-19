import { describe, expect, it } from "vitest";
import type { LiftStats, LoggedSet, WorkoutExercise } from "./_types";
import {
  formatSet,
  getGoalProgress,
  getPlanProgress,
  suggestSet,
  getTotals,
  getLoggedMuscleSets,
  mergeWorkoutExercises,
  isNewPr,
  planAddExercises,
  splitExercises,
} from "./_utils";

const set = (reps: number, weight: number, id = `${reps}x${weight}`): LoggedSet => ({
  id,
  reps,
  weight,
});

const stats = (overrides: Partial<LiftStats> = {}): LiftStats => ({
  qualifying: null,
  heaviest: null,
  previousHeaviest: null,
  ...overrides,
});

const exercise = (
  name: string,
  completedAt: number | null,
  sets: LoggedSet[] = [],
  muscleGroup: WorkoutExercise["muscleGroup"] = "chest",
): WorkoutExercise => ({
  exerciseId: name,
  name,
  muscleGroup,
  added: false,
  sets,
  history: [],
  completedAt,
  plannedSets: null,
  goal: null,
  stats: stats(),
});

describe("getGoalProgress", () => {
  const goal = { weight: 100, reps: 5 };

  it("is empty when nothing was ever lifted", () => {
    expect(getGoalProgress(goal, stats())).toEqual({
      best: null,
      repsReached: false,
      fraction: 0,
      percent: 0,
      remaining: 100,
      reached: false,
    });
  });

  it("falls back to the heaviest weight when reps were not reached", () => {
    const progress = getGoalProgress(goal, stats({ heaviest: 80 }));
    expect(progress.best).toBe(80);
    expect(progress.repsReached).toBe(false);
    expect(progress.reached).toBe(false);
    expect(progress.fraction).toBe(0.8);
    expect(progress.percent).toBe(80);
    expect(progress.remaining).toBe(20);
  });

  it("prefers the qualifying weight over the heaviest", () => {
    const progress = getGoalProgress(goal, stats({ qualifying: 60, heaviest: 90 }));
    expect(progress.best).toBe(60);
    expect(progress.repsReached).toBe(true);
    expect(progress.percent).toBe(60);
  });

  it("caps at 99 until the goal is actually reached", () => {
    // 99.6% rounds to 100 but the reps were not reached.
    const almost = getGoalProgress(goal, stats({ heaviest: 99.6 }));
    expect(almost.percent).toBe(99);
    // Weight lifted for the reps but just below target.
    const below = getGoalProgress(goal, stats({ qualifying: 99.7, heaviest: 99.7 }));
    expect(below.percent).toBe(99);
    expect(below.reached).toBe(false);
  });

  it("is reached at 100% when qualifying >= target weight", () => {
    const progress = getGoalProgress(goal, stats({ qualifying: 100, heaviest: 100 }));
    expect(progress.reached).toBe(true);
    expect(progress.percent).toBe(100);
    expect(progress.fraction).toBe(1);
    expect(progress.remaining).toBe(0);
  });

  it("is not reached when the target weight was lifted for fewer reps", () => {
    const progress = getGoalProgress(goal, stats({ heaviest: 120 }));
    expect(progress.reached).toBe(false);
    expect(progress.fraction).toBe(1);
    expect(progress.percent).toBe(99);
    expect(progress.remaining).toBe(0);
  });

  it("rounds remaining to 2 decimals", () => {
    const progress = getGoalProgress({ weight: 50, reps: 5 }, stats({ heaviest: 22.55 }));
    expect(progress.remaining).toBe(27.45);
  });
});

describe("isNewPr", () => {
  it("is never a PR for the first-ever session", () => {
    expect(isNewPr([set(5, 100)], null)).toBe(false);
  });

  it("requires strictly more than the previous heaviest", () => {
    expect(isNewPr([set(5, 100)], 100)).toBe(false);
    expect(isNewPr([set(5, 100.5)], 100)).toBe(true);
    expect(isNewPr([set(5, 90), set(3, 105)], 100)).toBe(true);
  });

  it("is false without sets", () => {
    expect(isNewPr([], 50)).toBe(false);
  });
});

describe("splitExercises", () => {
  it("keeps template order for pending and completion order for completed", () => {
    const { pending, completed } = splitExercises([
      exercise("a", 300),
      exercise("b", null),
      exercise("c", 100),
      exercise("d", null),
    ]);
    expect(pending.map((e) => e.name)).toEqual(["b", "d"]);
    expect(completed.map((e) => e.name)).toEqual(["c", "a"]);
  });

  it("handles an empty list", () => {
    expect(splitExercises([])).toEqual({ pending: [], completed: [] });
  });
});

describe("getTotals", () => {
  it("counts exercises and sets", () => {
    const totals = getTotals([
      exercise("a", null, [set(10, 60), set(8, 62.5)]),
      exercise("b", null, [set(5, 0.25)]),
    ]);
    expect(totals).toEqual({ exercises: 2, sets: 3 });
  });

  it("is zero for no data", () => {
    expect(getTotals([])).toEqual({ exercises: 0, sets: 0 });
  });
});

describe("formatSet / suggestSet", () => {
  it("formats weighted and bodyweight sets", () => {
    expect(formatSet({ reps: 8, weight: 40 })).toBe("8 × 40 kg");
    expect(formatSet({ reps: 8, weight: 0 })).toBe("8 reps");
    expect(formatSet({ reps: 8, weight: 72.5 })).toBe("8 × 72,5 kg");
  });

  it("suggests the last set logged in this workout first", () => {
    const history = [{ workoutId: "w", date: "2026-12-01", sets: [{ reps: 10, weight: 50 }] }];
    expect(suggestSet([set(1, 1), set(2, 2)], history)).toEqual({ reps: 2, weight: 2 });
  });

  it("falls back to the last set of the most recent session", () => {
    const history = [
      { workoutId: "w", date: "2026-12-01", sets: [{ reps: 10, weight: 50 }, { reps: 8, weight: 55 }] },
      { workoutId: "v", date: "2026-11-28", sets: [{ reps: 5, weight: 99 }] },
    ];
    expect(suggestSet([], history)).toEqual({ reps: 8, weight: 55 });
  });

  it("defaults to 10 x 20 without any history", () => {
    expect(suggestSet([], [])).toEqual({ reps: 10, weight: 20 });
    expect(suggestSet([], [{ workoutId: "w", date: "2026-12-01", sets: [] }])).toEqual({ reps: 10, weight: 20 });
  });
});

describe("getPlanProgress", () => {
  it("is none without a plan", () => {
    expect(getPlanProgress(null, 2)).toEqual({ kind: "none" });
  });

  it("is none for a non-positive plan", () => {
    expect(getPlanProgress(0, 0)).toEqual({ kind: "none" });
    expect(getPlanProgress(-1, 2)).toEqual({ kind: "none" });
  });

  it("is in progress at 0 logged sets", () => {
    expect(getPlanProgress(3, 0)).toEqual({ kind: "in-progress", planned: 3, logged: 0 });
  });

  it("is in progress below the plan", () => {
    expect(getPlanProgress(3, 1)).toEqual({ kind: "in-progress", planned: 3, logged: 1 });
  });

  it("is done exactly at the plan", () => {
    expect(getPlanProgress(3, 3)).toEqual({ kind: "done", planned: 3, logged: 3 });
  });

  it("stays done above the plan (never blocks extra sets)", () => {
    expect(getPlanProgress(3, 5)).toEqual({ kind: "done", planned: 3, logged: 5 });
  });

  it("handles a plan of one", () => {
    expect(getPlanProgress(1, 0)).toEqual({ kind: "in-progress", planned: 1, logged: 0 });
    expect(getPlanProgress(1, 1)).toEqual({ kind: "done", planned: 1, logged: 1 });
  });
});

describe("getLoggedMuscleSets", () => {
  it("is empty when nothing is logged", () => {
    expect(getLoggedMuscleSets([exercise("Press", null)])).toEqual([]);
  });

  it("credits secondaries with the dashboard map, in fixed group order", () => {
    const result = getLoggedMuscleSets([
      exercise("Remo", null, [set(8, 50, "a")], "back"),
      exercise("Press", null, [set(8, 60, "b"), set(8, 60, "c")], "chest"),
    ]);
    expect(result).toEqual([
      { group: "chest", points: 2 },
      { group: "back", points: 1 },
      { group: "biceps", points: 0.5 },
      { group: "triceps", points: 1 },
    ]);
  });

  it("sums exercises of the same group and counts completed ones", () => {
    const result = getLoggedMuscleSets([
      exercise("Curl", 100, [set(10, 15, "a")], "biceps"),
      exercise("Martillo", null, [set(10, 12, "b"), set(10, 12, "c")], "biceps"),
    ]);
    expect(result).toEqual([{ group: "biceps", points: 3 }]);
  });
});

describe("mergeWorkoutExercises", () => {
  const entry = (name: string) => ({ exerciseId: name, name, muscleGroup: "chest" as const });

  it("lists template first, then added in the given order, flagged", () => {
    const merged = mergeWorkoutExercises({
      template: [entry("A"), entry("B")],
      added: [entry("D"), entry("C")],
      extra: [],
    });
    expect(merged.map((e) => [e.exerciseId, e.added])).toEqual([
      ["A", false],
      ["B", false],
      ["D", true],
      ["C", true],
    ]);
  });

  it("never duplicates: an added exercise that is also in the template stays a template one", () => {
    const merged = mergeWorkoutExercises({
      template: [entry("A")],
      added: [entry("A"), entry("B"), entry("B")],
      extra: [],
    });
    expect(merged.map((e) => [e.exerciseId, e.added])).toEqual([
      ["A", false],
      ["B", true],
    ]);
  });

  it("appends logged or completed leftovers (deleted day) after, unflagged and deduped", () => {
    const merged = mergeWorkoutExercises({
      template: [entry("A")],
      added: [entry("B")],
      extra: [entry("C"), entry("A"), entry("B"), entry("C")],
    });
    expect(merged.map((e) => [e.exerciseId, e.added])).toEqual([
      ["A", false],
      ["B", true],
      ["C", false],
    ]);
  });

  it("works with no template (the day was deleted)", () => {
    expect(mergeWorkoutExercises({ template: [], added: [entry("B")], extra: [] })).toHaveLength(1);
  });

  it("hides template exercises removed from this workout, keeping the rest in order", () => {
    const merged = mergeWorkoutExercises({
      template: [entry("A"), entry("B"), entry("C")],
      added: [entry("D")],
      extra: [],
      removed: ["B"],
    });
    expect(merged.map((e) => [e.exerciseId, e.added])).toEqual([
      ["A", false],
      ["C", false],
      ["D", true],
    ]);
  });

  it("only hides template entries: added or logged ones always show", () => {
    const merged = mergeWorkoutExercises({
      template: [entry("A")],
      added: [entry("B")],
      extra: [entry("C")],
      removed: ["A", "B", "C"],
    });
    expect(merged.map((e) => [e.exerciseId, e.added])).toEqual([
      ["B", true],
      ["C", false],
    ]);
  });
});

describe("planAddExercises", () => {
  it("inserts exercises that are neither in the template nor added", () => {
    expect(
      planAddExercises({ requested: ["X", "Y"], inTemplate: ["A"], added: [], removed: [] }),
    ).toEqual({ conflict: false, restore: [], insert: ["X", "Y"] });
  });

  it("restores a template exercise removed from this workout instead of adding it", () => {
    expect(
      planAddExercises({ requested: ["A", "X"], inTemplate: ["A"], added: [], removed: ["A"] }),
    ).toEqual({ conflict: false, restore: ["A"], insert: ["X"] });
  });

  it("conflicts when an exercise is still in the template", () => {
    expect(
      planAddExercises({ requested: ["A", "X"], inTemplate: ["A"], added: [], removed: [] }),
    ).toMatchObject({ conflict: true });
  });

  it("conflicts when an exercise was already added", () => {
    expect(
      planAddExercises({ requested: ["X"], inTemplate: [], added: ["X"], removed: [] }),
    ).toMatchObject({ conflict: true });
  });

  it("clears a stale removal of an exercise no longer in the template and adds it", () => {
    expect(
      planAddExercises({ requested: ["B"], inTemplate: [], added: [], removed: ["B"] }),
    ).toEqual({ conflict: false, restore: ["B"], insert: ["B"] });
  });
});
