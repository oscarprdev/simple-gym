"use server";

import { redirect } from "next/navigation";
import { APIError } from "better-auth/api";
import { auth } from "@/lib/auth";
import { t } from "@/lib/texts";

export type LoginState = { error: string | null };

export async function login(
  _prev: LoginState,
  formData: FormData,
): Promise<LoginState> {
  const username = String(formData.get("username") ?? "").trim();
  const password = String(formData.get("password") ?? "");

  if (!username || !password) {
    return { error: t("auth.login.missingCredentials") };
  }

  try {
    await auth.api.signInUsername({ body: { username, password } });
  } catch (error) {
    if (error instanceof APIError) {
      return { error: t("auth.login.invalidCredentials") };
    }
    throw error;
  }

  redirect("/");
}
