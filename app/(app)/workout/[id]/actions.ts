"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { and, count, eq, inArray, max, notExists, sql } from "drizzle-orm";
import { db } from "@/db";
import {
  routineDayExercises,
  workoutAddedExercises,
  workoutExercises,
  workoutSets,
  workouts,
} from "@/db/schema";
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
    return { error: t("errors.invalidReps", { max: REPS_MAX }) };
  }
  if (weight === null) {
    return { error: t("errors.invalidWeight", { max: WEIGHT_MAX }) };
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
    return { error: t("errors.invalidReps", { max: REPS_MAX }) };
  }
  if (weight === null) {
    return { error: t("errors.invalidWeight", { max: WEIGHT_MAX }) };
  }

  const result = await run(async () => {
    const rows = await db
      .update(workoutSets)
      .set({ reps, weight })
      .where(
        and(eq(workoutSets.id, setId), eq(workoutSets.workoutId, workoutId)),
      )
      .returning({ id: workoutSets.id });
    if (rows.length === 0) return { error: t("errors.setNotFound") };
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
      return { error: t("errors.logSetFirst") };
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
    if (rows.length === 0) return { error: t("errors.exerciseNotCompleted") };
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
    if (rows.length === 0) return { error: t("errors.setNotFound") };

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
    if (rows.length === 0) return { error: t("errors.workoutNotFound") };
  });
  if (result.error) return result;

  revalidatePath("/");
  redirect("/");
}

/** Home counts exercises (template + added), the routine shows its own list. */
function revalidateWorkoutViews() {
  revalidatePath("/workout/[id]", "page");
  revalidatePath("/");
  revalidatePath("/routine");
}

const MAX_ADDED_PER_REQUEST = 50;

/**
 * Adds exercises to THIS workout only (never the routine template). Rejects the
 * whole request when any exercise is already in the workout (template or added)
 * so a stale picker cannot create duplicates.
 */
export async function addWorkoutExercises(
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  await requireSession();
  const workoutId = parseId(formData.get("workoutId"));
  const exerciseIds = [
    ...new Set(formData.getAll("exerciseId").map(parseId)),
  ].filter((id): id is string => id !== null);
  if (!workoutId) return invalidRequest;
  if (exerciseIds.length === 0) return { error: t("errors.selectExercise") };
  if (exerciseIds.length > MAX_ADDED_PER_REQUEST) return invalidRequest;

  const result = await run(async () => {
    const [workout] = await db
      .select({ dayId: workouts.dayId })
      .from(workouts)
      .where(eq(workouts.id, workoutId));
    if (!workout) return { error: t("errors.workoutNotFound") };

    const [inTemplate, alreadyAdded, [{ last }]] = await Promise.all([
      workout.dayId
        ? db
            .select({ id: routineDayExercises.exerciseId })
            .from(routineDayExercises)
            .where(
              and(
                eq(routineDayExercises.dayId, workout.dayId),
                inArray(routineDayExercises.exerciseId, exerciseIds),
              ),
            )
        : Promise.resolve([]),
      db
        .select({ id: workoutAddedExercises.exerciseId })
        .from(workoutAddedExercises)
        .where(
          and(
            eq(workoutAddedExercises.workoutId, workoutId),
            inArray(workoutAddedExercises.exerciseId, exerciseIds),
          ),
        ),
      db
        .select({ last: max(workoutAddedExercises.position) })
        .from(workoutAddedExercises)
        .where(eq(workoutAddedExercises.workoutId, workoutId)),
    ]);
    if (inTemplate.length > 0 || alreadyAdded.length > 0) {
      return { error: t("errors.exerciseAlreadyInWorkout") };
    }

    const start = (last ?? -1) + 1;
    await db.insert(workoutAddedExercises).values(
      exerciseIds.map((exerciseId, index) => ({
        workoutId,
        exerciseId,
        position: start + index,
      })),
    );
  });
  // Unknown workout or exercise ids violate a foreign key (reported as generic).
  if (result.error) return result;

  revalidateWorkoutViews();
  return done;
}

/**
 * Removes an ADDED exercise from this workout with everything logged for it
 * here. Routine (template) exercises are refused: they are removed in /routine.
 * neon-http has no transactions, so the added row goes last: a failure midway
 * leaves a retryable, still-visible exercise instead of orphaned sets.
 */
export async function removeAddedExercise(
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  await requireSession();
  const workoutId = parseId(formData.get("workoutId"));
  const exerciseId = parseId(formData.get("exerciseId"));
  if (!workoutId || !exerciseId) return invalidRequest;

  const result = await run(async () => {
    const [added] = await db
      .select({ id: workoutAddedExercises.id })
      .from(workoutAddedExercises)
      .where(
        and(
          eq(workoutAddedExercises.workoutId, workoutId),
          eq(workoutAddedExercises.exerciseId, exerciseId),
        ),
      );
    if (!added) return { error: t("errors.exerciseNotAdded") };

    const [template] = await db
      .select({ id: routineDayExercises.id })
      .from(routineDayExercises)
      .innerJoin(workouts, eq(workouts.dayId, routineDayExercises.dayId))
      .where(
        and(eq(workouts.id, workoutId), eq(routineDayExercises.exerciseId, exerciseId)),
      );
    if (template) return { error: t("errors.exerciseInRoutine") };

    await db
      .delete(workoutSets)
      .where(and(eq(workoutSets.workoutId, workoutId), eq(workoutSets.exerciseId, exerciseId)));
    await db
      .delete(workoutExercises)
      .where(
        and(eq(workoutExercises.workoutId, workoutId), eq(workoutExercises.exerciseId, exerciseId)),
      );
    await db.delete(workoutAddedExercises).where(eq(workoutAddedExercises.id, added.id));
  });
  if (result.error) return result;

  revalidateWorkoutViews();
  return done;
}
