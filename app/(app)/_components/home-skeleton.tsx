import { Bento, BentoCard } from "@/components/ui/bento";
import { Page, PageHeader } from "@/components/ui/page";
import { Skeleton } from "@/components/ui/skeleton";
import { SignOutButton } from "./sign-out-button";

export function HomeSkeleton() {
  return (
    <Page role="status" aria-busy="true">
      <span className="sr-only">Loading</span>
      <PageHeader
        eyebrow="Welcome back"
        title={<Skeleton className="h-9 w-40" />}
        action={<SignOutButton />}
      />
      <Bento as="ul">
        {[0, 1, 2].map((key) => (
          <BentoCard as="li" key={key} span="stack" size="tall">
            <div className="flex flex-col gap-1">
              <Skeleton className="h-7 w-1/2" />
              <Skeleton className="h-5 w-1/4" />
            </div>
            <Skeleton className="h-11 rounded-full" />
          </BentoCard>
        ))}
      </Bento>
    </Page>
  );
}
