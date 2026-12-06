import { describe, expect, it } from "vitest";
import { stopwatchReducer } from "./_stopwatch";

describe("stopwatchReducer", () => {
  it("starts from nothing and restarts on every set", () => {
    expect(stopwatchReducer(null, { type: "start", at: 100 })).toBe(100);
    expect(stopwatchReducer(100, { type: "start", at: 250 })).toBe(250);
  });

  it("clears (complete exercise, reset)", () => {
    expect(stopwatchReducer(250, { type: "clear" })).toBeNull();
    expect(stopwatchReducer(null, { type: "clear" })).toBeNull();
  });

  it("restores the previous value after a failed start", () => {
    expect(stopwatchReducer(250, { type: "restore", expected: 250, previous: 100 })).toBe(100);
    expect(stopwatchReducer(250, { type: "restore", expected: 250, previous: null })).toBeNull();
  });

  it("restores after a failed clear", () => {
    expect(stopwatchReducer(null, { type: "restore", expected: null, previous: 100 })).toBe(100);
  });

  it("does not restore when a newer action already changed the state", () => {
    expect(stopwatchReducer(400, { type: "restore", expected: 250, previous: 100 })).toBe(400);
  });
});
