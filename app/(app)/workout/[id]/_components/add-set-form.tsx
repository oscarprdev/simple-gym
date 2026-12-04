"use client";

import { Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { FormError } from "@/components/ui/form-error";
import { useAddSetForm } from "../_hooks/use-add-set-form";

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
    <form action={formAction} className="flex flex-col gap-2">
      <input type="hidden" name="workoutId" value={workoutId} />
      <input type="hidden" name="exerciseId" value={exerciseId} />
      <div className="flex gap-3">
        <label className="flex min-w-0 flex-1 flex-col gap-1">
          <span className="text-xs text-muted-foreground">Reps</span>
          <Input
            name="reps"
            inputMode="numeric"
            autoComplete="off"
            defaultValue={values?.reps ?? defaultReps}
            className="h-14 text-xl font-semibold tabular-nums"
            required
          />
        </label>
        <label className="flex min-w-0 flex-1 flex-col gap-1">
          <span className="text-xs text-muted-foreground">Weight (kg)</span>
          <Input
            name="weight"
            inputMode="decimal"
            autoComplete="off"
            defaultValue={values?.weight ?? defaultWeight}
            className="h-14 text-xl font-semibold tabular-nums"
            required
          />
        </label>
      </div>
      <Button type="submit" disabled={pending} variant="secondary" className="h-12">
        <Plus aria-hidden />
        Add set
      </Button>
      <FormError message={error} />
    </form>
  );
}
