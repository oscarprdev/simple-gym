"use client";

import { ChevronDown, ChevronUp } from "lucide-react";
import { useDragNumber } from "@/hooks/use-drag-number";
import { cn } from "@/lib/utils";

/**
 * Number you press and drag vertically to change (up = more). `touch-none` is
 * scoped to this control so the page still scrolls elsewhere.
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
  const { display, dragging, handlers } = useDragNumber({ value, min, max, onCommit });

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
        "flex h-14 min-w-11 cursor-ns-resize touch-none flex-col items-center justify-center rounded-full bg-field px-3 text-muted-foreground outline-none select-none",
        "transition-[scale,opacity] focus-visible:ring-2 focus-visible:ring-ring active:scale-[0.98]",
        dragging && "scale-105 text-foreground",
        disabled && "opacity-60",
      )}
    >
      <ChevronUp className="size-4" aria-hidden />
      <span className="text-base leading-none font-medium text-foreground tabular-nums">
        {display}
      </span>
      <ChevronDown className="size-4" aria-hidden />
    </div>
  );
}
