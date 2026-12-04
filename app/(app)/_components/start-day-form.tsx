"use client";

import { Play } from "lucide-react";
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
import { t } from "@/lib/texts";
import type { HomeDay } from "../_queries";
import { startWorkout } from "../actions";
import { DayOption } from "./day-option";
import { START_FORM_LAYOUT } from "./today-card-layout";

/** Day selector + start button. The select is uncontrolled and submits through its hidden `dayId` field. */
export function StartDayForm({
  days,
  defaultDayId,
  variant = "default",
}: {
  days: HomeDay[];
  defaultDayId: string;
  variant?: "default" | "secondary";
}) {
  const { error, formAction, pending } = useActionForm(startWorkout);
  const items = days.map((day) => ({
    value: day.id,
    label: <DayOption day={day} />,
  }));

  return (
    <form action={formAction} className={START_FORM_LAYOUT}>
      <Select name="dayId" defaultValue={defaultDayId} items={items}>
        <SelectTrigger aria-label={t("a11y.dayToTrain")}>
          <SelectValue />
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
      <Button type="submit" variant={variant} disabled={pending}>
        <Play aria-hidden />
        {t("home.startWorkout")}
      </Button>
      {error && <FormError message={error} />}
    </form>
  );
}
