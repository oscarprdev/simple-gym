"use client";

import { Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import { FormError } from "@/components/ui/form-error";
import { useActionForm } from "@/hooks/use-action-form";
import { t } from "@/lib/texts";
import { updateSet } from "../actions";
import type { LoggedSet } from "../_types";
import { DeleteSetButton } from "./delete-set-button";
import { SetNumberField } from "./set-number-field";

export function EditSetRow({
  workoutId,
  set,
  index,
  exerciseName,
}: {
  workoutId: string;
  set: LoggedSet;
  index: number;
  exerciseName: string;
}) {
  const { error, formAction, pending } = useActionForm(updateSet);
  const position = index + 1;

  return (
    <li className="flex flex-col">
      <div className="flex items-center gap-2">
        <form
          action={formAction}
          className="flex min-w-0 flex-1 items-center gap-2"
        >
          <input type="hidden" name="workoutId" value={workoutId} />
          <input type="hidden" name="setId" value={set.id} />
          <span className="w-5 shrink-0 text-sm text-muted-foreground tabular-nums">
            {position}
          </span>
          <SetNumberField
            kind="reps"
            initial={set.reps}
            label={t("workout.editSet.reps", { position, exercise: exerciseName })}
            disabled={pending}
            className="min-w-0 flex-1"
          />
          <span aria-hidden className="text-muted-foreground">
            ×
          </span>
          <SetNumberField
            kind="weight"
            initial={set.weight}
            label={t("workout.editSet.weight", { position, exercise: exerciseName })}
            disabled={pending}
            className="min-w-0 flex-1"
          />
          <span aria-hidden className="text-sm text-muted-foreground">
            {t("common.kg")}
          </span>
          <Button
            type="submit"
            variant="secondary"
            size="icon"
            disabled={pending}
            aria-label={t("workout.editSet.save", { position, exercise: exerciseName })}
          >
            <Check aria-hidden />
          </Button>
        </form>
        <DeleteSetButton
          workoutId={workoutId}
          setId={set.id}
          label={t("workout.editSet.delete", { position, exercise: exerciseName })}
        />
      </div>
      {error && <FormError message={error} />}
    </li>
  );
}
