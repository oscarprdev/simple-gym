import { Skeleton } from "@/components/ui/skeleton";

export function CalendarSkeleton() {
  return (
    <main
      role="status"
      aria-busy="true"
      className="mx-auto flex min-h-dvh max-w-md flex-col gap-10 p-6 pb-28"
    >
      <span className="sr-only">Loading</span>
      <header className="flex items-center justify-center pt-6">
        <Skeleton className="h-8 w-40" />
      </header>
      <div className="flex flex-col gap-2">
        <Skeleton className="h-8" />
        {[0, 1, 2, 3, 4].map((week) => (
          <div key={week} className="grid grid-cols-7 justify-items-center">
            {[0, 1, 2, 3, 4, 5, 6].map((day) => (
              <Skeleton key={day} className="size-10 rounded-full" />
            ))}
          </div>
        ))}
      </div>
      <ul className="flex flex-col gap-2">
        {[0, 1, 2].map((key) => (
          <li key={key}>
            <Skeleton className="h-20 rounded-card" />
          </li>
        ))}
      </ul>
    </main>
  );
}
