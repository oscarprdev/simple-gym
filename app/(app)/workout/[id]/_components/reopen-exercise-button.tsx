"use client";

import { RotateCcw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { FormError } from "@/components/ui/form-error";
import { useActionForm } from "@/hooks/use-action-form";
import { t } from "@/lib/texts";
import { reopenExercise } from "../actions";

export function ReopenExerciseButton({
  workoutId,
  exerciseId,
}: {
  workoutId: string;
  exerciseId: string;
}) {
  const { error, formAction, pending } = useActionForm(reopenExercise);

  return (
    <form action={formAction} className="flex flex-col gap-2">
      <input type="hidden" name="workoutId" value={workoutId} />
      <input type="hidden" name="exerciseId" value={exerciseId} />
      <Button type="submit" variant="secondary" disabled={pending} className="h-12">
        <RotateCcw aria-hidden />
        {t("workout.reopenExercise")}
      </Button>
      {error && <FormError message={error} />}
    </form>
  );
}
