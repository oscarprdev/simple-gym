import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";

/** Generic fallback for the session guard: heading plus two cards. */
export function PageSkeleton() {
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
              <Skeleton className="h-11 rounded-full" />
            </Card>
          </li>
        ))}
      </ul>
    </main>
  );
}
