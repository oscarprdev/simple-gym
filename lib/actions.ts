export type ActionState = { error: string | null };

const UUID_PATTERN =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export const done: ActionState = { error: null };
export const invalidRequest: ActionState = {
  error: "Something went wrong. Try again.",
};
export const failed: ActionState = invalidRequest;

export function parseId(value: FormDataEntryValue | null): string | null {
  return typeof value === "string" && UUID_PATTERN.test(value) ? value : null;
}

/**
 * Runs DB work and maps a thrown error to an inline ActionState error.
 * Keep `requireSession`, input parsing, `revalidatePath` and `redirect`
 * outside `work` so they are never swallowed.
 */
export async function run(
  work: () => Promise<ActionState | void>,
): Promise<ActionState> {
  try {
    return (await work()) ?? done;
  } catch {
    return failed;
  }
}
