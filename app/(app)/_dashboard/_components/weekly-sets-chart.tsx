import { BentoCard } from "@/components/ui/bento";
import { formatDayMonth } from "@/lib/date";
import type { WeekBucket } from "@/lib/stats";
import { t, tn } from "@/lib/texts";
import { TileLabel } from "./tile-label";
import {
  CHART_AXIS_TEXT,
  CHART_BAR_AREA,
  CHART_COLUMN,
  CHART_GRID,
  HEADER_NOTE_TEXT,
  SPLIT_ROW,
} from "./tile-layout";

const MIN_BAR_PERCENT = 3;

/**
 * Sets per week for the last 8 weeks, current week highlighted. The note shows
 * the average of complete weeks (this week is already in the week tile).
 */
export function WeeklySetsChart({
  weeks,
  average,
}: {
  weeks: WeekBucket[];
  average: number | null;
}) {
  const max = Math.max(...weeks.map((week) => week.sets), 0);
  const current = weeks.at(-1);

  return (
    <BentoCard as="section" aria-labelledby="chart-label" size="compact">
      <div className={SPLIT_ROW}>
        <TileLabel id="chart-label">{t("dashboard.weeklySets.label")}</TileLabel>
        <p className={`${HEADER_NOTE_TEXT} text-muted-foreground tabular-nums`}>
          {average === null
            ? tn("dashboard.weeklySets.thisWeek", current?.sets ?? 0)
            : t("dashboard.weeklySets.average", { count: average })}
        </p>
      </div>

      {/* Bars are decorative; the table below carries the data for assistive tech. */}
      <div aria-hidden className={CHART_GRID}>
        {weeks.map((week, index) => {
          const isCurrent = index === weeks.length - 1;
          const height = max === 0 ? 0 : Math.max(MIN_BAR_PERCENT, (week.sets / max) * 100);
          return (
            <div key={week.weekStart} className={CHART_COLUMN}>
              <div className={CHART_BAR_AREA}>
                <div
                  className={
                    isCurrent
                      ? "animate-grow-y w-full origin-bottom rounded-md bg-foreground"
                      : "animate-grow-y w-full origin-bottom rounded-md bg-foreground/40"
                  }
                  // Height is static layout; the bar grows from the baseline with scaleY.
                  style={{ height: `${height}%`, animationDelay: `${index * 30}ms` }}
                />
              </div>
              <span
                className={
                  isCurrent
                    ? `${CHART_AXIS_TEXT} font-medium whitespace-nowrap text-foreground`
                    : `${CHART_AXIS_TEXT} whitespace-nowrap text-muted-foreground`
                }
              >
                {formatDayMonth(week.weekStart)}
              </span>
            </div>
          );
        })}
      </div>

      <table className="sr-only">
        <caption>{t("dashboard.weeklySets.caption", { weeks: weeks.length })}</caption>
        <thead>
          <tr>
            <th scope="col">{t("dashboard.weeklySets.weekStarting")}</th>
            <th scope="col">{t("dashboard.weeklySets.sets")}</th>
            <th scope="col">{t("dashboard.weeklySets.sessions")}</th>
          </tr>
        </thead>
        <tbody>
          {weeks.map((week) => (
            <tr key={week.weekStart}>
              <th scope="row">{formatDayMonth(week.weekStart)}</th>
              <td>{week.sets}</td>
              <td>{week.sessions}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </BentoCard>
  );
}
