import { describe, expect, it } from "vitest";
import { formatDecimal, formatElapsed, formatNumber, getInitial } from "./format";

describe("formatNumber", () => {
  it("rounds and groups thousands", () => {
    expect(formatNumber(12450.4)).toBe("12.450");
    expect(formatNumber(999.5)).toBe("1000");
    expect(formatNumber(0)).toBe("0");
  });
});

describe("formatDecimal", () => {
  it("uses the Spanish decimal comma and drops useless decimals", () => {
    expect(formatDecimal(52.5)).toBe("52,5");
    expect(formatDecimal(60)).toBe("60");
    expect(formatDecimal(12.345)).toBe("12,35");
  });

  it("honours a custom number of fraction digits", () => {
    expect(formatDecimal(12.45, 1)).toBe("12,5");
  });
});

describe("getInitial", () => {
  it("returns the first letter, uppercased", () => {
    expect(getInitial("oscar")).toBe("O");
    expect(getInitial("Óscar")).toBe("Ó");
  });

  it("ignores leading whitespace", () => {
    expect(getInitial("  zaida")).toBe("Z");
  });

  it("keeps a whole emoji instead of half a surrogate pair", () => {
    expect(getInitial("🏋️ gym")).toBe("🏋");
  });

  it("falls back to a placeholder for an empty name", () => {
    expect(getInitial("")).toBe("?");
    expect(getInitial("   ")).toBe("?");
  });
});

describe("formatElapsed", () => {
  it("formats mm:ss", () => {
    expect(formatElapsed(0)).toBe("00:00");
    expect(formatElapsed(83_000)).toBe("01:23");
    expect(formatElapsed(59_999)).toBe("00:59");
  });
  it("switches to h:mm:ss past one hour", () => {
    expect(formatElapsed(3_600_000)).toBe("1:00:00");
    expect(formatElapsed(3_725_000)).toBe("1:02:05");
  });
  it("clamps negatives and invalid values to 00:00", () => {
    expect(formatElapsed(-5000)).toBe("00:00");
    expect(formatElapsed(Number.NaN)).toBe("00:00");
  });
});
