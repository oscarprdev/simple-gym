import { describe, expect, it } from "vitest";
import type { LiftStats, LoggedSet, WorkoutExercise } from "./_types";
import {
  formatSet,
  getGoalProgress,
  getSuggestion,
  getTotals,
  isNewPr,
  splitExercises,
  summarizeSets,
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
): WorkoutExercise => ({
  exerciseId: name,
  name,
  sets,
  history: [],
  completedAt,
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

describe("summarizeSets", () => {
  it("handles no sets", () => {
    expect(summarizeSets([])).toBe("No sets");
  });

  it("summarizes uniform sets with weight", () => {
    expect(summarizeSets([set(12, 60, "a"), set(12, 60, "b"), set(12, 60, "c")])).toBe(
      "3 × 12 · 60 kg",
    );
  });

  it("omits the weight for bodyweight sets", () => {
    expect(summarizeSets([set(10, 0, "a"), set(10, 0, "b")])).toBe("2 × 10");
  });

  it("falls back to a count for mixed sets", () => {
    expect(summarizeSets([set(12, 60), set(10, 60)])).toBe("2 sets");
    expect(summarizeSets([set(12, 60)])).toBe("1 × 12 · 60 kg");
  });
});

describe("getTotals", () => {
  it("counts exercises, sets and rounded volume", () => {
    const totals = getTotals([
      exercise("a", null, [set(10, 60), set(8, 62.5)]),
      exercise("b", null, [set(5, 0.25)]),
    ]);
    expect(totals).toEqual({ exercises: 2, sets: 3, volume: 1101 });
  });

  it("is zero for no data", () => {
    expect(getTotals([])).toEqual({ exercises: 0, sets: 0, volume: 0 });
  });
});

describe("formatSet / getSuggestion", () => {
  it("formats weighted and bodyweight sets", () => {
    expect(formatSet({ reps: 8, weight: 40 })).toBe("8 × 40 kg");
    expect(formatSet({ reps: 8, weight: 0 })).toBe("8 reps");
  });

  it("suggests the previous session's set at the same position", () => {
    const history = [{ workoutId: "w", date: "2026-12-01", sets: [{ reps: 10, weight: 50 }, { reps: 8, weight: 55 }] }];
    expect(getSuggestion([], history)).toEqual({ reps: 10, weight: 50 });
    expect(getSuggestion([set(10, 50)], history)).toEqual({ reps: 8, weight: 55 });
    // Past the previous count: last set logged today.
    expect(getSuggestion([set(1, 1), set(2, 2)], history)).toEqual(set(2, 2));
    expect(getSuggestion([], [])).toBeNull();
  });
});
