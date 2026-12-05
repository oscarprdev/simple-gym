/**
 * Dashboard tile typography and sizes shared with `DashboardSkeleton`. Every
 * constant here is used by a real tile and by the skeleton (guarded by
 * lib/skeleton-parity.test.ts). Skeleton text blocks pair these with `h-lh`.
 */

/** Tile title row: label on the left, decorative icon on the right. */
export const TILE_HEADER = "flex items-center justify-between";

/** Activity rings SVG box (also the skeleton disc). */
export const RING_BOX = "size-32 shrink-0";
/** Legend big number, and the small caption under it. */
export const LEGEND_VALUE_TEXT = "text-2xl leading-none font-semibold";
export const LEGEND_CAPTION = "mt-1 text-xs";
export const LEGEND_LIST = "flex min-w-0 flex-1 flex-col gap-3";
export const LEGEND_ROW = "flex flex-col";

/** Streak and last-workout tiles. */
export const STAT_VALUE_TEXT = "text-3xl leading-none font-semibold";
export const TILE_BODY = "flex flex-col gap-1";
export const TILE_TITLE_TEXT = "text-xl font-semibold";
export const TILE_DETAIL_TEXT = "text-sm";

/** Weekly sets chart: 8 columns, bar area height, axis label. */
export const CHART_GRID = "grid grid-cols-8 gap-1.5";
export const CHART_COLUMN = "flex min-w-0 flex-col items-center gap-2";
export const CHART_BAR_AREA = "flex h-24 w-full items-end";
export const CHART_AXIS_TEXT = "text-[11px] leading-none";

/** Sets per muscle: label | bar | credited sets | change vs last week. */
export const MUSCLE_LIST = "flex flex-col gap-3";
export const MUSCLE_ROW = "grid grid-cols-[6.5rem_1fr_2.5rem_2.5rem] items-center gap-3";
export const MUSCLE_LABEL_TEXT = "truncate text-sm";
export const MUSCLE_BAR_TRACK = "h-2 w-full rounded-full";
export const MUSCLE_VALUE_TEXT = "text-right text-sm font-medium";
export const MUSCLE_DELTA_TEXT = "text-right text-xs";
export const MUSCLE_HINT_TEXT = "text-xs";

/** Recent PRs and goals lists. */
export const RECORD_LIST = "flex flex-col gap-3";
export const GOAL_LIST = "flex flex-col gap-4";
export const GOAL_ITEM = "flex flex-col gap-2";
export const ROW_PRIMARY_TEXT = "text-base font-medium";
export const ROW_SECONDARY_TEXT = "text-sm";

/** Row with a tile title on the left and a note on the right (weekly sets, muscles, record and goal rows). */
export const SPLIT_ROW = "flex items-baseline justify-between gap-3";
/** Small note next to a tile title ("this week"). */
export const HEADER_NOTE_TEXT = "text-sm";
/** Activity rings tile: ring on the left, legend on the right. */
export const RING_ROW = "flex items-center gap-5";
/** Record row: name over date on the left, weight on the right. */
export const RECORD_TEXT_STACK = "flex min-w-0 flex-col";
export const RECORD_VALUE_TEXT = "shrink-0 text-base font-semibold";
/** Goal row target ("3 x 80 kg") next to the exercise name. */
export const GOAL_TARGET_TEXT = "shrink-0 text-sm";
