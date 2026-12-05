"use client";

import { Trash2 } from "lucide-react";
import { AlertDialog as AlertDialogPrimitive } from "@base-ui/react/alert-dialog";
import {
  AlertDialog,
  AlertDialogClose,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { FormError } from "@/components/ui/form-error";
import { useActionForm } from "@/hooks/use-action-form";
import { t } from "@/lib/texts";
import { deleteWorkout } from "../actions";

/**
 * Detached handle: the trigger lives in the header menu, whose items unmount
 * when it closes, so the dialog is opened imperatively instead of nested in it.
 */
export const deleteWorkoutDialog = AlertDialogPrimitive.createHandle<void>();

function DeleteWorkoutForm({ workoutId }: { workoutId: string }) {
  const { error, formAction, pending } = useActionForm(deleteWorkout);

  return (
    <form action={formAction} className="flex flex-col gap-4">
      <input type="hidden" name="workoutId" value={workoutId} />
      <FormError message={error} />
      <div className="flex flex-col gap-3">
        <Button type="submit" variant="destructive" disabled={pending}>
          <Trash2 aria-hidden />
          {t("workout.deleteWorkout.confirm")}
        </Button>
        <AlertDialogClose render={<Button variant="secondary" />}>
          {t("common.cancel")}
        </AlertDialogClose>
      </div>
    </form>
  );
}

export function DeleteWorkoutDialog({ workoutId }: { workoutId: string }) {
  return (
    <AlertDialog handle={deleteWorkoutDialog}>
      <AlertDialogContent>
        <div className="flex flex-col gap-2">
          <AlertDialogTitle>{t("workout.deleteWorkout.title")}</AlertDialogTitle>
          <AlertDialogDescription>
            {t("workout.deleteWorkout.description")}
          </AlertDialogDescription>
        </div>
        <DeleteWorkoutForm workoutId={workoutId} />
      </AlertDialogContent>
    </AlertDialog>
  );
}
