/**
 * Hover/focus text brightening for list rows (color only, no layout). Tailwind's
 * `hover:` is already gated by `(hover: hover)`, so touch never gets sticky hover.
 * Plain module, safe to import from server and client components.
 */
export const ROW_HOVER =
  "transition-colors hover:text-highlight focus-visible:text-highlight";

/** Row container that brightens its children: add to the row, then use `ROW_NAME_HOVER` / `ROW_META_HOVER` on text. */
export const ROW_GROUP = "group/row";
export const ROW_NAME_HOVER =
  "transition-colors group-hover/row:text-highlight group-has-focus-visible/row:text-highlight";
export const ROW_META_HOVER =
  "transition-colors group-hover/row:text-highlight-muted group-has-focus-visible/row:text-highlight-muted";
