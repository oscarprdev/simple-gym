import { BentoCard, BentoLabel } from "@/components/ui/bento";
import { formatDayMonth } from "@/lib/date";
import {
  formatPercent,
  formatSigned,
  formatWeight,
  type ProgressSummary,
} from "@/lib/progress";
import {
  STAT_CAPTION_TEXT,
  STAT_STACK,
  STAT_UNIT_TEXT,
  STAT_VALUE_TEXT,
} from "./progress-layout";

function Kg({ children }: { children: string }) {
  return (
    <p className={STAT_VALUE_TEXT}>
      {children} <span className={STAT_UNIT_TEXT}>kg</span>
    </p>
  );
}

/** Best, latest and change since the first point in range. */
export function SummaryTiles({ summary }: { summary: ProgressSummary }) {
  const { best, latest, first, change } = summary;
  return (
    <>
      <BentoCard as="section" aria-labelledby="best-label" span="half" size="compact" className={STAT_STACK}>
        <BentoLabel id="best-label">Best</BentoLabel>
        <Kg>{formatWeight(best.weight)}</Kg>
        <p className={STAT_CAPTION_TEXT}>{formatDayMonth(best.date)}</p>
      </BentoCard>
      <BentoCard as="section" aria-labelledby="latest-label" span="half" size="compact" className={STAT_STACK}>
        <BentoLabel id="latest-label">Latest</BentoLabel>
        <Kg>{formatWeight(latest.weight)}</Kg>
        <p className={STAT_CAPTION_TEXT}>{formatDayMonth(latest.date)}</p>
      </BentoCard>
      <BentoCard as="section" aria-labelledby="change-label" size="compact" className={STAT_STACK}>
        <BentoLabel id="change-label">Change</BentoLabel>
        {change ? (
          <>
            <Kg>{formatSigned(change.kg)}</Kg>
            <p className={STAT_CAPTION_TEXT}>
              {change.percent === null ? "" : `${formatPercent(change.percent)} `}since{" "}
              {formatDayMonth(first.date)}
            </p>
          </>
        ) : (
          <>
            <p className={STAT_VALUE_TEXT}>-</p>
            <p className={STAT_CAPTION_TEXT}>Log another session to see a change</p>
          </>
        )}
      </BentoCard>
    </>
  );
}
