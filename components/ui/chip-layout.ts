/**
 * Chip sizes shared by `LinkChip` and loading skeletons. Plain module (not a
 * client file) so server components import the very same strings.
 */

/** 44px touch target. */
const CHIP_HEIGHT = "h-11";
export const CHIP_BOX = `inline-flex ${CHIP_HEIGHT} shrink-0 items-center justify-center rounded-full px-4 text-sm font-medium whitespace-nowrap`;
