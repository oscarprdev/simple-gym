"use server";

import { revalidatePath } from "next/cache";
import { eq, max } from "drizzle-orm";
import { db } from "@/db";
import { routineDayExercises, routineDays } from "@/db/schema";
import { requireSession } from "@/lib/session";

export type ActionState = { error: string | null };

const NAME_MAX_LENGTH = 40;
const UUID_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

function parseName(value: FormDataEntryValue | null): string | null {
  if (typeof value !== "string") return null;
  const name = value.trim().replace(/\s+/g, " ");
  return name.length > 0 && name.length <= NAME_MAX_LENGTH ? name : null;
}

function parseId(value: FormDataEntryValue | null): string | null {
  return typeof value === "string" && UUID_PATTERN.test(value) ? value : null;
}

const invalidName = {
  error: `Enter a name up to ${NAME_MAX_LENGTH} characters.`,
};
const invalidRequest = { error: "Something went wrong. Please try again." };
const dayMissing = { error: "This day no longer exists." };
const failed = { error: "Something went wrong. Try again." };
const done: ActionState = { error: null };

/** Runs DB work and maps a thrown error to an inline ActionState error. */
async function run(
  work: () => Promise<ActionState | void>,
): Promise<ActionState> {
  try {
    const result = await work();
    if (result) return result;
  } catch {
    return failed;
  }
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

  return run(async () => {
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

  return run(async () => {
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

  return run(async () => {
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

  return run(async () => {
    const rows = await db
      .delete(routineDayExercises)
      .where(eq(routineDayExercises.id, entryId))
      .returning({ id: routineDayExercises.id });
    if (rows.length === 0) return { error: "This exercise no longer exists." };
  });
}
