import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { bentoCardVariants } from "@/components/ui/bento";
import { t, tn } from "@/lib/texts";
import type { DashboardData } from "../_queries";
import { TileLabel } from "./tile-label";
import { STAT_VALUE_TEXT, TILE_BODY, TILE_DETAIL_TEXT, TILE_HEADER } from "./tile-layout";

/** Sessions and sets this month; opens the calendar, where each trained day links to its workout. */
export function MonthTile({ month }: { month: DashboardData["month"] }) {
  return (
    <Link
      href="/calendar"
      aria-labelledby="month-label month-value"
      className={bentoCardVariants({ span: "half", size: "compact", interactive: true })}
    >
      <div className={TILE_HEADER}>
        <TileLabel id="month-label">{t("dashboard.month.label")}</TileLabel>
        <ChevronRight className="size-5 text-muted-foreground" aria-hidden />
      </div>
      <div className={TILE_BODY}>
        <p id="month-value" className={`${STAT_VALUE_TEXT} tabular-nums`}>
          {month.sessions}{" "}
          <span className="text-base font-medium text-muted-foreground">
            {tn("dashboard.month.unit", month.sessions)}
          </span>
        </p>
        <p className={`${TILE_DETAIL_TEXT} text-muted-foreground tabular-nums`}>
          {tn("units.set", month.sets)}
        </p>
      </div>
    </Link>
  );
}
