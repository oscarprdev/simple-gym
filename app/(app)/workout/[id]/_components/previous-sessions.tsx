import { formatDateLabel } from "@/lib/date";
import type { PastSession } from "../_types";
import { formatSet } from "../_utils";

export function PreviousSessions({ sessions }: { sessions: PastSession[] }) {
  return (
    <section aria-label="Last sessions" className="flex flex-col gap-3">
      <h3 className="text-sm font-medium text-muted-foreground">Last sessions</h3>
      {sessions.length === 0 ? (
        <p className="text-sm text-muted-foreground">
          No previous sessions yet.
        </p>
      ) : (
        <ul className="flex flex-col gap-3">
          {sessions.map((session) => (
            <li key={session.workoutId} className="flex flex-col gap-1">
              <span className="text-xs text-muted-foreground tabular-nums">
                {formatDateLabel(session.date)}
              </span>
              <span className="text-base text-pretty tabular-nums">
                {session.sets.map(formatSet).join("  ·  ")}
              </span>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
