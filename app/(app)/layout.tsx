import { Suspense } from "react";
import { requireSession } from "@/lib/session";

async function SessionGuard({ children }: { children: React.ReactNode }) {
  await requireSession();
  return children;
}

export default function AppLayout({ children }: LayoutProps<"/">) {
  return (
    <Suspense fallback={null}>
      <SessionGuard>{children}</SessionGuard>
    </Suspense>
  );
}
