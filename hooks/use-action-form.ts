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
 * validation error. `onSuccess` runs after the action resolves without error.
 */
export function useActionForm(action: FormAction, onSuccess?: () => void) {
  const [state, formAction, pending] = useActionState(
    async (prev: ActionState, formData: FormData) => {
      const next = await action(prev, formData);
      if (!next.error) onSuccess?.();
      return next;
    },
    initialState,
  );

  return { error: state.error, formAction, pending };
}
