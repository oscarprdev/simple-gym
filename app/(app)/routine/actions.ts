"use server";

import { revalidatePath } from "next/cache";
import { eq, max, sql } from "drizzle-orm";
import { db } from "@/db";
import { routineDayExercises, routineDays } from "@/db/schema";
import {
  done,
  invalidRequest,
  parseId,
  run,
  type ActionState,
} from "@/lib/actions";
import { requireSession } from "@/lib/session";
import { t } from "@/lib/texts";
import { parsePlannedSets } from "./_utils";

const NAME_MAX_LENGTH = 40;

function parseName(value: FormDataEntryValue | null): string | null {
  if (typeof value !== "string") return null;
  const name = value.trim().replace(/\s+/g, " ");
  return name.length > 0 && name.length <= NAME_MAX_LENGTH ? name : null;
}

const invalidName = {
  error: t("errors.invalidName", { max: NAME_MAX_LENGTH }),
};
const dayMissing = { error: t("errors.dayNotFound") };

/** Runs DB work, then refreshes the routine page unless it reported an error. */
async function mutateRoutine(
  work: () => Promise<ActionState | void>,
): Promise<ActionState> {
  const result = await run(work);
  if (result.error) return result;
  revalidatePath("/routine");
  return done;
}

export async function addDay(
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  await requireSession();
  const name = parseName(formData.get("name"));
  if (!name) return invalidName;

  return mutateRoutine(async () => {
    const [{ last }] = await db
      .select({ last: max(routineDays.position) })
      .from(routineDays);
    await db.insert(routineDays).values({ name, position: (last ?? -1) + 1 });
  });
}

export async function renameDay(
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  await requireSession();
  const dayId = parseId(formData.get("dayId"));
  const name = parseName(formData.get("name"));
  if (!dayId) return invalidRequest;
  if (!name) return invalidName;

  return mutateRoutine(async () => {
    const rows = await db
      .update(routineDays)
      .set({ name })
      .where(eq(routineDays.id, dayId))
      .returning({ id: routineDays.id });
    if (rows.length === 0) return dayMissing;
  });
}

export async function deleteDay(
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  await requireSession();
  const dayId = parseId(formData.get("dayId"));
  if (!dayId) return invalidRequest;

  return mutateRoutine(async () => {
    const rows = await db
      .delete(routineDays)
      .where(eq(routineDays.id, dayId))
      .returning({ id: routineDays.id });
    if (rows.length === 0) return dayMissing;
  });
}

export async function addExercises(
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  await requireSession();
  const dayId = parseId(formData.get("dayId"));
  const exerciseIds = [
    ...new Set(formData.getAll("exerciseId").map(parseId)),
  ].filter((id): id is string => id !== null);
  if (!dayId) return invalidRequest;
  if (exerciseIds.length === 0) {
    return { error: t("errors.selectExercise") };
  }

  const [{ last }] = await db
    .select({ last: max(routineDayExercises.position) })
    .from(routineDayExercises)
    .where(eq(routineDayExercises.dayId, dayId));
  const start = (last ?? -1) + 1;

  try {
    await db
      .insert(routineDayExercises)
      .values(
        exerciseIds.map((exerciseId, index) => ({
          dayId,
          exerciseId,
          position: start + index,
        })),
      )
      .onConflictDoNothing();
  } catch {
    // Unknown day or exercise id violates a foreign key.
    return invalidRequest;
  }

  revalidatePath("/routine");
  return done;
}

export async function removeExercise(
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  await requireSession();
  const entryId = parseId(formData.get("entryId"));
  if (!entryId) return invalidRequest;

  return mutateRoutine(async () => {
    const rows = await db
      .delete(routineDayExercises)
      .where(eq(routineDayExercises.id, entryId))
      .returning({ id: routineDayExercises.id });
    if (rows.length === 0) return { error: t("errors.exerciseNotFound") };
  });
}

/** Sets the planned sets (1-20) of one day entry; scoped by entry id. */
export async function updatePlannedSets(
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  await requireSession();
  const entryId = parseId(formData.get("entryId"));
  if (!entryId) return invalidRequest;
  const sets = parsePlannedSets(formData.get("sets"));
  if (sets === null) return { error: t("errors.invalidPlannedSets") };

  return mutateRoutine(async () => {
    const rows = await db
      .update(routineDayExercises)
      .set({ sets })
      .where(eq(routineDayExercises.id, entryId))
      .returning({ id: routineDayExercises.id });
    if (rows.length === 0) return { error: t("errors.exerciseNotFound") };
  });
}

const MAX_REORDER_ITEMS = 200;

/**
 * Persists a new exercise order for a day. `orderedEntryIds` are
 * `routine_day_exercises.id` values and must match the day's current set
 * exactly, otherwise the client is stale and the request is rejected.
 */
export async function reorderExercises(
  dayId: string,
  orderedEntryIds: string[],
): Promise<ActionState> {
  await requireSession();
  const parsedDayId = parseId(dayId);
  if (
    !parsedDayId ||
    !Array.isArray(orderedEntryIds) ||
    orderedEntryIds.length === 0 ||
    orderedEntryIds.length > MAX_REORDER_ITEMS
  ) {
    return invalidRequest;
  }
  const entryIds = orderedEntryIds
    .map(parseId)
    .filter((id): id is string => id !== null);
  if (
    entryIds.length !== orderedEntryIds.length ||
    new Set(entryIds).size !== entryIds.length
  ) {
    return invalidRequest;
  }

  const result = await run(async () => {
    const current = await db
      .select({ id: routineDayExercises.id })
      .from(routineDayExercises)
      .where(eq(routineDayExercises.dayId, parsedDayId));
    const currentIds = new Set(current.map((row) => row.id));
    if (
      currentIds.size !== entryIds.length ||
      entryIds.some((id) => !currentIds.has(id))
    ) {
      revalidatePath("/routine");
      return { error: t("errors.dayChanged") };
    }

    // One statement because neon-http has no transactions.
    const values = sql.join(
      entryIds.map((id, position) => sql`(${id}::text, ${position}::int)`),
      sql`, `,
    );
    await db.execute(sql`
      UPDATE routine_day_exercises AS r
      SET position = v.pos
      FROM (VALUES ${values}) AS v(id, pos)
      WHERE r.id = v.id AND r.day_id = ${parsedDayId}
    `);
  });
  if (result.error) return result;

  revalidatePath("/routine");
  revalidatePath("/workout/[id]", "page");
  return done;
}
