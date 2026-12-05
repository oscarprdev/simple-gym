import { formatDateLabel } from "@/lib/date";
import { ROW_HOVER } from "@/components/ui/row-hover";
import { staggerStyle } from "@/lib/stagger";
import { t } from "@/lib/texts";
import type { PastSession } from "../_types";
import { formatSet } from "../_utils";
import {
  EMPTY_LINE_TEXT,
  HISTORY_DATE_TEXT,
  HISTORY_LABEL_TEXT,
  HISTORY_SECTION,
  HISTORY_SESSION,
  HISTORY_SETS_TEXT,
} from "./workout-layout";

export function PreviousSessions({ sessions }: { sessions: PastSession[] }) {
  if (sessions.length === 0) {
    return (
      <p className={`${EMPTY_LINE_TEXT} text-muted-foreground`}>
        {t("workout.history.firstTime")}
      </p>
    );
  }

  return (
    <section aria-label={t("workout.history.label")} className={HISTORY_SECTION}>
      <h3 className={`${HISTORY_LABEL_TEXT} text-muted-foreground`}>
        {t("workout.history.label")}
      </h3>
      <ul className={HISTORY_SECTION}>
        {sessions.map((session, index) => (
          <li
            key={session.workoutId}
            style={staggerStyle(index)}
            className={`animate-list-item ${HISTORY_SESSION} ${ROW_HOVER}`}
          >
            <span className={`${HISTORY_DATE_TEXT} text-muted-foreground tabular-nums`}>
              {formatDateLabel(session.date)}
            </span>
            <span className={`${HISTORY_SETS_TEXT} text-pretty tabular-nums`}>
              {session.sets.map(formatSet).join("  ·  ")}
            </span>
          </li>
        ))}
      </ul>
    </section>
  );
}
