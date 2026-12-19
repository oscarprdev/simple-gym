import { APP_LOCALE } from "./format";

/** Timezone the user trains in. "Today" is always computed here. */
export const APP_TIMEZONE = "Europe/Madrid";

/** Today as 'YYYY-MM-DD' in APP_TIMEZONE (en-CA formats dates as ISO). */
export function todayInAppTimezone(): string {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: APP_TIMEZONE,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date());
}

/** Formats a 'YYYY-MM-DD' string as e.g. "vie 4 dic" without timezone drift. */
export function formatDateLabel(isoDate: string): string {
  return new Intl.DateTimeFormat(APP_LOCALE, {
    timeZone: "UTC",
    weekday: "short",
    day: "numeric",
    month: "short",
  })
    .format(new Date(`${isoDate}T00:00:00Z`))
    // es-ES inserts a comma after the weekday ("vie, 4 dic").
    .replace(",", "");
}

/** Formats a 'YYYY-MM-DD' string as e.g. "4 dic" without timezone drift. */
export function formatDayMonth(isoDate: string): string {
  return new Intl.DateTimeFormat(APP_LOCALE, {
    timeZone: "UTC",
    day: "numeric",
    month: "short",
  }).format(new Date(`${isoDate}T00:00:00Z`));
}

/** One-letter weekday for a 'YYYY-MM-DD' string: "L", "M", "X", "J", "V", "S", "D". */
export function formatWeekdayNarrow(isoDate: string): string {
  return new Intl.DateTimeFormat(APP_LOCALE, { timeZone: "UTC", weekday: "narrow" }).format(
    new Date(`${isoDate}T00:00:00Z`),
  );
}

/** Day of the month of a 'YYYY-MM-DD' string, as a number (no timezone involved). */
export function dayOfMonth(isoDate: string): number {
  return Number(isoDate.slice(8, 10));
}
