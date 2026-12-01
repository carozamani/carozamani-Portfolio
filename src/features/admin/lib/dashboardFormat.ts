export const sum = (values: number[]) => values.reduce((a, b) => a + b, 0);

/** `value` as a percentage of `total`; 0 when there is nothing to divide by. */
export const sharePercent = (value: number, total: number) =>
  total > 0 ? (value / total) * 100 : 0;

/** `161` -> `2:41`, with the digits of `locale`. */
export function formatDuration(totalSeconds: number, locale: string): string {
  const rounded = Math.max(0, Math.round(totalSeconds));
  const minutes = new Intl.NumberFormat(locale).format(Math.floor(rounded / 60));
  const seconds = new Intl.NumberFormat(locale, { minimumIntegerDigits: 2 }).format(rounded % 60);
  return `${minutes}:${seconds}`;
}
