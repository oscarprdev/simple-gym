/** Pure calendar math on 'YYYY-MM' / 'YYYY-MM-DD' strings (UTC, no local-time drift). */
import { APP_LOCALE } from "./format";

const MONTH_PATTERN = /^(\d{4})-(0[1-9]|1[0-2])$/;
/** How far back the calendar can navigate. */
export const MAX_MONTHS_BACK = 60;

export type CalendarCell = { date: string; day: number };
/** A week is 7 slots Monday to Sunday; null pads days outside the month. */
export type CalendarWeek = (CalendarCell | null)[];

function pad(value: number): string {
  return String(value).padStart(2, "0");
}

function monthIndex(month: string): number {
  const [year, number] = month.split("-").map(Number);
  return year * 12 + (number - 1);
}

function fromIndex(index: number): string {
  return `${Math.floor(index / 12)}-${pad((index % 12) + 1)}`;
}

/** 'YYYY-MM' of a 'YYYY-MM-DD' string. */
export function monthOf(isoDate: string): string {
  return isoDate.slice(0, 7);
}

/** Shifts a 'YYYY-MM' by a number of months (negative goes back). */
export function shiftMonth(month: string, delta: number): string {
  return fromIndex(monthIndex(month) + delta);
}

/**
 * Validates a raw `?month=` value. Falls back to the current month when it is
 * malformed, in the future or more than MAX_MONTHS_BACK months back.
 */
export function resolveMonth(raw: unknown, today: string): string {
  const current = monthOf(today);
  if (typeof raw !== "string" || !MONTH_PATTERN.test(raw)) return current;
  const offset = monthIndex(current) - monthIndex(raw);
  return offset < 0 || offset > MAX_MONTHS_BACK ? current : raw;
}

/** Previous/next months, or null when outside the allowed range. */
export function adjacentMonths(
  month: string,
  today: string,
): { prev: string | null; next: string | null } {
  const offset = monthIndex(monthOf(today)) - monthIndex(month);
  return {
    prev: offset < MAX_MONTHS_BACK ? shiftMonth(month, -1) : null,
    next: offset > 0 ? shiftMonth(month, 1) : null,
  };
}

/** First day of the month and of the following month ('YYYY-MM-DD'), for range queries. */
export function monthRange(month: string): { start: string; end: string } {
  return { start: `${month}-01`, end: `${shiftMonth(month, 1)}-01` };
}

/** Builds the weeks of a month, Monday first. */
export function buildMonthGrid(month: string): CalendarWeek[] {
  const [year, number] = month.split("-").map(Number);
  const daysInMonth = new Date(Date.UTC(year, number, 0)).getUTCDate();
  // getUTCDay: 0 = Sunday; shift so Monday = 0.
  const offset = (new Date(Date.UTC(year, number - 1, 1)).getUTCDay() + 6) % 7;

  const slots: CalendarWeek = [
    ...Array.from({ length: offset }, () => null),
    ...Array.from({ length: daysInMonth }, (_, i) => ({
      date: `${month}-${pad(i + 1)}`,
      day: i + 1,
    })),
  ];
  while (slots.length % 7 !== 0) slots.push(null);

  return Array.from({ length: slots.length / 7 }, (_, week) =>
    slots.slice(week * 7, week * 7 + 7),
  );
}

/** "Diciembre 2026" for a 'YYYY-MM' string (capitalized: it is used as a title). */
export function formatMonthLabel(month: string): string {
  const name = new Intl.DateTimeFormat(APP_LOCALE, { timeZone: "UTC", month: "long" }).format(
    new Date(`${month}-01T00:00:00Z`),
  );
  return `${name.charAt(0).toUpperCase()}${name.slice(1)} ${month.slice(0, 4)}`;
}
