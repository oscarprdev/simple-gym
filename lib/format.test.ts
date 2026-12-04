import { describe, expect, it } from "vitest";
import { formatNumber, pluralize } from "./format";

describe("formatNumber", () => {
  it("rounds and groups thousands", () => {
    expect(formatNumber(12450.4)).toBe("12,450");
    expect(formatNumber(999.5)).toBe("1,000");
    expect(formatNumber(0)).toBe("0");
  });
});

describe("pluralize", () => {
  it("uses the singular only for exactly one", () => {
    expect(pluralize(1, "set")).toBe("1 set");
    expect(pluralize(0, "set")).toBe("0 sets");
    expect(pluralize(12, "week")).toBe("12 weeks");
  });
});
