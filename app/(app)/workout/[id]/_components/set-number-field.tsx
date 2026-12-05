"use client";

import { useState } from "react";
import { DragNumber } from "@/components/ui/drag-number";
import { formatDecimal } from "@/lib/format";
import { REPS_MAX, REPS_MIN, WEIGHT_MIN, WEIGHT_PICKER_MAX, WEIGHT_STEP } from "../_validation";

const FIELDS = {
  reps: { min: REPS_MIN, max: REPS_MAX, step: 1, pxPerStep: 28, wheelWidth: 56, fallback: 10 },
  weight: { min: WEIGHT_MIN, max: WEIGHT_PICKER_MAX, step: WEIGHT_STEP, pxPerStep: 20, wheelWidth: 96, fallback: 0 },
} as const;

/**
 * Reps or weight chosen with the shared wheel. The committed value rides in a
 * hidden input named like the old text field, so `addSet`/`updateSet` and
 * `parseReps`/`parseWeight` are unchanged.
 */
export function SetNumberField({
  kind,
  initial,
  label,
  unit,
  disabled,
  className,
}: {
  kind: "reps" | "weight";
  /** Prefill (last set or history); a sensible default when missing. */
  initial?: number;
  label: string;
  unit?: string;
  disabled?: boolean;
  className?: string;
}) {
  const field = FIELDS[kind];
  // Committed wheel value; the form reads it through the hidden input below.
  const [value, setValue] = useState(() =>
    Math.min(field.max, Math.max(field.min, initial ?? field.fallback)),
  );

  return (
    <>
      <input type="hidden" name={kind} value={value} />
      <DragNumber
        value={value}
        min={field.min}
        max={field.max}
        step={field.step}
        pxPerStep={field.pxPerStep}
        wheelWidth={field.wheelWidth}
        onCommit={setValue}
        label={label}
        format={kind === "weight" ? formatDecimal : undefined}
        unit={unit}
        disabled={disabled}
        className={className}
      />
    </>
  );
}
