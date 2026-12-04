export function FormError({ message }: { message: string | null }) {
  return (
    <p role="alert" className="min-h-5 text-sm text-destructive">
      {message}
    </p>
  );
}
