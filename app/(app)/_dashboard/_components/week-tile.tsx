import { BentoCard } from "@/components/ui/bento";
import { formatDayMonth } from "@/lib/date";
import { t, tn } from "@/lib/texts";
import type { DashboardData } from "../_queries";
import { TileLabel } from "./tile-label";
import { SPLIT_ROW, TILE_BODY, TILE_DETAIL_TEXT, TILE_HEADER } from "./tile-layout";

/**
 * Last workout date and how many days have passed since then.
 */
export function WeekTile({ week }: { week: DashboardData["week"] }) {
  const { lastDate, sessions, plannedSessions } = week;

  if (!lastDate) {
    return (
      <BentoCard as="section" aria-labelledby="week-label">
        <div className={TILE_HEADER}>
          <TileLabel id="week-label">{t("dashboard.week.label")}</TileLabel>
        </div>
        <div className={TILE_BODY}>
          <p className="text-sm text-muted-foreground">{t("dashboard.week.noWorkouts")}</p>
        </div>
      </BentoCard>
    );
  }

  const lastDateObj = new Date(`${lastDate}T00:00:00Z`);
  const todayObj = new Date();
  const daysElapsed = Math.floor((todayObj.getTime() - lastDateObj.getTime()) / (1000 * 60 * 60 * 24));

  return (
    <BentoCard as="section" aria-labelledby="week-label">
      <div className={SPLIT_ROW}>
        <TileLabel id="week-label">{t("dashboard.week.label")}</TileLabel>
        <p className="text-sm text-muted-foreground tabular-nums">{plannedSessions > 0 ? `${sessions}/${plannedSessions}` : String(sessions)}</p>
      </div>

      <div className={TILE_BODY}>
        <p className="text-base font-medium">{formatDayMonth(lastDate)}</p>
        <p className={`${TILE_DETAIL_TEXT} text-muted-foreground`}>
          {daysElapsed === 0
            ? t("dashboard.week.today")
            : tn("dashboard.week.daysAgo", daysElapsed)}
        </p>
      </div>
    </BentoCard>
  );
}
