"use client";

import { Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { t } from "@/lib/texts";
import { addDay } from "../actions";
import { useActionForm } from "@/hooks/use-action-form";
import { FormError } from "@/components/ui/form-error";
import {
  ADD_DAY_BUTTON_HEIGHT,
  ADD_DAY_FORM,
  ADD_DAY_ROW,
} from "./routine-layout";

export function AddDayForm() {
  const { error, values, formAction, pending } = useActionForm(addDay);

  return (
    <form action={formAction} className={ADD_DAY_FORM}>
      <div className={ADD_DAY_ROW}>
        <Input
          name="name"
          defaultValue={values?.name}
          placeholder={t("routine.addDay.placeholder")}
          aria-label={t("routine.dayName")}
          autoComplete="off"
          enterKeyHint="done"
          maxLength={40}
          required
        />
        <Button type="submit" disabled={pending} className={`${ADD_DAY_BUTTON_HEIGHT} shrink-0`}>
          <Plus aria-hidden />
          {t("routine.addDay.submit")}
        </Button>
      </div>
      <FormError message={error} />
    </form>
  );
}
