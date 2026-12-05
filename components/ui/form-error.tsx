export function FormError({ message }: { message: string | null }) {
  return (
    // The live region stays mounted so screen readers announce text changes.
    // Empty it is `sr-only` (absolute, 1px): no height and no flex/grid gap.
    // With a message it joins the flow and fades in.
    <p
      role="alert"
      className={message ? "animate-fade-in text-sm text-destructive" : "sr-only"}
    >
      {message}
    </p>
  );
}
