import { describe, expect, it } from "vitest";
import {
  addDays,
  bucketWeeks,
  compareVolume,
  pickRecentRecords,
  rankGoals,
  ratio,
  trainingStreaks,
  weekStart,
  weekStarts,
} from "./stats";

describe("addDays", () => {
  it("crosses month and year boundaries", () => {
    expect(addDays("2026-12-31", 1)).toBe("2027-01-01");
    expect(addDays("2027-01-01", -1)).toBe("2026-12-31");
  });

  it("handles leap days", () => {
    expect(addDays("2024-02-28", 1)).toBe("2024-02-29");
    expect(addDays("2024-02-29", 1)).toBe("2024-03-01");
    expect(addDays("2023-02-28", 1)).toBe("2023-03-01");
  });

  it("is not affected by DST changes (Europe/Madrid, last Sunday of March/October)", () => {
    expect(addDays("2026-03-28", 1)).toBe("2026-03-29");
    expect(addDays("2026-03-29", 1)).toBe("2026-03-30");
    expect(addDays("2026-10-24", 2)).toBe("2026-10-26");
    expect(addDays("2026-10-25", 0)).toBe("2026-10-25");
  });
});

describe("weekStart (Monday)", () => {
  it("returns the same day for a Monday", () => {
    expect(weekStart("2026-12-07")).toBe("2026-12-07");
  });

  it("maps every day of a week to its Monday", () => {
    for (const date of [
      "2026-12-07",
      "2026-12-08",
      "2026-12-09",
      "2026-12-10",
      "2026-12-11",
      "2026-12-12",
      "2026-12-13",
    ]) {
      expect(weekStart(date)).toBe("2026-12-07");
    }
  });

  it("treats Sunday as the last day of the week", () => {
    expect(weekStart("2026-12-06")).toBe("2026-11-30");
  });

  it("crosses year and leap boundaries", () => {
    expect(weekStart("2027-01-01")).toBe("2026-12-28");
    expect(weekStart("2024-03-01")).toBe("2024-02-26");
    expect(weekStart("2024-02-29")).toBe("2024-02-26");
  });

  it("is stable across DST weeks", () => {
    expect(weekStart("2026-03-29")).toBe("2026-03-23");
    expect(weekStart("2026-10-25")).toBe("2026-10-19");
  });
});

describe("weekStarts", () => {
  it("lists N weeks oldest first, ending with the current week", () => {
    expect(weekStarts("2026-12-07", 3)).toEqual(["2026-11-23", "2026-11-30", "2026-12-07"]);
  });

  it("returns an empty list for 0", () => {
    expect(weekStarts("2026-12-07", 0)).toEqual([]);
  });
});

describe("bucketWeeks", () => {
  const current = "2026-12-07";

  it("returns empty buckets when there is no data", () => {
    const buckets = bucketWeeks([], current, 4);
    expect(buckets).toHaveLength(4);
    expect(buckets.every((b) => b.volume === 0 && b.sessions === 0)).toBe(true);
    expect(buckets.at(-1)?.weekStart).toBe(current);
  });

  it("sums volume and counts sessions per week, including gaps", () => {
    const buckets = bucketWeeks(
      [
        { date: "2026-12-07", volume: 1000 },
        { date: "2026-12-09", volume: 500 },
        { date: "2026-11-23", volume: 800 },
      ],
      current,
      3,
    );
    expect(buckets).toEqual([
      { weekStart: "2026-11-23", volume: 800, sessions: 1 },
      { weekStart: "2026-11-30", volume: 0, sessions: 0 },
      { weekStart: "2026-12-07", volume: 1500, sessions: 2 },
    ]);
  });

  it("ignores workouts outside the window and in the future", () => {
    const buckets = bucketWeeks(
      [
        { date: "2026-01-05", volume: 999 },
        { date: "2026-12-14", volume: 999 },
      ],
      current,
      2,
    );
    expect(buckets.map((b) => b.volume)).toEqual([0, 0]);
  });

  it("counts a Sunday workout in the week that started the Monday before", () => {
    const buckets = bucketWeeks([{ date: "2026-12-13", volume: 10 }], current, 1);
    expect(buckets[0]).toEqual({ weekStart: current, volume: 10, sessions: 1 });
  });
});

describe("trainingStreaks", () => {
  const current = "2026-12-07";
  const weeks = (...starts: string[]) => starts;

  it("is zero with no workouts", () => {
    expect(trainingStreaks([], current)).toEqual({ current: 0, best: 0 });
  });

  it("counts consecutive weeks ending in the current week", () => {
    expect(
      trainingStreaks(weeks("2026-11-23", "2026-11-30", "2026-12-07"), current),
    ).toEqual({ current: 3, best: 3 });
  });

  it("keeps the streak alive when the current week is still empty", () => {
    expect(trainingStreaks(weeks("2026-11-23", "2026-11-30"), current)).toEqual({
      current: 2,
      best: 2,
    });
  });

  it("breaks the streak after a missed full week", () => {
    expect(trainingStreaks(weeks("2026-11-16", "2026-11-23"), current)).toEqual({
      current: 0,
      best: 2,
    });
  });

  it("reports the best streak from the past separately", () => {
    expect(
      trainingStreaks(
        weeks("2026-09-07", "2026-09-14", "2026-09-21", "2026-09-28", "2026-12-07"),
        current,
      ),
    ).toEqual({ current: 1, best: 4 });
  });

  it("ignores duplicate weeks and unsorted input", () => {
    expect(
      trainingStreaks(
        weeks("2026-12-07", "2026-11-30", "2026-12-07", "2026-11-23"),
        current,
      ),
    ).toEqual({ current: 3, best: 3 });
  });

  it("is continuous over the year boundary", () => {
    expect(
      trainingStreaks(weeks("2026-12-21", "2026-12-28", "2027-01-04"), "2027-01-04"),
    ).toEqual({ current: 3, best: 3 });
  });
});

describe("ratio", () => {
  it("clamps to 0..1", () => {
    expect(ratio(1, 4)).toBe(0.25);
    expect(ratio(5, 4)).toBe(1);
    expect(ratio(-1, 4)).toBe(0);
  });

  it("is 0 when the total is 0 or invalid", () => {
    expect(ratio(3, 0)).toBe(0);
    expect(ratio(3, -2)).toBe(0);
    expect(ratio(Number.NaN, 4)).toBe(0);
  });
});

describe("compareVolume", () => {
  it("compares against last week", () => {
    expect(compareVolume(750, 1000)).toEqual({
      fraction: 0.75,
      percent: 75,
      deltaPercent: -25,
    });
  });

  it("caps the fill at 100% but keeps real percentages", () => {
    expect(compareVolume(1500, 1000)).toEqual({
      fraction: 1,
      percent: 150,
      deltaPercent: 50,
    });
  });

  it("has no baseline when last week was empty", () => {
    expect(compareVolume(500, 0)).toEqual({
      fraction: 1,
      percent: null,
      deltaPercent: null,
    });
  });

  it("is empty when both weeks are empty", () => {
    expect(compareVolume(0, 0)).toEqual({ fraction: 0, percent: null, deltaPercent: null });
  });

  it("is 0% when nothing was lifted yet this week", () => {
    expect(compareVolume(0, 1000)).toEqual({ fraction: 0, percent: 0, deltaPercent: -100 });
  });
});

describe("rankGoals", () => {
  const goal = (name: string, fraction: number, reached = false) => ({
    name,
    fraction,
    reached,
  });

  it("drops reached goals, sorts by closeness and limits", () => {
    const ranked = rankGoals(
      [goal("a", 0.2), goal("b", 1, true), goal("c", 0.9), goal("d", 0.5), goal("e", 0.7)],
      3,
    );
    expect(ranked.map((g) => g.name)).toEqual(["c", "e", "d"]);
  });

  it("returns an empty list when everything is reached", () => {
    expect(rankGoals([goal("a", 1, true)], 3)).toEqual([]);
  });

  it("does not mutate the input", () => {
    const input = [goal("a", 0.1), goal("b", 0.9)];
    rankGoals(input, 3);
    expect(input.map((g) => g.name)).toEqual(["a", "b"]);
  });
});

describe("pickRecentRecords", () => {
  const record = (exerciseId: string, date: string, weight: number) => ({
    exerciseId,
    name: exerciseId.toUpperCase(),
    date,
    weight,
  });

  it("keeps the best weight per exercise and date", () => {
    const picked = pickRecentRecords(
      [
        record("a", "2026-12-01", 60),
        record("a", "2026-12-01", 65),
        record("a", "2026-12-01", 62.5),
      ],
      5,
    );
    expect(picked).toEqual([record("a", "2026-12-01", 65)]);
  });

  it("keeps separate days of the same exercise", () => {
    const picked = pickRecentRecords(
      [record("a", "2026-11-20", 60), record("a", "2026-12-01", 65)],
      5,
    );
    expect(picked.map((r) => r.date)).toEqual(["2026-12-01", "2026-11-20"]);
  });

  it("sorts newest first, heavier first on the same day, and limits", () => {
    const picked = pickRecentRecords(
      [
        record("a", "2026-12-01", 60),
        record("b", "2026-12-03", 40),
        record("c", "2026-12-03", 80),
        record("d", "2026-11-28", 10),
      ],
      3,
    );
    expect(picked.map((r) => r.exerciseId)).toEqual(["c", "b", "a"]);
  });

  it("returns an empty list for no records", () => {
    expect(pickRecentRecords([], 5)).toEqual([]);
  });
});
