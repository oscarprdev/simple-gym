"use client";

import { useState } from "react";
import { Trash2 } from "lucide-react";
import {
  AlertDialog,
  AlertDialogClose,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { FormError } from "@/components/ui/form-error";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectItemText,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useActionForm } from "@/hooks/use-action-form";
import { pluralize } from "@/lib/format";
import type { HomeDay } from "../_queries";
import { switchWorkout } from "../actions";
import { DayOption } from "./day-option";

type Target = { day: HomeDay; open: boolean };

function SwitchForm({ dayId }: { dayId: string }) {
  const { error, formAction, pending } = useActionForm(switchWorkout);

  return (
    <form action={formAction} className="flex flex-col gap-4">
      <input type="hidden" name="dayId" value={dayId} />
      <FormError message={error} />
      <div className="flex flex-col gap-3">
        <Button type="submit" variant="destructive" disabled={pending}>
          <Trash2 aria-hidden />
          Discard and switch
        </Button>
        <AlertDialogClose render={<Button variant="secondary" />}>
          Cancel
        </AlertDialogClose>
      </div>
    </form>
  );
}

/** Pick another day; confirming discards the in-progress workout (switchWorkout). */
export function ChangeWorkout({
  days,
  currentName,
  sets,
}: {
  days: HomeDay[];
  currentName: string;
  sets: number;
}) {
  // The picked day must survive until the dialog finishes its exit animation, and
  // the select has no other way to hand it to the dialog: one state, `open` split off.
  const [target, setTarget] = useState<Target | null>(null);
  const items = days.map((day) => ({
    value: day.id,
    label: <DayOption day={day} />,
  }));

  return (
    <>
      <Select
        value={null}
        items={items}
        onValueChange={(id) => {
          const day = days.find((d) => d.id === id);
          if (day) setTarget({ day, open: true });
        }}
      >
        <SelectTrigger
          aria-label="Change workout"
          className="rounded-full bg-secondary"
        >
          <SelectValue placeholder="Change workout" />
        </SelectTrigger>
        <SelectContent>
          {days.map((day) => (
            <SelectItem key={day.id} value={day.id}>
              <SelectItemText>
                <DayOption day={day} />
              </SelectItemText>
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
      <AlertDialog
        open={target?.open ?? false}
        onOpenChange={(open) =>
          setTarget((current) => (current ? { ...current, open } : null))
        }
      >
        <AlertDialogContent>
          <div className="flex flex-col gap-2">
            <AlertDialogTitle>Switch workout?</AlertDialogTitle>
            <AlertDialogDescription>
              Switching to {target?.day.name} will discard today&apos;s progress
              in {currentName} ({pluralize(sets, "set")} logged).
            </AlertDialogDescription>
          </div>
          {target ? <SwitchForm dayId={target.day.id} /> : null}
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}
