import { BentoCard } from "@/components/ui/bento";
import { formatDayMonth } from "@/lib/date";
import { formatNumber } from "@/lib/format";
import type { WeekBucket } from "@/lib/stats";
import { TileLabel } from "./tile-label";

const MIN_BAR_PERCENT = 3;

export function VolumeChart({ weeks }: { weeks: WeekBucket[] }) {
  const max = Math.max(...weeks.map((week) => week.volume), 0);
  const current = weeks.at(-1);

  return (
    <BentoCard as="section" aria-labelledby="chart-label" size="compact">
      <div className="flex items-baseline justify-between gap-3">
        <TileLabel id="chart-label">Weekly volume</TileLabel>
        <p className="text-sm text-muted-foreground tabular-nums">
          {formatNumber(current?.volume ?? 0)} kg this week
        </p>
      </div>

      {/* Bars are decorative; the table below carries the data for assistive tech. */}
      <div aria-hidden className="grid grid-cols-8 gap-1.5">
        {weeks.map((week, index) => {
          const isCurrent = index === weeks.length - 1;
          const height = max === 0 ? 0 : Math.max(MIN_BAR_PERCENT, (week.volume / max) * 100);
          return (
            <div key={week.weekStart} className="flex min-w-0 flex-col items-center gap-2">
              <div className="flex h-24 w-full items-end">
                <div
                  className={
                    isCurrent
                      ? "animate-grow-y w-full origin-bottom rounded-md bg-foreground"
                      : "animate-grow-y w-full origin-bottom rounded-md bg-foreground/30"
                  }
                  // Height is static layout; the bar grows from the baseline with scaleY.
                  style={{ height: `${height}%`, animationDelay: `${index * 30}ms` }}
                />
              </div>
              <span
                className={
                  isCurrent
                    ? "text-[11px] leading-none font-medium whitespace-nowrap text-foreground"
                    : "text-[11px] leading-none whitespace-nowrap text-muted-foreground"
                }
              >
                {formatDayMonth(week.weekStart)}
              </span>
            </div>
          );
        })}
      </div>

      <table className="sr-only">
        <caption>Volume lifted per week, last {weeks.length} weeks</caption>
        <thead>
          <tr>
            <th scope="col">Week starting</th>
            <th scope="col">Volume (kg)</th>
            <th scope="col">Sessions</th>
          </tr>
        </thead>
        <tbody>
          {weeks.map((week) => (
            <tr key={week.weekStart}>
              <th scope="row">{formatDayMonth(week.weekStart)}</th>
              <td>{formatNumber(week.volume)}</td>
              <td>{week.sessions}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </BentoCard>
  );
}
