import { Bento, BentoCard } from "@/components/ui/bento";
import { BUTTON_HEIGHT } from "@/components/ui/control-sizes";
import { Page, PageHeader } from "@/components/ui/page";
import { Skeleton } from "@/components/ui/skeleton";
import { t } from "@/lib/texts";
import { cn } from "@/lib/utils";

/**
 * Generic fallback for the session guard (hard loads, before any route shell
 * is known). Only the shell is guaranteed to match: it reuses `Page` (container,
 * gutters, safe-area top, bottom padding that clears the nav) and `PageHeader`
 * (title row 36px). The body is two tall tiles because the real body depends on
 * the route; each route's own `loading.tsx` takes over right after.
 */
export function PageSkeleton() {
  return (
    <Page role="status" aria-busy="true">
      <span className="sr-only">{t("common.loading")}</span>
      <PageHeader title={<Skeleton className="h-lh w-2/3" />} />
      <Bento as="ul">
        {[0, 1].map((key) => (
          <BentoCard as="li" key={key} span="stack" size="tall">
            <Skeleton className="h-lh w-1/2 text-xl" />
            <Skeleton className={cn(BUTTON_HEIGHT, "rounded-full")} />
          </BentoCard>
        ))}
      </Bento>
    </Page>
  );
}
