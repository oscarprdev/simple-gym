import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";

export function RoutineSkeleton() {
  return (
    <main
      role="status"
      aria-busy="true"
      className="mx-auto flex min-h-dvh max-w-md flex-col gap-10 p-6 pb-28"
    >
      <span className="sr-only">Loading</span>
      <header className="flex flex-col gap-2 pt-6">
        <h1 className="text-4xl font-semibold text-balance">Routine</h1>
        <Skeleton className="h-5 w-3/4" />
      </header>
      <ul className="flex flex-col gap-4">
        {[3, 2].map((rows, key) => (
          <li key={key}>
            <Card className="gap-6 p-6">
              <div className="flex h-10 items-center">
                <Skeleton className="h-8 w-1/2" />
              </div>
              <ul className="flex flex-col">
                {Array.from({ length: rows }, (_, row) => (
                  <li key={row} className="flex min-h-11 items-center">
                    <Skeleton className="h-5 w-2/3" />
                  </li>
                ))}
              </ul>
              <Skeleton className="h-9 w-36 rounded-full" />
            </Card>
          </li>
        ))}
      </ul>
      <div className="flex gap-3">
        <Skeleton className="h-12 flex-1 rounded-xl" />
        <Skeleton className="h-12 w-24 rounded-full" />
      </div>
    </main>
  );
}
