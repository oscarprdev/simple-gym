import { Trophy } from "lucide-react";
import { BentoCard } from "@/components/ui/bento";
import { formatDayMonth } from "@/lib/date";
import type { PersonalRecord } from "@/lib/stats";
import { formatDecimal } from "@/lib/format";
import { ROW_HOVER } from "@/components/ui/row-hover";
import { staggerStyle } from "@/lib/stagger";
import { t } from "@/lib/texts";
import { TileLabel } from "./tile-label";
import {
  RECORD_LIST,
  RECORD_TEXT_STACK,
  RECORD_VALUE_STACK,
  RECORD_VALUE_TEXT,
  ROW_PRIMARY_TEXT,
  ROW_SECONDARY_TEXT,
  SPLIT_ROW,
  TILE_HEADER,
} from "./tile-layout";

/** New heaviest lifts in the last 30 days, with the gain over the previous best. */
export function RecordsTile({ records }: { records: PersonalRecord[] }) {
  return (
    <BentoCard as="section" span="stack" size="compact" aria-labelledby="records-label">
      <div className={TILE_HEADER}>
        <TileLabel id="records-label">{t("dashboard.records.label")}</TileLabel>
        <Trophy className="size-5 text-muted-foreground" aria-hidden />
      </div>
      {records.length === 0 ? (
        <p className="text-sm text-pretty text-muted-foreground">
          {t("dashboard.records.empty")}
        </p>
      ) : (
        <ul className={RECORD_LIST}>
          {records.map((record, index) => (
            <li
              key={`${record.exerciseId}-${record.date}`}
              style={staggerStyle(index)}
              className={`animate-list-item ${SPLIT_ROW} ${ROW_HOVER}`}
            >
              <div className={RECORD_TEXT_STACK}>
                <span className={`truncate ${ROW_PRIMARY_TEXT}`}>{record.name}</span>
                <span className={`${ROW_SECONDARY_TEXT} text-muted-foreground`}>
                  {formatDayMonth(record.date)}
                </span>
              </div>
              <div className={RECORD_VALUE_STACK}>
                <span className={`${RECORD_VALUE_TEXT} tabular-nums`}>
                  {t("dashboard.records.weight", { weight: formatDecimal(record.weight) })}
                </span>
                <span className={`${ROW_SECONDARY_TEXT} text-muted-foreground tabular-nums`}>
                  {t("dashboard.records.gain", {
                    weight: formatDecimal(record.weight - record.previous),
                  })}
                </span>
              </div>
            </li>
          ))}
        </ul>
      )}
    </BentoCard>
  );
}
