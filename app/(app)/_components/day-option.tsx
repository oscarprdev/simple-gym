import { pluralize } from "@/lib/format";
import type { HomeDay } from "../_queries";

/** Day name with its exercise count; rendered in the select trigger and its items. */
export function DayOption({ day }: { day: HomeDay }) {
  return (
    <span className="flex min-w-0 items-baseline gap-2">
      <span className="truncate">{day.name}</span>
      <span className="shrink-0 text-sm text-muted-foreground tabular-nums">
        {pluralize(day.exerciseCount, "exercise")}
      </span>
    </span>
  );
}
