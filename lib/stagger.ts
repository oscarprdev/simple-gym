import type { CSSProperties } from "react";

/** Delay steps are 50ms each (see `.animate-list-item`), so 10 steps = 500ms max. */
export const MAX_STAGGER_INDEX = 10;

/** Cap for lists that grow after load (sets, exercises): a new row never waits long. */
export const MUTABLE_STAGGER = 3;

/** Position in the entrance stagger: whole, never negative, capped for long lists. */
export function staggerIndex(index: number, max: number = MAX_STAGGER_INDEX): number {
  if (!Number.isFinite(index) || index < 0) return 0;
  return Math.min(Math.floor(index), max);
}

/** Inline style for `.animate-list-item`: `<li style={staggerStyle(i)} className="animate-list-item">`. */
export function staggerStyle(index: number, max?: number): CSSProperties {
  return { "--i": staggerIndex(index, max) } as CSSProperties;
}
