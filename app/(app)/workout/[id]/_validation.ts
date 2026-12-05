const REPS_PATTERN = /^\d{1,3}$/;
const WEIGHT_PATTERN = /^\d{1,4}([.,]\d{1,2})?$/;
export const REPS_MAX = 100;
export const WEIGHT_MAX = 1000;

export function parseReps(value: FormDataEntryValue | null): number | null {
  if (typeof value !== "string") return null;
  const text = value.trim();
  if (!REPS_PATTERN.test(text)) return null;
  const reps = Number(text);
  return reps >= 1 && reps <= REPS_MAX ? reps : null;
}

export function parseWeight(value: FormDataEntryValue | null): number | null {
  if (typeof value !== "string") return null;
  const text = value.trim();
  if (!WEIGHT_PATTERN.test(text)) return null;
  const weight = Number(text.replace(",", "."));
  return weight >= 0 && weight <= WEIGHT_MAX ? weight : null;
}

/** Wheel picker ranges: reps match `parseReps`; weight is capped lower than the parser so the wheel stays usable. */
export const REPS_MIN = 1;
export const WEIGHT_MIN = 0;
export const WEIGHT_PICKER_MAX = 500;
export const WEIGHT_STEP = 0.5;
