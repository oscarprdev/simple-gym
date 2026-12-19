import { BentoCard } from "@/components/ui/bento";
import { MUSCLE_GROUPS, MUSCLE_LABELS, formatSets } from "@/lib/muscle-load";
import { ratio } from "@/lib/stats";
import { staggerStyle } from "@/lib/stagger";
import { t } from "@/lib/texts";
import { cn } from "@/lib/utils";
import type { DashboardData } from "../_queries";
import { TileLabel } from "./tile-label";
import {
  HEADER_NOTE_TEXT,
  HINT_TEXT,
  MUSCLE_BAR_TRACK,
  MUSCLE_LABEL_TEXT,
  MUSCLE_LIST,
  MUSCLE_ROW,
  MUSCLE_VALUE_TEXT,
  SPLIT_ROW,
} from "./tile-layout";

const MIN_BAR_FRACTION = 0.04;

type Muscles = DashboardData["muscles"];

/**
 * Bar fill for one group. With a routine plan the bar is progress towards that
 * group's weekly plan (full = plan met); groups outside the plan get no bar,
 * only their number. Without any plan, bars compare groups with each other.
 */
function barFraction(sets: number, planned: number, hasPlan: boolean, max: number): number {
  if (sets <= 0) return 0;
  if (hasPlan) return planned > 0 ? Math.max(MIN_BAR_FRACTION, ratio(sets, planned)) : 0;
  return Math.max(MIN_BAR_FRACTION, ratio(sets, max));
}

/**
 * Credited sets per muscle group this week against the routine's weekly plan,
 * fixed order (never sorted, so rows stay in place week to week). Secondary
 * credit rules live in `MUSCLE_CONTRIBUTIONS`; the hint mirrors them.
 */
export function MuscleSetsTile({ muscles }: { muscles: Muscles }) {
  const hasPlan = MUSCLE_GROUPS.some((group) => muscles[group].planned > 0);
  const max = Math.max(...MUSCLE_GROUPS.map((group) => muscles[group].sets));
  // Without a plan and without sets there is nothing to compare: say so instead of 9 empty rows.
  const empty = !hasPlan && max === 0;

  return (
    <BentoCard as="section" aria-labelledby="muscles-label" size="compact">
      <div className={SPLIT_ROW}>
        <TileLabel id="muscles-label">{t("dashboard.muscles.label")}</TileLabel>
        <p className={`${HEADER_NOTE_TEXT} text-muted-foreground`}>
          {hasPlan ? t("dashboard.muscles.vsPlan") : t("dashboard.muscles.thisWeek")}
        </p>
      </div>

      {empty ? (
        <p className="text-sm text-pretty text-muted-foreground">{t("dashboard.muscles.empty")}</p>
      ) : (
        <>
          {/* Bars are decorative; the table below carries the data for assistive tech. */}
          <div aria-hidden className={MUSCLE_LIST}>
            {MUSCLE_GROUPS.map((group, index) => {
              const { sets, planned } = muscles[group];
              const fraction = barFraction(sets, planned, hasPlan, max);
              const met = hasPlan ? planned > 0 && sets >= planned : sets === max;
              return (
                <div
                  key={group}
                  style={staggerStyle(index)}
                  className={`animate-list-item ${MUSCLE_ROW}`}
                >
                  <span className={MUSCLE_LABEL_TEXT}>{MUSCLE_LABELS[group]}</span>
                  <div className={`${MUSCLE_BAR_TRACK} overflow-hidden bg-field`}>
                    {/* scaleX instead of width: compositor-only; grows on mount. */}
                    <div
                      className={cn(
                        "animate-grow-x h-full origin-left rounded-full",
                        met ? "bg-foreground" : "bg-foreground/55",
                      )}
                      style={{
                        transform: `scaleX(${fraction})`,
                        animationDelay: `${index * 30}ms`,
                      }}
                    />
                  </div>
                  <span
                    className={cn(
                      MUSCLE_VALUE_TEXT,
                      "tabular-nums",
                      sets === 0 && planned === 0 && "text-muted-foreground",
                    )}
                  >
                    {hasPlan && planned > 0
                      ? `${formatSets(sets)}/${formatSets(planned)}`
                      : formatSets(sets)}
                  </span>
                </div>
              );
            })}
          </div>

          <table className="sr-only">
            <caption>
              {hasPlan ? t("dashboard.muscles.captionPlan") : t("dashboard.muscles.caption")}
            </caption>
            <thead>
              <tr>
                <th scope="col">{t("dashboard.muscles.muscle")}</th>
                <th scope="col">{t("dashboard.muscles.sets")}</th>
                {hasPlan ? <th scope="col">{t("dashboard.muscles.plan")}</th> : null}
              </tr>
            </thead>
            <tbody>
              {MUSCLE_GROUPS.map((group) => {
                const { sets, planned } = muscles[group];
                return (
                  <tr key={group}>
                    <th scope="row">{MUSCLE_LABELS[group]}</th>
                    <td>{formatSets(sets)}</td>
                    {hasPlan ? (
                      <td>{planned > 0 ? formatSets(planned) : t("dashboard.muscles.noPlan")}</td>
                    ) : null}
                  </tr>
                );
              })}
            </tbody>
          </table>
        </>
      )}

      <p className={`${HINT_TEXT} text-pretty text-muted-foreground`}>
        {hasPlan ? t("dashboard.muscles.planHint") : t("dashboard.muscles.hint")}
      </p>
    </BentoCard>
  );
}
