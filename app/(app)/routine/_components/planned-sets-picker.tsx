"use client";

import { useOptimistic, useState, useTransition } from "react";
import { DragNumber } from "@/components/ui/drag-number";
import { FormError } from "@/components/ui/form-error";
import { t } from "@/lib/texts";
import { MAX_PLANNED_SETS, MIN_PLANNED_SETS } from "../_utils";
import { updatePlannedSets } from "../actions";

/**
 * Drag-to-adjust planned sets for one entry. Shows the new value instantly
 * (optimistic) and reverts on failure, like `useReorderExercises`.
 */
export function PlannedSetsPicker({
  entryId,
  name,
  sets,
}: {
  entryId: string;
  name: string;
  sets: number;
}) {
  const [optimistic, setOptimistic] = useOptimistic(sets, (_current, next: number) => next);
  const [pending, startTransition] = useTransition();
  // Error text outlives the transition that produced it, so it needs state.
  const [error, setError] = useState<string | null>(null);

  function commit(next: number) {
    startTransition(async () => {
      setError(null);
      setOptimistic(next);
      const formData = new FormData();
      formData.set("entryId", entryId);
      formData.set("sets", String(next));
      try {
        const result = await updatePlannedSets({ error: null }, formData);
        if (result.error) setError(result.error);
      } catch {
        setError(t("errors.generic"));
      }
    });
  }

  return (
    <div className="flex flex-col items-end">
      <DragNumber
        value={optimistic}
        min={MIN_PLANNED_SETS}
        max={MAX_PLANNED_SETS}
        onCommit={commit}
        label={t("routine.sets.label", { name })}
        disabled={pending}
      />
      {error && <FormError message={error} />}
    </div>
  );
}
