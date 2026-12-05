import { t } from "@/lib/texts";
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
      {children} <span className={STAT_UNIT_TEXT}>{t("common.kg")}</span>
    </p>
  );
}

/** Best, latest and change since the first point in range. */
export function SummaryTiles({ summary }: { summary: ProgressSummary }) {
  const { best, latest, first, change } = summary;
  return (
    <>
      <BentoCard as="section" aria-labelledby="best-label" span="half" size="compact" className={STAT_STACK}>
        <BentoLabel id="best-label">{t("progress.stats.best")}</BentoLabel>
        <Kg>{formatWeight(best.weight)}</Kg>
        <p className={STAT_CAPTION_TEXT}>{formatDayMonth(best.date)}</p>
      </BentoCard>
      <BentoCard as="section" aria-labelledby="latest-label" span="half" size="compact" className={STAT_STACK}>
        <BentoLabel id="latest-label">{t("progress.stats.latest")}</BentoLabel>
        <Kg>{formatWeight(latest.weight)}</Kg>
        <p className={STAT_CAPTION_TEXT}>{formatDayMonth(latest.date)}</p>
      </BentoCard>
      <BentoCard as="section" aria-labelledby="change-label" size="compact" className={STAT_STACK}>
        <BentoLabel id="change-label">{t("progress.stats.change")}</BentoLabel>
        {change ? (
          <>
            <Kg>{formatSigned(change.kg)}</Kg>
            <p className={STAT_CAPTION_TEXT}>
              {change.percent === null
                ? t("progress.stats.since", { date: formatDayMonth(first.date) })
                : t("progress.stats.sinceWithPercent", {
                    percent: formatPercent(change.percent),
                    date: formatDayMonth(first.date),
                  })}
            </p>
          </>
        ) : (
          <>
            <p className={STAT_VALUE_TEXT}>-</p>
            <p className={STAT_CAPTION_TEXT}>{t("progress.stats.changeEmpty")}</p>
          </>
        )}
      </BentoCard>
    </>
  );
}
