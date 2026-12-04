import { describe, expect, it } from "vitest";
import { formatDateLabel, formatDayMonth } from "./date";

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
