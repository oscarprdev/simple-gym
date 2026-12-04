export type RoutineExercise = {
  entryId: string;
  exerciseId: string;
  name: string;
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
