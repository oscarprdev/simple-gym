"use client";

import { Trash2 } from "lucide-react";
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
import { deleteWorkout } from "../actions";

function DeleteWorkoutForm({ workoutId }: { workoutId: string }) {
  const { error, formAction, pending } = useActionForm(deleteWorkout);

  return (
    <form action={formAction} className="flex flex-col gap-4">
      <input type="hidden" name="workoutId" value={workoutId} />
      <FormError message={error} />
      <div className="flex flex-col gap-3">
        <Button type="submit" variant="destructive" disabled={pending}>
          <Trash2 aria-hidden />
          Delete workout
        </Button>
        <AlertDialogClose render={<Button variant="secondary" />}>
          Cancel
        </AlertDialogClose>
      </div>
    </form>
  );
}

export function DeleteWorkoutDialog({ workoutId }: { workoutId: string }) {
  return (
    <AlertDialog>
      <AlertDialogTrigger render={<Button variant="ghost" />}>
        <Trash2 aria-hidden />
        Delete workout
      </AlertDialogTrigger>
      <AlertDialogContent>
        <div className="flex flex-col gap-2">
          <AlertDialogTitle>Delete this workout?</AlertDialogTitle>
          <AlertDialogDescription>
            All sets logged in it will be removed. This cannot be undone.
          </AlertDialogDescription>
        </div>
        <DeleteWorkoutForm workoutId={workoutId} />
      </AlertDialogContent>
    </AlertDialog>
  );
}
