import { describe, expect, it } from "vitest";
import { MAX_STAGGER_INDEX, MUTABLE_STAGGER, staggerIndex, staggerStyle } from "@/lib/stagger";

describe("staggerIndex", () => {
  it("keeps small indexes", () => {
    expect(staggerIndex(0)).toBe(0);
    expect(staggerIndex(3)).toBe(3);
  });
  it("caps long lists", () => {
    expect(staggerIndex(50)).toBe(MAX_STAGGER_INDEX);
  });
  it("clamps invalid input to 0", () => {
    expect(staggerIndex(-2)).toBe(0);
    expect(staggerIndex(Number.NaN)).toBe(0);
  });
  it("accepts a lower cap for lists that grow after load", () => {
    expect(staggerIndex(9, MUTABLE_STAGGER)).toBe(MUTABLE_STAGGER);
    expect(staggerIndex(1, MUTABLE_STAGGER)).toBe(1);
  });
  it("floors fractions", () => {
    expect(staggerIndex(2.7)).toBe(2);
  });
});

describe("staggerStyle", () => {
  it("passes the cap through", () => {
    expect(staggerStyle(9, 2)).toEqual({ "--i": 2 });
  });
  it("exposes the capped index as --i", () => {
    expect(staggerStyle(4)).toEqual({ "--i": 4 });
    expect(staggerStyle(99)).toEqual({ "--i": MAX_STAGGER_INDEX });
  });
});
