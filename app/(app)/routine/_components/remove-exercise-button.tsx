"use client";

import { X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useActionForm } from "@/hooks/use-action-form";
import { removeExercise } from "../actions";
import { FormError } from "@/components/ui/form-error";

export function RemoveExerciseButton({
  entryId,
  name,
}: {
  entryId: string;
  name: string;
}) {
  const { error, formAction, pending } = useActionForm(removeExercise);

  return (
    <form action={formAction}>
      <input type="hidden" name="entryId" value={entryId} />
      <Button
        type="submit"
        variant="ghost"
        size="icon"
        className="text-muted-foreground/50 hover:text-foreground"
        disabled={pending}
        aria-label={`Remove ${name}`}
      >
        <X aria-hidden />
      </Button>
      {error && <FormError message={error} />}
    </form>
  );
}
