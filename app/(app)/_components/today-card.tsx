import Link from "next/link";
import { ArrowRight, Check, ListChecks } from "lucide-react";
import { BentoCard, BentoLabel } from "@/components/ui/bento";
import { buttonVariants } from "@/components/ui/button";
import { ProgressBar } from "@/components/ui/progress-bar";
import { formatNumber, pluralize } from "@/lib/format";
import type { HomeCardData } from "../_queries";
import { getDefaultDayId, getTodayCardState } from "../_utils";
import { ChangeWorkout } from "./change-workout";
import { StartDayForm } from "./start-day-form";

/** The single "today" session card: start, continue or review, depending on today's workouts. */
export function TodayCard({ data }: { data: HomeCardData }) {
  const { days, todays, lastDayId } = data;
  const state = getTodayCardState(todays);

  if (days.length === 0 && state.kind === "none") {
    return (
      <BentoCard as="section" aria-labelledby="today-heading" size="tall">
        <div className="flex flex-col gap-3">
          <BentoLabel id="today-heading">Today</BentoLabel>
          <ListChecks className="size-5 text-muted-foreground" aria-hidden />
          <p className="text-base text-pretty text-muted-foreground">
            No training days yet.
          </p>
        </div>
        <Link href="/routine" className={buttonVariants()}>
          Plan your routine
        </Link>
      </BentoCard>
    );
  }

  if (state.kind === "none") {
    const defaultDayId =
      getDefaultDayId(
        days.map((day) => day.id),
        lastDayId,
      ) ?? days[0].id;
    return (
      <BentoCard as="section" aria-labelledby="today-heading">
        <BentoLabel id="today-heading">Today</BentoLabel>
        <StartDayForm days={days} defaultDayId={defaultDayId} />
      </BentoCard>
    );
  }

  const { workout } = state;

  if (state.kind === "in-progress") {
    const total = workout.templateCount;
    const others = days.filter((day) => day.id !== workout.dayId);
    return (
      <BentoCard as="section" aria-labelledby="today-heading">
        <BentoLabel id="today-heading">Today</BentoLabel>
        <div className="flex flex-col gap-3">
          <h3 className="truncate text-3xl font-semibold">{workout.dayName}</h3>
          {total > 0 ? (
            <div className="flex flex-col gap-2">
              <p className="text-sm text-muted-foreground tabular-nums">
                {workout.completedCount}/{total} exercises done
              </p>
              <ProgressBar
                percent={Math.min(100, (workout.completedCount / total) * 100)}
              />
            </div>
          ) : null}
        </div>
        <div className="flex flex-col gap-3">
          <Link href={`/workout/${workout.id}`} className={buttonVariants()}>
            Continue workout
            <ArrowRight aria-hidden />
          </Link>
          {others.length > 0 ? (
            <ChangeWorkout
              days={others}
              currentName={workout.dayName}
              sets={workout.sets}
            />
          ) : null}
        </div>
      </BentoCard>
    );
  }

  const options = days.filter((day) => day.id !== workout.dayId);
  const rotation = getDefaultDayId(
    days.map((day) => day.id),
    lastDayId,
  );
  const defaultDayId =
    options.find((day) => day.id === rotation)?.id ?? options[0]?.id;
  return (
    <BentoCard as="section" aria-labelledby="today-heading">
      <BentoLabel id="today-heading">Today</BentoLabel>
      <div className="flex flex-col gap-3">
        <p className="flex items-center gap-2 text-sm font-medium text-muted-foreground">
          <Check className="size-5" aria-hidden />
          Completed
        </p>
        <h3 className="truncate text-3xl font-semibold">{workout.dayName}</h3>
        <p className="text-sm text-muted-foreground tabular-nums">
          {pluralize(workout.sets, "set")} · {formatNumber(workout.volume)} kg
        </p>
      </div>
      <Link
        href={`/workout/${workout.id}`}
        className={buttonVariants({ variant: "secondary" })}
      >
        View workout
        <ArrowRight aria-hidden />
      </Link>
      {defaultDayId ? (
        <div className="flex flex-col gap-3">
          <p className="text-sm font-medium text-muted-foreground">
            Train another day
          </p>
          <StartDayForm
            days={options}
            defaultDayId={defaultDayId}
            variant="secondary"
          />
        </div>
      ) : null}
    </BentoCard>
  );
}
