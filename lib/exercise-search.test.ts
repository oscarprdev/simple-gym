import { describe, expect, it } from "vitest";
import {
  matchesExercise,
  nextToggled,
  normalize,
  resolveOpenGroups,
  visibleExerciseIds,
} from "./exercise-search";

const bench = { name: "Press de banca con barra", groupKey: "chest", groupLabel: "Pecho" };
const squat = { name: "Sentadilla trasera", groupKey: "legs", groupLabel: "Piernas" };
const curl = { name: "Curl de bíceps con barra", groupKey: "biceps", groupLabel: "Bíceps" };

describe("normalize", () => {
  it("lowercases, strips accents and trims", () => {
    expect(normalize("  Bíceps  ")).toBe("biceps");
  });
});

describe("matchesExercise", () => {
  it("matches everything on an empty query", () => {
    expect(matchesExercise("", bench)).toBe(true);
    expect(matchesExercise("   ", squat)).toBe(true);
  });

  it("matches by exercise name, ignoring case and accents", () => {
    expect(matchesExercise("BANCA", bench)).toBe(true);
    expect(matchesExercise("biceps", curl)).toBe(true);
    expect(matchesExercise("bíceps", curl)).toBe(true);
  });

  it("matches by group label even when the name does not contain it", () => {
    expect(matchesExercise("pecho", bench)).toBe(true);
    expect(matchesExercise("pecho", squat)).toBe(false);
  });

  it("matches by Spanish synonyms of the group", () => {
    expect(matchesExercise("pectoral", bench)).toBe(true);
    expect(matchesExercise("cuadriceps", squat)).toBe(true);
    expect(matchesExercise("piernas", squat)).toBe(true);
    expect(
      matchesExercise("gluteos", { name: "Hip thrust", groupKey: "glutes", groupLabel: "Glúteos" }),
    ).toBe(true);
    expect(
      matchesExercise("core", { name: "Plancha", groupKey: "abs", groupLabel: "Abdomen" }),
    ).toBe(true);
    expect(
      matchesExercise("pantorrilla", { name: "Elevación", groupKey: "calves", groupLabel: "Gemelos" }),
    ).toBe(true);
  });

  it("requires every token to match name, group or synonym", () => {
    expect(matchesExercise("press pecho", bench)).toBe(true);
    expect(matchesExercise("barra pecho", bench)).toBe(true);
    expect(matchesExercise("press pierna", bench)).toBe(false);
  });

  it("returns false for unknown text", () => {
    expect(matchesExercise("zzzz", bench)).toBe(false);
  });

  it("does not crash on an unknown group key", () => {
    expect(matchesExercise("pecho", { name: "X", groupKey: "other", groupLabel: "Otro" })).toBe(false);
  });
});

describe("visibleExerciseIds", () => {
  const groups = [
    {
      muscleGroup: "chest",
      label: "Pecho",
      exercises: [
        { id: "1", name: "Press de banca con barra" },
        { id: "2", name: "Aperturas con mancuernas" },
      ],
    },
    {
      muscleGroup: "legs",
      label: "Piernas",
      exercises: [{ id: "3", name: "Sentadilla trasera" }],
    },
  ];

  it("returns all exercises with no query and no filters", () => {
    expect([...visibleExerciseIds(groups, "", [], [])].sort()).toEqual(["1", "2", "3"]);
  });

  it("filters by query including the muscle group", () => {
    expect([...visibleExerciseIds(groups, "pecho", [], [])].sort()).toEqual(["1", "2"]);
  });

  it("filters by selected groups, multi-select", () => {
    expect([...visibleExerciseIds(groups, "", ["legs"], [])]).toEqual(["3"]);
    expect([...visibleExerciseIds(groups, "", ["legs", "chest"], [])].sort()).toEqual(["1", "2", "3"]);
  });

  it("combines query and group filters", () => {
    expect([...visibleExerciseIds(groups, "press", ["legs"], [])]).toEqual([]);
  });

  it("excludes ids already in the day", () => {
    expect([...visibleExerciseIds(groups, "", [], ["1", "3"])]).toEqual(["2"]);
  });
});

describe("open groups", () => {
  it("applies toggles on top of the derived default", () => {
    expect(resolveOpenGroups(["chest", "back"], [])).toEqual(["chest", "back"]);
    expect(resolveOpenGroups(["chest", "back"], ["back"])).toEqual(["chest"]);
    expect(resolveOpenGroups([], ["legs"])).toEqual(["legs"]);
  });

  it("records which group the user opened or closed", () => {
    expect(nextToggled([], ["chest"], ["chest", "back"])).toEqual(["back"]);
    expect(nextToggled(["back"], ["chest"], ["chest", "back"])).toEqual([]);
    expect(nextToggled([], ["chest", "back"], ["back"])).toEqual(["chest"]);
  });
});

describe("matchesExercise group words", () => {
  const plancha = { name: "Plancha frontal", groupKey: "abs", groupLabel: "Abdomen" };
  const squat = { name: "Sentadilla libre", groupKey: "legs", groupLabel: "Piernas" };
  const row = { name: "Remo con barra", groupKey: "back", groupLabel: "Espalda" };

  it("matches group words by prefix once the token has 3+ letters", () => {
    expect(matchesExercise("cor", plancha)).toBe(true);
    expect(matchesExercise("core", plancha)).toBe(true);
    expect(matchesExercise("pie", squat)).toBe(true);
  });

  it("does not let 1-2 letter tokens match a whole group by synonym", () => {
    expect(matchesExercise("co", plancha)).toBe(false);
  });

  it("still matches short tokens against the exercise name", () => {
    expect(matchesExercise("re", row)).toBe(true);
  });

  it("accepts a plural query for a singular synonym", () => {
    expect(matchesExercise("espaldas", row)).toBe(true);
  });

  it("knows common alternative names", () => {
    expect(matchesExercise("abs", plancha)).toBe(true);
    expect(matchesExercise("isquios", squat)).toBe(true);
    expect(matchesExercise("quads", squat)).toBe(true);
    expect(matchesExercise("trapecio", row)).toBe(true);
  });
});
