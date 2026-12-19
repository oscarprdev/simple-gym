import { BentoCard } from "@/components/ui/bento";
import { dayOfMonth, formatDateLabel, formatDayMonth, formatWeekdayNarrow } from "@/lib/date";
import type { WeekDay, WeekPace } from "@/lib/stats";
import { staggerStyle } from "@/lib/stagger";
import { t, tn } from "@/lib/texts";
import { cn } from "@/lib/utils";
import type { DashboardData } from "../_queries";
import { TileLabel } from "./tile-label";
import {
  HEADER_NOTE_TEXT,
  METRIC,
  METRIC_CAPTION,
  METRIC_GRID,
  METRIC_VALUE_TEXT,
  PACE_TEXT,
  SPLIT_ROW,
  WEEK_DAY,
  WEEK_DAY_DOT,
  WEEK_DAY_LETTER,
  WEEK_STRIP,
} from "./tile-layout";

// Same language as the calendar: trained = solid circle, today = subtle fill,
// trained today = solid circle with a dot beneath.
const TODAY_DOT = "after:absolute after:bottom-1 after:size-1 after:rounded-full after:bg-current";

function dayLabel(day: WeekDay): string {
  const date = formatDateLabel(day.date);
  if (day.trained) return t("dashboard.week.dayTrained", { date });
  return day.isFuture
    ? t("dashboard.week.dayUpcoming", { date })
    : t("dashboard.week.dayMissed", { date });
}

/** This week so far vs the same point last week, as a sentence. */
function paceText({ current, previous, delta }: WeekPace): string {
  if (current === 0 && previous === 0) return t("dashboard.week.paceEmpty");
  if (previous === 0) return t("dashboard.week.paceNoBaseline");
  if (delta > 0) return tn("dashboard.week.paceAhead", delta);
  if (delta < 0) return tn("dashboard.week.paceBehind", -delta);
  return t("dashboard.week.paceEqual");
}

/**
 * The week at a glance: which days were trained, sessions against the routine
 * (one session per routine day), sets so far and new records, plus a fair
 * comparison with last week at the same point (never against the full week).
 */
export function WeekTile({ week }: { week: DashboardData["week"] }) {
  const { days, sessions, plannedSessions, pace, records } = week;
  const first = days[0]?.date;
  const last = days.at(-1)?.date;

  return (
    <BentoCard as="section" aria-labelledby="week-label">
      <div className={SPLIT_ROW}>
        <TileLabel id="week-label">{t("dashboard.week.label")}</TileLabel>
        {first && last ? (
          <p className={`${HEADER_NOTE_TEXT} text-muted-foreground tabular-nums`}>
            {t("dashboard.week.range", { from: formatDayMonth(first), to: formatDayMonth(last) })}
          </p>
        ) : null}
      </div>

      <ol aria-label={t("dashboard.week.daysLabel")} className={WEEK_STRIP}>
        {days.map((day, index) => (
          <li
            key={day.date}
            aria-current={day.isToday ? "date" : undefined}
            style={staggerStyle(index)}
            className={`animate-list-fade ${WEEK_DAY}`}
          >
            <span
              aria-hidden
              className={cn(
                WEEK_DAY_LETTER,
                day.isToday ? "font-semibold text-foreground" : "text-muted-foreground",
              )}
            >
              {formatWeekdayNarrow(day.date)}
            </span>
            <span
              aria-hidden
              className={cn(
                WEEK_DAY_DOT,
                day.trained
                  ? "bg-foreground font-semibold text-background"
                  : day.isToday
                    ? "bg-field font-semibold text-foreground"
                    : "text-muted-foreground",
                day.trained && day.isToday && TODAY_DOT,
              )}
            >
              {dayOfMonth(day.date)}
            </span>
            <span className="sr-only">{dayLabel(day)}</span>
          </li>
        ))}
      </ol>

      <dl className={METRIC_GRID}>
        <Metric
          label={t("dashboard.week.sessions")}
          value={plannedSessions > 0 ? `${sessions}/${plannedSessions}` : String(sessions)}
        />
        <Metric label={t("dashboard.week.sets")} value={String(pace.current)} />
        <Metric label={t("dashboard.week.records")} value={String(records)} />
      </dl>

      <p className={`${PACE_TEXT} text-pretty text-muted-foreground`}>{paceText(pace)}</p>
    </BentoCard>
  );
}

function Metric({ label, value }: { label: string; value: string }) {
  return (
    <div className={METRIC}>
      {/* dt first for assistive tech; the number shows on top. */}
      <dt className={`order-2 ${METRIC_CAPTION} text-muted-foreground`}>{label}</dt>
      <dd className={`order-1 ${METRIC_VALUE_TEXT} tabular-nums`}>{value}</dd>
    </div>
  );
}
