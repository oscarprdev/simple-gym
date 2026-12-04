"use client";

import { useActionState } from "react";
import type { ActionState } from "@/lib/actions";

const initialState: ActionState = { error: null };

type FormAction = (
  prev: ActionState,
  formData: FormData,
) => Promise<ActionState>;

/**
 * Wraps a server action for a form: exposes the action, pending flag and
 * validation error, plus the submitted `values` after a failure. `onSuccess` runs after the action resolves without error.
 */
export function useActionForm(action: FormAction, onSuccess?: () => void) {
  const [state, formAction, pending] = useActionState(
    async (prev: ActionState, formData: FormData) => {
      const next = await action(prev, formData);
      if (!next.error) {
        onSuccess?.();
        return next;
      }
      // React resets uncontrolled fields after the action, so echo what was typed.
      const values: Record<string, string> = {};
      for (const [key, value] of formData) {
        if (typeof value === "string") values[key] = value;
      }
      return { ...next, values };
    },
    initialState,
  );

  return { error: state.error, values: state.values, formAction, pending };
}
