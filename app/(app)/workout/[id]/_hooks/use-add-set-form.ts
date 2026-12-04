"use client";

import { useActionForm } from "../../../_hooks/use-action-form";
import { addSet } from "../actions";

/** Add-set form state: the shared action form bound to the `addSet` action. */
export function useAddSetForm() {
  return useActionForm(addSet);
}
