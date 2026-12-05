import { t, tn } from "@/lib/texts";
import { useId } from "react";
import { BentoCard } from "@/components/ui/bento";
import { formatDateLabel, formatDayMonth } from "@/lib/date";
import {
  buildChartGeometry,
  formatWeight,
  summarizeProgress,
  type ProgressRange,
  type SeriesPoint,
} from "@/lib/progress";
import { CHART_ASPECT, CHART_HEADING_STACK, CHART_TITLE_TEXT, STAT_CAPTION_TEXT } from "./progress-layout";

// The 320-wide viewBox renders at ~296px on a 360px phone (x0.93), so 12 units ~ 11px: never smaller.
const BOX = { width: 320, height: 200, padding: { top: 28, right: 12, bottom: 24, left: 40 } };
/** Above this many points the small dots become noise; best and last stay. */
const MAX_DOTS = 45;
const AXIS_TEXT = "fill-muted-foreground text-xs tabular-nums";

function rangeCaption(range: ProgressRange) {
  return range === "all"
    ? t("progress.chart.rangeAll")
    : t("progress.chart.rangeDays", { days: range, label: t(`progress.ranges.${range}`) });
}

/**
 * Hand-drawn SVG line chart of the heaviest set per day. Decorative for
 * pointer users; the `role="img"` summary and the sr-only table carry the data.
 */
export function ProgressChart({
  exerciseName,
  points,
  range,
}: {
  exerciseName: string;
  points: SeriesPoint[];
  range: ProgressRange;
}) {
  const gradientId = useId();
  const geometry = buildChartGeometry(points, BOX);
  const summary = summarizeProgress(points);
  const { left, right } = { left: BOX.padding.left, right: BOX.width - BOX.padding.right };
  const showDots = points.length <= MAX_DOTS;

  return (
    <BentoCard as="section" aria-labelledby="chart-title" size="compact">
      <div className={CHART_HEADING_STACK}>
        <h2 id="chart-title" className={CHART_TITLE_TEXT}>
          {exerciseName}
        </h2>
        <p className={STAT_CAPTION_TEXT}>{t("progress.chart.caption", { range: rangeCaption(range) })}</p>
      </div>

      {summary ? (
        <>
          <svg
            viewBox={`0 0 ${BOX.width} ${BOX.height}`}
            role="img"
            aria-label={t("progress.chart.summary", {
              exercise: exerciseName,
              sessions: tn("progress.chart.sessions", points.length),
              from: formatDayMonth(summary.first.date),
              to: formatDayMonth(summary.latest.date),
              best: formatWeight(summary.best.weight),
              latest: formatWeight(summary.latest.weight),
            })}
            className="h-auto w-full text-foreground"
          >
            <defs>
              <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
                <stop offset="0" stopColor="currentColor" stopOpacity={0.22} />
                <stop offset="1" stopColor="currentColor" stopOpacity={0} />
              </linearGradient>
            </defs>

            {geometry.yTicks.map(({ value, y }) => (
              <g key={value}>
                <line x1={left} x2={right} y1={y} y2={y} className="stroke-field" strokeWidth={1} />
                <text x={left - 8} y={y} dy="0.32em" textAnchor="end" className={AXIS_TEXT}>
                  {formatWeight(value)}
                </text>
              </g>
            ))}

            {geometry.xTicks.map(({ date, x, anchor }) => (
              <text
                key={date}
                x={x}
                y={BOX.height - 6}
                textAnchor={anchor}
                className={AXIS_TEXT}
              >
                {formatDayMonth(date)}
              </text>
            ))}

            {geometry.areaPath ? (
              <path d={geometry.areaPath} fill={`url(#${gradientId})`} className="animate-fade-in" />
            ) : null}
            {geometry.linePath ? (
              <path
                d={geometry.linePath}
                fill="none"
                stroke="currentColor"
                strokeWidth={2}
                strokeLinecap="round"
                strokeLinejoin="round"
                // pathLength=1 makes the dash a plain fraction; it draws on mount.
                pathLength={1}
                strokeDasharray={1}
                className="animate-draw-ring"
                style={{ "--ring-fraction": 1 } as React.CSSProperties}
              />
            ) : null}

            <g className="animate-fade-in">
              {geometry.points.map((point) => {
                const emphasized = point.isBest || point.isLast;
                if (!emphasized && !showDots) return null;
                return (
                  <g key={point.date}>
                    {point.isLast ? (
                      <circle cx={point.x} cy={point.y} r={8} fill="currentColor" opacity={0.15} />
                    ) : null}
                    {point.isBest ? (
                      <circle
                        cx={point.x}
                        cy={point.y}
                        r={7}
                        fill="none"
                        stroke="currentColor"
                        strokeWidth={1.5}
                      />
                    ) : null}
                    <circle
                      cx={point.x}
                      cy={point.y}
                      r={emphasized ? 4 : 2.5}
                      fill="currentColor"
                      opacity={emphasized ? 1 : 0.6}
                    />
                  </g>
                );
              })}
              {geometry.points
                .filter((point) => point.isBest)
                .map((point) => (
                  <text
                    key={point.date}
                    x={point.x}
                    y={point.y - 14}
                    textAnchor={point.anchor}
                    className="fill-foreground text-xs font-medium tabular-nums"
                  >
                    {t("progress.chart.bestLabel", { weight: formatWeight(point.weight) })}
                  </text>
                ))}
            </g>
          </svg>

          <table className="sr-only">
            <caption>{t("progress.chart.tableCaption", { exercise: exerciseName })}</caption>
            <thead>
              <tr>
                <th scope="col">{t("progress.chart.colDate")}</th>
                <th scope="col">{t("progress.chart.colWeight")}</th>
              </tr>
            </thead>
            <tbody>
              {points.map((point) => (
                <tr key={point.date}>
                  <th scope="row">{formatDateLabel(point.date)}</th>
                  <td>{formatWeight(point.weight)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </>
      ) : (
        <p className={`${CHART_ASPECT} flex items-center justify-center text-center text-sm text-balance text-muted-foreground`}>
          {t("progress.chart.noSets")}
        </p>
      )}
    </BentoCard>
  );
}
