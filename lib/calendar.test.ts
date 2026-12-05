import { describe, expect, it } from "vitest";
import {
  MAX_MONTHS_BACK,
  adjacentMonths,
  formatMonthLabel,
  buildMonthGrid,
  monthRange,
  resolveMonth,
  shiftMonth,
} from "./calendar";

describe("buildMonthGrid", () => {
  it("pads weeks to 7 slots, Monday first", () => {
    // Dec 2026 starts on a Tuesday and has 31 days.
    const grid = buildMonthGrid("2026-12");
    expect(grid.every((week) => week.length === 7)).toBe(true);
    expect(grid[0][0]).toBeNull();
    expect(grid[0][1]).toEqual({ date: "2026-12-01", day: 1 });
    expect(grid.flat().filter(Boolean)).toHaveLength(31);
  });

  it("handles a leap February (29 days)", () => {
    const days = buildMonthGrid("2024-02").flat().filter(Boolean);
    expect(days).toHaveLength(29);
    expect(days.at(-1)).toEqual({ date: "2024-02-29", day: 29 });
  });

  it("handles a non-leap February (28 days, exactly 4 weeks when it starts Monday)", () => {
    // Feb 2021 starts on Monday.
    const grid = buildMonthGrid("2021-02");
    expect(grid).toHaveLength(4);
    expect(grid[0][0]).toEqual({ date: "2021-02-01", day: 1 });
  });

  it("puts a Sunday-start month in the last column", () => {
    // Mar 2026 starts on a Sunday.
    const grid = buildMonthGrid("2026-03");
    expect(grid[0].slice(0, 6).every((cell) => cell === null)).toBe(true);
    expect(grid[0][6]).toEqual({ date: "2026-03-01", day: 1 });
  });
});

describe("shiftMonth", () => {
  it("rolls over December to January and back", () => {
    expect(shiftMonth("2026-12", 1)).toBe("2027-01");
    expect(shiftMonth("2027-01", -1)).toBe("2026-12");
    expect(shiftMonth("2026-05", -17)).toBe("2024-12");
  });
});

describe("resolveMonth", () => {
  const today = "2026-12-04";

  it("keeps a valid past month", () => {
    expect(resolveMonth("2026-03", today)).toBe("2026-03");
    expect(resolveMonth("2026-12", today)).toBe("2026-12");
  });

  it.each([undefined, null, 5, "", "2026-13", "2026-00", "2026-3", "abc", "2026-03-01"])(
    "falls back to the current month for malformed %j",
    (raw) => {
      expect(resolveMonth(raw, today)).toBe("2026-12");
    },
  );

  it("falls back for future months", () => {
    expect(resolveMonth("2027-01", today)).toBe("2026-12");
  });

  it("allows exactly MAX_MONTHS_BACK and rejects one more", () => {
    const limit = shiftMonth("2026-12", -MAX_MONTHS_BACK);
    expect(resolveMonth(limit, today)).toBe(limit);
    expect(resolveMonth(shiftMonth(limit, -1), today)).toBe("2026-12");
  });
});

describe("adjacentMonths", () => {
  const today = "2026-12-04";

  it("has no next month for the current month", () => {
    expect(adjacentMonths("2026-12", today)).toEqual({ prev: "2026-11", next: null });
  });

  it("has both neighbours in the middle", () => {
    expect(adjacentMonths("2026-01", today)).toEqual({ prev: "2025-12", next: "2026-02" });
  });

  it("has no prev month at the back limit", () => {
    const limit = shiftMonth("2026-12", -MAX_MONTHS_BACK);
    const { prev, next } = adjacentMonths(limit, today);
    expect(prev).toBeNull();
    expect(next).toBe(shiftMonth(limit, 1));
  });
});

describe("monthRange", () => {
  it("returns an end-exclusive range", () => {
    expect(monthRange("2026-02")).toEqual({ start: "2026-02-01", end: "2026-03-01" });
  });

  it("rolls over the year", () => {
    expect(monthRange("2026-12")).toEqual({ start: "2026-12-01", end: "2027-01-01" });
  });
});

describe("formatMonthLabel", () => {
  it("returns the Spanish month name and year, capitalized", () => {
    expect(formatMonthLabel("2026-12")).toBe("Diciembre 2026");
    expect(formatMonthLabel("2026-03")).toBe("Marzo 2026");
  });
});
