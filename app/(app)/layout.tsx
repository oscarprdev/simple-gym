import { Suspense } from "react";
import { requireSession } from "@/lib/session";
import { AppNav } from "./_components/app-nav";
import { PageSkeleton } from "./_components/page-skeleton";

async function SessionGuard({ children }: { children: React.ReactNode }) {
  await requireSession();
  return children;
}

export default function AppLayout({ children }: LayoutProps<"/">) {
  return (
    <>
      <Suspense fallback={<PageSkeleton />}>
        <SessionGuard>{children}</SessionGuard>
      </Suspense>
      {/* usePathname() is runtime data on dynamic routes; the nav is fixed, so an empty fallback shifts nothing. */}
      <Suspense fallback={null}>
        <AppNav />
      </Suspense>
    </>
  );
}
