"use client";

import { Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import { FormError } from "@/components/ui/form-error";
import { Input } from "@/components/ui/input";
import { useActionForm } from "@/hooks/use-action-form";
import { t } from "@/lib/texts";
import { updateSet } from "../actions";
import type { LoggedSet } from "../_types";
import { DeleteSetButton } from "./delete-set-button";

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
  const { error, values, formAction, pending } = useActionForm(updateSet);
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
          <Input
            name="reps"
            inputMode="numeric"
            enterKeyHint="next"
            autoComplete="off"
            aria-label={t("workout.editSet.reps", { position, exercise: exerciseName })}
            defaultValue={values?.reps ?? set.reps}
            className="h-11 flex-1 px-2 text-center font-semibold tabular-nums"
            required
          />
          <span aria-hidden className="text-muted-foreground">
            ×
          </span>
          <Input
            name="weight"
            inputMode="decimal"
            enterKeyHint="done"
            autoComplete="off"
            aria-label={t("workout.editSet.weight", { position, exercise: exerciseName })}
            defaultValue={values?.weight ?? set.weight}
            className="h-11 flex-1 px-2 text-center font-semibold tabular-nums"
            required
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
