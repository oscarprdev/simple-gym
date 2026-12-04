export type LoggedSet = { id: string; reps: number; weight: number };

export type PastSet = { reps: number; weight: number };

export type PastSession = {
  workoutId: string;
  date: string;
  sets: PastSet[];
};

export type WorkoutExercise = {
  exerciseId: string;
  name: string;
  sets: LoggedSet[];
  /** Up to 3 previous sessions of this exercise, most recent first. */
  history: PastSession[];
  /** Completion time (epoch ms); null while the exercise is pending. */
  completedAt: number | null;
};

export type WorkoutDetail = {
  id: string;
  dayName: string;
  date: string;
  exercises: WorkoutExercise[];
};
