import { BentoCard } from "@/components/ui/bento";
import { Ring } from "@/components/ui/ring";
import { t, tn } from "@/lib/texts";
import type { DashboardData } from "../_queries";
import { TileLabel } from "./tile-label";
import {
  LEGEND_CAPTION,
  LEGEND_LIST,
  LEGEND_ROW,
  LEGEND_VALUE_TEXT,
  RING_BOX,
} from "./tile-layout";

type Rings = DashboardData["rings"];

const SIZE = 120;
const CENTER = SIZE / 2;
const STROKE = 10;

// One hue, three lightness steps: outer = sessions, middle = sets, inner = goals.
const RINGS = [
  { radius: 50, arc: "text-foreground", dot: "bg-foreground" },
  { radius: 38, arc: "text-foreground/70", dot: "bg-foreground/70" },
  { radius: 26, arc: "text-foreground/45", dot: "bg-foreground/45" },
] as const;

function signed(value: number): string {
  return `${value > 0 ? "+" : value < 0 ? "−" : ""}${Math.abs(value)}%`;
}

function describeRings({ sessions, sets, goals }: Rings): string {
  const parts = [
    sessions.total > 0
      ? tn("dashboard.rings.sessionsOfTotal", sessions.total, { done: sessions.done })
      : tn("dashboard.rings.sessionsOnly", sessions.done),
    sets.percent === null
      ? tn("dashboard.rings.setsNoBaseline", sets.current)
      : t("dashboard.rings.setsPercent", { percent: sets.percent }),
    goals.total > 0
      ? tn("dashboard.rings.goalsOfTotal", goals.total, { reached: goals.reached })
      : t("dashboard.rings.noGoals"),
  ];
  return t("dashboard.rings.describe", { parts: parts.join(", ") });
}

export function ActivityRings({ rings }: { rings: Rings }) {
  const { sessions, sets, goals } = rings;
  const fractions = [sessions.fraction, sets.fraction, goals.fraction];

  return (
    <BentoCard as="section" aria-labelledby="rings-label">
      <TileLabel id="rings-label">{t("dashboard.rings.label")}</TileLabel>
      <div className="flex items-center gap-5">
        <svg
          role="img"
          aria-label={describeRings(rings)}
          viewBox={`0 0 ${SIZE} ${SIZE}`}
          className={RING_BOX}
        >
          {RINGS.map((ring, index) => (
            <Ring
              key={ring.radius}
              center={CENTER}
              radius={ring.radius}
              strokeWidth={STROKE}
              fraction={fractions[index]}
              delayMs={index * 80}
              className={ring.arc}
            />
          ))}
        </svg>

        <dl className={LEGEND_LIST}>
          <LegendRow
            dot={RINGS[0].dot}
            label={t("dashboard.rings.sessions")}
            value={sessions.total > 0 ? `${sessions.done}/${sessions.total}` : String(sessions.done)}
          />
          <LegendRow
            dot={RINGS[1].dot}
            label={
              sets.deltaPercent === null
                ? t("dashboard.rings.setsThisWeek")
                : t("dashboard.rings.setsVsLastWeek", { delta: signed(sets.deltaPercent) })
            }
            value={
              sets.percent === null ? String(sets.current) : `${sets.percent}%`
            }
          />
          <LegendRow
            dot={RINGS[2].dot}
            label={goals.total > 0 ? t("dashboard.rings.goalsReached") : t("dashboard.rings.setGoals")}
            value={goals.total > 0 ? `${goals.reached}/${goals.total}` : "–"}
          />
        </dl>
      </div>
    </BentoCard>
  );
}

function LegendRow({ dot, label, value }: { dot: string; label: string; value: string }) {
  return (
    <div className={LEGEND_ROW}>
      <dd className={`order-1 flex items-center gap-2 ${LEGEND_VALUE_TEXT} tabular-nums`}>
        <span aria-hidden className={`size-2 shrink-0 rounded-full ${dot}`} />
        {value}
      </dd>
      <dt className={`order-2 ${LEGEND_CAPTION} text-pretty text-muted-foreground`}>{label}</dt>
    </div>
  );
}
