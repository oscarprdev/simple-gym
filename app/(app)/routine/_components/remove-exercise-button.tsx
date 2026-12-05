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
import { t } from "@/lib/texts";
import { removeExercise } from "../actions";

function RemoveForm({ entryId, onDone }: { entryId: string; onDone: () => void }) {
  const { error, formAction, pending } = useActionForm(removeExercise, onDone);

  return (
    <form action={formAction} className="flex flex-col gap-4">
      <input type="hidden" name="entryId" value={entryId} />
      <FormError message={error} />
      <div className="flex flex-col gap-3">
        <Button type="submit" variant="destructive" disabled={pending}>
          <Trash2 aria-hidden />
          {t("routine.removeExercise.confirm")}
        </Button>
        <AlertDialogClose render={<Button variant="secondary" />}>
          {t("common.cancel")}
        </AlertDialogClose>
      </div>
    </form>
  );
}

/** Removes an exercise from a routine day after a confirmation (the only place routine exercises are deleted). */
export function RemoveExerciseButton({
  entryId,
  name,
}: {
  entryId: string;
  name: string;
}) {
  // Open state must be controlled so the dialog can close after removing.
  const [open, setOpen] = useState(false);

  return (
    <AlertDialog open={open} onOpenChange={setOpen}>
      <AlertDialogTrigger
        render={
          <Button
            variant="ghost"
            size="icon"
            className="text-muted-foreground hover:text-foreground"
          />
        }
        aria-label={t("routine.exercise.remove", { name })}
      >
        <X aria-hidden />
      </AlertDialogTrigger>
      <AlertDialogContent>
        <div className="flex flex-col gap-2">
          <AlertDialogTitle>{t("routine.removeExercise.title", { name })}</AlertDialogTitle>
          <AlertDialogDescription>
            {t("routine.removeExercise.description")}
          </AlertDialogDescription>
        </div>
        <RemoveForm entryId={entryId} onDone={() => setOpen(false)} />
      </AlertDialogContent>
    </AlertDialog>
  );
}
