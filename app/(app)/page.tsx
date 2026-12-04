import { Suspense } from "react";
import { requireSession } from "@/lib/session";
import { todayInAppTimezone } from "@/lib/date";
import { Page, PageHeader } from "@/components/ui/page";
import { DayList } from "./_components/day-list";
import { SignOutButton } from "./_components/sign-out-button";
import { Dashboard } from "./_dashboard/_components/dashboard";
import { DashboardSkeleton } from "./_dashboard/_components/dashboard-skeleton";
import { getDashboardData } from "./_dashboard/_queries";
import { getHomeDays } from "./_queries";

export default async function HomePage() {
  const { user } = await requireSession();
  // Read the clock only after the session (request data) so it is not prerendered.
  const today = todayInAppTimezone();

  // Start the dashboard queries now so they run alongside today's tiles; the
  // dashboard awaits the promise inside its own <Suspense> and streams in later.
  // A failing summary query must not take today's tiles down: degrade to null.
  const dashboard = getDashboardData(today).catch((error: unknown) => {
    console.error("Dashboard data failed", error);
    return null;
  });
  const days = await getHomeDays(today);

  return (
    <Page>
      <PageHeader
        eyebrow="Welcome back"
        title={user.name}
        action={<SignOutButton />}
      />
      <DayList days={days} />
      <Suspense fallback={<DashboardSkeleton />}>
        <Dashboard data={dashboard} />
      </Suspense>
    </Page>
  );
}
