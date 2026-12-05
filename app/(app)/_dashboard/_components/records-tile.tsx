import { Trophy } from "lucide-react";
import { BentoCard } from "@/components/ui/bento";
import { formatDayMonth } from "@/lib/date";
import type { PersonalRecord } from "@/lib/stats";
import { formatDecimal } from "@/lib/format";
import { ROW_HOVER } from "@/components/ui/row-hover";
import { staggerStyle } from "@/lib/stagger";
import { t } from "@/lib/texts";
import { TileLabel } from "./tile-label";
import { RECORD_LIST, ROW_PRIMARY_TEXT, ROW_SECONDARY_TEXT, TILE_HEADER } from "./tile-layout";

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
              className={`animate-list-item flex items-baseline justify-between gap-3 ${ROW_HOVER}`}
            >
              <div className="flex min-w-0 flex-col">
                <span className={`truncate ${ROW_PRIMARY_TEXT}`}>{record.name}</span>
                <span className={`${ROW_SECONDARY_TEXT} text-muted-foreground`}>
                  {formatDayMonth(record.date)}
                </span>
              </div>
              <span className="shrink-0 text-base font-semibold tabular-nums">
                {t("dashboard.records.weight", { weight: formatDecimal(record.weight) })}
              </span>
            </li>
          ))}
        </ul>
      )}
    </BentoCard>
  );
}
