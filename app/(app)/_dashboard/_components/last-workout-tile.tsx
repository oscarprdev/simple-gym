import Link from "next/link";
import { ChevronRight, Dumbbell } from "lucide-react";
import { BentoCard, bentoCardVariants } from "@/components/ui/bento";
import { formatDateLabel } from "@/lib/date";
import { t, tn } from "@/lib/texts";
import type { LastWorkout } from "../_queries";
import { TileLabel } from "./tile-label";
import { TILE_BODY, TILE_DETAIL_TEXT, TILE_HEADER, TILE_TITLE_TEXT } from "./tile-layout";

export function LastWorkoutTile({ workout }: { workout: LastWorkout | null }) {
  if (!workout) {
    return (
      <BentoCard as="section" span="half" size="compact" aria-labelledby="last-label">
        <div className={TILE_HEADER}>
          <TileLabel id="last-label">{t("dashboard.lastWorkout.label")}</TileLabel>
          <Dumbbell className="size-5 text-muted-foreground" aria-hidden />
        </div>
        <p className="text-sm text-pretty text-muted-foreground">
          {t("dashboard.lastWorkout.empty")}
        </p>
      </BentoCard>
    );
  }

  return (
    <Link
      href={`/workout/${workout.id}`}
      aria-labelledby="last-label last-name"
      className={bentoCardVariants({ span: "half", size: "compact", interactive: true })}
    >
      <div className={TILE_HEADER}>
        <TileLabel id="last-label">{t("dashboard.lastWorkout.label")}</TileLabel>
        <ChevronRight className="size-5 text-muted-foreground" aria-hidden />
      </div>
      <div className={`min-w-0 ${TILE_BODY}`}>
        <p id="last-name" className={`truncate ${TILE_TITLE_TEXT}`}>
          {workout.dayName}
        </p>
        <p className={`${TILE_DETAIL_TEXT} text-muted-foreground`}>{formatDateLabel(workout.date)}</p>
        <p className={`${TILE_DETAIL_TEXT} text-muted-foreground tabular-nums`}>
          {t("common.setsAndExercises", {
            sets: tn("units.set", workout.sets),
            exercises: tn("units.exerciseDone", workout.exercises),
          })}
        </p>
      </div>
    </Link>
  );
}
