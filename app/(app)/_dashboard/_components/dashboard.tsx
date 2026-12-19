import { Bento, BentoCard, BentoLabel } from "@/components/ui/bento";
import { t } from "@/lib/texts";
import type { DashboardData } from "../_queries";
import { GoalsTile } from "./goals-tile";
import { MonthTile } from "./month-tile";
import { MuscleSetsTile } from "./muscle-sets-tile";
import { RecordsTile } from "./records-tile";
import { StreakTile } from "./streak-tile";
import { StrengthTile } from "./strength-tile";
import { WeekTile } from "./week-tile";
import { WeeklySetsChart } from "./weekly-sets-chart";

/**
 * Streams in its own <Suspense>. It receives the promise (started by the page
 * in parallel with today's tiles) and awaits it here, so the page never blocks on it.
 *
 * Order goes from "now" to "over time": this week (days, sessions vs plan,
 * pace), consistency (streak, month), what is left this week per muscle, how
 * the main lifts are moving, weekly volume, and finally records and goals.
 */
export async function Dashboard({
  data,
}: {
  data: Promise<DashboardData | null>;
}) {
  const resolved = await data;
  if (!resolved) {
    return (
      <Bento>
        <BentoCard as="section" size="compact">
          <p className="text-sm text-pretty text-muted-foreground">
            {t("dashboard.unavailable")}
          </p>
        </BentoCard>
      </Bento>
    );
  }
  const { week, streak, month, muscles, strength, weeks, averageSets, records } = resolved;

  return (
    <section aria-labelledby="summary-heading" className="flex flex-col gap-3">
      <BentoLabel id="summary-heading">{t("dashboard.summary")}</BentoLabel>
      <Bento>
        <WeekTile week={week} />
        <StreakTile streak={streak} />
        <MonthTile month={month} />
        <MuscleSetsTile muscles={muscles} />
        <StrengthTile trends={strength} />
        <WeeklySetsChart weeks={weeks} average={averageSets} />
        <RecordsTile records={records} />
        <GoalsTile goals={resolved.nextGoals} total={resolved.goalsTotal} />
      </Bento>
    </section>
  );
}
