/**
 * Progress sizes shared with `ProgressSkeleton`. Plain module so the server
 * skeleton and the real components import the very same strings.
 */

/** Label + chip row stack inside the filters tile. */
export const FILTER_GROUP = "flex flex-col gap-2";
/** One horizontally scrollable chip row that bleeds to the tile edge (tile padding is p-4, `size="compact"`; -my-1/py-1 keeps the focus ring unclipped). */
export const CHIP_SCROLL_ROW =
  "-mx-4 -my-1 flex scroll-px-4 gap-2 overflow-x-auto overscroll-x-contain px-4 py-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden";
/** Five equal range chips. */
export const RANGE_ROW = "grid grid-cols-5 gap-2";
export const RANGE_CHIP = "px-0";

/** Stat tiles: label, big value, caption stack 4px apart. */
export const STAT_STACK = "gap-1";
export const STAT_VALUE_TEXT = "text-3xl font-semibold tabular-nums";
export const STAT_UNIT_TEXT = "text-base font-medium text-muted-foreground";
export const STAT_CAPTION_TEXT = "text-sm text-muted-foreground";

/** Chart tile heading and the chart box (viewBox 320x200 = 8:5). */
export const CHART_TITLE_TEXT = "text-xl font-semibold text-balance";
export const CHART_ASPECT = "aspect-[8/5] w-full";

/** Filters tile and chart tile inner gaps. */
export const FILTER_CARD_GAP = "gap-4";
export const CHART_HEADING_STACK = "flex flex-col gap-1";
