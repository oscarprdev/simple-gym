import { ChevronRight, Flame, Target, Trophy } from "lucide-react";
import { Bento, BentoCard, BentoLabel, bentoCardVariants } from "@/components/ui/bento";
import { PROGRESS_TRACK } from "@/components/ui/control-sizes";
import { Skeleton } from "@/components/ui/skeleton";
import { formatWeekdayNarrow } from "@/lib/date";
import { addDays } from "@/lib/stats";
import { t, tn } from "@/lib/texts";
import { cn } from "@/lib/utils";
import { STRENGTH_WEEKS } from "../_config";
import { TileLabel } from "./tile-label";
import {
  CHART_AXIS_TEXT,
  CHART_BAR_AREA,
  CHART_COLUMN,
  CHART_GRID,
  GOAL_ITEM,
  GOAL_LIST,
  GOAL_TARGET_TEXT,
  HEADER_NOTE_TEXT,
  HINT_TEXT,
  METRIC,
  METRIC_CAPTION,
  METRIC_GRID,
  METRIC_VALUE_TEXT,
  MUSCLE_BAR_TRACK,
  MUSCLE_LABEL_TEXT,
  MUSCLE_LIST,
  MUSCLE_ROW,
  MUSCLE_VALUE_TEXT,
  PACE_TEXT,
  RECORD_LIST,
  RECORD_TEXT_STACK,
  RECORD_VALUE_STACK,
  RECORD_VALUE_TEXT,
  ROW_PRIMARY_TEXT,
  ROW_SECONDARY_TEXT,
  SPLIT_ROW,
  STAT_VALUE_TEXT,
  STRENGTH_ROW,
  TILE_BODY,
  TILE_DETAIL_TEXT,
  TILE_HEADER,
  WEEK_DAY,
  WEEK_DAY_DOT,
  WEEK_DAY_LETTER,
  WEEK_STRIP,
} from "./tile-layout";

/** Weekday letters are static (weeks always start on Monday): 2024-01-01 is a Monday. */
const WEEK_LETTERS = Array.from({ length: 7 }, (_, i) => formatWeekdayNarrow(addDays("2024-01-01", i)));

/** Weekly bars are decorative placeholders; only their count (8) and area height matter. */
const CHART_BAR_HEIGHTS = ["h-1/3", "h-1/2", "h-2/5", "h-3/4", "h-3/5", "h-4/5", "h-1/2", "h-2/3"];

/** One row per muscle group (fixed list of 9). */
const MUSCLE_ROWS = [0, 1, 2, 3, 4, 5, 6, 7, 8];

/** Strength shows up to 5 rows (5 is the common case once a routine runs); records and goals 3. */
const STRENGTH_ROWS = [0, 1, 2, 3, 4];
const RECORD_ROWS = [0, 1, 2];
const GOAL_ROWS = [0, 1, 2];

/** Name over detail, value over change: the strength and record rows. */
function TwoLineRowSkeleton({ className }: { className: string }) {
  return (
    <div className={className}>
      <div className={RECORD_TEXT_STACK}>
        <Skeleton className={cn("h-lh w-32", ROW_PRIMARY_TEXT)} />
        <Skeleton className={cn("h-lh w-24", ROW_SECONDARY_TEXT)} />
      </div>
      <div className={RECORD_VALUE_STACK}>
        <Skeleton className={cn("h-lh w-14", RECORD_VALUE_TEXT)} />
        <Skeleton className={cn("h-lh w-12", ROW_SECONDARY_TEXT)} />
      </div>
    </div>
  );
}

/**
 * The summary section as it renders in `Dashboard` (same spans, sizes, gaps,
 * static labels and icons), without the status wrapper so `HomeSkeleton` can embed it.
 * Text placeholders are `h-lh` blocks with the real text classes from
 * `tile-layout.ts`, so each is exactly one line tall. Data-dependent parts use the
 * common populated case: a routine exists (muscle plan note and hint), the pace
 * sentence wraps to 2 lines, 5 strength rows, 3 PRs, 3 goals. Empty states are
 * shorter, so the tiles shrink a little when they apply.
 */
export function DashboardTilesSkeleton() {
  return (
    <section className="flex flex-col gap-3">
      <BentoLabel>{t("dashboard.summary")}</BentoLabel>
      <Bento>
        <BentoCard as="div">
          <div className={SPLIT_ROW}>
            <TileLabel>{t("dashboard.week.label")}</TileLabel>
            <Skeleton className={cn("h-lh w-28", HEADER_NOTE_TEXT)} />
          </div>
          <div aria-hidden className={WEEK_STRIP}>
            {WEEK_LETTERS.map((letter, index) => (
              <div key={index} className={WEEK_DAY}>
                <span className={cn(WEEK_DAY_LETTER, "text-muted-foreground")}>{letter}</span>
                <Skeleton className={WEEK_DAY_DOT} />
              </div>
            ))}
          </div>
          <div className={METRIC_GRID}>
            {[t("dashboard.week.sessions"), t("dashboard.week.sets"), t("dashboard.week.records")].map(
              (label) => (
                <div key={label} className={METRIC}>
                  <Skeleton className={cn("h-lh w-12", METRIC_VALUE_TEXT)} />
                  <span className={cn(METRIC_CAPTION, "text-muted-foreground")}>{label}</span>
                </div>
              ),
            )}
          </div>
          <div className={cn(PACE_TEXT, "flex flex-col")}>
            <Skeleton className="h-lh w-full" />
            <Skeleton className="h-lh w-1/2" />
          </div>
        </BentoCard>

        <BentoCard as="div" span="half" size="compact">
          <div className={TILE_HEADER}>
            <TileLabel>{t("dashboard.streak.label")}</TileLabel>
            <Flame className="size-5 text-muted-foreground" aria-hidden />
          </div>
          <div className={TILE_BODY}>
            <Skeleton className={cn("h-lh w-16", STAT_VALUE_TEXT)} />
            <Skeleton className={cn("h-lh w-24", TILE_DETAIL_TEXT)} />
          </div>
        </BentoCard>

        <div className={bentoCardVariants({ span: "half", size: "compact" })}>
          <div className={TILE_HEADER}>
            <TileLabel>{t("dashboard.month.label")}</TileLabel>
            <ChevronRight className="size-5 text-muted-foreground" aria-hidden />
          </div>
          <div className={TILE_BODY}>
            <Skeleton className={cn("h-lh w-24", STAT_VALUE_TEXT)} />
            <Skeleton className={cn("h-lh w-20", TILE_DETAIL_TEXT)} />
          </div>
        </div>

        <BentoCard as="div" size="compact">
          <div className={SPLIT_ROW}>
            <TileLabel>{t("dashboard.muscles.label")}</TileLabel>
            <p className={cn(HEADER_NOTE_TEXT, "text-muted-foreground")}>
              {t("dashboard.muscles.vsPlan")}
            </p>
          </div>
          <div aria-hidden className={MUSCLE_LIST}>
            {MUSCLE_ROWS.map((key) => (
              <div key={key} className={MUSCLE_ROW}>
                <Skeleton className={cn("h-lh w-20", MUSCLE_LABEL_TEXT)} />
                <Skeleton className={MUSCLE_BAR_TRACK} />
                <Skeleton className={cn("h-lh w-full", MUSCLE_VALUE_TEXT)} />
              </div>
            ))}
          </div>
          {/* Static text, real copy: it wraps to several lines, so a one-line block would be too short. */}
          <p className={cn(HINT_TEXT, "text-pretty text-muted-foreground")}>
            {t("dashboard.muscles.planHint")}
          </p>
        </BentoCard>

        <BentoCard as="div" size="compact">
          <div className={SPLIT_ROW}>
            <TileLabel>{t("dashboard.strength.label")}</TileLabel>
            <p className={cn(HEADER_NOTE_TEXT, "text-muted-foreground")}>
              {tn("dashboard.strength.window", STRENGTH_WEEKS)}
            </p>
          </div>
          <div className={RECORD_LIST}>
            {STRENGTH_ROWS.map((key) => (
              <TwoLineRowSkeleton key={key} className={STRENGTH_ROW} />
            ))}
          </div>
          <p className={cn(HINT_TEXT, "text-pretty text-muted-foreground")}>
            {t("dashboard.strength.hint")}
          </p>
        </BentoCard>

        <BentoCard as="div" size="compact">
          <div className={SPLIT_ROW}>
            <TileLabel>{t("dashboard.weeklySets.label")}</TileLabel>
            <Skeleton className={cn("h-lh w-20", HEADER_NOTE_TEXT)} />
          </div>
          <div aria-hidden className={CHART_GRID}>
            {CHART_BAR_HEIGHTS.map((height, index) => (
              <div key={index} className={CHART_COLUMN}>
                <div className={CHART_BAR_AREA}>
                  <Skeleton className={cn("w-full rounded-md", height)} />
                </div>
                <Skeleton className={cn("h-lh w-full", CHART_AXIS_TEXT)} />
              </div>
            ))}
          </div>
        </BentoCard>

        <BentoCard as="div" span="stack" size="compact">
          <div className={TILE_HEADER}>
            <TileLabel>{t("dashboard.records.label")}</TileLabel>
            <Trophy className="size-5 text-muted-foreground" aria-hidden />
          </div>
          <div className={RECORD_LIST}>
            {RECORD_ROWS.map((key) => (
              <TwoLineRowSkeleton key={key} className={SPLIT_ROW} />
            ))}
          </div>
        </BentoCard>

        <BentoCard as="div" span="stack" size="compact">
          <div className={TILE_HEADER}>
            <TileLabel>{t("dashboard.goals.label")}</TileLabel>
            <Target className="size-5 text-muted-foreground" aria-hidden />
          </div>
          <div className={GOAL_LIST}>
            {GOAL_ROWS.map((key) => (
              <div key={key} className={GOAL_ITEM}>
                <div className={SPLIT_ROW}>
                  <Skeleton className={cn("h-lh w-32", ROW_PRIMARY_TEXT)} />
                  <Skeleton className={cn("h-lh w-20", GOAL_TARGET_TEXT)} />
                </div>
                <Skeleton className={PROGRESS_TRACK} />
                <Skeleton className={cn("h-lh w-40", ROW_SECONDARY_TEXT)} />
              </div>
            ))}
          </div>
        </BentoCard>
      </Bento>
    </section>
  );
}

/** Suspense fallback for the summary on Home (the route-level `loading.tsx` embeds the tiles directly). */
export function DashboardSkeleton() {
  return (
    <div role="status" aria-busy="true">
      <span className="sr-only">{t("dashboard.loadingSummary")}</span>
      <DashboardTilesSkeleton />
    </div>
  );
}
