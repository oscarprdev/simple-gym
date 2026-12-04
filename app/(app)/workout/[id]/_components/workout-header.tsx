import { CalendarDays } from "lucide-react";
import { Progress } from "@base-ui/react/progress";
import { PROGRESS_TRACK } from "@/components/ui/control-sizes";
import { formatDateLabel } from "@/lib/date";
import { WorkoutMenu } from "./workout-menu";
import {
  HEADER_DATE_TEXT,
  HEADER_ROW,
  HEADER_TEXT,
  PROGRESS_LABEL_TEXT,
  PROGRESS_ROOT,
  WORKOUT_HEADER_LAYOUT,
} from "./workout-layout";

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
    <header className={WORKOUT_HEADER_LAYOUT}>
      <div className={HEADER_ROW}>
        <div className={HEADER_TEXT}>
          <p className={`${HEADER_DATE_TEXT} text-muted-foreground tabular-nums`}>
            <CalendarDays className="size-5" aria-hidden />
            {formatDateLabel(date)}
          </p>
          <h1 className="text-3xl font-semibold text-balance">{dayName}</h1>
        </div>
        <WorkoutMenu />
      </div>
      {total > 0 ? (
        <Progress.Root value={done} max={total} className={PROGRESS_ROOT}>
          <Progress.Label className={`${PROGRESS_LABEL_TEXT} text-muted-foreground tabular-nums`}>
            {done}/{total} done
          </Progress.Label>
          <Progress.Track className={`${PROGRESS_TRACK} overflow-hidden bg-field`}>
            <Progress.Indicator className="h-full rounded-full bg-primary" />
          </Progress.Track>
        </Progress.Root>
      ) : null}
    </header>
  );
}
