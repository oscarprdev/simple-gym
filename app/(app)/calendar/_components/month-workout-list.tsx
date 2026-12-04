import Link from "next/link";
import { formatDateLabel } from "@/lib/date";
import type { MonthWorkout } from "../_types";

export function MonthWorkoutList({ workouts }: { workouts: MonthWorkout[] }) {
  if (workouts.length === 0) {
    return <p className="text-sm text-muted-foreground">No workouts this month</p>;
  }

  return (
    <ul className="flex flex-col gap-2">
      {workouts.map((workout) => (
        <li key={workout.id}>
          <Link
            href={`/workout/${workout.id}`}
            className="flex items-center justify-between gap-4 rounded-card bg-card px-6 py-4 outline-none transition-colors hover:bg-field focus-visible:ring-2 focus-visible:ring-ring"
          >
            <div className="flex min-w-0 flex-col gap-1">
              <span className="truncate text-lg font-semibold">{workout.dayName}</span>
              <span className="text-sm text-muted-foreground">
                {formatDateLabel(workout.date)}
              </span>
            </div>
            <span className="shrink-0 text-sm text-muted-foreground tabular-nums">
              {workout.setCount === 1 ? "1 set" : `${workout.setCount} sets`}
            </span>
          </Link>
        </li>
      ))}
    </ul>
  );
}
