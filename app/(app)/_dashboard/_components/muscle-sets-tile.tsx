import { BentoCard } from "@/components/ui/bento";
import {
  MUSCLE_GROUPS,
  MUSCLE_LABELS,
  formatSets,
  formatSetsDelta,
} from "@/lib/muscle-load";
import { staggerStyle } from "@/lib/stagger";
import { t } from "@/lib/texts";
import type { DashboardData } from "../_queries";
import { TileLabel } from "./tile-label";
import {
  HEADER_NOTE_TEXT,
  MUSCLE_BAR_TRACK,
  MUSCLE_DELTA_TEXT,
  MUSCLE_HINT_TEXT,
  MUSCLE_LABEL_TEXT,
  MUSCLE_LIST,
  MUSCLE_ROW,
  MUSCLE_VALUE_TEXT,
  SPLIT_ROW,
} from "./tile-layout";

const MIN_BAR_FRACTION = 0.04;

/**
 * Credited sets per muscle group this week, fixed order (never sorted, so the
 * rows stay in the same place from week to week). Secondary credit rules live
 * in `MUSCLE_CONTRIBUTIONS`; the hint below mirrors the chest and back rules.
 */
export function MuscleSetsTile({ muscles }: { muscles: DashboardData["muscles"] }) {
  const max = Math.max(...MUSCLE_GROUPS.map((group) => muscles[group].sets));

  return (
    <BentoCard as="section" aria-labelledby="muscles-label" size="compact">
      <div className={SPLIT_ROW}>
        <TileLabel id="muscles-label">{t("dashboard.muscles.label")}</TileLabel>
        <p className={`${HEADER_NOTE_TEXT} text-muted-foreground`}>{t("dashboard.muscles.thisWeek")}</p>
      </div>

      {max === 0 ? (
        <p className="text-sm text-pretty text-muted-foreground">
          {t("dashboard.muscles.empty")}
        </p>
      ) : (
        <>
          {/* Bars are decorative; the table below carries the data for assistive tech. */}
          <div aria-hidden className={MUSCLE_LIST}>
            {MUSCLE_GROUPS.map((group, index) => {
              const { sets, delta } = muscles[group];
              const fraction = sets === 0 ? 0 : Math.max(MIN_BAR_FRACTION, sets / max);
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
                      className={
                        sets === max
                          ? "animate-grow-x h-full origin-left rounded-full bg-foreground"
                          : "animate-grow-x h-full origin-left rounded-full bg-foreground/55"
                      }
                      style={{
                        transform: `scaleX(${fraction})`,
                        animationDelay: `${index * 30}ms`,
                      }}
                    />
                  </div>
                  <span className={`${MUSCLE_VALUE_TEXT} tabular-nums`}>{formatSets(sets)}</span>
                  <span className={`${MUSCLE_DELTA_TEXT} text-muted-foreground tabular-nums`}>
                    {formatSetsDelta(delta)}
                  </span>
                </div>
              );
            })}
          </div>

          <table className="sr-only">
            <caption>{t("dashboard.muscles.caption")}</caption>
            <thead>
              <tr>
                <th scope="col">{t("dashboard.muscles.muscle")}</th>
                <th scope="col">{t("dashboard.muscles.sets")}</th>
                <th scope="col">{t("dashboard.muscles.lastWeek")}</th>
                <th scope="col">{t("dashboard.muscles.change")}</th>
              </tr>
            </thead>
            <tbody>
              {MUSCLE_GROUPS.map((group) => {
                const { sets, previousSets, delta } = muscles[group];
                return (
                  <tr key={group}>
                    <th scope="row">{MUSCLE_LABELS[group]}</th>
                    <td>{formatSets(sets)}</td>
                    <td>{formatSets(previousSets)}</td>
                    <td>{delta === 0 ? t("dashboard.muscles.noChange") : formatSetsDelta(delta)}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </>
      )}

      <p className={`${MUSCLE_HINT_TEXT} text-pretty text-muted-foreground`}>
        {t("dashboard.muscles.hint")}
      </p>
    </BentoCard>
  );
}
