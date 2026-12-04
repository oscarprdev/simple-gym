import { notFound } from "next/navigation";
import { requireSession } from "@/lib/session";
import { WorkoutView } from "./_components/workout-view";
import { getWorkoutDetail } from "./_queries";

export default async function WorkoutPage({ params }: PageProps<"/workout/[id]">) {
  const { id } = await params;
  const [, workout] = await Promise.all([
    requireSession(),
    getWorkoutDetail(id),
  ]);
  if (!workout) notFound();

  return <WorkoutView workout={workout} />;
}
