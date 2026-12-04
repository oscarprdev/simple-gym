import { Bento, BentoCard } from "@/components/ui/bento";
import { Page } from "@/components/ui/page";
import { Skeleton } from "@/components/ui/skeleton";

/** Generic fallback for the session guard: heading plus two tiles. */
export function PageSkeleton() {
  return (
    <Page role="status" aria-busy="true">
      <span className="sr-only">Loading</span>
      <header>
        <Skeleton className="h-9 w-2/3" />
      </header>
      <Bento as="ul">
        {[0, 1].map((key) => (
          <BentoCard as="li" key={key} span="stack" size="tall">
            <Skeleton className="h-7 w-1/2" />
            <Skeleton className="h-11 rounded-full" />
          </BentoCard>
        ))}
      </Bento>
    </Page>
  );
}
