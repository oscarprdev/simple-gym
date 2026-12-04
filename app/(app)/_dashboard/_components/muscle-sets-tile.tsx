import { BentoCard } from "@/components/ui/bento";
import {
  MUSCLE_GROUPS,
  MUSCLE_LABELS,
  formatSets,
  formatSetsDelta,
} from "@/lib/muscle-load";
import type { DashboardData } from "../_queries";
import { TileLabel } from "./tile-label";
import {
  MUSCLE_BAR_TRACK,
  MUSCLE_DELTA_TEXT,
  MUSCLE_HINT_TEXT,
  MUSCLE_LABEL_TEXT,
  MUSCLE_LIST,
  MUSCLE_ROW,
  MUSCLE_VALUE_TEXT,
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
      <div className="flex items-baseline justify-between gap-3">
        <TileLabel id="muscles-label">Sets per muscle</TileLabel>
        <p className="text-sm text-muted-foreground">This week</p>
      </div>

      {max === 0 ? (
        <p className="text-sm text-pretty text-muted-foreground">
          No sets logged this week yet. Log one in today&apos;s workout.
        </p>
      ) : (
        <>
          {/* Bars are decorative; the table below carries the data for assistive tech. */}
          <div aria-hidden className={MUSCLE_LIST}>
            {MUSCLE_GROUPS.map((group, index) => {
              const { sets, delta } = muscles[group];
              const fraction = sets === 0 ? 0 : Math.max(MIN_BAR_FRACTION, sets / max);
              return (
                <div key={group} className={MUSCLE_ROW}>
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
            <caption>Sets per muscle group this week, compared with last week</caption>
            <thead>
              <tr>
                <th scope="col">Muscle</th>
                <th scope="col">Sets</th>
                <th scope="col">Last week</th>
                <th scope="col">Change</th>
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
                    <td>{delta === 0 ? "No change" : formatSetsDelta(delta)}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </>
      )}

      <p className={`${MUSCLE_HINT_TEXT} text-pretty text-muted-foreground`}>
        Chest also credits triceps ½, back credits biceps ½.
      </p>
    </BentoCard>
  );
}
