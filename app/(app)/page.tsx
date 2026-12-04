import { requireSession } from "@/lib/session";
import { todayInAppTimezone } from "@/lib/date";
import { Page, PageHeader } from "@/components/ui/page";
import { DayList } from "./_components/day-list";
import { SignOutButton } from "./_components/sign-out-button";
import { getHomeDays } from "./_queries";

export default async function HomePage() {
  const { user } = await requireSession();
  // Read the clock only after the session (request data) so it is not prerendered.
  const days = await getHomeDays(todayInAppTimezone());

  return (
    <Page>
      <PageHeader
        eyebrow="Welcome back"
        title={user.name}
        action={<SignOutButton />}
      />
      <DayList days={days} />
    </Page>
  );
}
