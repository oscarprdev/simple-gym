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
    <main className="mx-auto flex min-h-dvh max-w-md flex-col gap-10 p-6 pb-28">
      <header className="flex flex-col gap-2 pt-6">
        <h1 className="text-4xl font-semibold text-balance">Routine</h1>
        <p className="text-sm text-pretty text-muted-foreground">
          {days.length === 0
            ? "Start by naming your first training day."
            : "Your training days and their exercises."}
        </p>
      </header>
      {days.length > 0 ? (
        <ul className="flex flex-col gap-4">
          {days.map((day) => (
            <li key={day.id}>
              <DayCard day={day} groups={groups} />
            </li>
          ))}
        </ul>
      ) : null}
      <AddDayForm />
    </main>
  );
}
