import { describe, expect, it } from "vitest";
import {
  getDefaultDayId,
  getTodayCardState,
  isWorkoutCompleted,
  type TodayWorkout,
} from "./_utils";

function workout(overrides: Partial<TodayWorkout> = {}): TodayWorkout {
  return {
    id: "w1",
    dayId: "push",
    dayName: "Push",
    createdAt: 1000,
    templateCount: 3,
    completedCount: 0,
    sets: 0,
    volume: 0,
    ...overrides,
  };
}

describe("isWorkoutCompleted", () => {
  it("needs at least one completion and all template exercises done", () => {
    expect(isWorkoutCompleted(workout({ completedCount: 0 }))).toBe(false);
    expect(isWorkoutCompleted(workout({ completedCount: 2 }))).toBe(false);
    expect(isWorkoutCompleted(workout({ completedCount: 3 }))).toBe(true);
    expect(isWorkoutCompleted(workout({ completedCount: 4 }))).toBe(true);
  });

  it("an empty template never counts as completed without completions", () => {
    expect(
      isWorkoutCompleted(workout({ templateCount: 0, completedCount: 0 })),
    ).toBe(false);
  });

  it("falls back to completions > 0 when the day was deleted", () => {
    const deleted = { dayId: null, templateCount: 0 };
    expect(isWorkoutCompleted(workout({ ...deleted, completedCount: 2 }))).toBe(
      true,
    );
    expect(isWorkoutCompleted(workout({ ...deleted, completedCount: 0 }))).toBe(
      false,
    );
  });
});

describe("getTodayCardState", () => {
  it("is none without workouts today", () => {
    expect(getTodayCardState([])).toEqual({ kind: "none" });
  });

  it("is in progress for an incomplete workout", () => {
    const w = workout({ completedCount: 1 });
    expect(getTodayCardState([w])).toEqual({ kind: "in-progress", workout: w });
  });

  it("is completed when every template exercise is done", () => {
    const w = workout({ completedCount: 3 });
    expect(getTodayCardState([w])).toEqual({ kind: "completed", workout: w });
  });

  it("a deleted day with no completions is in progress so it can still be switched", () => {
    const w = workout({ dayId: null, templateCount: 0, completedCount: 0 });
    expect(getTodayCardState([w])).toEqual({ kind: "in-progress", workout: w });
  });

  it("a deleted day with completions is completed", () => {
    const w = workout({ dayId: null, templateCount: 0, completedCount: 2 });
    expect(getTodayCardState([w]).kind).toBe("completed");
  });

  it("picks the latest incomplete workout among several", () => {
    const done = workout({ id: "a", createdAt: 3000, completedCount: 3 });
    const oldOpen = workout({ id: "b", createdAt: 1000 });
    const newOpen = workout({ id: "c", createdAt: 2000 });
    const state = getTodayCardState([done, oldOpen, newOpen]);
    expect(state.kind).toBe("in-progress");
    if (state.kind === "in-progress") expect(state.workout.id).toBe("c");
  });

  it("picks the latest workout when all are completed", () => {
    const first = workout({ id: "a", createdAt: 1000, completedCount: 3 });
    const second = workout({ id: "b", createdAt: 2000, completedCount: 3 });
    const state = getTodayCardState([second, first]);
    expect(state.kind).toBe("completed");
    if (state.kind === "completed") expect(state.workout.id).toBe("b");
  });
});

describe("getDefaultDayId", () => {
  const days = ["push", "pull", "leg"];

  it("returns the day after the last one trained", () => {
    expect(getDefaultDayId(days, "push")).toBe("pull");
    expect(getDefaultDayId(days, "pull")).toBe("leg");
  });

  it("wraps around the routine", () => {
    expect(getDefaultDayId(days, "leg")).toBe("push");
  });

  it("starts at the first day without history or with an unknown day", () => {
    expect(getDefaultDayId(days, null)).toBe("push");
    expect(getDefaultDayId(days, "deleted")).toBe("push");
  });

  it("is null for an empty routine", () => {
    expect(getDefaultDayId([], "push")).toBeNull();
  });
});
