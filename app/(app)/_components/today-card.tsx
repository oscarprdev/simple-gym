import Link from "next/link";
import { ArrowRight, Check, ListChecks } from "lucide-react";
import { BentoCard, BentoLabel } from "@/components/ui/bento";
import { buttonVariants } from "@/components/ui/button";
import { ProgressBar } from "@/components/ui/progress-bar";
import { t, tn } from "@/lib/texts";
import type { HomeCardData } from "../_queries";
import { getDefaultDayId, getTodayCardState } from "../_utils";
import { ChangeWorkout } from "./change-workout";
import { FreeWorkoutForm } from "./free-workout-form";
import { StartDayForm } from "./start-day-form";
import { START_FORM_LAYOUT } from "./today-card-layout";

/** The single "today" session card: start, continue or review, depending on today's workouts. */
export function TodayCard({ data }: { data: HomeCardData }) {
  const { days, todays, lastDayId } = data;
  const state = getTodayCardState(todays);

  if (days.length === 0 && state.kind === "none") {
    return (
      <BentoCard as="section" aria-labelledby="today-heading" size="tall">
        <div className="flex flex-col gap-3">
          <BentoLabel id="today-heading">{t("home.today")}</BentoLabel>
          <ListChecks className="size-5 text-muted-foreground" aria-hidden />
          <p className="text-base text-pretty text-muted-foreground">
            {t("home.noDays")}
          </p>
        </div>
        <div className={START_FORM_LAYOUT}>
          <Link href="/routine" className={buttonVariants()}>
            {t("home.planRoutine")}
          </Link>
          <FreeWorkoutForm />
        </div>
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
        <BentoLabel id="today-heading">{t("home.today")}</BentoLabel>
        <div className={START_FORM_LAYOUT}>
          <StartDayForm days={days} defaultDayId={defaultDayId} />
          <FreeWorkoutForm />
        </div>
      </BentoCard>
    );
  }

  const { workout } = state;

  if (state.kind === "in-progress") {
    const total = workout.templateCount;
    const others = days.filter((day) => day.id !== workout.dayId);
    return (
      <BentoCard as="section" aria-labelledby="today-heading">
        <BentoLabel id="today-heading">{t("home.today")}</BentoLabel>
        <div className="flex flex-col gap-3">
          <h3 className="truncate text-3xl font-semibold">{workout.dayName}</h3>
          {total > 0 ? (
            <div className="flex flex-col gap-2">
              <p className="text-sm text-muted-foreground tabular-nums">
                {tn("home.exercisesDone", total, { completed: workout.completedCount })}
              </p>
              <ProgressBar
                percent={Math.min(100, (workout.completedCount / total) * 100)}
              />
            </div>
          ) : null}
        </div>
        <div className="flex flex-col gap-3">
          <Link href={`/workout/${workout.id}`} className={buttonVariants()}>
            {t("home.continueWorkout")}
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
      <BentoLabel id="today-heading">{t("home.today")}</BentoLabel>
      <div className="flex flex-col gap-3">
        <p className="flex items-center gap-2 text-sm font-medium text-muted-foreground">
          <Check className="size-5" aria-hidden />
          {t("home.completed")}
        </p>
        <h3 className="truncate text-3xl font-semibold">{workout.dayName}</h3>
        <p className="text-sm text-muted-foreground tabular-nums">
          {t("common.setsAndExercises", {
            sets: tn("units.set", workout.sets),
            exercises: tn("units.exercise", workout.completedCount),
          })}
        </p>
      </div>
      <Link
        href={`/workout/${workout.id}`}
        className={buttonVariants({ variant: "secondary" })}
      >
        {t("home.viewWorkout")}
        <ArrowRight aria-hidden />
      </Link>
      <div className="flex flex-col gap-3">
        <p className="text-sm font-medium text-muted-foreground">
          {t("home.trainAgain")}
        </p>
        {defaultDayId ? (
          <StartDayForm
            days={options}
            defaultDayId={defaultDayId}
            variant="secondary"
          />
        ) : null}
        <FreeWorkoutForm />
      </div>
    </BentoCard>
  );
}
