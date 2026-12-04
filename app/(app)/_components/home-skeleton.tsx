import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { SignOutButton } from "./sign-out-button";

export function HomeSkeleton() {
  return (
    <main
      role="status"
      aria-busy="true"
      className="mx-auto flex min-h-dvh max-w-md flex-col gap-10 p-6 pb-28"
    >
      <span className="sr-only">Loading</span>
      <header className="flex justify-end">
        <SignOutButton />
      </header>
      <section className="flex flex-col gap-2">
        <p className="text-sm text-muted-foreground">Welcome back</p>
        <Skeleton className="h-12 w-2/3" />
      </section>
      <ul className="flex flex-col gap-4">
        {[0, 1, 2].map((key) => (
          <li key={key}>
            <Card className="gap-6 p-6">
              <div className="flex flex-col gap-1">
                <Skeleton className="h-8 w-1/2" />
                <Skeleton className="h-5 w-1/4" />
              </div>
              <Skeleton className="h-11 rounded-full" />
            </Card>
          </li>
        ))}
      </ul>
    </main>
  );
}
