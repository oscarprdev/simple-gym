import { CalendarDays, Target } from "lucide-react";
import { Bento, BentoCard } from "@/components/ui/bento";
import {
  BUTTON_HEIGHT,
  BUTTON_ICON_SIZE,
  PROGRESS_TRACK,
} from "@/components/ui/control-sizes";
import { Page } from "@/components/ui/page";
import { Skeleton } from "@/components/ui/skeleton";
import { t } from "@/lib/texts";
import { cn } from "@/lib/utils";
import {
  ACTION_BUTTON_HEIGHT,
  ACTIONS_STACK,
  EMPTY_LINE_TEXT,
  GOAL_ROW_LAYOUT,
  HEADER_ACTIONS,
  HEADER_DATE_TEXT,
  HEADER_ROW,
  HEADER_STATUS_TEXT,
  HEADER_TEXT,
  HISTORY_DATE_TEXT,
  HISTORY_LABEL_TEXT,
  HISTORY_SECTION,
  HISTORY_SESSION,
  HISTORY_SETS_TEXT,
  SET_ADD_BUTTON,
  STOPWATCH_SLOT,
  SET_FIELD,
  SET_FIELD_LABEL_TEXT,
  SET_FIELDS_ROW,
  PLAN_LINE,
  SETS_COUNTER,
  SET_FORM,
  SET_PICKER_PILL,
  TILE_HEADER,
  TILE_TITLE_ROW,
  TILE_TITLE_TEXT,
  WORKOUT_HEADER_LAYOUT,
  WORKOUT_PAGE_PADDING,
} from "./workout-layout";

/** Pending tiles per screen; two already fill the viewport (a tile is ~650px). */
const TILES = [0, 1];
/** "Last sessions" shows up to 3 sessions. */
const SESSIONS = [0, 1, 2];

/**
 * Mirrors `WorkoutView` for the common case: an in-progress workout whose
 * pending tiles each have a plan line, a goal, history and no sets yet.
 *
 * - Header: the real sticky header classes (safe-area top), date row, title and
 *   `Completed n/total` line. Always present when the day has exercises.
 * - Completed strip: omitted. It only exists once an exercise is done, and
 *   rendering it would push every first-visit tile down.
 * - Tile (~674px): title 28 + plan line 20 (8 gap), goal row 70 (90 when its detail wraps), history
 *   list of 3 sessions 188 (a first-time lift is a single 20px line), "No sets
 *   logged yet" 20 (a tile with sets grows by 24 + 44 per set), add-set row
 *   76, Complete exercise 48 and the ghost Remove exercise button 44 (12 gap),
 *   with 20px gaps and padding.
 * Text placeholders are `h-lh` blocks using the real text classes.
 */
export function WorkoutSkeleton() {
  return (
    <Page role="status" aria-busy="true" className={WORKOUT_PAGE_PADDING}>
      <span className="sr-only">{t("common.loading")}</span>
      <div className={WORKOUT_HEADER_LAYOUT}>
        <div className={HEADER_ROW}>
          <div className={HEADER_TEXT}>
            <div className={HEADER_DATE_TEXT}>
              <CalendarDays className="size-5 text-muted-foreground" aria-hidden />
              <Skeleton className="h-lh w-28" />
            </div>
            <Skeleton className="h-lh w-48 text-3xl" />
          </div>
          <div className={HEADER_ACTIONS}>
            <span className={STOPWATCH_SLOT} aria-hidden />
            <Skeleton className={cn(BUTTON_ICON_SIZE, "rounded-full")} />
          </div>
        </div>
        <Skeleton className={cn("h-lh w-28", HEADER_STATUS_TEXT)} />
      </div>
      <Bento as="ul">
        {TILES.map((key) => (
          <BentoCard as="li" key={key} span="stack">
            <div className={TILE_TITLE_ROW}>
              <div className={cn(TILE_HEADER, "flex-1")}>
                <Skeleton className={cn("h-lh w-40 max-w-full", TILE_TITLE_TEXT)} />
                <Skeleton className={cn("h-lh w-36", PLAN_LINE)} />
              </div>
              <Skeleton className={cn(SETS_COUNTER, "w-10")} />
            </div>

            <div className={GOAL_ROW_LAYOUT}>
              <span className="flex items-center gap-2">
                <Target className="size-5 shrink-0 text-muted-foreground" aria-hidden />
                <Skeleton className="h-lh w-28" />
                <Skeleton className="ml-auto h-lh w-8 text-sm" />
              </span>
              <Skeleton className={PROGRESS_TRACK} />
              <Skeleton className="h-lh w-3/4 text-sm" />
            </div>

            <section className={HISTORY_SECTION}>
              <Skeleton className={cn("h-lh w-24", HISTORY_LABEL_TEXT)} />
              <div className={HISTORY_SECTION}>
                {SESSIONS.map((session) => (
                  <div key={session} className={HISTORY_SESSION}>
                    <Skeleton className={cn("h-lh w-16", HISTORY_DATE_TEXT)} />
                    <Skeleton className={cn("h-lh w-3/4", HISTORY_SETS_TEXT)} />
                  </div>
                ))}
              </div>
            </section>

            <Skeleton className={cn("h-lh w-32", EMPTY_LINE_TEXT)} />

            <div className={ACTIONS_STACK}>
              <div className={SET_FORM}>
                <div className={SET_FIELDS_ROW}>
                  {[0, 1].map((field) => (
                    <div key={field} className={SET_FIELD}>
                      <Skeleton className={cn("h-lh w-12", SET_FIELD_LABEL_TEXT)} />
                      <Skeleton className={cn(SET_PICKER_PILL, "rounded-full")} />
                    </div>
                  ))}
                  <Skeleton className={cn(BUTTON_ICON_SIZE, SET_ADD_BUTTON, "rounded-full")} />
                </div>
              </div>
              <Skeleton className={cn(ACTION_BUTTON_HEIGHT, "rounded-full")} />
              {/* Ghost button: no surface, so only its centred label pulses. */}
              <Skeleton className={cn(BUTTON_HEIGHT, "mx-auto w-40 rounded-full")} />
            </div>
          </BentoCard>
        ))}
      </Bento>
    </Page>
  );
}
