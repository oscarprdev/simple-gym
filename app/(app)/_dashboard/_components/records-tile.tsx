import { Trophy } from "lucide-react";
import { BentoCard } from "@/components/ui/bento";
import { formatDayMonth } from "@/lib/date";
import type { PersonalRecord } from "@/lib/stats";
import { TileLabel } from "./tile-label";

export function RecordsTile({ records }: { records: PersonalRecord[] }) {
  return (
    <BentoCard as="section" span="stack" size="compact" aria-labelledby="records-label">
      <div className="flex items-center justify-between">
        <TileLabel id="records-label">Recent PRs</TileLabel>
        <Trophy className="size-5 text-muted-foreground" aria-hidden />
      </div>
      {records.length === 0 ? (
        <p className="text-sm text-pretty text-muted-foreground">
          No new records in the last 30 days.
        </p>
      ) : (
        <ul className="flex flex-col gap-3">
          {records.map((record) => (
            <li
              key={`${record.exerciseId}-${record.date}`}
              className="flex items-baseline justify-between gap-3"
            >
              <div className="flex min-w-0 flex-col">
                <span className="truncate text-base font-medium">{record.name}</span>
                <span className="text-sm text-muted-foreground">
                  {formatDayMonth(record.date)}
                </span>
              </div>
              <span className="shrink-0 text-base font-semibold tabular-nums">
                {record.weight} kg
              </span>
            </li>
          ))}
        </ul>
      )}
    </BentoCard>
  );
}
