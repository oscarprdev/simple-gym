import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";

export function WorkoutSkeleton() {
  return (
    <main
      role="status"
      aria-busy="true"
      className="mx-auto flex min-h-dvh max-w-md flex-col gap-10 p-6 pb-28"
    >
      <span className="sr-only">Loading</span>
      <header className="flex flex-col gap-2 pt-6">
        <Skeleton className="h-5 w-24" />
        <Skeleton className="h-10 w-2/3" />
      </header>
      <ul className="flex flex-col gap-4">
        {[0, 1].map((key) => (
          <li key={key}>
            <Card className="gap-6 p-6">
              <Skeleton className="h-8 w-1/2" />
              <div className="flex flex-col gap-3">
                <Skeleton className="h-5 w-24" />
                {[0, 1].map((session) => (
                  <div key={session} className="flex flex-col gap-1">
                    <Skeleton className="h-4 w-16" />
                    <Skeleton className="h-6 w-3/4" />
                  </div>
                ))}
              </div>
              <div className="flex flex-col gap-1">
                <Skeleton className="h-5 w-12" />
                <div className="flex min-h-11 items-center">
                  <Skeleton className="h-5 w-1/3" />
                </div>
              </div>
              <div className="flex flex-col gap-3">
                <div className="flex gap-3">
                  {[0, 1].map((field) => (
                    <div key={field} className="flex flex-1 flex-col gap-1">
                      <Skeleton className="h-4 w-12" />
                      <Skeleton className="h-14 rounded-xl" />
                    </div>
                  ))}
                </div>
                <Skeleton className="h-12 rounded-full" />
              </div>
            </Card>
          </li>
        ))}
      </ul>
      <Skeleton className="h-11 w-36 rounded-full" />
    </main>
  );
}
