import { t } from "@/lib/texts";
import { requireSession } from "@/lib/session";
import { todayInAppTimezone } from "@/lib/date";
import { adjacentMonths, buildMonthGrid, resolveMonth } from "@/lib/calendar";
import { Bento, BentoCard } from "@/components/ui/bento";
import { Page, PageHeader } from "@/components/ui/page";
import { MONTH_CARD_GAP } from "./_components/calendar-layout";
import { MonthGrid, MonthLegend } from "./_components/month-grid";
import { MonthHeader } from "./_components/month-header";
import { MonthWorkoutList } from "./_components/month-workout-list";
import { getMonthWorkouts } from "./_queries";

export default async function CalendarPage({
  searchParams,
}: PageProps<"/calendar">) {
  const [{ month: rawMonth }] = await Promise.all([
    searchParams,
    requireSession(),
  ]);
  // Read the clock only after request data so it is not prerendered.
  const today = todayInAppTimezone();
  const month = resolveMonth(rawMonth, today);
  const workouts = await getMonthWorkouts(month);

  return (
    <Page>
      <PageHeader title={t("calendar.title")} />
      <Bento>
        <BentoCard as="section" span="stack" size="compact" className={MONTH_CARD_GAP}>
          <MonthHeader month={month} {...adjacentMonths(month, today)} />
          <MonthGrid
            month={month}
            weeks={buildMonthGrid(month)}
            today={today}
            workouts={workouts}
          />
          <MonthLegend />
        </BentoCard>
        <MonthWorkoutList workouts={workouts} />
      </Bento>
    </Page>
  );
}
