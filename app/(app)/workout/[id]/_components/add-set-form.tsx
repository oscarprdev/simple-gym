"use client";

import { Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { FormError } from "@/components/ui/form-error";
import { t } from "@/lib/texts";
import { useAddSetForm } from "../_hooks/use-add-set-form";
import {
  SET_ADD_BUTTON,
  SET_FIELD,
  SET_FIELD_LABEL_TEXT,
  SET_FIELDS_ROW,
  SET_FORM,
  SET_PICKER_PILL,
} from "./workout-layout";
import { SetNumberField } from "./set-number-field";

export function AddSetForm({
  workoutId,
  exerciseId,
  defaultReps,
  defaultWeight,
}: {
  workoutId: string;
  exerciseId: string;
  defaultReps?: number;
  defaultWeight?: number;
}) {
  const { error, formAction, pending } = useAddSetForm();

  return (
    <form action={formAction} className={SET_FORM}>
      <input type="hidden" name="workoutId" value={workoutId} />
      <input type="hidden" name="exerciseId" value={exerciseId} />
      <div className={SET_FIELDS_ROW}>
        <div className={SET_FIELD}>
          <span aria-hidden className={`${SET_FIELD_LABEL_TEXT} text-muted-foreground`}>
            {t("workout.addSet.reps")}
          </span>
          <SetNumberField
            kind="reps"
            initial={defaultReps}
            label={t("workout.addSet.repsAria")}
            disabled={pending}
            className={SET_PICKER_PILL}
          />
        </div>
        <div className={SET_FIELD}>
          <span aria-hidden className={`${SET_FIELD_LABEL_TEXT} text-muted-foreground`}>
            {t("workout.addSet.weight")}
          </span>
          <SetNumberField
            kind="weight"
            initial={defaultWeight}
            label={t("workout.addSet.weightAria")}
            unit={t("common.kg")}
            disabled={pending}
            className={SET_PICKER_PILL}
          />
        </div>
        <Button
          type="submit"
          size="icon"
          disabled={pending}
          aria-label={t("workout.addSet.submit")}
          className={SET_ADD_BUTTON}
        >
          <Plus aria-hidden />
        </Button>
      </div>
      <FormError message={error} />
    </form>
  );
}
