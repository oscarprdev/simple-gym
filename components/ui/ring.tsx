import type * as React from "react";
import { cn } from "@/lib/utils";

/**
 * One progress ring (muted track + rounded-cap arc) drawn as an SVG group.
 * Render inside an <svg>; the arc starts at 12 o'clock. `fraction` is 0..1.
 * Colours come from currentColor: pass a text colour via `className` for the
 * arc and `trackClassName` for the track.
 */
function Ring({
  center,
  radius,
  strokeWidth,
  fraction,
  className,
  trackClassName,
  delayMs = 0,
}: {
  center: number;
  radius: number;
  strokeWidth: number;
  fraction: number;
  className?: string;
  trackClassName?: string;
  /** Start delay of the one-shot draw animation, to stagger several rings. */
  delayMs?: number;
}) {
  const clamped = Math.min(1, Math.max(0, fraction));
  return (
    <g data-slot="ring" fill="none" strokeWidth={strokeWidth}>
      <circle
        cx={center}
        cy={center}
        r={radius}
        stroke="currentColor"
        className={cn("text-field", trackClassName)}
      />
      {clamped > 0 ? (
        <circle
          cx={center}
          cy={center}
          r={radius}
          stroke="currentColor"
          strokeLinecap="round"
          // pathLength=1 turns the dash array into a plain fraction of the circle.
          pathLength={1}
          strokeDasharray={`${clamped} 1`}
          transform={`rotate(-90 ${center} ${center})`}
          className={cn("animate-draw-ring text-foreground", className)}
          style={
            {
              "--ring-fraction": clamped,
              animationDelay: `${delayMs}ms`,
            } as React.CSSProperties
          }
        />
      ) : null}
    </g>
  );
}

export { Ring };
