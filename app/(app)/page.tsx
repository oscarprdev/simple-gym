import { requireSession } from "@/lib/session";
import { todayInAppTimezone } from "@/lib/date";
import { DayList } from "./_components/day-list";
import { SignOutButton } from "./_components/sign-out-button";
import { getHomeDays } from "./_queries";

export default async function HomePage() {
  const { user } = await requireSession();
  // Read the clock only after the session (request data) so it is not prerendered.
  const days = await getHomeDays(todayInAppTimezone());

  return (
    <main className="mx-auto flex min-h-dvh max-w-md flex-col gap-10 p-6 pb-28">
      <header className="flex justify-end">
        <SignOutButton />
      </header>
      <section className="flex flex-col gap-2">
        <p className="text-sm text-muted-foreground">Welcome back</p>
        <h1 className="text-5xl font-semibold text-balance">{user.name}</h1>
      </section>
      <DayList days={days} />
    </main>
  );
}
