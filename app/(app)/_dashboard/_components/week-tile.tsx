import { BentoCard } from "@/components/ui/bento";
import { formatDayMonth } from "@/lib/date";
import { t, tn } from "@/lib/texts";
import type { DashboardData } from "../_queries";
import { TileLabel } from "./tile-label";
import {
  ROW_PRIMARY_TEXT,
  TILE_BODY,
  TILE_DETAIL_TEXT,
  TILE_HEADER,
} from "./tile-layout";

/**
 * Date of the last workout and how many days have passed since then.
 */
export function WeekTile({ week }: { week: DashboardData["week"] }) {
  const { lastDate, daysSince } = week;

  if (!lastDate) {
    return (
      <BentoCard as="section" size="compact" aria-labelledby="week-label">
        <div className={TILE_HEADER}>
          <TileLabel id="week-label">{t("dashboard.week.label")}</TileLabel>
        </div>
        <div className={TILE_BODY}>
          <p className={`${TILE_DETAIL_TEXT} text-muted-foreground`}>{t("dashboard.week.noWorkouts")}</p>
        </div>
      </BentoCard>
    );
  }

  return (
    <BentoCard as="section" size="compact" aria-labelledby="week-label">
      <div className={TILE_HEADER}>
        <TileLabel id="week-label">{t("dashboard.week.label")}</TileLabel>
      </div>

      <div className={TILE_BODY}>
        <p className={ROW_PRIMARY_TEXT}>{formatDayMonth(lastDate)}</p>
        <p className={`${TILE_DETAIL_TEXT} text-muted-foreground`}>
          {daysSince === 0
            ? t("dashboard.week.today")
            : tn("dashboard.week.daysAgo", daysSince)}
        </p>
      </div>
    </BentoCard>
  );
}
