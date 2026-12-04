"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { and, count, eq, max, notExists, sql } from "drizzle-orm";
import { db } from "@/db";
import { workoutExercises, workoutSets, workouts } from "@/db/schema";
import {
  done,
  invalidRequest,
  parseId,
  run,
  type ActionState,
} from "@/lib/actions";
import { requireSession } from "@/lib/session";
import { REPS_MAX, WEIGHT_MAX, parseReps, parseWeight } from "./_validation";

export async function addSet(
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  await requireSession();
  const workoutId = parseId(formData.get("workoutId"));
  const exerciseId = parseId(formData.get("exerciseId"));
  if (!workoutId || !exerciseId) return invalidRequest;

  const reps = parseReps(formData.get("reps"));
  const weight = parseWeight(formData.get("weight"));
  if (reps === null) {
    return { error: `Reps must be a whole number from 1 to ${REPS_MAX}.` };
  }
  if (weight === null) {
    return {
      error: `Weight must be from 0 to ${WEIGHT_MAX} kg, up to 2 decimals.`,
    };
  }

  const result = await run(async () => {
    const [{ last }] = await db
      .select({ last: max(workoutSets.position) })
      .from(workoutSets)
      .where(
        and(
          eq(workoutSets.workoutId, workoutId),
          eq(workoutSets.exerciseId, exerciseId),
        ),
      );
    await db.insert(workoutSets).values({
      workoutId,
      exerciseId,
      position: (last ?? -1) + 1,
      reps,
      weight,
    });
  });
  // Unknown workout or exercise id violates a foreign key, or the DB failed.
  if (result.error) return result;

  revalidatePath(`/workout/${workoutId}`);
  return done;
}

export async function updateSet(
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  await requireSession();
  const workoutId = parseId(formData.get("workoutId"));
  const setId = parseId(formData.get("setId"));
  if (!workoutId || !setId) return invalidRequest;

  const reps = parseReps(formData.get("reps"));
  const weight = parseWeight(formData.get("weight"));
  if (reps === null) {
    return { error: `Reps must be a whole number from 1 to ${REPS_MAX}.` };
  }
  if (weight === null) {
    return {
      error: `Weight must be from 0 to ${WEIGHT_MAX} kg, up to 2 decimals.`,
    };
  }

  const result = await run(async () => {
    const rows = await db
      .update(workoutSets)
      .set({ reps, weight })
      .where(
        and(eq(workoutSets.id, setId), eq(workoutSets.workoutId, workoutId)),
      )
      .returning({ id: workoutSets.id });
    if (rows.length === 0) return { error: "This set no longer exists." };
  });
  if (result.error) return result;

  revalidatePath(`/workout/${workoutId}`);
  return done;
}

export async function completeExercise(
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  await requireSession();
  const workoutId = parseId(formData.get("workoutId"));
  const exerciseId = parseId(formData.get("exerciseId"));
  if (!workoutId || !exerciseId) return invalidRequest;

  const result = await run(async () => {
    const [{ total }] = await db
      .select({ total: count() })
      .from(workoutSets)
      .where(
        and(
          eq(workoutSets.workoutId, workoutId),
          eq(workoutSets.exerciseId, exerciseId),
        ),
      );
    if (total === 0) {
      return { error: "Log at least one set before completing this exercise." };
    }
    // Idempotent: completing twice keeps the original completion time.
    await db
      .insert(workoutExercises)
      .values({ workoutId, exerciseId })
      .onConflictDoNothing({
        target: [workoutExercises.workoutId, workoutExercises.exerciseId],
      });
  });
  if (result.error) return result;

  revalidatePath(`/workout/${workoutId}`);
  return done;
}

export async function reopenExercise(
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  await requireSession();
  const workoutId = parseId(formData.get("workoutId"));
  const exerciseId = parseId(formData.get("exerciseId"));
  if (!workoutId || !exerciseId) return invalidRequest;

  const result = await run(async () => {
    const rows = await db
      .delete(workoutExercises)
      .where(
        and(
          eq(workoutExercises.workoutId, workoutId),
          eq(workoutExercises.exerciseId, exerciseId),
        ),
      )
      .returning({ id: workoutExercises.id });
    if (rows.length === 0) return { error: "This exercise is not completed." };
  });
  if (result.error) return result;

  revalidatePath(`/workout/${workoutId}`);
  return done;
}

export async function deleteSet(
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  await requireSession();
  const workoutId = parseId(formData.get("workoutId"));
  const setId = parseId(formData.get("setId"));
  if (!workoutId || !setId) return invalidRequest;

  const result = await run(async () => {
    const rows = await db
      .delete(workoutSets)
      .where(
        and(eq(workoutSets.id, setId), eq(workoutSets.workoutId, workoutId)),
      )
      .returning({ exerciseId: workoutSets.exerciseId });
    if (rows.length === 0) return { error: "This set no longer exists." };

    // Auto-reopen: a completed exercise must keep at least one set, so drop
    // its completion row in a single statement when no sets remain.
    const { exerciseId } = rows[0];
    await db.delete(workoutExercises).where(
      and(
        eq(workoutExercises.workoutId, workoutId),
        eq(workoutExercises.exerciseId, exerciseId),
        notExists(
          db
            .select({ one: sql`1` })
            .from(workoutSets)
            .where(
              and(
                eq(workoutSets.workoutId, workoutId),
                eq(workoutSets.exerciseId, exerciseId),
              ),
            ),
        ),
      ),
    );
  });
  if (result.error) return result;

  revalidatePath(`/workout/${workoutId}`);
  return done;
}

export async function deleteWorkout(
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  await requireSession();
  const workoutId = parseId(formData.get("workoutId"));
  if (!workoutId) return invalidRequest;

  const result = await run(async () => {
    const rows = await db
      .delete(workouts)
      .where(eq(workouts.id, workoutId))
      .returning({ id: workouts.id });
    if (rows.length === 0) return { error: "This workout no longer exists." };
  });
  if (result.error) return result;

  revalidatePath("/");
  redirect("/");
}
