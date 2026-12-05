import { describe, expect, it } from "vitest";
import { formatDecimal, formatNumber, getInitial } from "./format";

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
