import { Check, TrendingUp } from "lucide-react";
import { Dialog, DialogTrigger } from "@/components/ui/dialog";
import type { WorkoutExercise } from "../_types";
import { isNewPr, summarizeSets } from "../_utils";
import { ExerciseSheet } from "./exercise-sheet";

export function CompletedChip({
  workoutId,
  exercise,
}: {
  workoutId: string;
  exercise: WorkoutExercise;
}) {
  return (
    <li className="shrink-0 snap-start">
      <Dialog>
        <DialogTrigger className="flex min-h-11 max-w-72 items-center gap-2 rounded-full bg-card px-4 text-sm transition-[scale] duration-(--motion-press) outline-none active:scale-[0.98] focus-visible:ring-2 focus-visible:ring-ring">
          <Check className="size-5 shrink-0" aria-hidden />
          <span className="truncate font-medium">{exercise.name}</span>
          <span className="shrink-0 text-muted-foreground tabular-nums">
            {summarizeSets(exercise.sets)}
          </span>
          {isNewPr(exercise.sets, exercise.stats.previousHeaviest) ? (
            <>
              <TrendingUp className="size-5 shrink-0" aria-hidden />
              <span className="sr-only">New PR</span>
            </>
          ) : null}
        </DialogTrigger>
        <ExerciseSheet workoutId={workoutId} exercise={exercise} />
      </Dialog>
    </li>
  );
}
