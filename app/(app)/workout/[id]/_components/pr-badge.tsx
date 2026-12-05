import { TrendingUp } from "lucide-react";
import { t } from "@/lib/texts";

export function PrBadge() {
  return (
    <span className="inline-flex items-center gap-1 rounded-full bg-field px-2.5 py-1 text-xs font-medium">
      <TrendingUp className="size-4" aria-hidden />
      {t("workout.newRecord")}
    </span>
  );
}
