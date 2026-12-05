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
import { removeAddedExercise } from "../actions";

function RemoveForm({
  workoutId,
  exerciseId,
  onDone,
}: {
  workoutId: string;
  exerciseId: string;
  onDone: () => void;
}) {
  const { error, formAction, pending } = useActionForm(removeAddedExercise, onDone);

  return (
    <form action={formAction} className="flex flex-col gap-4">
      <input type="hidden" name="workoutId" value={workoutId} />
      <input type="hidden" name="exerciseId" value={exerciseId} />
      <FormError message={error} />
      <div className="flex flex-col gap-3">
        <Button type="submit" variant="destructive" disabled={pending}>
          <Trash2 aria-hidden />
          {t("workout.removeAdded.confirm")}
        </Button>
        <AlertDialogClose render={<Button variant="secondary" />}>
          {t("common.cancel")}
        </AlertDialogClose>
      </div>
    </form>
  );
}

/**
 * Removes an exercise that was added during this workout, after a confirmation
 * that states the sets that will be lost. Routine exercises never get this
 * control here: they are removed (with their own confirmation) in /routine.
 */
export function RemoveAddedExerciseDialog({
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
        {t("workout.removeAdded.trigger")}
      </AlertDialogTrigger>
      <AlertDialogContent>
        <div className="flex flex-col gap-2">
          <AlertDialogTitle>{t("workout.removeAdded.title", { name })}</AlertDialogTitle>
          <AlertDialogDescription>
            {sets > 0
              ? tn("workout.removeAdded.descriptionSets", sets, { name })
              : t("workout.removeAdded.description", { name })}
          </AlertDialogDescription>
        </div>
        <RemoveForm workoutId={workoutId} exerciseId={exerciseId} onDone={() => setOpen(false)} />
      </AlertDialogContent>
    </AlertDialog>
  );
}
