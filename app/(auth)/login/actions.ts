"use server";

import { redirect } from "next/navigation";
import { APIError } from "better-auth/api";
import { auth } from "@/lib/auth";

export type LoginState = { error: string | null };

export async function login(
  _prev: LoginState,
  formData: FormData,
): Promise<LoginState> {
  const username = String(formData.get("username") ?? "").trim();
  const password = String(formData.get("password") ?? "");

  if (!username || !password) {
    return { error: "Enter your username and password." };
  }

  try {
    await auth.api.signInUsername({ body: { username, password } });
  } catch (error) {
    if (error instanceof APIError) {
      return { error: "Invalid username or password." };
    }
    throw error;
  }

  redirect("/");
}
