import { X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { removeExercise } from "../actions";

export function RemoveExerciseButton({
  entryId,
  name,
}: {
  entryId: string;
  name: string;
}) {
  return (
    <form action={removeExercise}>
      <input type="hidden" name="entryId" value={entryId} />
      <Button
        type="submit"
        variant="ghost"
        size="icon"
        aria-label={`Remove ${name}`}
      >
        <X className="size-4" aria-hidden />
      </Button>
    </form>
  );
}
