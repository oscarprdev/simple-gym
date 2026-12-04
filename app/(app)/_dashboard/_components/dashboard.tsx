import { Bento, BentoCard, BentoLabel } from "@/components/ui/bento";
import type { DashboardData } from "../_queries";
import { ActivityRings } from "./activity-rings";
import { GoalsTile } from "./goals-tile";
import { LastWorkoutTile } from "./last-workout-tile";
import { RecordsTile } from "./records-tile";
import { StreakTile } from "./streak-tile";
import { VolumeChart } from "./volume-chart";

/**
 * Streams in its own <Suspense>. It receives the promise (started by the page
 * in parallel with today's tiles) and awaits it here, so the page never blocks on it.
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
            Your summary is unavailable right now. Try again in a moment.
          </p>
        </BentoCard>
      </Bento>
    );
  }
  const { rings, streak, weeks, records, lastWorkout, nextGoals } = resolved;

  return (
    <section aria-labelledby="summary-heading" className="flex flex-col gap-3">
      <BentoLabel id="summary-heading">Summary</BentoLabel>
      <Bento>
        <ActivityRings rings={rings} />
        <StreakTile streak={streak} />
        <LastWorkoutTile workout={lastWorkout} />
        <VolumeChart weeks={weeks} />
        <RecordsTile records={records} />
        <GoalsTile goals={nextGoals} total={rings.goals.total} />
      </Bento>
    </section>
  );
}
