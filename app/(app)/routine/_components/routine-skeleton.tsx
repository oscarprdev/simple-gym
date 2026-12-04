import { Bento, BentoCard } from "@/components/ui/bento";
import { Page, PageHeader } from "@/components/ui/page";
import { Skeleton } from "@/components/ui/skeleton";

export function RoutineSkeleton() {
  return (
    <Page role="status" aria-busy="true">
      <span className="sr-only">Loading</span>
      <PageHeader
        title="Routine"
        description={<Skeleton className="h-5 w-56" />}
      />
      <Bento as="ul">
        {[0, 1, 2].map((key) => (
          <BentoCard as="li" key={key} span="stack" className="p-0">
            <div className="flex min-h-14 flex-col justify-center gap-1 p-5">
              <Skeleton className="h-7 w-1/2" />
              <Skeleton className="h-5 w-1/4" />
            </div>
          </BentoCard>
        ))}
        <BentoCard as="li" size="compact">
          <div className="flex flex-col gap-2">
            <div className="flex gap-3">
              <Skeleton className="h-12 flex-1 rounded-xl" />
              <Skeleton className="h-12 w-28 rounded-full" />
            </div>
            <div className="h-5" />
          </div>
        </BentoCard>
      </Bento>
    </Page>
  );
}
