import { CalendarDays } from "lucide-react";
import { formatDateLabel } from "@/lib/date";
import { t } from "@/lib/texts";
import { WorkoutMenu } from "./workout-menu";
import {
  HEADER_DATE_TEXT,
  HEADER_ROW,
  HEADER_STATUS_TEXT,
  HEADER_TEXT,
  WORKOUT_HEADER_LAYOUT,
} from "./workout-layout";

/** Sticky header: day, date, completed count and the overflow menu. */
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
    <header className={WORKOUT_HEADER_LAYOUT}>
      <div className={HEADER_ROW}>
        <div className={HEADER_TEXT}>
          <p className={`${HEADER_DATE_TEXT} text-muted-foreground tabular-nums`}>
            <CalendarDays className="size-5" aria-hidden />
            {formatDateLabel(date)}
          </p>
          <h1 className="text-3xl font-semibold text-balance wrap-break-word">{dayName}</h1>
        </div>
        <WorkoutMenu />
      </div>
      {total > 0 ? (
        <p className={`${HEADER_STATUS_TEXT} text-muted-foreground tabular-nums`}>
          {t("workout.header.completed", { done, total })}
        </p>
      ) : null}
    </header>
  );
}
