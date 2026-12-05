import { ViewTransition } from "react";
import { ROW_HOVER } from "@/components/ui/row-hover";
import { MUTABLE_STAGGER, staggerStyle } from "@/lib/stagger";
import { t } from "@/lib/texts";
import type { LoggedSet } from "../_types";
import { formatSet } from "../_utils";
import { DeleteSetButton } from "./delete-set-button";
import { EMPTY_LINE_TEXT } from "./workout-layout";

export function LoggedSets({
  workoutId,
  sets,
  exerciseName,
}: {
  workoutId: string;
  sets: LoggedSet[];
  exerciseName: string;
}) {
  if (sets.length === 0) {
    return <p className={`${EMPTY_LINE_TEXT} text-muted-foreground`}>{t("workout.logged.empty")}</p>;
  }

  return (
    <section aria-label={t("workout.logged.label")} className="flex flex-col gap-1">
      <h3 className="text-sm font-medium text-muted-foreground">{t("workout.logged.label")}</h3>
      <ol className="flex flex-col">
        {sets.map((set, index) => (
          <ViewTransition key={set.id} exit="list-exit" default="none">
            <li
              style={staggerStyle(index, MUTABLE_STAGGER)}
              className={`animate-list-item flex min-h-11 items-center justify-between gap-2 ${ROW_HOVER}`}
            >
              <span className="flex items-baseline gap-4 tabular-nums">
                <span className="w-5 text-sm text-muted-foreground">
                  {index + 1}
                </span>
                <span className="text-xl font-semibold">{formatSet(set)}</span>
              </span>
              <DeleteSetButton
                workoutId={workoutId}
                setId={set.id}
                label={t("workout.editSet.delete", {
                  position: index + 1,
                  exercise: exerciseName,
                })}
              />
            </li>
          </ViewTransition>
        ))}
      </ol>
    </section>
  );
}
