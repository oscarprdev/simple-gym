import { Bento, BentoCard } from "@/components/ui/bento";
import { Page } from "@/components/ui/page";
import { Skeleton } from "@/components/ui/skeleton";

export function WorkoutSkeleton() {
  return (
    <Page role="status" aria-busy="true">
      <span className="sr-only">Loading</span>
      <div className="sticky top-0 z-20 -mx-4 -mt-2 flex flex-col gap-3 bg-background px-4 pt-[calc(0.5rem+env(safe-area-inset-top))] pb-3 md:-mx-6 md:px-6">
        <div className="flex items-start justify-between gap-3">
          <div className="flex flex-col gap-1">
            <Skeleton className="h-5 w-32" />
            <Skeleton className="h-9 w-48" />
          </div>
          <Skeleton className="size-11 rounded-full" />
        </div>
        <div className="flex flex-col gap-2">
          <Skeleton className="h-5 w-20" />
          <Skeleton className="h-1.5 rounded-full" />
        </div>
      </div>
      <Bento as="ul">
        {[0, 1].map((key) => (
          <BentoCard as="li" key={key} span="stack">
            <Skeleton className="h-7 w-1/2" />
            <Skeleton className="h-11 w-2/3" />
            <Skeleton className="h-5 w-40" />
            <Skeleton className="h-5 w-32" />
            <div className="flex flex-col gap-3">
              <div className="flex flex-col gap-2">
                <div className="flex gap-3">
                  {[0, 1].map((field) => (
                    <div key={field} className="flex flex-1 flex-col gap-1">
                      <Skeleton className="h-4 w-12" />
                      <Skeleton className="h-14 rounded-xl" />
                    </div>
                  ))}
                </div>
                <Skeleton className="h-12 rounded-full" />
                <div className="h-5" />
              </div>
              <Skeleton className="h-12 rounded-full" />
            </div>
          </BentoCard>
        ))}
      </Bento>
    </Page>
  );
}
