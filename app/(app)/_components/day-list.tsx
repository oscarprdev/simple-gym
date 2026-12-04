import Link from "next/link";
import { Card } from "@/components/ui/card";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import type { HomeDay } from "../_queries";
import { StartWorkoutButton } from "./start-workout-button";

export function DayList({ days }: { days: HomeDay[] }) {
  if (days.length === 0) {
    return (
      <Link
        href="/routine"
        className="text-sm text-muted-foreground transition-colors hover:text-foreground"
      >
        Plan your routine
      </Link>
    );
  }

  return (
    <ul className="flex flex-col gap-4">
      {days.map((day) => (
        <li key={day.id}>
          <Card className="gap-6 p-6">
            <div className="flex flex-col gap-1">
              <h2 className="truncate text-2xl font-semibold">{day.name}</h2>
              <p className="text-sm text-muted-foreground tabular-nums">
                {day.exerciseCount === 1
                  ? "1 exercise"
                  : `${day.exerciseCount} exercises`}
              </p>
            </div>
            {day.workoutId ? (
              <Link
                href={`/workout/${day.workoutId}`}
                className={cn(buttonVariants({ variant: "secondary" }))}
              >
                Continue workout
              </Link>
            ) : (
              <StartWorkoutButton dayId={day.id} />
            )}
          </Card>
        </li>
      ))}
    </ul>
  );
}
