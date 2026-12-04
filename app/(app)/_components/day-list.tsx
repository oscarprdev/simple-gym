import Link from "next/link";
import { ArrowRight, ListChecks } from "lucide-react";
import { Bento, BentoCard, BentoLabel } from "@/components/ui/bento";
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

  const todays = days.filter((day) => day.workoutId);
  const others = days.filter((day) => !day.workoutId);

  if (todays.length === 0) {
    return (
      <section aria-labelledby="pick-session" className="flex flex-col gap-3">
        <BentoLabel id="pick-session">Pick today&apos;s session</BentoLabel>
        <Bento as="ul">
          {days.map((day) => (
            <DayTile key={day.id} day={day} />
          ))}
        </Bento>
      </section>
    );
  }

  return (
    <>
      <section aria-labelledby="today-heading" className="flex flex-col gap-3">
        <BentoLabel id="today-heading">Today</BentoLabel>
        <Bento as="ul">
          {todays.map((day) => (
            <DayTile key={day.id} day={day} featured />
          ))}
        </Bento>
      </section>
      {others.length > 0 ? (
        <section aria-labelledby="other-days" className="flex flex-col gap-3">
          <BentoLabel id="other-days">Other days</BentoLabel>
          <Bento as="ul">
            {others.map((day) => (
              <DayTile key={day.id} day={day} quiet />
            ))}
          </Bento>
        </section>
      ) : null}
    </>
  );
}

/** One day tile. `featured` leads the page (today's workout); `quiet` is a secondary option. */
function DayTile({
  day,
  featured = false,
  quiet = false,
}: {
  day: HomeDay;
  featured?: boolean;
  quiet?: boolean;
}) {
  return (
    <BentoCard
      as="li"
      span="stack"
      size={quiet ? "compact" : "tall"}
      className={featured ? "py-6" : undefined}
    >
      <div className="flex flex-col gap-1">
        <h3
          className={
            featured
              ? "truncate text-3xl font-semibold"
              : "truncate text-xl font-semibold"
          }
        >
          {day.name}
        </h3>
        <p className="text-sm text-muted-foreground tabular-nums">
          {day.exerciseCount === 1
            ? "1 exercise"
            : `${day.exerciseCount} exercises`}
        </p>
      </div>
      {day.workoutId ? (
        <Link
          href={`/workout/${day.workoutId}`}
          className={buttonVariants({
            variant: featured ? "default" : "secondary",
          })}
        >
          Continue workout
          <ArrowRight aria-hidden />
        </Link>
      ) : (
        <StartWorkoutButton
          dayId={day.id}
          variant={quiet ? "secondary" : "default"}
        />
      )}
    </BentoCard>
  );
}
