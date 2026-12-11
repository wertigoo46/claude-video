/** Time-of-day greeting for the Home header. */
export function greetingFor(date: Date): string {
  const h = date.getHours();
  if (h >= 5 && h < 12) return 'Good morning';
  if (h >= 12 && h < 18) return 'Good afternoon';
  return 'Good evening';
}

/** 1234.5 -> "1,235". Whole numbers with grouping, for calories and totals. */
export function formatInt(value: number, locale = 'en-MY'): string {
  return Math.round(value).toLocaleString(locale);
}

/** One decimal, dropping ".0": 72.5 -> "72.5", 72 -> "72". */
export function formatDecimal(value: number): string {
  const rounded = Math.round(value * 10) / 10;
  return Number.isInteger(rounded) ? String(rounded) : rounded.toFixed(1);
}
