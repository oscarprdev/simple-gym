import { ChevronDown } from "lucide-react";
import { Bento, BentoCard } from "@/components/ui/bento";
import { FORM_ERROR_MIN_HEIGHT, INPUT_HEIGHT } from "@/components/ui/control-sizes";
import { Page, PageHeader } from "@/components/ui/page";
import { Skeleton } from "@/components/ui/skeleton";
import { t } from "@/lib/texts";
import { cn } from "@/lib/utils";
import {
  ADD_DAY_BUTTON_HEIGHT,
  ADD_DAY_FORM,
  ADD_DAY_ROW,
  DAY_COUNT_TEXT,
  DAY_NAME_TEXT,
  DAY_POINTS_TEXT,
  DAY_SUMMARY_LAYOUT,
  DAY_SUMMARY_TEXT,
} from "./routine-layout";

/**
 * Mirrors `RoutineView`: header, the add-day tile first, then collapsed day
 * tiles (summary row with name, counts line, planned-points line (one line, the
 * common case) and chevron; three is the usual number of days). Day tiles open collapsed in the real page, except when
 * there is a single day, which is rare enough to ignore here.
 */
export function RoutineSkeleton() {
  return (
    <Page role="status" aria-busy="true">
      <span className="sr-only">{t("common.loading")}</span>
      <PageHeader
        title={t("routine.title")}
        description={<Skeleton className="h-lh w-56" />}
      />
      <Bento as="ul">
        <BentoCard as="li" size="compact">
          <div className={ADD_DAY_FORM}>
            <div className={ADD_DAY_ROW}>
              <Skeleton className={cn(INPUT_HEIGHT, "min-w-0 flex-1 rounded-xl")} />
              <Skeleton className={cn(ADD_DAY_BUTTON_HEIGHT, "w-32 shrink-0 rounded-full")} />
            </div>
            <div className={FORM_ERROR_MIN_HEIGHT} />
          </div>
        </BentoCard>
        {[0, 1, 2].map((key) => (
          <BentoCard as="li" key={key} span="stack" className="p-0">
            <div className={DAY_SUMMARY_LAYOUT}>
              <span className={DAY_SUMMARY_TEXT}>
                <Skeleton className={cn("h-lh w-32", DAY_NAME_TEXT)} />
                <Skeleton className={cn("h-lh w-40", DAY_COUNT_TEXT)} />
                <Skeleton className={cn("h-lh w-56 max-w-full", DAY_POINTS_TEXT)} />
              </span>
              <ChevronDown className="size-5 shrink-0 text-muted-foreground" aria-hidden />
            </div>
          </BentoCard>
        ))}
      </Bento>
    </Page>
  );
}
