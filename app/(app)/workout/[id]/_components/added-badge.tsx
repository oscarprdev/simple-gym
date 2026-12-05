import { Sparkles } from "lucide-react";
import { t } from "@/lib/texts";

/** Marks an exercise added during this workout (it is not in the routine). */
export function AddedBadge() {
  return (
    <span className="inline-flex items-center gap-1 rounded-full bg-field px-2.5 py-1 text-xs font-medium">
      <Sparkles className="size-4" aria-hidden />
      {t("workout.added.badge")}
    </span>
  );
}
