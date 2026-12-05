/** Today's workout with the counts needed to decide the Home card state. */
export type TodayWorkout = {
  id: string;
  /** Null when the routine day was deleted (history survives). */
  dayId: string | null;
  dayName: string;
  /** Epoch ms of creation; orders several workouts on the same date. */
  createdAt: number;
  /** Exercises to complete: day template (0 when the day was deleted) plus the ones added to this workout. */
  templateCount: number;
  /** Exercises marked completed in this workout. */
  completedCount: number;
  sets: number;
};

export type TodayCardState =
  | { kind: "none" }
  | { kind: "in-progress"; workout: TodayWorkout }
  | { kind: "completed"; workout: TodayWorkout };

/** Completed = every template and added exercise is done (and at least one is). */
export function isWorkoutCompleted(workout: TodayWorkout): boolean {
  return (
    workout.completedCount > 0 &&
    workout.completedCount >= workout.templateCount
  );
}

function latest(workouts: TodayWorkout[]): TodayWorkout {
  return workouts.reduce((best, w) => (w.createdAt > best.createdAt ? w : best));
}

/**
 * Active workout = latest of today that is not completed; when all are
 * completed, the latest one. A deleted day (no template) cannot be switched.
 */
export function getTodayCardState(workouts: TodayWorkout[]): TodayCardState {
  if (workouts.length === 0) return { kind: "none" };
  const open = workouts.filter((w) => !isWorkoutCompleted(w));
  if (open.length > 0) {
    return { kind: "in-progress", workout: latest(open) };
  }
  return { kind: "completed", workout: latest(workouts) };
}

/** Rotation: the day after the last trained one, wrapping; first day otherwise. */
export function getDefaultDayId(
  orderedDayIds: string[],
  lastDayId: string | null,
): string | null {
  if (orderedDayIds.length === 0) return null;
  const index = lastDayId ? orderedDayIds.indexOf(lastDayId) : -1;
  return orderedDayIds[(index + 1) % orderedDayIds.length];
}
