/**
 * Control sizes shared by the real primitives and by loading skeletons, so a
 * skeleton block can never drift from the control it stands in for. Plain module
 * (no "use client") so server components can import the strings. Tailwind finds
 * the classes here because it scans every source file.
 */

/** Default `Button` height (44px touch target). */
export const BUTTON_HEIGHT = "h-11";
/** `Button size="icon"` box. */
export const BUTTON_ICON_SIZE = "size-11";
/** `SelectTrigger` minimum height. */
export const SELECT_TRIGGER_MIN_HEIGHT = "min-h-11";
/** Default `Input` height. */
export const INPUT_HEIGHT = "h-12";
/** Space `FormError` always reserves, even when empty. */
export const FORM_ERROR_MIN_HEIGHT = "min-h-5";
/** Slim progress bar track (`ProgressBar`, workout header progress). */
export const PROGRESS_TRACK = "h-1.5 rounded-full";
