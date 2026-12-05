"use client";

import { Timer } from "lucide-react";
import { useElapsed } from "@/hooks/use-elapsed";
import { formatElapsed } from "@/lib/format";
import { t } from "@/lib/texts";

/**
 * Time since the last logged set. The text is a fixed-width tabular block
 * (`--:--` until hydrated) so ticking never shifts the header. aria-live is
 * off on purpose: announcing every second would be noise.
 */
export function RestTimer({ since }: { since: number }) {
  const elapsed = useElapsed(since);
  const time = elapsed === null ? t("workout.header.restPlaceholder") : formatElapsed(elapsed);

  return (
    <p
      role="timer"
      aria-live="off"
      className="flex shrink-0 items-center gap-1.5 text-sm font-medium text-muted-foreground tabular-nums"
    >
      <Timer className="size-5" aria-hidden />
      {t("workout.header.rest", { time })}
    </p>
  );
}
