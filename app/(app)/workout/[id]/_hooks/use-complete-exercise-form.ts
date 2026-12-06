"use client";

import { useActionForm } from "@/hooks/use-action-form";
import { completeExercise } from "../actions";
import { clearStopwatch } from "./stopwatch-store";

/** Complete-exercise form state: hides the rest stopwatch on submit, restores it on error. */
export function useCompleteExerciseForm() {
  return useActionForm(async (prev, formData) => {
    const undo = clearStopwatch();
    const result = await completeExercise(prev, formData);
    if (result.error) undo();
    return result;
  });
}
