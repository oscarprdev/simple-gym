import type { MuscleGroup } from "@/lib/muscle-load";

export type RoutineExercise = {
  entryId: string;
  exerciseId: string;
  name: string;
  muscleGroup: MuscleGroup;
  /** Spanish label of `muscleGroup`, resolved on the server. */
  groupLabel: string;
  /** Planned sets (1-20). */
  sets: number;
};

export type RoutineDay = {
  id: string;
  name: string;
  exercises: RoutineExercise[];
};

export type CatalogExercise = { id: string; name: string };

export type CatalogGroup = {
  muscleGroup: string;
  label: string;
  exercises: CatalogExercise[];
};
