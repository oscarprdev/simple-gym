"use server";

import { revalidatePath } from "next/cache";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { and, eq } from "drizzle-orm";
import { db } from "@/db";
import { routineDays, workouts } from "@/db/schema";
import {
  invalidRequest,
  parseId,
  type ActionState,
} from "@/lib/actions";
import { auth } from "@/lib/auth";
import { todayInAppTimezone } from "@/lib/date";
import { requireSession } from "@/lib/session";

export async function signOut() {
  await auth.api.signOut({ headers: await headers() });
  redirect("/login");
}

/**
 * Creates today's workout for a day (or reuses it if it already exists) and
 * redirects to it. Only returns when something went wrong.
 */
export async function startWorkout(
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  await requireSession();
  const dayId = parseId(formData.get("dayId"));
  if (!dayId) return invalidRequest;

  let workoutId: string;
  try {
    const [day] = await db
      .select({ name: routineDays.name })
      .from(routineDays)
      .where(eq(routineDays.id, dayId));
    if (!day) return { error: "This day no longer exists." };

    const today = todayInAppTimezone();
    const [inserted] = await db
      .insert(workouts)
      .values({ dayId, dayName: day.name, date: today })
      .onConflictDoNothing()
      .returning({ id: workouts.id });
    if (inserted) {
      workoutId = inserted.id;
    } else {
      const [existing] = await db
        .select({ id: workouts.id })
        .from(workouts)
        .where(and(eq(workouts.dayId, dayId), eq(workouts.date, today)));
      workoutId = existing.id;
    }
  } catch {
    return invalidRequest;
  }

  revalidatePath("/");
  redirect(`/workout/${workoutId}`);
}
