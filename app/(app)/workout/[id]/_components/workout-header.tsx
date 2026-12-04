import { CalendarDays } from "lucide-react";
import { Progress } from "@base-ui/react/progress";
import { formatDateLabel } from "@/lib/date";
import { WorkoutMenu } from "./workout-menu";

/** Sticky header: day, date, progress and the overflow menu. */
export function WorkoutHeader({
  dayName,
  date,
  done,
  total,
}: {
  dayName: string;
  date: string;
  done: number;
  total: number;
}) {
  return (
    <header className="sticky top-0 z-20 -mx-4 -mt-2 flex flex-col gap-3 bg-background px-4 pt-[calc(0.5rem+env(safe-area-inset-top))] pb-3 md:-mx-6 md:px-6">
      <div className="flex items-start justify-between gap-3">
        <div className="flex min-w-0 flex-col gap-1">
          <p className="flex items-center gap-2 text-sm text-muted-foreground tabular-nums">
            <CalendarDays className="size-5" aria-hidden />
            {formatDateLabel(date)}
          </p>
          <h1 className="text-3xl font-semibold text-balance">{dayName}</h1>
        </div>
        <WorkoutMenu />
      </div>
      {total > 0 ? (
        <Progress.Root value={done} max={total} className="flex flex-col gap-2">
          <Progress.Label className="text-sm font-medium text-muted-foreground tabular-nums">
            {done}/{total} done
          </Progress.Label>
          <Progress.Track className="h-1.5 overflow-hidden rounded-full bg-field">
            <Progress.Indicator className="h-full rounded-full bg-primary" />
          </Progress.Track>
        </Progress.Root>
      ) : null}
    </header>
  );
}
