"use client";

import { useLogin } from "../_hooks/use-login";
import { LoginForm } from "./login-form";

export function LoginContainer() {
  const { error, formAction, isPending } = useLogin();
  return <LoginForm action={formAction} error={error} isPending={isPending} />;
}
