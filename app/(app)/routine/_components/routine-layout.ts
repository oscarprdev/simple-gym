/**
 * Routine day tile and add-day row, shared with `RoutineSkeleton`. Plain module
 * so the server skeleton can import it next to client files.
 */

/** Collapsed `<summary>` of a day tile: 92px (name 28 + gap 4 + count 20 + p-5). */
export const DAY_SUMMARY_LAYOUT = "flex min-h-14 items-center justify-between gap-3 p-5";
/** Name over exercise count, left of the chevron. */
export const DAY_SUMMARY_TEXT = "flex min-w-0 flex-col gap-1";
export const DAY_NAME_TEXT = "text-xl font-semibold";
export const DAY_COUNT_TEXT = "text-sm";

/** Add-day form: input + button row over the reserved error line. */
export const ADD_DAY_FORM = "flex flex-col gap-2";
export const ADD_DAY_ROW = "flex gap-3";
/** Height of the Add day button (matches the 48px input). */
export const ADD_DAY_BUTTON_HEIGHT = "h-12";
