"use client";

import { Play } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useActionForm } from "@/hooks/use-action-form";
import { startWorkout } from "../actions";
import { FormError } from "@/components/ui/form-error";

export function StartWorkoutButton({ dayId }: { dayId: string }) {
  const { error, formAction, pending } = useActionForm(startWorkout);

  return (
    <form action={formAction} className="flex flex-col gap-2">
      <input type="hidden" name="dayId" value={dayId} />
      <Button type="submit" disabled={pending}>
        <Play aria-hidden />
        Start workout
      </Button>
      {error && <FormError message={error} />}
    </form>
  );
}
