import { Bento, BentoLabel } from "@/components/ui/bento";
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
export async function Dashboard({ data }: { data: Promise<DashboardData> }) {
  const { rings, streak, weeks, records, lastWorkout, nextGoals } = await data;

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
