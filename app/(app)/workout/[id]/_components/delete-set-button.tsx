"use client";

import { Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { FormError } from "@/components/ui/form-error";
import { useDeleteSetForm } from "../_hooks/use-delete-set-form";

export function DeleteSetButton({
  setId,
  label,
}: {
  setId: string;
  label: string;
}) {
  const { error, formAction, pending } = useDeleteSetForm();

  return (
    <form action={formAction}>
      <input type="hidden" name="setId" value={setId} />
      <Button
        type="submit"
        variant="ghost"
        size="icon"
        disabled={pending}
        aria-label={label}
      >
        <Trash2 aria-hidden />
      </Button>
      {error && <FormError message={error} />}
    </form>
  );
}
