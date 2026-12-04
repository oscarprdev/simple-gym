const numberFormat = new Intl.NumberFormat("en-GB", { maximumFractionDigits: 0 });

/** Rounded, thousands-grouped number: 12450.4 -> "12,450". */
export function formatNumber(value: number): string {
  return numberFormat.format(value);
}

/** "1 set" / "3 sets" (regular plurals only). */
export function pluralize(count: number, singular: string): string {
  return `${count} ${count === 1 ? singular : `${singular}s`}`;
}
