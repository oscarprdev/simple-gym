import { describe, expect, it } from "vitest";
import { dragStepValue } from "./drag-step";

const base = { stepPx: 24, min: 1, max: 20 };

describe("dragStepValue", () => {
  it("keeps the value with no movement", () => {
    expect(dragStepValue({ ...base, startValue: 5, deltaY: 0 })).toBe(5);
  });
  it("increases when dragging up", () => {
    expect(dragStepValue({ ...base, startValue: 5, deltaY: -24 })).toBe(6);
    expect(dragStepValue({ ...base, startValue: 5, deltaY: -72 })).toBe(8);
  });
  it("decreases when dragging down", () => {
    expect(dragStepValue({ ...base, startValue: 5, deltaY: 48 })).toBe(3);
  });
  it("rounds to the nearest step", () => {
    expect(dragStepValue({ ...base, startValue: 5, deltaY: -11 })).toBe(5);
    expect(dragStepValue({ ...base, startValue: 5, deltaY: -13 })).toBe(6);
  });
  it("clamps to min and max", () => {
    expect(dragStepValue({ ...base, startValue: 2, deltaY: 500 })).toBe(1);
    expect(dragStepValue({ ...base, startValue: 19, deltaY: -500 })).toBe(20);
  });
});
