"use client";

import { useEffect } from "react";
import { useElapsed } from "@/hooks/use-elapsed";
import { formatElapsed } from "@/lib/format";
import { t } from "@/lib/texts";
import { resetStopwatch, useStopwatchStart } from "../_hooks/stopwatch-store";
import { STOPWATCH_SLOT } from "./workout-layout";

/**
 * Rest stopwatch (mm:ss) at the top right of the header. The slot always
 * keeps its width so the title never reflows; it renders nothing inside while
 * hidden (no set logged since the last completed exercise, or workout done).
 * aria-live stays off: announcing every second would be noise.
 */
export function Stopwatch({ hidden }: { hidden: boolean }) {
  const startedAt = useStopwatchStart();
  const elapsed = useElapsed(startedAt ?? 0);

  useEffect(() => resetStopwatch, []);

  if (hidden || startedAt === null) return <span className={STOPWATCH_SLOT} aria-hidden />;

  return (
    <span role="timer" aria-live="off" aria-label={t("workout.header.stopwatch")} className={STOPWATCH_SLOT}>
      {formatElapsed(elapsed ?? 0)}
    </span>
  );
}
