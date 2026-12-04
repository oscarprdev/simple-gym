import { describe, expect, it } from "vitest";
import { REPS_MAX, WEIGHT_MAX, parseReps, parseWeight } from "./_validation";

describe("parseReps", () => {
  it("parses whole numbers within limits (trimmed)", () => {
    expect(parseReps("12")).toBe(12);
    expect(parseReps(" 8 ")).toBe(8);
    expect(parseReps("1")).toBe(1);
    expect(parseReps(String(REPS_MAX))).toBe(REPS_MAX);
  });

  it.each(["0", "101", "1000", "-3", "1.5", "1,5", "abc", "", "  ", "1e2"])(
    "rejects %j",
    (value) => {
      expect(parseReps(value)).toBeNull();
    },
  );

  it("rejects non-string form values", () => {
    expect(parseReps(null)).toBeNull();
    expect(parseReps(new File([], "x"))).toBeNull();
  });
});

describe("parseWeight", () => {
  it("parses integers and decimals with dot or comma", () => {
    expect(parseWeight("60")).toBe(60);
    expect(parseWeight("62.5")).toBe(62.5);
    expect(parseWeight("62,5")).toBe(62.5);
    expect(parseWeight("2,25")).toBe(2.25);
  });

  it("accepts 0 (bodyweight) and the maximum", () => {
    expect(parseWeight("0")).toBe(0);
    expect(parseWeight(String(WEIGHT_MAX))).toBe(WEIGHT_MAX);
  });

  it.each(["1001", "-1", "1.234", "1,", ".5", "abc", "", "5 kg", "12345"])(
    "rejects %j",
    (value) => {
      expect(parseWeight(value)).toBeNull();
    },
  );

  it("rejects non-string form values", () => {
    expect(parseWeight(null)).toBeNull();
  });
});
