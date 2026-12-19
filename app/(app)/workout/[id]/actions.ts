"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { and, count, eq, inArray, max, notExists, sql } from "drizzle-orm";
import { db } from "@/db";
import {
  routineDayExercises,
  workoutAddedExercises,
  workoutExercises,
  workoutRemovedExercises,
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
import { planAddExercises } from "./_utils";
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
 * so a stale picker cannot create duplicates. A routine exercise removed from
 * this workout is restored (its removal row is cleared) instead of added.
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

    const [inTemplate, alreadyAdded, removed, [{ last }]] = await Promise.all([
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
        .select({ id: workoutRemovedExercises.exerciseId })
        .from(workoutRemovedExercises)
        .where(
          and(
            eq(workoutRemovedExercises.workoutId, workoutId),
            inArray(workoutRemovedExercises.exerciseId, exerciseIds),
          ),
        ),
      db
        .select({ last: max(workoutAddedExercises.position) })
        .from(workoutAddedExercises)
        .where(eq(workoutAddedExercises.workoutId, workoutId)),
    ]);
    const ids = (rows: { id: string }[]) => rows.map((row) => row.id);
    const plan = planAddExercises({
      requested: exerciseIds,
      inTemplate: ids(inTemplate),
      added: ids(alreadyAdded),
      removed: ids(removed),
    });
    if (plan.conflict) return { error: t("errors.exerciseAlreadyInWorkout") };

    // Insert first: an unknown exercise id fails the foreign key before any
    // removal row is cleared.
    if (plan.insert.length > 0) {
      const start = (last ?? -1) + 1;
      await db.insert(workoutAddedExercises).values(
        plan.insert.map((exerciseId, index) => ({
          workoutId,
          exerciseId,
          position: start + index,
        })),
      );
    }
    if (plan.restore.length > 0) {
      await db
        .delete(workoutRemovedExercises)
        .where(
          and(
            eq(workoutRemovedExercises.workoutId, workoutId),
            inArray(workoutRemovedExercises.exerciseId, plan.restore),
          ),
        );
    }
  });
  // Unknown workout or exercise ids violate a foreign key (reported as generic).
  if (result.error) return result;

  revalidateWorkoutViews();
  return done;
}

/**
 * Removes any exercise from THIS workout only, with everything logged for it
 * here. The routine template is never touched: a template exercise gets a
 * `workout_removed_exercises` row that hides it in this workout alone, an added
 * one loses its `workout_added_exercises` row, and a leftover (sets only, e.g.
 * the day was deleted) disappears with its sets. neon-http has no transactions,
 * so the hiding writes go last: a failure midway leaves a retryable,
 * still-visible exercise instead of hidden orphaned sets.
 */
export async function removeWorkoutExercise(
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  await requireSession();
  const workoutId = parseId(formData.get("workoutId"));
  const exerciseId = parseId(formData.get("exerciseId"));
  if (!workoutId || !exerciseId) return invalidRequest;

  const result = await run(async () => {
    const [workout] = await db
      .select({ dayId: workouts.dayId })
      .from(workouts)
      .where(eq(workouts.id, workoutId));
    if (!workout) return { error: t("errors.workoutNotFound") };

    const [[template], [added], [logged], [completion]] = await Promise.all([
      workout.dayId
        ? db
            .select({ id: routineDayExercises.id })
            .from(routineDayExercises)
            .where(
              and(
                eq(routineDayExercises.dayId, workout.dayId),
                eq(routineDayExercises.exerciseId, exerciseId),
              ),
            )
        : Promise.resolve([]),
      db
        .select({ id: workoutAddedExercises.id })
        .from(workoutAddedExercises)
        .where(
          and(
            eq(workoutAddedExercises.workoutId, workoutId),
            eq(workoutAddedExercises.exerciseId, exerciseId),
          ),
        ),
      db
        .select({ id: workoutSets.id })
        .from(workoutSets)
        .where(and(eq(workoutSets.workoutId, workoutId), eq(workoutSets.exerciseId, exerciseId)))
        .limit(1),
      db
        .select({ id: workoutExercises.id })
        .from(workoutExercises)
        .where(
          and(eq(workoutExercises.workoutId, workoutId), eq(workoutExercises.exerciseId, exerciseId)),
        ),
    ]);
    if (!template && !added && !logged && !completion) {
      return { error: t("errors.exerciseNotInWorkout") };
    }

    await db
      .delete(workoutSets)
      .where(and(eq(workoutSets.workoutId, workoutId), eq(workoutSets.exerciseId, exerciseId)));
    await db
      .delete(workoutExercises)
      .where(
        and(eq(workoutExercises.workoutId, workoutId), eq(workoutExercises.exerciseId, exerciseId)),
      );
    if (template) {
      // Idempotent: a double submit keeps the first removal.
      await db
        .insert(workoutRemovedExercises)
        .values({ workoutId, exerciseId })
        .onConflictDoNothing({
          target: [workoutRemovedExercises.workoutId, workoutRemovedExercises.exerciseId],
        });
    }
    if (added) {
      await db.delete(workoutAddedExercises).where(eq(workoutAddedExercises.id, added.id));
    }
  });
  if (result.error) return result;

  revalidateWorkoutViews();
  return done;
}
