"use client";

import { useState } from "react";
import { Check, Pencil } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { useActionForm } from "@/hooks/use-action-form";
import { t } from "@/lib/texts";
import { renameDay } from "../actions";
import { FormError } from "@/components/ui/form-error";

function RenameDayForm({
  dayId,
  name,
  onDone,
}: {
  dayId: string;
  name: string;
  onDone: () => void;
}) {
  const { error, values, formAction, pending } = useActionForm(renameDay, onDone);

  return (
    <form action={formAction} className="flex flex-col gap-4">
      <input type="hidden" name="dayId" value={dayId} />
      <Input
        name="name"
        defaultValue={values?.name ?? name}
        aria-label={t("routine.dayName")}
        autoComplete="off"
        enterKeyHint="done"
        maxLength={40}
        required
      />
      <FormError message={error} />
      <Button type="submit" disabled={pending}>
        <Check aria-hidden />
        {t("routine.renameDay.save")}
      </Button>
    </form>
  );
}

export function RenameDayDialog({
  dayId,
  name,
}: {
  dayId: string;
  name: string;
}) {
  // Open state must be controlled so the dialog can close after a successful save.
  const [open, setOpen] = useState(false);

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger
        render={<Button variant="ghost" size="icon" />}
        aria-label={t("routine.renameDay.trigger", { name })}
      >
        <Pencil aria-hidden />
      </DialogTrigger>
      <DialogContent>
        <DialogTitle>{t("routine.renameDay.title")}</DialogTitle>
        <RenameDayForm
          dayId={dayId}
          name={name}
          onDone={() => setOpen(false)}
        />
      </DialogContent>
    </Dialog>
  );
}
