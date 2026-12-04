import { MUSCLE_GROUPS, type MuscleGroup } from "@/db/exercises";

/** Pure logic for the Progress screen: params, date ranges, summary and chart geometry. */

export const RANGES = ["30", "90", "180", "365", "all"] as const;
export type ProgressRange = (typeof RANGES)[number];
export const DEFAULT_RANGE: ProgressRange = "90";
export const RANGE_LABELS: Record<ProgressRange, string> = {
  "30": "1M",
  "90": "3M",
  "180": "6M",
  "365": "1Y",
  all: "All",
};

/** An exercise that has at least one logged set, with its last training date. */
export type ExerciseOption = {
  id: string;
  name: string;
  muscleGroup: MuscleGroup;
  /** 'YYYY-MM-DD' of the most recent workout that logged it. */
  lastDate: string;
};

/** Heaviest set of one workout date. */
export type SeriesPoint = { date: string; weight: number };

export type ProgressSelection = {
  range: ProgressRange;
  group: MuscleGroup | null;
  exerciseId: string | null;
};

const UUID_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export function isExerciseId(value: unknown): value is string {
  return typeof value === "string" && UUID_PATTERN.test(value);
}

function isRange(value: unknown): value is ProgressRange {
  return typeof value === "string" && (RANGES as readonly string[]).includes(value);
}

function isGroup(value: unknown): value is MuscleGroup {
  return typeof value === "string" && (MUSCLE_GROUPS as readonly string[]).includes(value);
}

/** Most recently used first; a stable sort keeps the caller's order for ties. */
function byRecency(options: readonly ExerciseOption[]): ExerciseOption[] {
  return [...options].sort((a, b) => (a.lastDate < b.lastDate ? 1 : a.lastDate > b.lastDate ? -1 : 0));
}

/** Groups that have data, ordered by their most recent use. */
export function groupsWithData(options: readonly ExerciseOption[]): MuscleGroup[] {
  const groups: MuscleGroup[] = [];
  for (const option of byRecency(options)) {
    if (!groups.includes(option.muscleGroup)) groups.push(option.muscleGroup);
  }
  return groups;
}

/** Exercises of one group with data, most recently used first. */
export function exercisesOfGroup(
  options: readonly ExerciseOption[],
  group: MuscleGroup,
): ExerciseOption[] {
  return byRecency(options).filter((option) => option.muscleGroup === group);
}

/**
 * Validates the raw search params against the exercises that have data. Never
 * throws: anything invalid falls back (exercise -> the group's, or overall,
 * most recent; range -> 90 days). A valid exercise decides the group.
 */
export function resolveProgressParams(
  raw: { group?: unknown; exercise?: unknown; range?: unknown },
  options: readonly ExerciseOption[],
): ProgressSelection {
  const range = isRange(raw.range) ? raw.range : DEFAULT_RANGE;
  const ordered = byRecency(options);
  if (ordered.length === 0) return { range, group: null, exerciseId: null };

  const requested = isExerciseId(raw.exercise)
    ? ordered.find((option) => option.id === raw.exercise)
    : undefined;
  if (requested) {
    return { range, group: requested.muscleGroup, exerciseId: requested.id };
  }

  const group = isGroup(raw.group) && ordered.some((o) => o.muscleGroup === raw.group)
    ? raw.group
    : ordered[0].muscleGroup;
  const exercise = ordered.find((option) => option.muscleGroup === group) ?? ordered[0];
  return { range, group: exercise.muscleGroup, exerciseId: exercise.id };
}

/** `/progress` URL for a selection; defaults are omitted to keep links short. */
export function progressHref({ group, exerciseId, range }: ProgressSelection): string {
  const params = new URLSearchParams();
  if (group) params.set("group", group);
  if (exerciseId) params.set("exercise", exerciseId);
  if (range !== DEFAULT_RANGE) params.set("range", range);
  const query = params.toString();
  return query ? `/progress?${query}` : "/progress";
}

const DAY_MS = 86_400_000;

/** Whole days since the epoch of a 'YYYY-MM-DD' string (UTC, no DST or local-time drift). */
function epochDay(isoDate: string): number {
  return Math.round(Date.parse(`${isoDate}T00:00:00Z`) / DAY_MS);
}

function fromEpochDay(day: number): string {
  return new Date(day * DAY_MS).toISOString().slice(0, 10);
}

/** First date included in a range ('YYYY-MM-DD'), or null for all history. */
export function rangeStart(today: string, range: ProgressRange): string | null {
  if (range === "all") return null;
  return fromEpochDay(epochDay(today) - Number(range));
}

export type ProgressSummary = {
  best: SeriesPoint;
  latest: SeriesPoint;
  first: SeriesPoint;
  /** Latest minus first in kg and %; null with a single point. */
  change: { kg: number; percent: number | null } | null;
};

const round = (value: number, digits: number) => {
  const factor = 10 ** digits;
  return Math.round(value * factor) / factor;
};

/** Best (earliest on ties), latest and change since the first point of an ascending series. */
export function summarizeProgress(points: readonly SeriesPoint[]): ProgressSummary | null {
  if (points.length === 0) return null;
  const first = points[0];
  const latest = points[points.length - 1];
  const best = points.reduce((top, point) => (point.weight > top.weight ? point : top), first);
  if (points.length === 1) return { best, latest, first, change: null };
  const kg = round(latest.weight - first.weight, 2);
  const percent = first.weight > 0 ? round((kg / first.weight) * 100, 1) : null;
  return { best, latest, first, change: { kg, percent } };
}

const weightFormat = new Intl.NumberFormat("en-GB", {
  maximumFractionDigits: 2,
  useGrouping: false,
});
const signedFormat = new Intl.NumberFormat("en-GB", {
  maximumFractionDigits: 2,
  useGrouping: false,
  signDisplay: "exceptZero",
});
const percentFormat = new Intl.NumberFormat("en-GB", {
  maximumFractionDigits: 1,
  useGrouping: false,
  signDisplay: "exceptZero",
});

/** 82.5 -> "82.5", 80 -> "80" (no unit). */
export function formatWeight(value: number): string {
  return weightFormat.format(value);
}

/** 2.5 -> "+2.5", -2.5 -> "-2.5", 0 -> "0". */
export function formatSigned(value: number): string {
  return signedFormat.format(value);
}

/** 3.1 -> "+3.1%". */
export function formatPercent(value: number): string {
  return `${percentFormat.format(value)}%`;
}

export type ChartPadding = { top: number; right: number; bottom: number; left: number };
export type ChartBox = { width: number; height: number; padding: ChartPadding };
export type TextAnchor = "start" | "middle" | "end";

export type ChartPoint = SeriesPoint & {
  x: number;
  y: number;
  isBest: boolean;
  isLast: boolean;
  /** Where a label above this point stays inside the chart. */
  anchor: TextAnchor;
};

export type ChartGeometry = {
  points: ChartPoint[];
  linePath: string;
  areaPath: string;
  yTicks: { value: number; y: number }[];
  xTicks: { date: string; x: number; anchor: TextAnchor }[];
  yMin: number;
  yMax: number;
};

const MAX_Y_TICKS = 5;
const LABEL_EDGE = 50;

const clean = (value: number) => round(value, 6);
const coord = (value: number) => String(round(value, 2));

/** Round-number y axis around the data with a little headroom, never below 0. */
function niceScale(min: number, max: number): { ticks: number[]; yMin: number; yMax: number } {
  const span = max - min;
  const pad = span === 0 ? Math.max(1, Math.abs(max) * 0.1) : span * 0.15;
  const lo = Math.max(0, min - pad);
  const hi = max + pad;

  for (let exponent = -2; ; exponent++) {
    for (const mantissa of [1, 2, 2.5, 5]) {
      const step = mantissa * 10 ** exponent;
      const first = Math.floor(lo / step);
      const last = Math.ceil(hi / step);
      if (last - first + 1 > MAX_Y_TICKS) continue;
      const ticks = Array.from({ length: last - first + 1 }, (_, i) => clean((first + i) * step));
      return { ticks, yMin: ticks[0], yMax: ticks[ticks.length - 1] };
    }
  }
}

function anchorFor(x: number, { width, padding }: ChartBox): TextAnchor {
  if (x < padding.left + LABEL_EDGE) return "start";
  if (x > width - padding.right - LABEL_EDGE) return "end";
  return "middle";
}

/**
 * Maps an ascending series (one point per date) to SVG coordinates. X is
 * proportional to the date (gaps look like gaps), Y uses a nice padded scale.
 */
export function buildChartGeometry(
  series: readonly SeriesPoint[],
  box: ChartBox,
): ChartGeometry {
  if (series.length === 0) {
    return { points: [], linePath: "", areaPath: "", yTicks: [], xTicks: [], yMin: 0, yMax: 0 };
  }

  const { width, height, padding } = box;
  const left = padding.left;
  const right = width - padding.right;
  const top = padding.top;
  const bottom = height - padding.bottom;

  const weights = series.map((point) => point.weight);
  const { ticks, yMin, yMax } = niceScale(Math.min(...weights), Math.max(...weights));
  const yFor = (weight: number) => bottom - ((weight - yMin) / (yMax - yMin)) * (bottom - top);

  const firstDay = epochDay(series[0].date);
  const days = epochDay(series[series.length - 1].date) - firstDay;
  const xForDay = (day: number) =>
    days === 0 ? (left + right) / 2 : left + ((day - firstDay) / days) * (right - left);

  const bestWeight = Math.max(...weights);
  const bestIndex = weights.indexOf(bestWeight);
  const points: ChartPoint[] = series.map((point, index) => {
    const x = xForDay(epochDay(point.date));
    return {
      ...point,
      x,
      y: yFor(point.weight),
      isBest: index === bestIndex,
      isLast: index === series.length - 1,
      anchor: anchorFor(x, box),
    };
  });

  const line = points.map((p, i) => `${i === 0 ? "M" : "L"}${coord(p.x)} ${coord(p.y)}`).join(" ");
  const hasLine = points.length > 1;
  const linePath = hasLine ? line : "";
  const areaPath = hasLine
    ? `${line} L${coord(points[points.length - 1].x)} ${coord(bottom)} L${coord(points[0].x)} ${coord(bottom)} Z`
    : "";

  const xTicks: ChartGeometry["xTicks"] = [];
  if (!hasLine) {
    xTicks.push({ date: series[0].date, x: points[0].x, anchor: "middle" });
  } else {
    xTicks.push({ date: series[0].date, x: left, anchor: "start" });
    if (days >= 4) {
      const middle = Math.floor(days / 2);
      xTicks.push({
        date: fromEpochDay(firstDay + middle),
        x: xForDay(firstDay + middle),
        anchor: "middle",
      });
    }
    xTicks.push({ date: series[series.length - 1].date, x: right, anchor: "end" });
  }

  return {
    points,
    linePath,
    areaPath,
    yTicks: ticks.map((value) => ({ value, y: yFor(value) })),
    xTicks,
    yMin,
    yMax,
  };
}
