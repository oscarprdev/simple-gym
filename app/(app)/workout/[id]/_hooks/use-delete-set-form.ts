"use client";

import { useActionForm } from "../../../_hooks/use-action-form";
import { deleteSet } from "../actions";

/** Delete-set form state: the shared action form bound to `deleteSet`. */
export function useDeleteSetForm() {
  return useActionForm(deleteSet);
}
