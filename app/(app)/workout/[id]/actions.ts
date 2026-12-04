"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { and, count, eq, max } from "drizzle-orm";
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

const REPS_PATTERN = /^\d{1,3}$/;
const WEIGHT_PATTERN = /^\d{1,4}([.,]\d{1,2})?$/;
const REPS_MAX = 100;
const WEIGHT_MAX = 1000;

function parseReps(value: FormDataEntryValue | null): number | null {
  if (typeof value !== "string") return null;
  const text = value.trim();
  if (!REPS_PATTERN.test(text)) return null;
  const reps = Number(text);
  return reps >= 1 && reps <= REPS_MAX ? reps : null;
}

function parseWeight(value: FormDataEntryValue | null): number | null {
  if (typeof value !== "string") return null;
  const text = value.trim();
  if (!WEIGHT_PATTERN.test(text)) return null;
  const weight = Number(text.replace(",", "."));
  return weight >= 0 && weight <= WEIGHT_MAX ? weight : null;
}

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
  const setId = parseId(formData.get("setId"));
  if (!setId) return invalidRequest;

  let workoutId = "";
  const result = await run(async () => {
    const rows = await db
      .delete(workoutSets)
      .where(eq(workoutSets.id, setId))
      .returning({ workoutId: workoutSets.workoutId });
    if (rows.length === 0) return { error: "This set no longer exists." };
    workoutId = rows[0].workoutId;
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
