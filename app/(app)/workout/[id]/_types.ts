import type { MuscleGroup } from "@/lib/muscle-load";

export type LoggedSet = { id: string; reps: number; weight: number };

export type PastSet = { reps: number; weight: number };

export type PastSession = {
  workoutId: string;
  date: string;
  sets: PastSet[];
};

/** Target weight (kg) x target reps for one exercise. */
export type Goal = { weight: number; reps: number };

/** Lifetime weights (kg) for one exercise, used to derive goal progress and PRs. */
export type LiftStats = {
  /** Heaviest weight with reps >= goal reps, all history including this workout. */
  qualifying: number | null;
  /** Heaviest weight at any reps, all history including this workout. */
  heaviest: number | null;
  /** Heaviest weight ever, excluding this workout. */
  previousHeaviest: number | null;
};

export type WorkoutExercise = {
  exerciseId: string;
  name: string;
  muscleGroup: MuscleGroup;
  /** Added to this workout on the fly (not in the day template). */
  added: boolean;
  sets: LoggedSet[];
  /** Up to 3 previous sessions of this exercise, most recent first. */
  history: PastSession[];
  /** Completion time (epoch ms); null while the exercise is pending. */
  completedAt: number | null;
  /** Planned sets from the day template; null when there is no plan for it. */
  plannedSets: number | null;
  goal: Goal | null;
  stats: LiftStats;
};

export type WorkoutDetail = {
  id: string;
  dayName: string;
  date: string;
  exercises: WorkoutExercise[];
  /** Every exercise already in this workout (template, added, logged): the picker offers none of them. */
  presentExerciseIds: string[];
  /** Time (epoch ms) of the most recent set in this workout; null when none. Drives the rest timer. */
  lastSetAt: number | null;
};
