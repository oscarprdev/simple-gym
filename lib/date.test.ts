import { describe, expect, it } from "vitest";
import { dayOfMonth, formatDateLabel, formatDayMonth, formatWeekdayNarrow } from "./date";

describe("formatDateLabel", () => {
  it("formats without timezone drift", () => {
    expect(formatDateLabel("2026-12-04")).toBe("vie 4 dic");
    expect(formatDateLabel("2024-02-29")).toBe("jue 29 feb");
  });
});

describe("formatDayMonth", () => {
  it("formats day and short month", () => {
    expect(formatDayMonth("2026-12-07")).toBe("7 dic");
    expect(formatDayMonth("2026-03-29")).toBe("29 mar");
  });
});

describe("formatWeekdayNarrow", () => {
  it("uses the Spanish letters (X for miércoles)", () => {
    const week = ["2026-12-14", "2026-12-15", "2026-12-16", "2026-12-17", "2026-12-18", "2026-12-19", "2026-12-20"];
    expect(week.map(formatWeekdayNarrow)).toEqual(["L", "M", "X", "J", "V", "S", "D"]);
  });
});

describe("dayOfMonth", () => {
  it("reads the day without parsing a Date", () => {
    expect(dayOfMonth("2026-12-07")).toBe(7);
    expect(dayOfMonth("2026-12-31")).toBe(31);
  });
});
