/**
 * Workout screen sizes shared with `WorkoutSkeleton`. Plain module so the server
 * skeleton can import strings that client files (AddSetForm...) also use.
 * Each constant must be used by both a real component and the skeleton.
 */

/**
 * Page top padding on this screen: the sticky header already adds the top
 * inset to its own padding, so the page must not add it twice at rest.
 */
export const WORKOUT_PAGE_PADDING = "pt-8 md:pt-12";

/** Sticky header: safe-area top, bleeds to the page edges, 126px + inset (the stopwatch slot is always reserved). */
export const WORKOUT_HEADER_LAYOUT =
  "sticky top-0 z-20 -mx-4 -mt-2 flex flex-col gap-3 bg-background px-4 pt-[calc(0.5rem+env(safe-area-inset-top))] pb-3 md:-mx-6 md:px-6";
export const HEADER_ROW = "flex items-start justify-between gap-3";
/** Top right: stopwatch slot (fixed width, never reflows the title) next to the menu. */
export const HEADER_ACTIONS = "flex shrink-0 items-center gap-2";
export const STOPWATCH_SLOT =
  "min-w-[5ch] text-right text-xl font-semibold whitespace-nowrap tabular-nums";
export const HEADER_TEXT = "flex min-w-0 flex-col gap-1";
export const HEADER_DATE_TEXT = "flex items-center gap-2 text-sm";
export const HEADER_STATUS_TEXT = "text-sm font-medium";

/** Exercise tile pieces, top to bottom. */
export const TILE_TITLE_TEXT = "text-xl font-semibold";
/** Title row: header block on the left, sets counter pinned top right. */
export const TILE_TITLE_ROW = "flex items-start justify-between gap-3";
/** Title block: title, optional PR badge and plan line (min-w-0 so a long title wraps instead of pushing the counter). */
export const TILE_HEADER = "flex min-w-0 flex-col items-start gap-2";
/** Sets counter pill ("3" or "3/5"): 28px, as tall as the title line. */
export const SETS_COUNTER = "flex h-7 min-w-7 shrink-0 items-center justify-center gap-1 rounded-full bg-field px-2.5 text-sm font-medium tabular-nums";
/** Plan line (one 20px line): "Plan: 3 series · 2 de 3". */
export const PLAN_LINE = "flex items-center gap-2 text-sm text-muted-foreground tabular-nums";
/** Goal row with a goal: 70px (one-line detail) to 90px (two lines). */
export const GOAL_ROW_LAYOUT = "flex min-h-11 flex-col justify-center gap-1.5 py-1";
/** One-line empty states ("First time — no history yet", "No sets logged yet"). */
export const EMPTY_LINE_TEXT = "text-sm";
export const HISTORY_SECTION = "flex flex-col gap-3";
export const HISTORY_SESSION = "flex flex-col gap-1";
export const HISTORY_LABEL_TEXT = "text-sm font-medium";
export const HISTORY_DATE_TEXT = "text-xs";
export const HISTORY_SETS_TEXT = "text-base";

/** Bottom of the tile: add-set row (56 + label 16 + 4 = 76px) over Complete exercise (48px). */
export const ACTIONS_STACK = "flex flex-col gap-3";
export const SET_FORM = "flex flex-col gap-2";
/** Reps, weight and the round add button in ONE row (also at 360px). */
export const SET_FIELDS_ROW = "grid grid-cols-[minmax(0,1fr)_minmax(0,1fr)_auto] items-end gap-3";
export const SET_FIELD = "flex min-w-0 flex-col gap-1";
/** Centres the 44px add button on the 56px input (6px = (56 - 44) / 2). */
export const SET_ADD_BUTTON = "mb-1.5";
export const SET_FIELD_LABEL_TEXT = "text-xs";
/** Wheel pill for reps and weight: 56px tall, fills its grid column. */
export const SET_PICKER_PILL = "h-14 w-full text-xl font-semibold";
export const ACTION_BUTTON_HEIGHT = "h-12";
