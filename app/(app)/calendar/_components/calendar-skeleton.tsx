import { Bento, BentoCard } from "@/components/ui/bento";
import { Page, PageHeader } from "@/components/ui/page";
import { Skeleton } from "@/components/ui/skeleton";

export function CalendarSkeleton() {
  return (
    <Page role="status" aria-busy="true">
      <span className="sr-only">Loading</span>
      <PageHeader title="Calendar" />
      <Bento>
        <BentoCard as="section" span="stack" size="compact" className="gap-1">
          <div className="flex h-11 items-center justify-between">
            <Skeleton className="size-11 rounded-full" />
            <Skeleton className="h-7 w-32" />
            <Skeleton className="size-11 rounded-full" />
          </div>
          <div className="flex flex-col gap-1">
            <Skeleton className="h-8" />
            {[0, 1, 2, 3, 4].map((week) => (
              <div key={week} className="grid grid-cols-7 justify-items-center">
                {[0, 1, 2, 3, 4, 5, 6].map((day) => (
                  <Skeleton
                    key={day}
                    className="aspect-square w-full max-w-11 rounded-full"
                  />
                ))}
              </div>
            ))}
          </div>
          <div className="flex justify-center pt-2">
            <Skeleton className="h-4 w-32" />
          </div>
        </BentoCard>
        <BentoCard as="section" span="stack" size="compact">
          <Skeleton className="mx-2 mt-2 h-5 w-20" />
          {[0, 1, 2].map((key) => (
            <Skeleton key={key} className="h-14 rounded-xl" />
          ))}
        </BentoCard>
      </Bento>
    </Page>
  );
}
