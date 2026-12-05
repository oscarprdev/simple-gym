import { describe, expect, it } from "vitest";
import { dragPosition, dragStepValue, wheelItems, wheelPose } from "./drag-step";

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

describe("dragPosition", () => {
  it("returns the start value with no movement", () => {
    expect(dragPosition({ ...base, startValue: 5, deltaY: 0 })).toEqual({ position: 5, value: 5 });
  });
  it("is continuous and up increases", () => {
    const r = dragPosition({ ...base, startValue: 5, deltaY: -12 });
    expect(r.position).toBeCloseTo(5.5);
    expect(r.value).toBe(6);
    expect(dragPosition({ ...base, startValue: 5, deltaY: 6 }).position).toBeCloseTo(4.75);
  });
  it("clamps the position to the range", () => {
    expect(dragPosition({ ...base, startValue: 2, deltaY: 500 })).toEqual({ position: 1, value: 1 });
    expect(dragPosition({ ...base, startValue: 19, deltaY: -500 })).toEqual({ position: 20, value: 20 });
  });
  it("agrees with dragStepValue", () => {
    for (const deltaY of [-100, -37, -11, -13, 0, 13, 29, 80]) {
      expect(dragPosition({ ...base, startValue: 8, deltaY }).value).toBe(
        dragStepValue({ ...base, startValue: 8, deltaY }),
      );
    }
  });
});

describe("wheelPose", () => {
  it("is biggest and opaque at the centre", () => {
    expect(wheelPose(0)).toEqual({ scale: 1.8, opacity: 1 });
  });
  it("shrinks and fades with distance, symmetric", () => {
    expect(wheelPose(1).scale).toBeLessThan(wheelPose(0).scale);
    expect(wheelPose(2).opacity).toBeLessThan(wheelPose(1).opacity);
    expect(wheelPose(-1)).toEqual(wheelPose(1));
    expect(wheelPose(3).opacity).toBe(0);
    expect(wheelPose(5).opacity).toBe(0);
  });
});

describe("wheelItems", () => {
  it("lists neighbours around the centre", () => {
    const items = wheelItems({ position: 5, min: 1, max: 20, stepPx: 28 });
    expect(items.map((i) => i.value)).toEqual([3, 4, 5, 6, 7]);
    expect(items.map((i) => i.offsetY)).toEqual([-56, -28, 0, 28, 56]);
  });
  it("skips numbers outside the range", () => {
    expect(wheelItems({ position: 1, min: 1, max: 20, stepPx: 28 }).map((i) => i.value)).toEqual([1, 2, 3]);
    expect(wheelItems({ position: 20, min: 1, max: 20, stepPx: 28 }).map((i) => i.value)).toEqual([18, 19, 20]);
  });
  it("offsets follow a fractional position continuously", () => {
    const items = wheelItems({ position: 5.5, min: 1, max: 20, stepPx: 28 });
    const six = items.find((i) => i.value === 6)!;
    expect(six.offsetY).toBeCloseTo(14);
    expect(six.opacity).toBeGreaterThan(items.find((i) => i.value === 5)!.opacity - 1);
  });
});

describe("fractional steps", () => {
  const kg = { stepPx: 20, min: 0, max: 500, step: 0.5 };

  it("moves by the step per stepPx without float drift", () => {
    expect(dragStepValue({ ...kg, startValue: 52, deltaY: -20 })).toBe(52.5);
    expect(dragStepValue({ ...kg, startValue: 52, deltaY: -60 })).toBe(53.5);
    expect(dragStepValue({ ...kg, startValue: 0.1, deltaY: -60, step: 0.1 })).toBe(0.4);
    expect(dragStepValue({ ...kg, startValue: 102.5, deltaY: 20 })).toBe(102);
  });
  it("clamps to the range", () => {
    expect(dragStepValue({ ...kg, startValue: 1, deltaY: 500 })).toBe(0);
    expect(dragStepValue({ ...kg, startValue: 499.5, deltaY: -500 })).toBe(500);
  });
  it("keeps an off-grid start when there is no movement", () => {
    expect(dragStepValue({ ...kg, startValue: 52.25, deltaY: 0 })).toBe(52.25);
  });
  it("position is continuous in value units", () => {
    expect(dragPosition({ ...kg, startValue: 52, deltaY: -10 }).position).toBeCloseTo(52.25);
    expect(dragPosition({ ...kg, startValue: 52, deltaY: -10 }).value).toBe(52.5);
  });
  it("wheel neighbours are value +-1 and +-2 steps", () => {
    const items = wheelItems({ position: 52, min: 0, max: 500, stepPx: 20, step: 0.5, origin: 52 });
    expect(items.map((i) => i.value)).toEqual([51, 51.5, 52, 52.5, 53]);
    expect(items.map((i) => i.offsetY)).toEqual([-40, -20, 0, 20, 40]);
  });
  it("wheel follows an off-grid origin and skips out-of-range values", () => {
    const items = wheelItems({ position: 0, min: 0, max: 500, stepPx: 20, step: 0.5, origin: 0 });
    expect(items.map((i) => i.value)).toEqual([0, 0.5, 1]);
    const off = wheelItems({ position: 52.25, min: 0, max: 500, stepPx: 20, step: 0.5, origin: 52.25 });
    expect(off.map((i) => i.value)).toEqual([51.25, 51.75, 52.25, 52.75, 53.25]);
  });
});
