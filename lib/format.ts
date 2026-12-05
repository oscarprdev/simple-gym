/** Locale of every user-visible number and date. */
export const APP_LOCALE = "es-ES";

const numberFormat = new Intl.NumberFormat(APP_LOCALE, { maximumFractionDigits: 0 });

/** Rounded, thousands-grouped number: 12450.4 -> "12.450". */
export function formatNumber(value: number): string {
  return numberFormat.format(value);
}

/** Decimal with the Spanish comma, trimming useless decimals: 52.5 -> "52,5", 60 -> "60". */
export function formatDecimal(value: number, maximumFractionDigits = 2): string {
  return new Intl.NumberFormat(APP_LOCALE, { maximumFractionDigits }).format(value);
}

/** First visible character of a name, uppercased (code-point safe); "?" when empty. */
export function getInitial(name: string): string {
  const [first] = [...name.trim()];
  return first ? first.toUpperCase() : "?";
}

/** Elapsed time as "mm:ss" ("h:mm:ss" from one hour); negatives (clock skew) and NaN clamp to "00:00". */
export function formatElapsed(ms: number): string {
  const total = Number.isFinite(ms) ? Math.max(0, Math.floor(ms / 1000)) : 0;
  const hours = Math.floor(total / 3600);
  const minutes = Math.floor((total % 3600) / 60);
  const seconds = total % 60;
  const pad = (n: number) => String(n).padStart(2, "0");
  return hours > 0
    ? `${hours}:${pad(minutes)}:${pad(seconds)}`
    : `${pad(minutes)}:${pad(seconds)}`;
}
