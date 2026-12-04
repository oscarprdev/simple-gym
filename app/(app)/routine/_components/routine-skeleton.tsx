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
        {[3, 2].map((rows, key) => (
          <BentoCard as="li" key={key} span="stack">
            <div className="flex h-11 items-center">
              <Skeleton className="h-7 w-1/2" />
            </div>
            <ul className="flex flex-col">
              {Array.from({ length: rows }, (_, row) => (
                <li key={row} className="flex min-h-11 items-center">
                  <Skeleton className="h-5 w-2/3" />
                </li>
              ))}
            </ul>
            <Skeleton className="h-11 rounded-full" />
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
