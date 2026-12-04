import { describe, expect, it } from "vitest";
import { formatDateLabel, formatDayMonth } from "./date";

describe("formatDateLabel", () => {
  it("formats without timezone drift", () => {
    expect(formatDateLabel("2026-12-04")).toBe("Fri 4 Dec");
    expect(formatDateLabel("2024-02-29")).toBe("Thu 29 Feb");
  });
});

describe("formatDayMonth", () => {
  it("formats day and short month", () => {
    expect(formatDayMonth("2026-12-07")).toBe("7 Dec");
    expect(formatDayMonth("2026-03-29")).toBe("29 Mar");
  });
});
