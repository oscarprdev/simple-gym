import { t } from "@/lib/texts";
import Link from "next/link";
import { formatDateLabel } from "@/lib/date";
import { formatMonthLabel, type CalendarWeek } from "@/lib/calendar";
import { cn } from "@/lib/utils";
import type { MonthWorkout } from "../_types";
import { DAY_CELL_BOX, GRID_LAYOUT, GRID_ROW } from "./calendar-layout";

const WEEKDAYS = ["mon", "tue", "wed", "thu", "fri", "sat", "sun"] as const;
// Today is a subtle filled circle; when it is also trained the solid circle gets a dot beneath.
const TODAY_DOT =
  "after:absolute after:bottom-1.5 after:size-1 after:rounded-full after:bg-current";
const DAY_CLASS = `relative flex ${DAY_CELL_BOX} items-center justify-center rounded-full text-sm tabular-nums outline-none`;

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
    if (!firstByDate.has(workout.date))
      firstByDate.set(workout.date, workout.id);
    countByDate.set(workout.date, (countByDate.get(workout.date) ?? 0) + 1);
  }

  return (
    <div
      role="table"
      aria-label={formatMonthLabel(month)}
      className={GRID_LAYOUT}
    >
      <WeekdayRow />
      {weeks.map((week, index) => (
        <div
          key={index}
          role="row"
          className={GRID_ROW}
        >
          {week.map((cell, slot) => {
            if (!cell)
              return (
                <div
                  key={slot}
                  aria-hidden
                  className={DAY_CELL_BOX}
                />
              );
            const workoutId = firstByDate.get(cell.date);
            const count = countByDate.get(cell.date) ?? 0;
            const isToday = cell.date === today;
            return (
              <div
                key={cell.date}
                role="cell"
                className="flex w-full justify-center"
              >
                {workoutId ? (
                  <Link
                    href={`/workout/${workoutId}`}
                    aria-label={
                      count > 1
                        ? t("calendar.dayWorkouts", { date: formatDateLabel(cell.date), count })
                        : t("calendar.dayTrained", { date: formatDateLabel(cell.date) })
                    }
                    aria-current={isToday ? "date" : undefined}
                    className={cn(
                      DAY_CLASS,
                      "bg-foreground font-semibold text-background transition-[opacity,scale] duration-(--motion-press) hover:opacity-90 active:scale-95 focus-visible:ring-2 focus-visible:ring-ring",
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
                        ? "bg-field font-semibold text-foreground"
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

/** Weekday header row; static, so the skeleton renders it as is. */
export function WeekdayRow() {
  return (
    <div role="row" className={GRID_ROW}>
      {WEEKDAYS.map((weekday) => (
        <div
          key={weekday}
          role="columnheader"
          className="flex h-8 items-center text-xs font-medium text-muted-foreground"
        >
          {t(`calendar.weekdays.${weekday}`)}
        </div>
      ))}
    </div>
  );
}

/** Legend under the grid; swatches reuse the cell visuals. */
export function MonthLegend() {
  return (
    <p className="flex items-center justify-center gap-4 pt-2 text-xs text-muted-foreground">
      <span className="flex items-center gap-1.5">
        <span aria-hidden className="size-3 rounded-full bg-foreground" />
        {t("calendar.legend.trained")}
      </span>
      <span className="flex items-center gap-1.5">
        <span aria-hidden className="size-3 rounded-full bg-field" />
        {t("calendar.legend.today")}
      </span>
    </p>
  );
}
