"use client";

import { Minus, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { FormError } from "@/components/ui/form-error";
import { useActionForm } from "@/hooks/use-action-form";
import { tn, t } from "@/lib/texts";
import { MAX_PLANNED_SETS, MIN_PLANNED_SETS } from "../_utils";
import { updatePlannedSets } from "../actions";

/**
 * Minus / value / plus for the planned sets of one entry. No client state: each
 * button submits its target value (`name="sets"`) and the page revalidates.
 */
export function PlannedSetsStepper({
  entryId,
  name,
  sets,
}: {
  entryId: string;
  name: string;
  sets: number;
}) {
  const { error, formAction, pending } = useActionForm(updatePlannedSets);

  return (
    <form action={formAction} className="flex flex-col">
      <input type="hidden" name="entryId" value={entryId} />
      <div className="flex items-center">
        <Button
          type="submit"
          name="sets"
          value={sets - 1}
          variant="ghost"
          size="icon"
          className="text-muted-foreground hover:text-foreground"
          disabled={pending || sets <= MIN_PLANNED_SETS}
          aria-label={t("routine.sets.decrease", { name })}
        >
          <Minus aria-hidden />
        </Button>
        <span className="min-w-16 text-center text-sm tabular-nums" aria-live="polite">
          {tn("units.set", sets)}
        </span>
        <Button
          type="submit"
          name="sets"
          value={sets + 1}
          variant="ghost"
          size="icon"
          className="text-muted-foreground hover:text-foreground"
          disabled={pending || sets >= MAX_PLANNED_SETS}
          aria-label={t("routine.sets.increase", { name })}
        >
          <Plus aria-hidden />
        </Button>
      </div>
      {error && <FormError message={error} />}
    </form>
  );
}
