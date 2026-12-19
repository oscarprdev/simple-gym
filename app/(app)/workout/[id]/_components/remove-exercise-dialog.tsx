"use client";

import { useState } from "react";
import { Trash2, X } from "lucide-react";
import {
  AlertDialog,
  AlertDialogClose,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { FormError } from "@/components/ui/form-error";
import { useActionForm } from "@/hooks/use-action-form";
import { t, tn } from "@/lib/texts";
import { removeWorkoutExercise } from "../actions";

function RemoveForm({
  workoutId,
  exerciseId,
  onDone,
}: {
  workoutId: string;
  exerciseId: string;
  onDone: () => void;
}) {
  const { error, formAction, pending } = useActionForm(removeWorkoutExercise, onDone);

  return (
    <form action={formAction} className="flex flex-col gap-4">
      <input type="hidden" name="workoutId" value={workoutId} />
      <input type="hidden" name="exerciseId" value={exerciseId} />
      <FormError message={error} />
      <div className="flex flex-col gap-3">
        <Button type="submit" variant="destructive" disabled={pending}>
          <Trash2 aria-hidden />
          {t("workout.removeExercise.confirm")}
        </Button>
        <AlertDialogClose render={<Button variant="secondary" />}>
          {t("common.cancel")}
        </AlertDialogClose>
      </div>
    </form>
  );
}

/**
 * Removes any exercise (routine or added) from THIS workout only, after a
 * confirmation that states the sets that will be lost. The routine itself never
 * changes here: its exercises are removed for good only in /routine.
 */
export function RemoveExerciseDialog({
  workoutId,
  exerciseId,
  name,
  sets,
}: {
  workoutId: string;
  exerciseId: string;
  name: string;
  sets: number;
}) {
  // Open state must be controlled so the dialog can close after removing.
  const [open, setOpen] = useState(false);

  return (
    <AlertDialog open={open} onOpenChange={setOpen}>
      <AlertDialogTrigger render={<Button variant="ghost" />}>
        <X aria-hidden />
        {t("workout.removeExercise.trigger")}
      </AlertDialogTrigger>
      <AlertDialogContent>
        <div className="flex flex-col gap-2">
          <AlertDialogTitle>{t("workout.removeExercise.title", { name })}</AlertDialogTitle>
          <AlertDialogDescription>
            {sets > 0
              ? tn("workout.removeExercise.descriptionSets", sets, { name })
              : t("workout.removeExercise.description", { name })}
          </AlertDialogDescription>
        </div>
        <RemoveForm workoutId={workoutId} exerciseId={exerciseId} onDone={() => setOpen(false)} />
      </AlertDialogContent>
    </AlertDialog>
  );
}
