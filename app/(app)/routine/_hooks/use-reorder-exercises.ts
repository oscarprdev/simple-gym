"use client";

import { useOptimistic, useState, useTransition } from "react";
import { arrayMove } from "@dnd-kit/sortable";
import { t } from "@/lib/texts";
import { reorderExercises } from "../actions";
import type { RoutineExercise } from "../_types";

/**
 * Optimistic exercise order for one day. The list reorders instantly and
 * React reverts it automatically when the transition ends without the server
 * data changing (i.e. the action failed).
 */
export function useReorderExercises(
  dayId: string,
  exercises: RoutineExercise[],
) {
  const [ordered, setOrdered] = useOptimistic(
    exercises,
    (_current, next: RoutineExercise[]) => next,
  );
  const [pending, startTransition] = useTransition();
  // Error text outlives the transition that produced it, so it needs state.
  const [error, setError] = useState<string | null>(null);

  function move(activeId: string, overId: string) {
    const from = ordered.findIndex((item) => item.entryId === activeId);
    const to = ordered.findIndex((item) => item.entryId === overId);
    if (from === -1 || to === -1 || from === to) return;

    const next = arrayMove(ordered, from, to);
    startTransition(async () => {
      setError(null);
      setOrdered(next);
      try {
        const result = await reorderExercises(
          dayId,
          next.map((item) => item.entryId),
        );
        if (result.error) setError(result.error);
      } catch {
        // A thrown action must not reach the error boundary and blank the page.
        setError(t("errors.generic"));
      }
    });
  }

  return { ordered, move, pending, error };
}
