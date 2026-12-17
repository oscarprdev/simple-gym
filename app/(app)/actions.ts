"use server";

import { revalidatePath } from "next/cache";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { and, eq, sql } from "drizzle-orm";
import { db } from "@/db";
import {
  routineDays,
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
import { t } from "@/lib/texts";
import { workoutCompletedCount, workoutExerciseTotal } from "./_sql";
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
    if (!day) return { error: t("errors.dayNotFound") };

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
 * Creates a blank workout with no routine day (exercises are added on the page
 * with the picker) and redirects to it. While today already has an unfinished
 * workout it redirects there instead, so a double submit never creates two.
 * Only returns when something went wrong.
 */
export async function startFreeWorkout(): Promise<ActionState> {
  await requireSession();

  const today = todayInAppTimezone();
  let workoutId = "";
  const result = await run(async () => {
    const state = getTodayCardState(await getTodayWorkouts(today));
    if (state.kind === "in-progress") {
      workoutId = state.workout.id;
      return;
    }
    // dayId null: the (day_id, date) unique constraint does not apply.
    const [inserted] = await db
      .insert(workouts)
      .values({ dayId: null, dayName: t("home.freeWorkout.name"), date: today })
      .returning({ id: workouts.id });
    workoutId = inserted.id;
  });
  if (result.error) return result;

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
      return { error: t("errors.workoutAlreadyCompleted") };
    }
    const active = state.workout;
    if (active.dayId === dayId) {
      return { error: t("errors.sameDay") };
    }

    const [day] = await db
      .select({ name: routineDays.name })
      .from(routineDays)
      .where(eq(routineDays.id, dayId));
    if (!day) return { error: t("errors.dayNotFound") };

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
        sql`${workoutCompletedCount} < greatest(1, ${workoutExerciseTotal})`,
      ),
    );
  });
  if (result.error) return result;

  revalidatePath("/");
  redirect(`/workout/${newId}`);
}
