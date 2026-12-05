"use client";

import { useDragNumber, WHEEL_STEP_PX } from "@/hooks/use-drag-number";
import { wheelItems } from "@/lib/drag-step";
import { cn } from "@/lib/utils";

/**
 * Wheel-style number: press and drag vertically (up = more). The wheel is an
 * absolutely positioned, pointer-less layer over the pill, so the row layout
 * never changes. `touch-none` is scoped to this control so the page still scrolls.
 */
export function DragNumber({
  value,
  min,
  max,
  onCommit,
  label,
  disabled,
}: {
  value: number;
  min: number;
  max: number;
  onCommit: (value: number) => void;
  label: string;
  disabled?: boolean;
}) {
  const { display, position, pressed, moving, handlers } = useDragNumber({
    value,
    min,
    max,
    onCommit,
  });
  const items = wheelItems({ position, min, max, stepPx: WHEEL_STEP_PX });
  const fade = "transition-opacity duration-(--motion-fast) ease-(--ease-out)";

  return (
    <div
      role="spinbutton"
      tabIndex={disabled ? -1 : 0}
      aria-label={label}
      aria-valuemin={min}
      aria-valuemax={max}
      aria-valuenow={display}
      aria-disabled={disabled || undefined}
      {...(disabled ? {} : handlers)}
      className={cn(
        "relative flex h-11 min-w-11 cursor-ns-resize touch-none items-center justify-center rounded-full bg-field px-3 text-base leading-none font-medium text-foreground tabular-nums outline-none select-none",
        "focus-visible:ring-2 focus-visible:ring-ring",
        pressed && "z-20",
        disabled && "opacity-60",
      )}
    >
      <span aria-hidden className={cn(fade, pressed && "opacity-0")}>
        {display}
      </span>
      {/* Out-of-flow popover layer: never affects the row's size. */}
      <span
        aria-hidden
        className={cn(
          "pointer-events-none absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2",
          fade,
          pressed ? "opacity-100" : "opacity-0",
        )}
      >
        <span
          className="absolute top-1/2 left-1/2 block w-14 -translate-x-1/2 -translate-y-1/2 rounded-card bg-secondary"
          style={{ height: WHEEL_STEP_PX * 5 }}
        />
        {items.map((item) => (
          <span
            key={item.value}
            className={cn(
              "absolute top-0 left-0 flex w-14 -translate-x-1/2 items-center justify-center text-base leading-none font-medium text-foreground tabular-nums",
              !moving && "transition-[transform,opacity] duration-(--motion-fast) ease-(--ease-out)",
            )}
            style={{
              height: 0,
              transform: `translateY(${item.offsetY}px) scale(${item.scale})`,
              opacity: item.opacity,
            }}
          >
            {item.value}
          </span>
        ))}
      </span>
    </div>
  );
}
