import Link from "next/link";
import { BentoCard } from "@/components/ui/bento";
import { ROW_GROUP, ROW_META_HOVER, ROW_NAME_HOVER } from "@/components/ui/row-hover";
import { formatDayMonth } from "@/lib/date";
import { formatSigned, formatWeight, progressHref } from "@/lib/progress";
import type { StrengthTrend } from "@/lib/stats";
import { staggerStyle } from "@/lib/stagger";
import { t, tn } from "@/lib/texts";
import { cn } from "@/lib/utils";
import { STRENGTH_WEEKS } from "../_config";
import { TileLabel } from "./tile-label";
import {
  HEADER_NOTE_TEXT,
  HINT_TEXT,
  RECORD_LIST,
  RECORD_TEXT_STACK,
  RECORD_VALUE_STACK,
  RECORD_VALUE_TEXT,
  ROW_PRIMARY_TEXT,
  ROW_SECONDARY_TEXT,
  SPLIT_ROW,
  STRENGTH_ROW,
} from "./tile-layout";

function changeText(trend: StrengthTrend): string {
  if (trend.change === null) return t("dashboard.strength.firstSession");
  if (trend.change === 0) return t("dashboard.strength.noChange");
  return t("dashboard.strength.change", { change: formatSigned(trend.change) });
}

/**
 * The exercises trained most in the last weeks and where their heaviest set
 * is going (latest session vs the first one in the window, the same "change"
 * as /progress). Each row opens that exercise's chart.
 */
export function StrengthTile({ trends }: { trends: StrengthTrend[] }) {
  return (
    <BentoCard as="section" aria-labelledby="strength-label" size="compact">
      <div className={SPLIT_ROW}>
        <TileLabel id="strength-label">{t("dashboard.strength.label")}</TileLabel>
        <p className={`${HEADER_NOTE_TEXT} text-muted-foreground`}>
          {tn("dashboard.strength.window", STRENGTH_WEEKS)}
        </p>
      </div>

      {trends.length === 0 ? (
        <p className="text-sm text-pretty text-muted-foreground">{t("dashboard.strength.empty")}</p>
      ) : (
        <>
          <ul className={RECORD_LIST}>
            {trends.map((trend, index) => {
              const bodyweight = trend.latest === 0 && trend.first === 0;
              return (
                <li key={trend.exerciseId} style={staggerStyle(index)} className="animate-list-item">
                  <Link
                    // The exercise decides the group on /progress, so only the id travels.
                    href={progressHref({ group: null, exerciseId: trend.exerciseId, range: "90" })}
                    className={cn(
                      ROW_GROUP,
                      STRENGTH_ROW,
                      "-mx-2 rounded-xl px-2 outline-none focus-visible:ring-2 focus-visible:ring-ring",
                    )}
                  >
                    <div className={RECORD_TEXT_STACK}>
                      <span className={cn("truncate", ROW_PRIMARY_TEXT, ROW_NAME_HOVER)}>
                        {trend.name}
                      </span>
                      <span className={cn(ROW_SECONDARY_TEXT, "text-muted-foreground", ROW_META_HOVER)}>
                        {tn("dashboard.strength.meta", trend.sessions, {
                          date: formatDayMonth(trend.firstDate),
                        })}
                      </span>
                    </div>
                    <div className={RECORD_VALUE_STACK}>
                      <span className={`${RECORD_VALUE_TEXT} tabular-nums`}>
                        {bodyweight
                          ? t("dashboard.strength.bodyweight")
                          : t("dashboard.strength.weight", { weight: formatWeight(trend.latest) })}
                      </span>
                      <span
                        className={cn(
                          ROW_SECONDARY_TEXT,
                          "tabular-nums",
                          trend.change !== null && trend.change > 0
                            ? "font-medium text-foreground"
                            : "text-muted-foreground",
                        )}
                      >
                        {changeText(trend)}
                      </span>
                    </div>
                  </Link>
                </li>
              );
            })}
          </ul>
          <p className={`${HINT_TEXT} text-pretty text-muted-foreground`}>
            {t("dashboard.strength.hint")}
          </p>
        </>
      )}
    </BentoCard>
  );
}
