import { BentoCard, BentoLabel } from "@/components/ui/bento";
import { BUTTON_HEIGHT, SELECT_TRIGGER_MIN_HEIGHT } from "@/components/ui/control-sizes";
import { Page } from "@/components/ui/page";
import { Skeleton } from "@/components/ui/skeleton";
import { t } from "@/lib/texts";
import { cn } from "@/lib/utils";
import { DashboardTilesSkeleton } from "../_dashboard/_components/dashboard-skeleton";
import { USER_BUBBLE } from "./home-header-layout";
import { SignOutButton } from "./sign-out-button";
import { START_FORM_LAYOUT } from "./today-card-layout";

/**
 * Today card in state A (nothing started today: day select + Start workout), the
 * shortest of the three states, 180px: p-5 + label 20 + gap 20 + form 100 + p-5.
 * State B (in progress) is ~282px and C (completed) ~416px, so those grow the
 * card by up to ~240px once the real card renders; the content below it is
 * the summary skeleton, which moves down with it rather than overlapping.
 */
function TodayCardSkeleton() {
  return (
    <BentoCard as="div">
      <BentoLabel>{t("home.today")}</BentoLabel>
      <div className={START_FORM_LAYOUT}>
        <Skeleton className={cn(SELECT_TRIGGER_MIN_HEIGHT, "rounded-xl")} />
        <Skeleton className={cn(BUTTON_HEIGHT, "rounded-full")} />
      </div>
    </BentoCard>
  );
}

/** Route fallback for Home: header, Today card and the summary, mirroring `HomePage`. */
export function HomeSkeleton() {
  return (
    <Page role="status" aria-busy="true">
      <span className="sr-only">{t("common.loading")}</span>
      <header className="flex items-center justify-between gap-4">
        <Skeleton className={USER_BUBBLE} />
        <SignOutButton />
      </header>
      <TodayCardSkeleton />
      <DashboardTilesSkeleton />
    </Page>
  );
}
