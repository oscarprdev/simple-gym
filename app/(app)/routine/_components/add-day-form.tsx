"use client";

import { Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { addDay } from "../actions";
import { useActionForm } from "@/hooks/use-action-form";
import { FormError } from "@/components/ui/form-error";

export function AddDayForm() {
  const { error, values, formAction, pending } = useActionForm(addDay);

  return (
    <form action={formAction} className="flex flex-col gap-2">
      <div className="flex gap-3">
        <Input
          name="name"
          defaultValue={values?.name}
          placeholder="New day, e.g. Push"
          aria-label="Day name"
          autoComplete="off"
          maxLength={40}
          required
        />
        <Button type="submit" disabled={pending} className="h-12 shrink-0">
          <Plus aria-hidden />
          Add day
        </Button>
      </div>
      <FormError message={error} />
    </form>
  );
}
