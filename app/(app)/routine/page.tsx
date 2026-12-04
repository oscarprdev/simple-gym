import { requireSession } from "@/lib/session";
import { RoutineView } from "./_components/routine-view";
import { getCatalogGroups, getRoutineDays } from "./_queries";

export default async function RoutinePage() {
  const [, days, groups] = await Promise.all([
    requireSession(),
    getRoutineDays(),
    getCatalogGroups(),
  ]);

  return <RoutineView days={days} groups={groups} />;
}
