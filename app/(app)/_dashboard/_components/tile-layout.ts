/**
 * Dashboard tile typography and sizes shared with `DashboardSkeleton`. Every
 * constant here is used by a real tile and by the skeleton (guarded by
 * lib/skeleton-parity.test.ts). Skeleton text blocks pair these with `h-lh`.
 */

/** Tile title row: label on the left, decorative icon on the right. */
export const TILE_HEADER = "flex items-center justify-between";

/**
 * This week: 7 day columns (Monday first). 32px circles so the strip fits at
 * 320px: 7 x 32 + 6 x 4 = 248 <= 320 - 32 page - 40 tile padding.
 */
export const WEEK_STRIP = "grid grid-cols-7 gap-1";
export const WEEK_DAY = "flex flex-col items-center gap-1.5";
export const WEEK_DAY_LETTER = "text-xs leading-none";
export const WEEK_DAY_DOT =
  "relative flex size-8 items-center justify-center rounded-full text-sm tabular-nums";
/** Three week metrics in a row: big number over a small caption. */
export const METRIC_GRID = "grid grid-cols-3 gap-3";
export const METRIC = "flex flex-col";
export const METRIC_VALUE_TEXT = "text-2xl leading-none font-semibold";
export const METRIC_CAPTION = "mt-1 text-xs";
/** Pace sentence under the week metrics: pulled up to 12px from them (the tile gap is 20px). */
export const PACE_TEXT = "-mt-2 text-sm";

/** Streak and month tiles. */
export const STAT_VALUE_TEXT = "text-3xl leading-none font-semibold";
export const TILE_BODY = "flex flex-col gap-1";
export const TILE_DETAIL_TEXT = "text-sm";

/** Weekly sets chart: 8 columns, bar area height, axis label. */
export const CHART_GRID = "grid grid-cols-8 gap-1.5";
export const CHART_COLUMN = "flex min-w-0 flex-col items-center gap-2";
export const CHART_BAR_AREA = "flex h-24 w-full items-end";
export const CHART_AXIS_TEXT = "text-[11px] leading-none";

/** Sets per muscle: label | bar | done (/ plan). 4rem fits "13,5/16,5". */
export const MUSCLE_LIST = "flex flex-col gap-3";
export const MUSCLE_ROW = "grid grid-cols-[6.5rem_1fr_4rem] items-center gap-3";
export const MUSCLE_LABEL_TEXT = "truncate text-sm";
export const MUSCLE_BAR_TRACK = "h-2 w-full rounded-full";
export const MUSCLE_VALUE_TEXT = "text-right text-sm font-medium";
export const HINT_TEXT = "text-xs";

/** Strength, records and goals lists. */
export const RECORD_LIST = "flex flex-col gap-3";
export const GOAL_LIST = "flex flex-col gap-4";
export const GOAL_ITEM = "flex flex-col gap-2";
export const ROW_PRIMARY_TEXT = "text-base font-medium";
export const ROW_SECONDARY_TEXT = "text-sm";

/** Row with a tile title on the left and a note on the right (weekly sets, muscles, record and goal rows). */
export const SPLIT_ROW = "flex items-baseline justify-between gap-3";
/** Small note next to a tile title ("this week"). */
export const HEADER_NOTE_TEXT = "text-sm";
/** Two-line row: name over detail on the left, value over change on the right. */
export const RECORD_TEXT_STACK = "flex min-w-0 flex-col";
export const RECORD_VALUE_STACK = "flex shrink-0 flex-col items-end";
export const RECORD_VALUE_TEXT = "text-base font-semibold";
/** Strength rows are links: 44px tall (24 + 20 text), the list keeps its 12px gap. */
export const STRENGTH_ROW = "flex items-center justify-between gap-3";
/** Goal row target ("3 x 80 kg") next to the exercise name. */
export const GOAL_TARGET_TEXT = "shrink-0 text-sm";
