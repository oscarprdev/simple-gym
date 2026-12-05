import { ROW_HOVER, ROW_META_HOVER } from "@/components/ui/row-hover";
import { staggerStyle } from "@/lib/stagger";
import { t, tn } from "@/lib/texts";
import Link from "next/link";
import { ChevronRight, Dumbbell } from "lucide-react";
import { BentoCard, BentoLabel } from "@/components/ui/bento";
import { formatDateLabel } from "@/lib/date";
import type { MonthWorkout } from "../_types";
import {
  WORKOUT_LABEL_PADDING,
  WORKOUT_LIST,
  WORKOUT_META_TEXT,
  WORKOUT_NAME_TEXT,
  WORKOUT_ROW_LAYOUT,
  WORKOUT_TEXT_STACK,
  WORKOUT_TRAILING,
} from "./calendar-layout";

export function MonthWorkoutList({ workouts }: { workouts: MonthWorkout[] }) {
  return (
    <BentoCard as="section" span="stack" size="compact">
      <BentoLabel className={WORKOUT_LABEL_PADDING}>{t("calendar.workouts")}</BentoLabel>
      {workouts.length === 0 ? (
        <p className="flex items-center gap-2 px-2 pb-2 text-sm text-muted-foreground">
          <Dumbbell className="size-5" aria-hidden />
          {t("calendar.empty")}
        </p>
      ) : (
        <ul className={WORKOUT_LIST}>
          {workouts.map((workout, index) => (
            <li key={workout.id} style={staggerStyle(index)} className="animate-list-item">
              <Link
                href={`/workout/${workout.id}`}
                className={`group/row ${WORKOUT_ROW_LAYOUT} ${ROW_HOVER} rounded-xl outline-none transition-[background-color,color,scale] duration-(--motion-press) hover:bg-field active:scale-[0.99] focus-visible:ring-2 focus-visible:ring-ring`}
              >
                <div className={WORKOUT_TEXT_STACK}>
                  <span className={`truncate ${WORKOUT_NAME_TEXT}`}>{workout.dayName}</span>
                  <span className={`${WORKOUT_META_TEXT} text-muted-foreground ${ROW_META_HOVER}`}>
                    {formatDateLabel(workout.date)}
                  </span>
                </div>
                <span className={`${WORKOUT_TRAILING} text-sm text-muted-foreground tabular-nums`}>
                  {tn("units.set", workout.setCount)}
                  <ChevronRight className="size-5" aria-hidden />
                </span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </BentoCard>
  );
}
