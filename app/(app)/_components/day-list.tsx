import Link from "next/link";
import { ArrowRight, ListChecks } from "lucide-react";
import { Bento, BentoCard } from "@/components/ui/bento";
import { buttonVariants } from "@/components/ui/button";
import type { HomeDay } from "../_queries";
import { StartWorkoutButton } from "./start-workout-button";

export function DayList({ days }: { days: HomeDay[] }) {
  if (days.length === 0) {
    return (
      <Bento>
        <BentoCard as="section" size="tall">
          <div className="flex flex-col gap-3">
            <ListChecks className="size-5 text-muted-foreground" aria-hidden />
            <p className="text-base text-pretty text-muted-foreground">
              No training days yet.
            </p>
          </div>
          <Link href="/routine" className={buttonVariants()}>
            Plan your routine
          </Link>
        </BentoCard>
      </Bento>
    );
  }

  return (
    <Bento as="ul">
      {days.map((day) => (
        <BentoCard as="li" key={day.id} span="stack" size="tall">
          <div className="flex flex-col gap-1">
            <h2 className="truncate text-xl font-semibold">{day.name}</h2>
            <p className="text-sm text-muted-foreground tabular-nums">
              {day.exerciseCount === 1
                ? "1 exercise"
                : `${day.exerciseCount} exercises`}
            </p>
          </div>
          {day.workoutId ? (
            <Link
              href={`/workout/${day.workoutId}`}
              className={buttonVariants({ variant: "secondary" })}
            >
              Continue workout
              <ArrowRight aria-hidden />
            </Link>
          ) : (
            <StartWorkoutButton dayId={day.id} />
          )}
        </BentoCard>
      ))}
    </Bento>
  );
}
