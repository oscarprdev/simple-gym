"use client";

import { Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { FormError } from "@/components/ui/form-error";
import { t } from "@/lib/texts";
import { useAddSetForm } from "../_hooks/use-add-set-form";
import {
  ACTION_BUTTON_HEIGHT,
  SET_FIELD,
  SET_FIELD_LABEL_TEXT,
  SET_FIELDS_ROW,
  SET_FORM,
  SET_INPUT_HEIGHT,
} from "./workout-layout";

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
  const { error, values, formAction, pending } = useAddSetForm();

  return (
    <form action={formAction} className={SET_FORM}>
      <input type="hidden" name="workoutId" value={workoutId} />
      <input type="hidden" name="exerciseId" value={exerciseId} />
      <div className={SET_FIELDS_ROW}>
        <label className={SET_FIELD}>
          <span className={`${SET_FIELD_LABEL_TEXT} text-muted-foreground`}>{t("workout.addSet.reps")}</span>
          <Input
            name="reps"
            inputMode="numeric"
            autoComplete="off"
            defaultValue={values?.reps ?? defaultReps}
            className={`${SET_INPUT_HEIGHT} text-xl font-semibold tabular-nums`}
            required
          />
        </label>
        <label className={SET_FIELD}>
          <span className={`${SET_FIELD_LABEL_TEXT} text-muted-foreground`}>{t("workout.addSet.weight")}</span>
          <Input
            name="weight"
            inputMode="decimal"
            autoComplete="off"
            defaultValue={values?.weight ?? defaultWeight}
            className={`${SET_INPUT_HEIGHT} text-xl font-semibold tabular-nums`}
            required
          />
        </label>
      </div>
      <Button type="submit" disabled={pending} variant="secondary" className={ACTION_BUTTON_HEIGHT}>
        <Plus aria-hidden />
        {t("workout.addSet.submit")}
      </Button>
      <FormError message={error} />
    </form>
  );
}
