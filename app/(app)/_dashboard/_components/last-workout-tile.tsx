import Link from "next/link";
import { ChevronRight, Dumbbell } from "lucide-react";
import { BentoCard, bentoCardVariants } from "@/components/ui/bento";
import { formatDateLabel } from "@/lib/date";
import { formatNumber, pluralize } from "@/lib/format";
import type { LastWorkout } from "../_queries";
import { TileLabel } from "./tile-label";

export function LastWorkoutTile({ workout }: { workout: LastWorkout | null }) {
  if (!workout) {
    return (
      <BentoCard as="section" span="half" size="compact" aria-labelledby="last-label">
        <div className="flex items-center justify-between">
          <TileLabel id="last-label">Last workout</TileLabel>
          <Dumbbell className="size-5 text-muted-foreground" aria-hidden />
        </div>
        <p className="text-sm text-pretty text-muted-foreground">
          Nothing logged yet. Start a session above.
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
      <div className="flex items-center justify-between">
        <TileLabel id="last-label">Last workout</TileLabel>
        <ChevronRight className="size-5 text-muted-foreground" aria-hidden />
      </div>
      <div className="flex min-w-0 flex-col gap-1">
        <p id="last-name" className="truncate text-xl font-semibold">
          {workout.dayName}
        </p>
        <p className="text-sm text-muted-foreground">{formatDateLabel(workout.date)}</p>
        <p className="text-sm text-muted-foreground tabular-nums">
          {pluralize(workout.sets, "set")} · {formatNumber(workout.volume)} kg
        </p>
      </div>
    </Link>
  );
}
