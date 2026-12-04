"use client";

import { useState } from "react";
import {
  nextToggled,
  normalize,
  resolveOpenGroups,
  visibleExerciseIds,
} from "@/lib/exercise-search";
import type { CatalogGroup } from "../_types";

/**
 * Search text + muscle-group filters for the exercise picker. Everything else
 * (visible ids, counts, which accordion groups are open) is derived per render.
 */
export function useExercisePicker(groups: CatalogGroup[], addedIds: string[]) {
  // Search text is transient input state; it cannot live in the URL or server.
  const [query, setQuery] = useState("");
  // Selected muscle-group chips (empty = All); transient UI state like the query.
  const [filters, setFilters] = useState<string[]>([]);
  // Groups the user opened/closed by hand; every change to the search or chips
  // clears them, so the accordion goes back to the derived default.
  const [toggled, setToggled] = useState<string[]>([]);

  const signature = `${normalize(query)}|${[...filters].sort().join(",")}`;
  const isFiltering = signature !== "|";
  const visibleIds = visibleExerciseIds(groups, query, filters, addedIds);

  const counts = new Map(
    groups.map((group) => [
      group.muscleGroup,
      group.exercises.filter((exercise) => visibleIds.has(exercise.id)).length,
    ]),
  );

  // Default: collapsed. While filtering, every group with matches opens.
  const defaultOpen = isFiltering
    ? groups.map((group) => group.muscleGroup).filter((key) => (counts.get(key) ?? 0) > 0)
    : [];
  const openGroups = resolveOpenGroups(defaultOpen, toggled);

  return {
    query,
    setQuery: (value: string) => {
      setQuery(value);
      setToggled([]);
    },
    filters,
    toggleFilter: (key: string) => {
      setFilters((current) =>
        current.includes(key) ? current.filter((item) => item !== key) : [...current, key],
      );
      setToggled([]);
    },
    clearFilters: () => {
      setFilters([]);
      setToggled([]);
    },
    reset: () => {
      setQuery("");
      setFilters([]);
      setToggled([]);
    },
    isFiltering,
    visibleIds,
    counts,
    openGroups,
    setOpenGroups: (next: string[]) =>
      setToggled(nextToggled(toggled, openGroups, next)),
  };
}
