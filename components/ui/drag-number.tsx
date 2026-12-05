"use client";

import { useSyncExternalStore } from "react";
import { createPortal } from "react-dom";
import { useDragNumber, WHEEL_STEP_PX } from "@/hooks/use-drag-number";
import { wheelItems } from "@/lib/drag-step";
import { cn } from "@/lib/utils";

const noopSubscribe = () => () => {};

/**
 * Wheel-style number: press and drag vertically (up = more). The wheel is a
 * pointer-less layer portalled to `document.body` and fixed over the pill, so
 * the row layout never changes and no scrolling ancestor (tile, bottom sheet)
 * can clip it. `touch-none` is scoped to this control so the page still scrolls.
 */
export function DragNumber({
  value,
  min,
  max,
  step = 1,
  pxPerStep = WHEEL_STEP_PX,
  onCommit,
  label,
  format = String,
  unit,
  wheelWidth = 56,
  disabled,
  className,
}: {
  value: number;
  min: number;
  max: number;
  /** Value increment per step (may be fractional). */
  step?: number;
  /** Pixels of finger travel per step; also the wheel's row height. */
  pxPerStep?: number;
  onCommit: (value: number) => void;
  label: string;
  /** Display text for a value (e.g. decimal comma). */
  format?: (value: number) => string;
  /** Optional unit shown after the number on the resting pill. */
  unit?: string;
  /** Wheel width in px; widen it for long numbers. */
  wheelWidth?: number;
  disabled?: boolean;
  /** Overrides the resting pill size (height, width). */
  className?: string;
}) {
  const { display, position, origin, anchor, pressed, moving, handlers } = useDragNumber({
    value,
    min,
    max,
    step,
    pxPerStep,
    onCommit,
  });
  const isClient = useSyncExternalStore(noopSubscribe, () => true, () => false);
  const items = wheelItems({ position, min, max, stepPx: pxPerStep, step, origin });
  const fade = "transition-opacity duration-(--motion-fast) ease-(--ease-out)";

  return (
    <div
      role="spinbutton"
      tabIndex={disabled ? -1 : 0}
      aria-label={label}
      aria-valuemin={min}
      aria-valuemax={max}
      aria-valuenow={display}
      aria-valuetext={unit ? `${format(display)} ${unit}` : format(display)}
      aria-disabled={disabled || undefined}
      {...(disabled ? {} : handlers)}
      className={cn(
        "relative flex h-11 min-w-11 cursor-ns-resize touch-none items-center justify-center rounded-full bg-field px-3 text-base leading-none font-medium text-foreground tabular-nums outline-none select-none",
        "focus-visible:ring-2 focus-visible:ring-ring",
        disabled && "opacity-60",
        className,
      )}
    >
      <span aria-hidden className={cn("flex items-baseline gap-1", fade, pressed && "opacity-0")}>
        {format(display)}
        {unit && <span className="text-sm font-normal text-muted-foreground">{unit}</span>}
      </span>
      {isClient &&
        anchor &&
        createPortal(
          <span
            aria-hidden
            className={cn("pointer-events-none fixed z-50", fade, pressed ? "opacity-100" : "opacity-0")}
            style={{ left: anchor.x, top: anchor.y }}
          >
            <span
              className="absolute top-1/2 left-1/2 block -translate-x-1/2 -translate-y-1/2 rounded-card bg-secondary"
              style={{ width: wheelWidth, height: pxPerStep * 5 }}
            />
            {items.map((item) => (
              <span
                key={item.value}
                className={cn(
                  "absolute top-0 left-0 flex -translate-x-1/2 items-center justify-center text-base leading-none font-medium text-foreground tabular-nums",
                  !moving && "transition-[transform,opacity] duration-(--motion-fast) ease-(--ease-out)",
                )}
                style={{
                  width: wheelWidth,
                  height: 0,
                  transform: `translateY(${item.offsetY}px) scale(${item.scale})`,
                  opacity: item.opacity,
                }}
              >
                {format(item.value)}
              </span>
            ))}
          </span>,
          document.body,
        )}
    </div>
  );
}
