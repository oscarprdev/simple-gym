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

/** Formats a 'YYYY-MM-DD' string as e.g. "Thu 4 Dec" without timezone drift. */
export function formatDateLabel(isoDate: string): string {
  return new Intl.DateTimeFormat("en-GB", {
    timeZone: "UTC",
    weekday: "short",
    day: "numeric",
    month: "short",
  }).format(new Date(`${isoDate}T00:00:00Z`));
}

/** Formats a 'YYYY-MM-DD' string as e.g. "4 Dec" without timezone drift. */
export function formatDayMonth(isoDate: string): string {
  return new Intl.DateTimeFormat("en-GB", {
    timeZone: "UTC",
    day: "numeric",
    month: "short",
  }).format(new Date(`${isoDate}T00:00:00Z`));
}
