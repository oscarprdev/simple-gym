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

/** English "1 set" / "3 sets" (regular plurals only). Spanish copy uses `tn` from `@/lib/texts`; this stays for areas not translated yet. */
export function pluralize(count: number, singular: string): string {
  return `${count} ${count === 1 ? singular : `${singular}s`}`;
}

/** First visible character of a name, uppercased (code-point safe); "?" when empty. */
export function getInitial(name: string): string {
  const [first] = [...name.trim()];
  return first ? first.toUpperCase() : "?";
}
