import { describe, expect, it } from "vitest";
import es from "./es.json";
import { interpolate, t, tn } from "./index";

function leaves(node: unknown, path: string[] = []): [string, string][] {
  if (typeof node === "string") return [[path.join("."), node]];
  return Object.entries(node as Record<string, unknown>).flatMap(([key, value]) =>
    leaves(value, [...path, key]),
  );
}

function placeholders(text: string): string[] {
  return [...text.matchAll(/\{(\w+)\}/g)].map((match) => match[1]).sort();
}

describe("interpolate", () => {
  it("replaces every occurrence of a variable", () => {
    expect(interpolate("{a} y {a}", { a: "x" })).toBe("x y x");
  });

  it("stringifies numbers", () => {
    expect(interpolate("{n} series", { n: 3 })).toBe("3 series");
  });

  it("leaves a missing variable visible", () => {
    expect(interpolate("Hola {name}", {})).toBe("Hola {name}");
    expect(interpolate("Hola {name}")).toBe("Hola {name}");
  });
});

describe("t", () => {
  it("resolves nested keys", () => {
    expect(t("nav.home")).toBe(es.nav.home);
  });

  it("interpolates variables", () => {
    expect(t("auth.login.submit")).toBe(es.auth.login.submit);
    expect(t("errors.sameDay")).toBe(es.errors.sameDay);
    expect(t("dashboard.goals.target", { reps: 5, weight: "52,5" })).toBe("5 × 52,5 kg");
  });

  it("leaves a missing variable visible", () => {
    expect(t("dashboard.goals.target", { reps: 5 })).toBe("5 × {weight} kg");
  });
});

describe("tn", () => {
  it("uses the singular only for exactly one", () => {
    expect(tn("units.set", 1)).toBe("1 serie");
  });

  it("uses the plural for zero and many", () => {
    expect(tn("units.set", 0)).toBe("0 series");
    expect(tn("units.set", 2)).toBe("2 series");
  });

  it("passes extra variables through", () => {
    expect(tn("home.exercisesDone", 1, { completed: 0 })).toBe("0/1 ejercicio hecho");
    expect(tn("home.exercisesDone", 4, { completed: 2 })).toBe("2/4 ejercicios hechos");
  });
});

describe("es.json", () => {
  const all = leaves(es);

  it("has no empty strings", () => {
    const empty = all.filter(([, text]) => text.trim() === "").map(([key]) => key);
    expect(empty).toEqual([]);
  });

  it("keeps the same placeholders in .one and .other of a plural", () => {
    const byKey = new Map(all);
    for (const [key, text] of all) {
      if (!key.endsWith(".one")) continue;
      const other = byKey.get(`${key.slice(0, -4)}.other`);
      expect(other, `${key} has no .other`).toBeDefined();
      const one = placeholders(text).filter((name) => name !== "count");
      expect(placeholders(other as string).filter((name) => name !== "count"), key).toEqual(one);
    }
  });

  it("never has .other without .one", () => {
    const keys = new Set(all.map(([key]) => key));
    for (const key of keys) {
      if (key.endsWith(".other")) expect(keys.has(`${key.slice(0, -6)}.one`), key).toBe(true);
    }
  });
});
