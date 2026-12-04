/**
 * Exercise catalog search. Pure module (no React) so it can be unit tested.
 * Exercise names and group labels are Spanish, so a query matches the name, the
 * group label or any Spanish synonym of the group ("pecho", "pectoral", ...).
 */

const DIACRITICS = /\p{Diacritic}/gu;

/** Synonyms are stored normalized (lowercase, no accents). Keys are `MuscleGroup`. */
export const GROUP_SYNONYMS: Readonly<Record<string, readonly string[]>> = {
  chest: ["pecho", "pectoral", "pectorales"],
  back: ["espalda", "dorsal", "dorsales", "trapecio", "trapecios"],
  shoulders: ["hombro", "hombros", "deltoides"],
  biceps: ["biceps"],
  triceps: ["triceps"],
  legs: [
    "pierna",
    "piernas",
    "cuadriceps",
    "quads",
    "femoral",
    "femorales",
    "isquios",
    "isquiotibiales",
  ],
  glutes: ["gluteo", "gluteos"],
  abs: ["abs", "abdomen", "abdominales", "core"],
  calves: ["gemelo", "gemelos", "pantorrilla", "pantorrillas"],
};

export function normalize(value: string) {
  return value.normalize("NFD").replace(DIACRITICS, "").toLowerCase().trim();
}

function tokenize(query: string) {
  return normalize(query).split(/\s+/).filter(Boolean);
}

export type SearchableExercise = {
  name: string;
  groupKey: string;
  groupLabel: string;
};

/** Shortest token allowed to match a whole group through its label or a synonym. */
const MIN_GROUP_TOKEN = 3;

/** "espaldas" -> ["espaldas", "espalda"] so a plural still finds a singular word. */
function variants(token: string) {
  return token.length > MIN_GROUP_TOKEN && token.endsWith("s")
    ? [token, token.slice(0, -1)]
    : [token];
}

/**
 * Every token must match the exercise name (substring) or the group (its label
 * or a Spanish synonym, as a word prefix and only from 3 letters, so "co" does
 * not list the whole Abs group through "core").
 */
export function matchesExercise(query: string, exercise: SearchableExercise) {
  const tokens = tokenize(query);
  if (tokens.length === 0) return true;

  const name = normalize(exercise.name);
  const groupWords = [
    normalize(exercise.groupLabel),
    ...(GROUP_SYNONYMS[exercise.groupKey] ?? []),
  ];
  return tokens.every(
    (token) =>
      name.includes(token) ||
      (token.length >= MIN_GROUP_TOKEN &&
        variants(token).some((form) => groupWords.some((word) => word.startsWith(form)))),
  );
}

type SearchableGroup = {
  muscleGroup: string;
  label: string;
  exercises: readonly { id: string; name: string }[];
};

/**
 * Ids that pass the text query and the group filter (no filter = every group),
 * minus the ids in `excludedIds` (already in the day).
 */
export function visibleExerciseIds(
  groups: readonly SearchableGroup[],
  query: string,
  groupFilters: readonly string[],
  excludedIds: readonly string[],
) {
  const excluded = new Set(excludedIds);
  const ids = new Set<string>();

  for (const group of groups) {
    if (groupFilters.length > 0 && !groupFilters.includes(group.muscleGroup)) continue;
    for (const exercise of group.exercises) {
      if (excluded.has(exercise.id)) continue;
      const searchable = {
        name: exercise.name,
        groupKey: group.muscleGroup,
        groupLabel: group.label,
      };
      if (matchesExercise(query, searchable)) ids.add(exercise.id);
    }
  }
  return ids;
}

/** Open accordion groups: the derived default with the user's toggles applied. */
export function resolveOpenGroups(
  defaultOpen: readonly string[],
  toggled: readonly string[],
) {
  const open = defaultOpen.filter((key) => !toggled.includes(key));
  return [...open, ...toggled.filter((key) => !defaultOpen.includes(key))];
}

/** Folds an accordion change (current open set -> next open set) into the toggles. */
export function nextToggled(
  toggled: readonly string[],
  currentOpen: readonly string[],
  nextOpen: readonly string[],
) {
  const changed = [
    ...currentOpen.filter((key) => !nextOpen.includes(key)),
    ...nextOpen.filter((key) => !currentOpen.includes(key)),
  ];
  const kept = toggled.filter((key) => !changed.includes(key));
  const added = changed.filter((key) => !toggled.includes(key));
  return [...kept, ...added];
}
