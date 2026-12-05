"use client";

import { Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import { FormError } from "@/components/ui/form-error";
import { useActionForm } from "@/hooks/use-action-form";
import { t } from "@/lib/texts";
import { completeExercise } from "../actions";
import { ACTION_BUTTON_HEIGHT } from "./workout-layout";

export function CompleteExerciseButton({
  workoutId,
  exerciseId,
  disabled,
}: {
  workoutId: string;
  exerciseId: string;
  /** True while the exercise has no logged sets. */
  disabled: boolean;
}) {
  const { error, formAction, pending } = useActionForm(completeExercise);

  return (
    <form action={formAction} className="flex flex-col gap-2">
      <input type="hidden" name="workoutId" value={workoutId} />
      <input type="hidden" name="exerciseId" value={exerciseId} />
      <Button type="submit" disabled={disabled || pending} className={ACTION_BUTTON_HEIGHT}>
        <Check aria-hidden />
        {t("workout.completeExercise")}
      </Button>
      {error && <FormError message={error} />}
    </form>
  );
}
