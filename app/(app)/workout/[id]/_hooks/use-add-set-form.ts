"use client";

import { useActionForm } from "@/hooks/use-action-form";
import { addSet } from "../actions";
import { startStopwatch } from "./stopwatch-store";

/**
 * Add-set form state: the shared action form bound to `addSet`. The rest
 * stopwatch restarts the instant the form is submitted and is rolled back if
 * the action reports an error.
 */
export function useAddSetForm() {
  return useActionForm(async (prev, formData) => {
    const undo = startStopwatch();
    const result = await addSet(prev, formData);
    if (result.error) undo();
    return result;
  });
}
