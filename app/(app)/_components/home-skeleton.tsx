import { BentoCard } from "@/components/ui/bento";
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
      <BentoCard as="div">
        <Skeleton className="h-5 w-16" />
        <div className="flex flex-col gap-3">
          <Skeleton className="h-11 rounded-xl" />
          <Skeleton className="h-11 rounded-full" />
        </div>
      </BentoCard>
    </Page>
  );
}
