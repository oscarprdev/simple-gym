import { Bento, BentoCard } from "@/components/ui/bento";
import { Skeleton } from "@/components/ui/skeleton";

/** Mirrors Dashboard: same tiles, spacing and heights, so nothing shifts when data lands. */
export function DashboardSkeleton() {
  return (
    <section
      role="status"
      aria-busy="true"
      className="flex flex-col gap-3"
    >
      <span className="sr-only">Loading summary</span>
      <Skeleton className="h-5 w-20" />
      <Bento>
        <BentoCard as="div">
          <Skeleton className="h-5 w-24" />
          <div className="flex items-center gap-5">
            <Skeleton className="size-32 shrink-0 rounded-full" />
            <div className="flex flex-1 flex-col gap-3">
              {[0, 1, 2].map((key) => (
                <div key={key} className="flex flex-col gap-1">
                  <Skeleton className="h-6 w-16" />
                  <Skeleton className="h-4 w-24" />
                </div>
              ))}
            </div>
          </div>
        </BentoCard>
        {[0, 1].map((key) => (
          <BentoCard key={key} span="half" size="compact">
            <Skeleton className="h-5 w-20" />
            <div className="flex flex-col gap-1">
              <Skeleton className="h-7 w-20" />
              <Skeleton className="h-5 w-24" />
              <Skeleton className="h-5 w-16" />
            </div>
          </BentoCard>
        ))}
        <BentoCard size="compact">
          <Skeleton className="h-5 w-32" />
          <Skeleton className="h-[calc(6rem+1.25rem)] w-full" />
        </BentoCard>
        {[0, 1].map((key) => (
          <BentoCard key={key} span="stack" size="compact">
            <Skeleton className="h-5 w-24" />
            <Skeleton className="h-16 w-full" />
          </BentoCard>
        ))}
      </Bento>
    </section>
  );
}
