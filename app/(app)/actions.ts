"use server";

import { revalidatePath } from "next/cache";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { and, eq, sql } from "drizzle-orm";
import { db } from "@/db";
import {
  routineDayExercises,
  routineDays,
  workoutExercises,
  workouts,
} from "@/db/schema";
import {
  invalidRequest,
  parseId,
  run,
  type ActionState,
} from "@/lib/actions";
import { auth } from "@/lib/auth";
import { todayInAppTimezone } from "@/lib/date";
import { requireSession } from "@/lib/session";
import { getTodayWorkouts } from "./_queries";
import { getTodayCardState } from "./_utils";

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

/**
 * Switches today's session to another day. neon-http has no transactions, so
 * order matters: first create (or reuse) the new workout, and only then delete
 * the abandoned incomplete one; a failure in between leaves two workouts,
 * never zero. Only returns when something went wrong.
 */
export async function switchWorkout(
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  await requireSession();
  const dayId = parseId(formData.get("dayId"));
  if (!dayId) return invalidRequest;

  const today = todayInAppTimezone();
  let newId = "";
  const result = await run(async () => {
    const state = getTodayCardState(await getTodayWorkouts(today));
    if (state.kind !== "in-progress") {
      return { error: "Today's workout is already complete. Start a new one instead." };
    }
    const active = state.workout;
    if (active.dayId === dayId) {
      return { error: "You are already training this day." };
    }

    const [day] = await db
      .select({ name: routineDays.name })
      .from(routineDays)
      .where(eq(routineDays.id, dayId));
    if (!day) return { error: "This day no longer exists." };

    // 1. Create or reuse the new day's workout.
    const [inserted] = await db
      .insert(workouts)
      .values({ dayId, dayName: day.name, date: today })
      .onConflictDoNothing()
      .returning({ id: workouts.id });
    if (inserted) {
      newId = inserted.id;
    } else {
      const [existing] = await db
        .select({ id: workouts.id })
        .from(workouts)
        .where(and(eq(workouts.dayId, dayId), eq(workouts.date, today)));
      newId = existing.id;
    }

    // 2. Only now discard the abandoned workout (cascade removes its sets and
    // completions). Already gone is fine. "Not finished" is re-checked inside
    // the DELETE itself so a workout completed since we read it is never removed.
    await db.delete(workouts).where(
      and(
        eq(workouts.id, active.id),
        sql`(
          select count(*) from ${workoutExercises} where ${workoutExercises.workoutId} = ${workouts.id}
        ) < greatest(1, (
          select count(*) from ${routineDayExercises} where ${routineDayExercises.dayId} = ${workouts.dayId}
        ))`,
      ),
    );
  });
  if (result.error) return result;

  revalidatePath("/");
  redirect(`/workout/${newId}`);
}
