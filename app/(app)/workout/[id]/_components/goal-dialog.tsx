"use client";

import { useState, type ReactNode } from "react";
import { Check, Trash2, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { FormError } from "@/components/ui/form-error";
import { Input } from "@/components/ui/input";
import { useActionForm } from "@/hooks/use-action-form";
import { t } from "@/lib/texts";
import { clearGoal, setGoal } from "../goal-actions";
import type { Goal } from "../_types";

type FormProps = {
  workoutId: string;
  exerciseId: string;
  onDone: () => void;
};

function GoalForm({
  workoutId,
  exerciseId,
  goal,
  onDone,
}: FormProps & { goal: Goal | null }) {
  const { error, values, formAction, pending } = useActionForm(setGoal, onDone);

  return (
    <form action={formAction} className="flex flex-col gap-2">
      <input type="hidden" name="workoutId" value={workoutId} />
      <input type="hidden" name="exerciseId" value={exerciseId} />
      <div className="flex gap-3">
        <label className="flex min-w-0 flex-1 flex-col gap-1">
          <span className="text-xs text-muted-foreground">{t("workout.goal.weight")}</span>
          <Input
            name="weight"
            inputMode="decimal"
            enterKeyHint="next"
            autoComplete="off"
            defaultValue={values?.weight ?? goal?.weight}
            className="h-14 text-xl font-semibold tabular-nums"
            required
          />
        </label>
        <label className="flex min-w-0 flex-1 flex-col gap-1">
          <span className="text-xs text-muted-foreground">{t("workout.goal.reps")}</span>
          <Input
            name="reps"
            inputMode="numeric"
            enterKeyHint="done"
            autoComplete="off"
            defaultValue={values?.reps ?? goal?.reps}
            className="h-14 text-xl font-semibold tabular-nums"
            required
          />
        </label>
      </div>
      <FormError message={error} />
      <Button type="submit" disabled={pending} className="h-12">
        <Check aria-hidden />
        {t("workout.goal.save")}
      </Button>
    </form>
  );
}

function RemoveGoalForm({ workoutId, exerciseId, onDone }: FormProps) {
  const { error, formAction, pending } = useActionForm(clearGoal, onDone);

  return (
    <form action={formAction} className="flex flex-col gap-2">
      <input type="hidden" name="workoutId" value={workoutId} />
      <input type="hidden" name="exerciseId" value={exerciseId} />
      <Button type="submit" variant="ghost" disabled={pending} className="h-12">
        <Trash2 aria-hidden />
        {t("workout.goal.remove")}
      </Button>
      {error && <FormError message={error} />}
    </form>
  );
}

/** Bottom sheet to set, change or remove an exercise goal. `children` is the trigger content. */
export function GoalDialog({
  workoutId,
  exerciseId,
  exerciseName,
  goal,
  triggerClassName,
  triggerLabel,
  children,
}: {
  workoutId: string;
  exerciseId: string;
  exerciseName: string;
  goal: Goal | null;
  triggerClassName?: string;
  triggerLabel?: string;
  children: ReactNode;
}) {
  // Open state must be controlled so the sheet can close after a successful save.
  const [open, setOpen] = useState(false);
  const close = () => setOpen(false);

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger
        className={triggerClassName}
        aria-label={triggerLabel}
        nativeButton
      >
        {children}
      </DialogTrigger>
      <DialogContent>
        <div className="flex items-start justify-between gap-3">
          <DialogTitle className="text-pretty">
            {goal ? t("workout.goal.edit") : t("workout.goal.set")}
          </DialogTitle>
          <DialogClose
            render={<Button variant="ghost" size="icon" aria-label={t("common.close")} />}
          >
            <X aria-hidden />
          </DialogClose>
        </div>
        <DialogDescription>
          {t("workout.goal.description", { exercise: exerciseName })}
        </DialogDescription>
        <div className="flex min-h-0 flex-col gap-3 overflow-y-auto overscroll-contain">
          <GoalForm
            workoutId={workoutId}
            exerciseId={exerciseId}
            goal={goal}
            onDone={close}
          />
          {goal ? (
            <RemoveGoalForm
              workoutId={workoutId}
              exerciseId={exerciseId}
              onDone={close}
            />
          ) : null}
        </div>
      </DialogContent>
    </Dialog>
  );
}
