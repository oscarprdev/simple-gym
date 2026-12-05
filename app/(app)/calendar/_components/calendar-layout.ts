/**
 * Calendar sizes shared with `CalendarSkeleton`. Plain module so the server
 * skeleton and the real components import the very same strings.
 */

/** Prev/next month button (44px touch target). */
export const MONTH_NAV_SIZE = "size-11";
export const MONTH_TITLE_TEXT = "text-lg font-semibold";

/**
 * Month card: header, grid and legend sit 4px apart. px-2 (not the tile's p-4)
 * so 7 columns still get >= 44px at 360px: (328 - 16) / 7 = 44.6.
 */
export const MONTH_CARD_GAP = "gap-1 px-2";
/** Weekday header + week rows stack. */
export const GRID_LAYOUT = "flex flex-col gap-1";
/** One 7-column row (weekday header or a week). */
export const GRID_ROW = "grid grid-cols-7 justify-items-center";
/** A day cell: a square capped at the 44px touch target. */
export const DAY_CELL_BOX = "aspect-square w-full max-w-11";

/** "Workouts" label padding and a list row (60px: 24 + 20 text, py-2). */
export const WORKOUT_LABEL_PADDING = "px-2 pt-2";
export const WORKOUT_ROW_LAYOUT = "flex min-h-14 items-center justify-between gap-3 px-2 py-2";
export const WORKOUT_NAME_TEXT = "text-base font-semibold";
export const WORKOUT_META_TEXT = "text-sm";

/** Month header row: prev, title, next. */
export const MONTH_HEADER_ROW = "flex items-center justify-between";
/** Workout row: name over date on the left, trailing set count and chevron on the right. */
export const WORKOUT_TEXT_STACK = "flex min-w-0 flex-col";
export const WORKOUT_TRAILING = "flex shrink-0 items-center gap-1";
/** Stack of workout rows. */
export const WORKOUT_LIST = "flex flex-col";
