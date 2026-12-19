import { describe, expect, it } from "vitest";
import {
  addDays,
  averageWeeklySets,
  bucketWeeks,
  buildWeekDays,
  compareWeekPace,
  countRecordExercises,
  daysBetween,
  monthTotals,
  pickRecentRecords,
  rankGoals,
  ratio,
  trainingStreaks,
  toStrengthTrend,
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
    expect(buckets.every((b) => b.sets === 0 && b.sessions === 0)).toBe(true);
    expect(buckets.at(-1)?.weekStart).toBe(current);
  });

  it("sums sets and counts sessions per week, including gaps", () => {
    const buckets = bucketWeeks(
      [
        { date: "2026-12-07", sets: 1000 },
        { date: "2026-12-09", sets: 500 },
        { date: "2026-11-23", sets: 800 },
      ],
      current,
      3,
    );
    expect(buckets).toEqual([
      { weekStart: "2026-11-23", sets: 800, sessions: 1 },
      { weekStart: "2026-11-30", sets: 0, sessions: 0 },
      { weekStart: "2026-12-07", sets: 1500, sessions: 2 },
    ]);
  });

  it("ignores workouts outside the window and in the future", () => {
    const buckets = bucketWeeks(
      [
        { date: "2026-01-05", sets: 999 },
        { date: "2026-12-14", sets: 999 },
      ],
      current,
      2,
    );
    expect(buckets.map((b) => b.sets)).toEqual([0, 0]);
  });

  it("counts a Sunday workout in the week that started the Monday before", () => {
    const buckets = bucketWeeks([{ date: "2026-12-13", sets: 10 }], current, 1);
    expect(buckets[0]).toEqual({ weekStart: current, sets: 10, sessions: 1 });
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
  const record = (exerciseId: string, date: string, weight: number, previous = 50) => ({
    exerciseId,
    name: exerciseId.toUpperCase(),
    date,
    weight,
    previous,
  });

  it("keeps the best weight per exercise and date, with the gain over the day's start", () => {
    const picked = pickRecentRecords(
      [
        record("a", "2026-12-01", 60, 55),
        record("a", "2026-12-01", 65, 62.5),
        record("a", "2026-12-01", 62.5, 60),
      ],
      5,
    );
    expect(picked).toEqual([record("a", "2026-12-01", 65, 55)]);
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

  it("does not mutate the input", () => {
    const input = [record("a", "2026-12-01", 60, 55), record("a", "2026-12-01", 65, 60)];
    pickRecentRecords(input, 5);
    expect(input[0]).toEqual(record("a", "2026-12-01", 60, 55));
  });
});

describe("countRecordExercises", () => {
  const record = (exerciseId: string, date: string) => ({
    exerciseId,
    name: exerciseId,
    date,
    weight: 60,
    previous: 50,
  });

  it("counts distinct exercises since a date", () => {
    expect(
      countRecordExercises(
        [
          record("a", "2026-12-14"),
          record("a", "2026-12-16"),
          record("b", "2026-12-15"),
          record("c", "2026-12-13"),
        ],
        "2026-12-14",
      ),
    ).toBe(2);
  });
});

describe("buildWeekDays", () => {
  it("returns Monday to Sunday with trained, today and future flags", () => {
    const days = buildWeekDays("2026-12-17", ["2026-12-14", "2026-12-17", "2026-12-10"]);
    expect(days.map((d) => d.date)).toEqual([
      "2026-12-14",
      "2026-12-15",
      "2026-12-16",
      "2026-12-17",
      "2026-12-18",
      "2026-12-19",
      "2026-12-20",
    ]);
    expect(days.filter((d) => d.trained).map((d) => d.date)).toEqual(["2026-12-14", "2026-12-17"]);
    expect(days.find((d) => d.isToday)?.date).toBe("2026-12-17");
    expect(days.filter((d) => d.isFuture).length).toBe(3);
  });

  it("puts a Sunday at the end of its own week", () => {
    const days = buildWeekDays("2026-12-20", []);
    expect(days[0].date).toBe("2026-12-14");
    expect(days[6]).toMatchObject({ date: "2026-12-20", isToday: true, isFuture: false });
  });
});

describe("compareWeekPace", () => {
  const w = (date: string, sets: number) => ({ date, sets });

  it("compares Monday-to-today with the same span last week", () => {
    // Thursday 17 Dec: this week Mon 14 .. Thu 17; last week Mon 7 .. Thu 10.
    const pace = compareWeekPace(
      [w("2026-12-14", 10), w("2026-12-16", 8), w("2026-12-08", 12), w("2026-12-12", 20)],
      "2026-12-17",
    );
    expect(pace).toEqual({ current: 18, previous: 12, delta: 6 });
  });

  it("ignores future-dated sets and older weeks", () => {
    const pace = compareWeekPace([w("2026-12-18", 5), w("2026-12-01", 9)], "2026-12-17");
    expect(pace).toEqual({ current: 0, previous: 0, delta: 0 });
  });

  it("on Monday compares only Mondays", () => {
    const pace = compareWeekPace([w("2026-12-07", 4), w("2026-12-08", 9)], "2026-12-14");
    expect(pace).toEqual({ current: 0, previous: 4, delta: -4 });
  });
});

describe("monthTotals", () => {
  it("sums sessions and sets from the 1st to today", () => {
    expect(
      monthTotals(
        [
          { date: "2026-11-30", sets: 10 },
          { date: "2026-12-01", sets: 12 },
          { date: "2026-12-05", sets: 8 },
          { date: "2026-12-20", sets: 4 },
        ],
        "2026-12-19",
      ),
    ).toEqual({ sessions: 2, sets: 20 });
  });
});

describe("averageWeeklySets", () => {
  const week = (sets: number) => ({ weekStart: "x", sets, sessions: sets > 0 ? 1 : 0 });

  it("averages complete weeks from the first week with sets", () => {
    // Two empty weeks before starting are skipped; the current week (last) is excluded.
    expect(averageWeeklySets([week(0), week(0), week(30), week(0), week(45), week(99)])).toBe(25);
  });

  it("is null without a complete week of data", () => {
    expect(averageWeeklySets([week(0), week(0), week(40)])).toBeNull();
    expect(averageWeeklySets([])).toBeNull();
  });
});

describe("toStrengthTrend", () => {
  const row = {
    exerciseId: "a",
    name: "A",
    sessions: 3,
    firstDate: "2026-11-01",
    first: 60,
    latest: 62.5,
  };

  it("is the latest session's best minus the first one's", () => {
    expect(toStrengthTrend(row).change).toBe(2.5);
    expect(toStrengthTrend({ ...row, latest: 57.5 }).change).toBe(-2.5);
  });

  it("has no change with a single session", () => {
    expect(toStrengthTrend({ ...row, sessions: 1 }).change).toBeNull();
  });
});

describe("daysBetween", () => {
  it("counts whole days across month boundaries and DST", () => {
    expect(daysBetween("2026-12-04", "2026-12-04")).toBe(0);
    expect(daysBetween("2026-12-04", "2026-12-19")).toBe(15);
    expect(daysBetween("2026-10-24", "2026-10-26")).toBe(2);
    expect(daysBetween("2026-12-19", "2026-12-04")).toBe(-15);
  });
});
