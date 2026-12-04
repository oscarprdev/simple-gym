export type ActionState = { error: string | null };

export const UUID_PATTERN =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export function parseId(value: FormDataEntryValue | null): string | null {
  return typeof value === "string" && UUID_PATTERN.test(value) ? value : null;
}
