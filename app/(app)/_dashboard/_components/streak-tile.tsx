import { Flame } from "lucide-react";
import { BentoCard } from "@/components/ui/bento";
import { t, tn } from "@/lib/texts";
import type { DashboardData } from "../_queries";
import { TileLabel } from "./tile-label";
import { STAT_VALUE_TEXT, TILE_BODY, TILE_DETAIL_TEXT, TILE_HEADER } from "./tile-layout";

export function StreakTile({ streak }: { streak: DashboardData["streak"] }) {
  return (
    <BentoCard as="section" span="half" size="compact" aria-labelledby="streak-label">
      <div className={TILE_HEADER}>
        <TileLabel id="streak-label">{t("dashboard.streak.label")}</TileLabel>
        <Flame className="size-5 text-muted-foreground" aria-hidden />
      </div>
      <div className={TILE_BODY}>
        <p className={`${STAT_VALUE_TEXT} tabular-nums`}>
          {streak.current}
          <span className="ml-1 text-base font-medium text-muted-foreground">
            {tn("dashboard.streak.unit", streak.current)}
          </span>
        </p>
        <p className={`${TILE_DETAIL_TEXT} text-muted-foreground tabular-nums`}>
          {streak.best === 0 ? t("dashboard.streak.start") : tn("dashboard.streak.best", streak.best)}
        </p>
      </div>
    </BentoCard>
  );
}
