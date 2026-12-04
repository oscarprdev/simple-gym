import { describe, expect, it } from "vitest";
import {
  buildChartGeometry,
  formatPercent,
  formatSigned,
  formatWeight,
  groupsWithData,
  progressHref,
  rangeStart,
  resolveProgressParams,
  summarizeProgress,
  type ExerciseOption,
  type SeriesPoint,
} from "./progress";

const ID_A = "11111111-1111-4111-8111-111111111111";
const ID_B = "22222222-2222-4222-8222-222222222222";
const ID_C = "33333333-3333-4333-8333-333333333333";

// Deliberately not sorted: resolve must order by most recent use itself.
const OPTIONS: ExerciseOption[] = [
  { id: ID_B, name: "Remo con barra", muscleGroup: "back", lastDate: "2026-11-20" },
  { id: ID_A, name: "Press de banca", muscleGroup: "chest", lastDate: "2026-12-01" },
  { id: ID_C, name: "Press inclinado", muscleGroup: "chest", lastDate: "2026-11-10" },
];

describe("resolveProgressParams", () => {
  it("defaults to the most recently logged exercise, its group and 90 days", () => {
    expect(resolveProgressParams({}, OPTIONS)).toEqual({
      range: "90",
      group: "chest",
      exerciseId: ID_A,
    });
  });

  it("returns an empty selection when there is no data", () => {
    expect(resolveProgressParams({ exercise: ID_A, group: "chest" }, [])).toEqual({
      range: "90",
      group: null,
      exerciseId: null,
    });
  });

  it("honours a valid exercise and derives its group", () => {
    expect(resolveProgressParams({ exercise: ID_B, group: "chest" }, OPTIONS)).toMatchObject({
      group: "back",
      exerciseId: ID_B,
    });
  });

  it("picks the group's most recent exercise when only the group is given", () => {
    expect(resolveProgressParams({ group: "back" }, OPTIONS)).toMatchObject({
      group: "back",
      exerciseId: ID_B,
    });
  });

  it("ignores a group without data", () => {
    expect(resolveProgressParams({ group: "legs" }, OPTIONS)).toMatchObject({
      group: "chest",
      exerciseId: ID_A,
    });
  });

  it("ignores unknown, malformed and non-string exercise values", () => {
    for (const exercise of ["nope", "../etc", "", undefined, ["x", "y"], 5]) {
      expect(resolveProgressParams({ exercise }, OPTIONS).exerciseId).toBe(ID_A);
    }
    const unknownUuid = "99999999-9999-4999-8999-999999999999";
    expect(resolveProgressParams({ exercise: unknownUuid }, OPTIONS).exerciseId).toBe(ID_A);
  });

  it("validates range against the allowed set", () => {
    for (const range of ["30", "90", "180", "365", "all"]) {
      expect(resolveProgressParams({ range }, OPTIONS).range).toBe(range);
    }
    for (const range of ["7", "abc", "", "ALL", undefined, ["30"], 30]) {
      expect(resolveProgressParams({ range }, OPTIONS).range).toBe("90");
    }
  });
});

describe("groupsWithData", () => {
  it("lists each group once, most recently used first", () => {
    expect(groupsWithData(OPTIONS)).toEqual(["chest", "back"]);
  });
});

describe("progressHref", () => {
  it("omits defaults and keeps the other params", () => {
    expect(progressHref({ range: "90", group: null, exerciseId: null })).toBe("/progress");
    expect(progressHref({ range: "30", group: "chest", exerciseId: ID_A })).toBe(
      `/progress?group=chest&exercise=${ID_A}&range=30`,
    );
    expect(progressHref({ range: "all", group: "back", exerciseId: null })).toBe(
      "/progress?group=back&range=all",
    );
  });
});

describe("rangeStart", () => {
  it("subtracts whole days with string math", () => {
    expect(rangeStart("2026-12-04", "30")).toBe("2026-11-04");
    expect(rangeStart("2026-12-04", "90")).toBe("2026-09-05");
  });

  it("returns null for all", () => {
    expect(rangeStart("2026-12-04", "all")).toBeNull();
  });

  it("is leap-year safe", () => {
    expect(rangeStart("2024-03-01", "365")).toBe("2023-03-02");
    expect(rangeStart("2025-03-01", "365")).toBe("2024-03-01");
  });

  it("is unaffected by DST changes", () => {
    expect(rangeStart("2026-03-30", "30")).toBe("2026-02-28");
    expect(rangeStart("2026-10-26", "30")).toBe("2026-09-26");
  });
});

describe("summarizeProgress", () => {
  it("returns null without points", () => {
    expect(summarizeProgress([])).toBeNull();
  });

  it("computes best, latest and change since the first point", () => {
    const points: SeriesPoint[] = [
      { date: "2026-11-01", weight: 80 },
      { date: "2026-11-10", weight: 85 },
      { date: "2026-11-20", weight: 82.5 },
    ];
    expect(summarizeProgress(points)).toEqual({
      best: { date: "2026-11-10", weight: 85 },
      latest: { date: "2026-11-20", weight: 82.5 },
      first: { date: "2026-11-01", weight: 80 },
      change: { kg: 2.5, percent: 3.1 },
    });
  });

  it("has no change with a single point", () => {
    expect(summarizeProgress([{ date: "2026-11-01", weight: 50 }])?.change).toBeNull();
  });

  it("avoids float noise and negative changes", () => {
    const summary = summarizeProgress([
      { date: "2026-11-01", weight: 70.1 },
      { date: "2026-11-02", weight: 72.3 },
    ]);
    expect(summary?.change?.kg).toBe(2.2);
    const down = summarizeProgress([
      { date: "2026-11-01", weight: 100 },
      { date: "2026-11-02", weight: 90 },
    ]);
    expect(down?.change).toEqual({ kg: -10, percent: -10 });
  });

  it("keeps the earliest date when the best weight repeats", () => {
    const summary = summarizeProgress([
      { date: "2026-11-01", weight: 90 },
      { date: "2026-11-02", weight: 90 },
    ]);
    expect(summary?.best.date).toBe("2026-11-01");
  });
});

describe("formatters", () => {
  it("trims trailing zeros", () => {
    expect(formatWeight(82.5)).toBe("82.5");
    expect(formatWeight(80)).toBe("80");
    expect(formatWeight(82.25)).toBe("82.25");
    expect(formatWeight(1250)).toBe("1250");
  });

  it("signs changes", () => {
    expect(formatSigned(2.5)).toBe("+2.5");
    expect(formatSigned(-2.5)).toBe("-2.5");
    expect(formatSigned(0)).toBe("0");
    expect(formatPercent(3.1)).toBe("+3.1%");
    expect(formatPercent(-10)).toBe("-10%");
  });
});

const BOX = { width: 320, height: 200, padding: { top: 28, right: 12, bottom: 24, left: 36 } };

describe("buildChartGeometry", () => {
  it("returns nothing for no points", () => {
    const geometry = buildChartGeometry([], BOX);
    expect(geometry.points).toEqual([]);
    expect(geometry.linePath).toBe("");
    expect(geometry.yTicks).toEqual([]);
    expect(geometry.xTicks).toEqual([]);
  });

  it("centres a single point and draws no line", () => {
    const geometry = buildChartGeometry([{ date: "2026-11-01", weight: 60 }], BOX);
    expect(geometry.points).toHaveLength(1);
    expect(geometry.points[0].x).toBe((36 + 308) / 2);
    expect(geometry.points[0]).toMatchObject({ isBest: true, isLast: true });
    expect(geometry.linePath).toBe("");
    expect(geometry.areaPath).toBe("");
    expect(geometry.xTicks).toHaveLength(1);
    expect(geometry.yMin).toBeLessThan(60);
    expect(geometry.yMax).toBeGreaterThan(60);
  });

  it("spaces x by date, not by index", () => {
    const geometry = buildChartGeometry(
      [
        { date: "2026-11-01", weight: 60 },
        { date: "2026-11-02", weight: 62 },
        { date: "2026-11-30", weight: 65 },
      ],
      BOX,
    );
    const [a, b, c] = geometry.points;
    expect(a.x).toBe(36);
    expect(c.x).toBe(308);
    // 1 day of 29 vs 28 days of 29.
    expect(b.x - a.x).toBeCloseTo((308 - 36) / 29, 5);
    expect(c.x - b.x).toBeGreaterThan((b.x - a.x) * 20);
  });

  it("is leap-year safe when spacing by date", () => {
    const geometry = buildChartGeometry(
      [
        { date: "2024-02-28", weight: 60 },
        { date: "2024-03-01", weight: 61 },
      ],
      BOX,
    );
    expect(geometry.points[1].x).toBe(308);
    const mid = buildChartGeometry(
      [
        { date: "2024-02-28", weight: 60 },
        { date: "2024-02-29", weight: 61 },
        { date: "2024-03-01", weight: 62 },
      ],
      BOX,
    );
    expect(mid.points[1].x).toBe((36 + 308) / 2);
  });

  it("flags the best (earliest) and last points", () => {
    const geometry = buildChartGeometry(
      [
        { date: "2026-11-01", weight: 80 },
        { date: "2026-11-05", weight: 90 },
        { date: "2026-11-09", weight: 90 },
        { date: "2026-11-12", weight: 85 },
      ],
      BOX,
    );
    expect(geometry.points.map((p) => p.isBest)).toEqual([false, true, false, false]);
    expect(geometry.points.map((p) => p.isLast)).toEqual([false, false, false, true]);
  });

  it("maps higher weights to smaller y inside the plot", () => {
    const geometry = buildChartGeometry(
      [
        { date: "2026-11-01", weight: 60 },
        { date: "2026-11-02", weight: 80 },
      ],
      BOX,
    );
    const [low, high] = geometry.points;
    expect(high.y).toBeLessThan(low.y);
    for (const { y } of geometry.points) {
      expect(y).toBeGreaterThanOrEqual(28);
      expect(y).toBeLessThanOrEqual(176);
    }
  });

  it("handles a flat series with a padded scale and a mid-height line", () => {
    const geometry = buildChartGeometry(
      [
        { date: "2026-11-01", weight: 100 },
        { date: "2026-11-08", weight: 100 },
        { date: "2026-11-15", weight: 100 },
      ],
      BOX,
    );
    expect(geometry.yMin).toBeLessThan(100);
    expect(geometry.yMax).toBeGreaterThan(100);
    expect(new Set(geometry.points.map((p) => p.y)).size).toBe(1);
    expect(geometry.points[0].y).toBeGreaterThan(28);
    expect(geometry.points[0].y).toBeLessThan(176);
  });

  it("builds 3 to 5 increasing y ticks that cover the data and never go below 0", () => {
    const geometry = buildChartGeometry(
      [
        { date: "2026-11-01", weight: 2.5 },
        { date: "2026-11-02", weight: 4 },
      ],
      BOX,
    );
    const values = geometry.yTicks.map((t) => t.value);
    expect(values.length).toBeGreaterThanOrEqual(3);
    expect(values.length).toBeLessThanOrEqual(5);
    expect(values).toEqual([...values].sort((a, b) => a - b));
    expect(geometry.yMin).toBeGreaterThanOrEqual(0);
    expect(values[0]).toBe(geometry.yMin);
    expect(values.at(-1)).toBe(geometry.yMax);
    expect(geometry.yMin).toBeLessThanOrEqual(2.5);
    expect(geometry.yMax).toBeGreaterThanOrEqual(4);
    // Higher value, smaller y.
    expect(geometry.yTicks[0].y).toBeGreaterThan(geometry.yTicks.at(-1)!.y);
  });

  it("scales many points and labels first, middle and last dates", () => {
    const points: SeriesPoint[] = Array.from({ length: 60 }, (_, i) => ({
      date: new Date(Date.UTC(2026, 0, 1 + i * 2)).toISOString().slice(0, 10),
      weight: 60 + (i % 7) * 2.5,
    }));
    const geometry = buildChartGeometry(points, BOX);
    expect(geometry.points).toHaveLength(60);
    expect(geometry.linePath.startsWith("M")).toBe(true);
    expect(geometry.linePath.match(/L/g)).toHaveLength(59);
    expect(geometry.areaPath.endsWith("Z")).toBe(true);
    expect(geometry.xTicks.map((t) => t.anchor)).toEqual(["start", "middle", "end"]);
    expect(geometry.xTicks[0].date).toBe("2026-01-01");
    expect(geometry.xTicks[2].date).toBe(points.at(-1)!.date);
    const xs = geometry.points.map((p) => p.x);
    expect(xs).toEqual([...xs].sort((a, b) => a - b));
  });

  it("skips the middle label on very short spans", () => {
    const geometry = buildChartGeometry(
      [
        { date: "2026-11-01", weight: 60 },
        { date: "2026-11-02", weight: 62 },
      ],
      BOX,
    );
    expect(geometry.xTicks.map((t) => t.date)).toEqual(["2026-11-01", "2026-11-02"]);
  });

  it("aligns the best label so it stays inside the box", () => {
    const geometry = buildChartGeometry(
      [
        { date: "2026-11-01", weight: 100 },
        { date: "2026-11-15", weight: 80 },
        { date: "2026-11-30", weight: 70 },
      ],
      BOX,
    );
    expect(geometry.points[0].anchor).toBe("start");
    const right = buildChartGeometry(
      [
        { date: "2026-11-01", weight: 70 },
        { date: "2026-11-30", weight: 100 },
      ],
      BOX,
    );
    expect(right.points[1].anchor).toBe("end");
  });
});

describe("groupsWithData ordering helper", () => {
  it("is stable for equal dates", () => {
    const tie: ExerciseOption[] = [
      { id: ID_A, name: "a", muscleGroup: "legs", lastDate: "2026-01-01" },
      { id: ID_B, name: "b", muscleGroup: "abs", lastDate: "2026-01-01" },
    ];
    expect(groupsWithData(tie)).toEqual(["legs", "abs"]);
  });
});
