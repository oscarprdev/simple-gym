"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { and, eq, max } from "drizzle-orm";
import { db } from "@/db";
import { workoutSets, workouts } from "@/db/schema";
import { requireSession } from "@/lib/session";
import { parseId, type ActionState } from "../../_types";

const REPS_PATTERN = /^\d{1,3}$/;
const WEIGHT_PATTERN = /^\d{1,4}([.,]\d{1,2})?$/;
const REPS_MAX = 100;
const WEIGHT_MAX = 1000;

const invalidRequest = { error: "Something went wrong. Please try again." };
const failed = { error: "Something went wrong. Try again." };
const done: ActionState = { error: null };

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

  try {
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
  } catch {
    // Unknown workout or exercise id violates a foreign key, or the DB failed.
    return failed;
  }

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

  try {
    const rows = await db
      .delete(workoutSets)
      .where(eq(workoutSets.id, setId))
      .returning({ workoutId: workoutSets.workoutId });
    if (rows.length === 0) return { error: "This set no longer exists." };
    revalidatePath(`/workout/${rows[0].workoutId}`);
  } catch {
    return failed;
  }
  return done;
}

export async function deleteWorkout(
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  await requireSession();
  const workoutId = parseId(formData.get("workoutId"));
  if (!workoutId) return invalidRequest;

  try {
    const rows = await db
      .delete(workouts)
      .where(eq(workouts.id, workoutId))
      .returning({ id: workouts.id });
    if (rows.length === 0) return { error: "This workout no longer exists." };
  } catch {
    return failed;
  }

  revalidatePath("/");
  redirect("/");
}
