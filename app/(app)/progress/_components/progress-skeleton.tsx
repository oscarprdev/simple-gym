import { t } from "@/lib/texts";
import { Bento, BentoCard, BentoLabel } from "@/components/ui/bento";
import { CHIP_BOX } from "@/components/ui/chip-layout";
import { Page, PageHeader } from "@/components/ui/page";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";
import {
  CHART_ASPECT,
  CHART_HEADING_STACK,
  CHART_TITLE_TEXT,
  CHIP_SCROLL_ROW,
  FILTER_CARD_GAP,
  FILTER_GROUP,
  RANGE_CHIP,
  RANGE_ROW,
  STAT_CAPTION_TEXT,
  STAT_STACK,
  STAT_UNIT_TEXT,
  STAT_VALUE_TEXT,
} from "./progress-layout";

/** The group and exercise rows scroll; a few chips fill the first screen. */
const CHIPS = [0, 1, 2, 3];
const RANGES = [0, 1, 2, 3, 4];

function StatSkeleton({ label, span }: { label: string; span?: "half" }) {
  return (
    <BentoCard as="div" span={span} size="compact" className={STAT_STACK}>
      <BentoLabel>{label}</BentoLabel>
      <div className={cn("flex items-baseline gap-1", STAT_VALUE_TEXT)}>
        <Skeleton className="h-lh w-16" />
        <span className={STAT_UNIT_TEXT}>{t("common.kg")}</span>
      </div>
      <Skeleton className={cn("h-lh w-16", STAT_CAPTION_TEXT)} />
    </BentoCard>
  );
}

/**
 * Mirrors the progress page: filters tile (three labelled rows of 44px chips),
 * Best/Latest half tiles, a full Change tile and the chart tile (title,
 * caption, 8:5 chart box). Real static labels and the layout constants are shared.
 */
export function ProgressSkeleton() {
  return (
    <Page role="status" aria-busy="true">
      <span className="sr-only">{t("common.loading")}</span>
      <PageHeader title={t("progress.title")} />
      <Bento>
        <BentoCard as="div" size="compact" className={FILTER_CARD_GAP}>
          {(["muscleGroup", "exercise"] as const).map((key) => (
            <div key={key} className={FILTER_GROUP}>
              <BentoLabel>{t(`progress.filters.${key}`)}</BentoLabel>
              <div className={CHIP_SCROLL_ROW}>
                {CHIPS.map((chip) => (
                  <Skeleton key={chip} className={cn(CHIP_BOX, "w-24 shrink-0 rounded-full")} />
                ))}
              </div>
            </div>
          ))}
          <div className={FILTER_GROUP}>
            <BentoLabel>{t("progress.filters.range")}</BentoLabel>
            <div className={RANGE_ROW}>
              {RANGES.map((key) => (
                <Skeleton key={key} className={cn(CHIP_BOX, RANGE_CHIP, "rounded-full")} />
              ))}
            </div>
          </div>
        </BentoCard>
        <StatSkeleton label={t("progress.stats.best")} span="half" />
        <StatSkeleton label={t("progress.stats.latest")} span="half" />
        <StatSkeleton label={t("progress.stats.change")} />
        <BentoCard as="div" size="compact">
          <div className={CHART_HEADING_STACK}>
            <Skeleton className={cn("h-lh w-2/3", CHART_TITLE_TEXT)} />
            <Skeleton className={cn("h-lh w-1/2", STAT_CAPTION_TEXT)} />
          </div>
          <Skeleton className={cn(CHART_ASPECT, "rounded-lg")} />
        </BentoCard>
      </Bento>
    </Page>
  );
}
