"use server";

import { revalidatePath } from "next/cache";
import { eq, max } from "drizzle-orm";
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

const NAME_MAX_LENGTH = 40;

function parseName(value: FormDataEntryValue | null): string | null {
  if (typeof value !== "string") return null;
  const name = value.trim().replace(/\s+/g, " ");
  return name.length > 0 && name.length <= NAME_MAX_LENGTH ? name : null;
}

const invalidName = {
  error: `Enter a name up to ${NAME_MAX_LENGTH} characters.`,
};
const dayMissing = { error: "This day no longer exists." };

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
    return { error: "Select at least one exercise." };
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
    if (rows.length === 0) return { error: "This exercise no longer exists." };
  });
}
