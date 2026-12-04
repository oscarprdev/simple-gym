import Link from "next/link";
import { formatDateLabel } from "@/lib/date";
import { formatMonthLabel, type CalendarWeek } from "@/lib/calendar";
import { cn } from "@/lib/utils";
import type { MonthWorkout } from "../_types";

const WEEKDAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
// A small dot under the number marks today, whether or not it was trained.
const TODAY_DOT =
  "after:absolute after:bottom-1.5 after:size-1 after:rounded-full after:bg-current";
const DAY_CLASS =
  "relative flex aspect-square w-full max-w-11 items-center justify-center rounded-full text-sm tabular-nums outline-none";

type Props = {
  month: string;
  weeks: CalendarWeek[];
  today: string;
  workouts: MonthWorkout[];
};

export function MonthGrid({ month, weeks, today, workouts }: Props) {
  // Workouts arrive newest first; keep the first one per date as the cell link.
  const firstByDate = new Map<string, string>();
  const countByDate = new Map<string, number>();
  for (const workout of workouts) {
    if (!firstByDate.has(workout.date)) firstByDate.set(workout.date, workout.id);
    countByDate.set(workout.date, (countByDate.get(workout.date) ?? 0) + 1);
  }

  return (
    <div role="table" aria-label={formatMonthLabel(month)} className="flex flex-col gap-1">
      <div role="row" className="grid grid-cols-7 justify-items-center">
        {WEEKDAYS.map((weekday) => (
          <div
            key={weekday}
            role="columnheader"
            className="flex h-8 items-center text-xs font-medium text-muted-foreground"
          >
            {weekday}
          </div>
        ))}
      </div>
      {weeks.map((week, index) => (
        <div key={index} role="row" className="grid grid-cols-7 justify-items-center">
          {week.map((cell, slot) => {
            if (!cell) return <div key={slot} aria-hidden className="aspect-square w-full max-w-11" />;
            const workoutId = firstByDate.get(cell.date);
            const count = countByDate.get(cell.date) ?? 0;
            const isToday = cell.date === today;
            return (
              <div key={cell.date} role="cell" className="flex w-full justify-center">
                {workoutId ? (
                  <Link
                    href={`/workout/${workoutId}`}
                    aria-label={`${formatDateLabel(cell.date)}, ${count > 1 ? `${count} workouts` : "trained"}`}
                    aria-current={isToday ? "date" : undefined}
                    className={cn(
                      DAY_CLASS,
                      "bg-foreground font-semibold text-background transition-opacity hover:opacity-90 focus-visible:ring-2 focus-visible:ring-ring",
                      isToday && TODAY_DOT,
                    )}
                  >
                    {cell.day}
                  </Link>
                ) : (
                  <span
                    aria-current={isToday ? "date" : undefined}
                    className={cn(
                      DAY_CLASS,
                      isToday
                        ? cn("bg-field font-semibold text-foreground", TODAY_DOT)
                        : "text-muted-foreground",
                    )}
                  >
                    {cell.day}
                  </span>
                )}
              </div>
            );
          })}
        </div>
      ))}
    </div>
  );
}
