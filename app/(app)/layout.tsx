import { Suspense } from "react";
import { requireSession } from "@/lib/session";
import { AppNav } from "./_components/app-nav";

async function SessionGuard({ children }: { children: React.ReactNode }) {
  await requireSession();
  return (
    <>
      {children}
      <AppNav />
    </>
  );
}

export default function AppLayout({ children }: LayoutProps<"/">) {
  return (
    <Suspense fallback={null}>
      <SessionGuard>{children}</SessionGuard>
    </Suspense>
  );
}
