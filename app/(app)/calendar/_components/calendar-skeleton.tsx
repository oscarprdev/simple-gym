import { t } from "@/lib/texts";
import { ChevronRight } from "lucide-react";
import { Bento, BentoCard, BentoLabel } from "@/components/ui/bento";
import { Page, PageHeader } from "@/components/ui/page";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";
import {
  DAY_CELL_BOX,
  GRID_LAYOUT,
  GRID_ROW,
  MONTH_CARD_GAP,
  MONTH_HEADER_ROW,
  MONTH_NAV_SIZE,
  MONTH_TITLE_TEXT,
  WORKOUT_LABEL_PADDING,
  WORKOUT_LIST,
  WORKOUT_META_TEXT,
  WORKOUT_NAME_TEXT,
  WORKOUT_ROW_LAYOUT,
  WORKOUT_TEXT_STACK,
  WORKOUT_TRAILING,
} from "./calendar-layout";
import { MonthLegend, WeekdayRow } from "./month-grid";

/** Most months span 5 Monday-first weeks (some 4 or 6); the real grid adjusts by one row at most. */
const WEEKS = [0, 1, 2, 3, 4];
const DAYS = [0, 1, 2, 3, 4, 5, 6];
/** The month list holds one row per workout; three fills the first screen. */
const ROWS = [0, 1, 2];

/**
 * Mirrors the calendar page: month card (header 44px, weekday row and week rows
 * of 44px cells, legend) and the workouts card (label + 60px rows). The weekday
 * row and the legend are the real static components.
 */
export function CalendarSkeleton() {
  return (
    <Page role="status" aria-busy="true">
      <span className="sr-only">{t("common.loading")}</span>
      <PageHeader title={t("calendar.title")} />
      <Bento>
        <BentoCard as="div" span="stack" size="compact" className={MONTH_CARD_GAP}>
          <div className={MONTH_HEADER_ROW}>
            <Skeleton className={cn(MONTH_NAV_SIZE, "rounded-full")} />
            <Skeleton className={cn("h-lh w-32", MONTH_TITLE_TEXT)} />
            <Skeleton className={cn(MONTH_NAV_SIZE, "rounded-full")} />
          </div>
          <div className={GRID_LAYOUT}>
            <WeekdayRow />
            {WEEKS.map((week) => (
              <div key={week} className={GRID_ROW}>
                {DAYS.map((day) => (
                  <Skeleton key={day} className={cn(DAY_CELL_BOX, "rounded-full")} />
                ))}
              </div>
            ))}
          </div>
          <MonthLegend />
        </BentoCard>
        <BentoCard as="div" span="stack" size="compact">
          <BentoLabel className={WORKOUT_LABEL_PADDING}>{t("calendar.workouts")}</BentoLabel>
          <div className={WORKOUT_LIST}>
            {ROWS.map((key) => (
              <div key={key} className={WORKOUT_ROW_LAYOUT}>
                <div className={WORKOUT_TEXT_STACK}>
                  <Skeleton className={cn("h-lh w-32", WORKOUT_NAME_TEXT)} />
                  <Skeleton className={cn("h-lh w-24", WORKOUT_META_TEXT)} />
                </div>
                <span className={WORKOUT_TRAILING}>
                  <Skeleton className={cn("h-lh w-12", WORKOUT_META_TEXT)} />
                  <ChevronRight className="size-5 text-muted-foreground" aria-hidden />
                </span>
              </div>
            ))}
          </div>
        </BentoCard>
      </Bento>
    </Page>
  );
}
