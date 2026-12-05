import { describe, expect, it } from "vitest";
import {
  MAX_MOMENTUM_STEPS,
  clampedSteps,
  easeOutCubic,
  momentumDuration,
  momentumSteps,
  pointerVelocity,
  snapToGrid,
  dragPosition,
  dragStepValue,
  wheelItems,
  wheelPose,
} from "./drag-step";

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

describe("pointerVelocity", () => {
  it("is 0 without enough samples", () => {
    expect(pointerVelocity([], 100)).toBe(0);
    expect(pointerVelocity([{ y: 10, t: 90 }], 100)).toBe(0);
  });
  it("is signed px/ms over the last 80ms (down positive)", () => {
    const up = [
      { y: 200, t: 0 },
      { y: 100, t: 40 },
      { y: 60, t: 60 },
      { y: 20, t: 80 },
    ];
    // Only samples from t >= 0 (80 - 80) count: (20 - 200) / 80
    expect(pointerVelocity(up, 80)).toBeCloseTo(-2.25);
    expect(pointerVelocity([{ y: 0, t: 0 }, { y: 30, t: 30 }], 30)).toBeCloseTo(1);
  });
  it("ignores samples older than the window", () => {
    const samples = [
      { y: 500, t: 0 },
      { y: 100, t: 200 },
      { y: 90, t: 240 },
    ];
    expect(pointerVelocity(samples, 240)).toBeCloseTo(-0.25);
  });
  it("is 0 when the finger rested before release", () => {
    const samples = [
      { y: 100, t: 0 },
      { y: 40, t: 30 },
    ];
    expect(pointerVelocity(samples, 300)).toBe(0);
  });
  it("is 0 when samples share a timestamp", () => {
    expect(pointerVelocity([{ y: 0, t: 5 }, { y: 50, t: 5 }], 5)).toBe(0);
  });
});

describe("momentumSteps", () => {
  it("is 0 for slow releases", () => {
    expect(momentumSteps(0, 28)).toBe(0);
    expect(momentumSteps(-0.1, 28)).toBe(0);
    expect(momentumSteps(0.2, 28)).toBe(0);
  });
  it("up (negative velocity) is positive steps, down negative", () => {
    expect(momentumSteps(-0.5, 28)).toBeGreaterThan(0);
    expect(momentumSteps(0.5, 28)).toBeLessThan(0);
    expect(momentumSteps(-0.5, 28)).toBe(-momentumSteps(0.5, 28));
  });
  it("grows with speed and never exceeds 3", () => {
    expect(momentumSteps(-0.4, 28)).toBeLessThanOrEqual(momentumSteps(-0.8, 28));
    expect(momentumSteps(-10, 28)).toBe(MAX_MOMENTUM_STEPS);
    expect(momentumSteps(10, 28)).toBe(-MAX_MOMENTUM_STEPS);
    expect(MAX_MOMENTUM_STEPS).toBe(3);
  });
  it("smaller rows need more steps for the same speed", () => {
    expect(Math.abs(momentumSteps(-0.4, 14))).toBeGreaterThanOrEqual(Math.abs(momentumSteps(-0.4, 28)));
  });
  it("handles non-finite input", () => {
    expect(momentumSteps(Number.NaN, 28)).toBe(0);
  });
});

describe("momentumDuration and easing", () => {
  it("is 0 without steps and grows with steps", () => {
    expect(momentumDuration(0)).toBe(0);
    expect(momentumDuration(3)).toBeGreaterThan(momentumDuration(1));
    expect(momentumDuration(-3)).toBe(momentumDuration(3));
  });
  it("easeOutCubic runs 0 to 1, decelerating", () => {
    expect(easeOutCubic(0)).toBe(0);
    expect(easeOutCubic(1)).toBe(1);
    expect(easeOutCubic(0.5)).toBeGreaterThan(0.5);
    expect(easeOutCubic(0.9) - easeOutCubic(0.8)).toBeLessThan(easeOutCubic(0.2) - easeOutCubic(0.1));
    expect(easeOutCubic(-1)).toBe(0);
    expect(easeOutCubic(2)).toBe(1);
  });
});

describe("snapToGrid", () => {
  it("rounds a fractional position onto origin + k * step", () => {
    expect(snapToGrid({ position: 5.4, origin: 5, step: 1, min: 1, max: 20 })).toBe(5);
    expect(snapToGrid({ position: 5.6, origin: 5, step: 1, min: 1, max: 20 })).toBe(6);
    expect(snapToGrid({ position: 52.3, origin: 52, step: 0.5, min: 0, max: 500 })).toBe(52.5);
    expect(snapToGrid({ position: 52.25, origin: 52.25, step: 0.5, min: 0, max: 500 })).toBe(52.25);
  });
  it("clamps to the range", () => {
    expect(snapToGrid({ position: 25, origin: 5, step: 1, min: 1, max: 20 })).toBe(20);
    expect(snapToGrid({ position: -3, origin: 5, step: 1, min: 1, max: 20 })).toBe(1);
  });
});

describe("clampedSteps", () => {
  it("counts the grid steps actually travelled", () => {
    expect(clampedSteps(5, 8, 1)).toBe(3);
    expect(clampedSteps(8, 5, 1)).toBe(3);
    expect(clampedSteps(10, 12.5, 0.5)).toBe(5);
  });
  it("is 0 when the target equals the start (clamped at a bound)", () => {
    expect(clampedSteps(20, 20, 1)).toBe(0);
    expect(momentumDuration(clampedSteps(20, 20, 1))).toBe(0);
  });
  it("a fling clamped near the bound lasts less than the raw step count", () => {
    expect(momentumDuration(clampedSteps(19, 20, 1))).toBeLessThan(momentumDuration(8));
  });
});
