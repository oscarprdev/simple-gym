import { Flame } from "lucide-react";
import { BentoCard } from "@/components/ui/bento";
import { pluralize } from "@/lib/format";
import type { DashboardData } from "../_queries";
import { TileLabel } from "./tile-label";

export function StreakTile({ streak }: { streak: DashboardData["streak"] }) {
  return (
    <BentoCard as="section" span="half" size="compact" aria-labelledby="streak-label">
      <div className="flex items-center justify-between">
        <TileLabel id="streak-label">Streak</TileLabel>
        <Flame className="size-5 text-muted-foreground" aria-hidden />
      </div>
      <div className="flex flex-col gap-1">
        <p className="text-3xl leading-none font-semibold tabular-nums">
          {streak.current}
          <span className="ml-1 text-base font-medium text-muted-foreground">
            {streak.current === 1 ? "week" : "weeks"}
          </span>
        </p>
        <p className="text-sm text-muted-foreground tabular-nums">
          {streak.best === 0 ? "Train to start one" : `Best: ${pluralize(streak.best, "week")}`}
        </p>
      </div>
    </BentoCard>
  );
}
