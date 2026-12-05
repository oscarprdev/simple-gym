import { Dumbbell, Flame, Target, Trophy } from "lucide-react";
import { Bento, BentoCard, BentoLabel } from "@/components/ui/bento";
import { PROGRESS_TRACK } from "@/components/ui/control-sizes";
import { Skeleton } from "@/components/ui/skeleton";
import { t } from "@/lib/texts";
import { cn } from "@/lib/utils";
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
  LEGEND_CAPTION,
  LEGEND_LIST,
  LEGEND_ROW,
  LEGEND_VALUE_TEXT,
  MUSCLE_BAR_TRACK,
  MUSCLE_DELTA_TEXT,
  MUSCLE_HINT_TEXT,
  MUSCLE_LABEL_TEXT,
  MUSCLE_LIST,
  MUSCLE_ROW,
  MUSCLE_VALUE_TEXT,
  RECORD_LIST,
  RECORD_TEXT_STACK,
  RECORD_VALUE_TEXT,
  RING_BOX,
  RING_ROW,
  ROW_PRIMARY_TEXT,
  ROW_SECONDARY_TEXT,
  SPLIT_ROW,
  STAT_VALUE_TEXT,
  TILE_BODY,
  TILE_DETAIL_TEXT,
  TILE_HEADER,
  TILE_TITLE_TEXT,
} from "./tile-layout";

/** Weekly bars are decorative placeholders; only their count (8) and area height matter. */
const CHART_BAR_HEIGHTS = ["h-1/3", "h-1/2", "h-2/5", "h-3/4", "h-3/5", "h-4/5", "h-1/2", "h-2/3"];

/** One row per muscle group (fixed list of 9). */
const MUSCLE_ROWS = [0, 1, 2, 3, 4, 5, 6, 7, 8];

/** Records and goals show up to 5 and 3 rows; 3 and 3 is the common middle. */
const RECORD_ROWS = [0, 1, 2];
const GOAL_ROWS = [0, 1, 2];

/**
 * The summary section as it renders in `Dashboard` (same spans, sizes, gaps,
 * static labels and icons), without the status wrapper so `HomeSkeleton` can embed it.
 * Text placeholders are `h-lh` blocks with the real text classes from
 * `tile-layout.ts`, so each is exactly one line tall. Data-dependent parts use the
 * common populated case: last workout present, sets this week (the muscle tile's empty state is shorter), 3 PRs, 3 goals. Empty states are
 * shorter, so the tiles shrink a little when they apply.
 */
export function DashboardTilesSkeleton() {
  return (
    <section className="flex flex-col gap-3">
      <BentoLabel>{t("dashboard.summary")}</BentoLabel>
      <Bento>
        <BentoCard as="div">
          <TileLabel>{t("dashboard.rings.label")}</TileLabel>
          <div className={RING_ROW}>
            <Skeleton className={cn(RING_BOX, "rounded-full")} />
            <div className={LEGEND_LIST}>
              {[0, 1, 2].map((key) => (
                <div key={key} className={LEGEND_ROW}>
                  <Skeleton className={cn("h-lh w-16", LEGEND_VALUE_TEXT)} />
                  <Skeleton className={cn("h-lh w-24", LEGEND_CAPTION)} />
                </div>
              ))}
            </div>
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

        <BentoCard as="div" span="half" size="compact">
          <div className={TILE_HEADER}>
            <TileLabel>{t("dashboard.lastWorkout.label")}</TileLabel>
            <Dumbbell className="size-5 text-muted-foreground" aria-hidden />
          </div>
          <div className={TILE_BODY}>
            <Skeleton className={cn("h-lh w-3/4", TILE_TITLE_TEXT)} />
            <Skeleton className={cn("h-lh w-1/2", TILE_DETAIL_TEXT)} />
            <Skeleton className={cn("h-lh w-2/3", TILE_DETAIL_TEXT)} />
          </div>
        </BentoCard>

        <BentoCard as="div" size="compact">
          <div className={SPLIT_ROW}>
            <TileLabel>{t("dashboard.weeklySets.label")}</TileLabel>
            <Skeleton className={cn("h-lh w-24", HEADER_NOTE_TEXT)} />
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

        <BentoCard as="div" size="compact">
          <div className={SPLIT_ROW}>
            <TileLabel>{t("dashboard.muscles.label")}</TileLabel>
            <p className={cn(HEADER_NOTE_TEXT, "text-muted-foreground")}>
              {t("dashboard.muscles.thisWeek")}
            </p>
          </div>
          <div aria-hidden className={MUSCLE_LIST}>
            {MUSCLE_ROWS.map((key) => (
              <div key={key} className={MUSCLE_ROW}>
                <Skeleton className={cn("h-lh w-20", MUSCLE_LABEL_TEXT)} />
                <Skeleton className={MUSCLE_BAR_TRACK} />
                <Skeleton className={cn("h-lh w-full", MUSCLE_VALUE_TEXT)} />
                <Skeleton className={cn("h-lh w-full", MUSCLE_DELTA_TEXT)} />
              </div>
            ))}
          </div>
          {/* Static text, real copy: it wraps to several lines, so a one-line block would be too short. */}
          <p className={cn(MUSCLE_HINT_TEXT, "text-pretty text-muted-foreground")}>
            {t("dashboard.muscles.hint")}
          </p>
        </BentoCard>

        <BentoCard as="div" span="stack" size="compact">
          <div className={TILE_HEADER}>
            <TileLabel>{t("dashboard.records.label")}</TileLabel>
            <Trophy className="size-5 text-muted-foreground" aria-hidden />
          </div>
          <div className={RECORD_LIST}>
            {RECORD_ROWS.map((key) => (
              <div key={key} className={SPLIT_ROW}>
                <div className={RECORD_TEXT_STACK}>
                  <Skeleton className={cn("h-lh w-32", ROW_PRIMARY_TEXT)} />
                  <Skeleton className={cn("h-lh w-16", ROW_SECONDARY_TEXT)} />
                </div>
                <Skeleton className={cn("h-lh w-14", RECORD_VALUE_TEXT)} />
              </div>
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
