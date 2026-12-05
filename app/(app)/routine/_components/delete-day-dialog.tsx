"use client";

import { useState } from "react";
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
import { useActionForm } from "@/hooks/use-action-form";
import { t } from "@/lib/texts";
import { deleteDay } from "../actions";
import { FormError } from "@/components/ui/form-error";

function DeleteDayForm({ dayId, onDone }: { dayId: string; onDone: () => void }) {
  const { error, formAction, pending } = useActionForm(deleteDay, onDone);

  return (
    <form action={formAction} className="flex flex-col gap-4">
      <input type="hidden" name="dayId" value={dayId} />
      <FormError message={error} />
      <div className="flex flex-col gap-3">
        <Button type="submit" variant="destructive" disabled={pending}>
          <Trash2 aria-hidden />
          {t("routine.deleteDay.confirm")}
        </Button>
        <AlertDialogClose render={<Button variant="secondary" />}>
          {t("common.cancel")}
        </AlertDialogClose>
      </div>
    </form>
  );
}

export function DeleteDayDialog({
  dayId,
  name,
}: {
  dayId: string;
  name: string;
}) {
  // Open state must be controlled so the dialog can close after deletion.
  const [open, setOpen] = useState(false);

  return (
    <AlertDialog open={open} onOpenChange={setOpen}>
      <AlertDialogTrigger
        render={<Button variant="ghost" size="icon" />}
        aria-label={t("routine.deleteDay.trigger", { name })}
      >
        <Trash2 aria-hidden />
      </AlertDialogTrigger>
      <AlertDialogContent>
        <div className="flex flex-col gap-2">
          <AlertDialogTitle>{t("routine.deleteDay.title", { name })}</AlertDialogTitle>
          <AlertDialogDescription>
            {t("routine.deleteDay.description")}
          </AlertDialogDescription>
        </div>
        <DeleteDayForm dayId={dayId} onDone={() => setOpen(false)} />
      </AlertDialogContent>
    </AlertDialog>
  );
}
