import { notFound } from "next/navigation";
import { getCatalogGroups } from "@/app/(app)/routine/_queries";
import { requireSession } from "@/lib/session";
import { WorkoutView } from "./_components/workout-view";
import { getWorkoutDetail } from "./_queries";

export default async function WorkoutPage({ params }: PageProps<"/workout/[id]">) {
  const { id } = await params;
  const [, workout, groups] = await Promise.all([
    requireSession(),
    getWorkoutDetail(id),
    getCatalogGroups(),
  ]);
  if (!workout) notFound();

  return <WorkoutView workout={workout} groups={groups} />;
}
