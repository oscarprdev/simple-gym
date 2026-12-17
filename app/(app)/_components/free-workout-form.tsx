"use client";

import { Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { FormError } from "@/components/ui/form-error";
import { useActionForm } from "@/hooks/use-action-form";
import { t } from "@/lib/texts";
import { startFreeWorkout } from "../actions";
import { START_FORM_LAYOUT } from "./today-card-layout";

/** Creates a blank workout (no routine day) and opens it (startFreeWorkout). */
export function FreeWorkoutForm() {
  const { error, formAction, pending } = useActionForm(startFreeWorkout);

  return (
    <form action={formAction} className={START_FORM_LAYOUT}>
      <Button type="submit" variant="secondary" disabled={pending}>
        <Plus aria-hidden />
        {t("home.freeWorkout.start")}
      </Button>
      {error && <FormError message={error} />}
    </form>
  );
}
