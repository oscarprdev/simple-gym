import { BentoCard } from "@/components/ui/bento";
import { Ring } from "@/components/ui/ring";
import { formatNumber } from "@/lib/format";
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

// One hue, three lightness steps: outer = sessions, middle = volume, inner = goals.
const RINGS = [
  { radius: 50, arc: "text-foreground", dot: "bg-foreground" },
  { radius: 38, arc: "text-foreground/70", dot: "bg-foreground/70" },
  { radius: 26, arc: "text-foreground/45", dot: "bg-foreground/45" },
] as const;

function signed(value: number): string {
  return `${value > 0 ? "+" : value < 0 ? "−" : ""}${Math.abs(value)}%`;
}

function describeRings({ sessions, volume, goals }: Rings): string {
  const parts = [
    sessions.total > 0
      ? `${sessions.done} of ${sessions.total} sessions this week`
      : `${sessions.done} sessions this week`,
    volume.percent === null
      ? `${formatNumber(volume.current)} kg lifted this week, no volume last week to compare`
      : `volume at ${volume.percent}% of last week`,
    goals.total > 0
      ? `${goals.reached} of ${goals.total} goals reached`
      : "no goals set",
  ];
  return `Activity rings: ${parts.join(", ")}.`;
}

export function ActivityRings({ rings }: { rings: Rings }) {
  const { sessions, volume, goals } = rings;
  const fractions = [sessions.fraction, volume.fraction, goals.fraction];

  return (
    <BentoCard as="section" aria-labelledby="rings-label">
      <TileLabel id="rings-label">This week</TileLabel>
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
            label="Sessions"
            value={sessions.total > 0 ? `${sessions.done}/${sessions.total}` : String(sessions.done)}
          />
          <LegendRow
            dot={RINGS[1].dot}
            label={
              volume.deltaPercent === null
                ? "Volume (kg)"
                : `Volume, ${signed(volume.deltaPercent)} vs last week`
            }
            value={
              volume.percent === null ? formatNumber(volume.current) : `${volume.percent}%`
            }
          />
          <LegendRow
            dot={RINGS[2].dot}
            label={goals.total > 0 ? "Goals reached" : "Set goals in a workout"}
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
