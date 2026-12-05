import { Bento, BentoCard } from "@/components/ui/bento";
import { Page, PageHeader } from "@/components/ui/page";
import { t } from "@/lib/texts";
import type { CatalogGroup, RoutineDay } from "../_types";
import { AddDayForm } from "./add-day-form";
import { DayCard } from "./day-card";

export function RoutineView({
  days,
  groups,
}: {
  days: RoutineDay[];
  groups: CatalogGroup[];
}) {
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
          <DayCard
            key={day.id}
            day={day}
            groups={groups}
            defaultOpen={days.length === 1}
          />
        ))}
      </Bento>
    </Page>
  );
}
