"use server";

import { revalidatePath } from "next/cache";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { exerciseGoals } from "@/db/schema";
import {
  done,
  invalidRequest,
  parseId,
  run,
  type ActionState,
} from "@/lib/actions";
import { requireSession } from "@/lib/session";
import { t } from "@/lib/texts";
import { REPS_MAX, WEIGHT_MAX, parseReps, parseWeight } from "./_validation";

function refresh(workoutId: string) {
  revalidatePath(`/workout/${workoutId}`);
  // The dashboard will read goals later.
  revalidatePath("/");
}

export async function setGoal(
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  await requireSession();
  const workoutId = parseId(formData.get("workoutId"));
  const exerciseId = parseId(formData.get("exerciseId"));
  if (!workoutId || !exerciseId) return invalidRequest;

  const weight = parseWeight(formData.get("weight"));
  const reps = parseReps(formData.get("reps"));
  if (weight === null || weight <= 0) {
    return { error: t("errors.invalidGoalWeight", { max: WEIGHT_MAX }) };
  }
  if (reps === null) {
    return { error: t("errors.invalidReps", { max: REPS_MAX }) };
  }

  const result = await run(async () => {
    await db
      .insert(exerciseGoals)
      .values({ exerciseId, targetWeight: weight, targetReps: reps })
      .onConflictDoUpdate({
        target: exerciseGoals.exerciseId,
        set: { targetWeight: weight, targetReps: reps, updatedAt: new Date() },
      });
  });
  // Unknown exercise id violates the foreign key, or the DB failed.
  if (result.error) return result;

  refresh(workoutId);
  return done;
}

export async function clearGoal(
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  await requireSession();
  const workoutId = parseId(formData.get("workoutId"));
  const exerciseId = parseId(formData.get("exerciseId"));
  if (!workoutId || !exerciseId) return invalidRequest;

  const result = await run(async () => {
    await db
      .delete(exerciseGoals)
      .where(eq(exerciseGoals.exerciseId, exerciseId));
  });
  if (result.error) return result;

  refresh(workoutId);
  return done;
}
