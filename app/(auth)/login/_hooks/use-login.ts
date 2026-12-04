"use client";

import { useActionState } from "react";
import { login, type LoginState } from "../actions";

const initialState: LoginState = { error: null };

export function useLogin() {
  const [state, formAction, isPending] = useActionState(login, initialState);
  return { error: state.error, formAction, isPending };
}
