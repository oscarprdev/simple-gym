"use client";

import { useState } from "react";
import type { CatalogGroup } from "../_types";

const DIACRITICS = /\p{Diacritic}/gu;

function normalize(value: string) {
  return value.normalize("NFD").replace(DIACRITICS, "").toLowerCase().trim();
}

/** Filters catalog groups by a search term; returns visible exercise ids. */
export function useExerciseSearch(groups: CatalogGroup[]) {
  // Search text is transient input state; it cannot live in the URL or server.
  const [query, setQuery] = useState("");

  const term = normalize(query);
  const visibleIds = new Set(
    groups.flatMap((group) =>
      group.exercises
        .filter((exercise) => normalize(exercise.name).includes(term))
        .map((exercise) => exercise.id),
    ),
  );

  return { query, setQuery, visibleIds };
}
