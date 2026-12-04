import { FORM_ERROR_MIN_HEIGHT } from "./control-sizes";

export function FormError({ message }: { message: string | null }) {
  return (
    // The live region stays mounted so screen readers announce text changes;
    // min-h-5 keeps the layout still. The fade plays when a message appears.
    <p
      role="alert"
      className={`${FORM_ERROR_MIN_HEIGHT} text-sm text-destructive ${message ? "animate-fade-in" : ""}`}
    >
      {message}
    </p>
  );
}
