import Link from "next/link";
import { ChevronRight, Dumbbell } from "lucide-react";
import { BentoCard, BentoLabel } from "@/components/ui/bento";
import { formatDateLabel } from "@/lib/date";
import type { MonthWorkout } from "../_types";

export function MonthWorkoutList({ workouts }: { workouts: MonthWorkout[] }) {
  return (
    <BentoCard as="section" span="stack" size="compact">
      <BentoLabel className="px-2 pt-2">Workouts</BentoLabel>
      {workouts.length === 0 ? (
        <p className="flex items-center gap-2 px-2 pb-2 text-sm text-muted-foreground">
          <Dumbbell className="size-5" aria-hidden />
          No workouts this month
        </p>
      ) : (
        <ul className="flex flex-col">
          {workouts.map((workout) => (
            <li key={workout.id}>
              <Link
                href={`/workout/${workout.id}`}
                className="flex min-h-14 items-center justify-between gap-3 rounded-xl px-2 py-2 outline-none transition-[background-color,scale] duration-(--motion-press) hover:bg-field active:scale-[0.99] focus-visible:ring-2 focus-visible:ring-ring"
              >
                <div className="flex min-w-0 flex-col">
                  <span className="truncate text-base font-semibold">{workout.dayName}</span>
                  <span className="text-sm text-muted-foreground">
                    {formatDateLabel(workout.date)}
                  </span>
                </div>
                <span className="flex shrink-0 items-center gap-1 text-sm text-muted-foreground tabular-nums">
                  {workout.setCount === 1 ? "1 set" : `${workout.setCount} sets`}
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
