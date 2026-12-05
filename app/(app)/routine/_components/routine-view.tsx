import { ViewTransition } from "react";
import { Bento, BentoCard } from "@/components/ui/bento";
import { Page, PageHeader } from "@/components/ui/page";
import { t } from "@/lib/texts";
import type { CatalogGroup, RoutineDay } from "../_types";
import { exercisePlacements } from "../_utils";
import { AddDayForm } from "./add-day-form";
import { DayCard } from "./day-card";

export function RoutineView({
  days,
  groups,
}: {
  days: RoutineDay[];
  groups: CatalogGroup[];
}) {
  // Built once; each day card slices it for its picker (star on exercises of other days).
  const placements = exercisePlacements(days);

  // Each tile sits in a ViewTransition: deleting a day fades it out, default="none" keeps other updates static.
  return (
    <Page>
      <PageHeader
        title={t("routine.title")}
        description={
          days.length === 0
            ? t("routine.description.empty")
            : t("routine.description.filled")
        }
      />
      <Bento as="ul">
        <BentoCard as="li" size="compact">
          <AddDayForm />
        </BentoCard>
        {days.map((day) => (
          <ViewTransition key={day.id} exit="list-exit" default="none">
            <DayCard
              day={day}
              groups={groups}
              placements={placements}
              defaultOpen={days.length === 1}
            />
          </ViewTransition>
        ))}
      </Bento>
    </Page>
  );
}
