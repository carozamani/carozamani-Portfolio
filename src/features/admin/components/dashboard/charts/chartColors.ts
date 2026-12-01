/** Chart series: the two brand blues, then a neutral. The palette has no third hue. */
const SERIES_COLORS = [
  'var(--primary)',
  'var(--color-secondary)',
  'var(--color-text-muted)',
] as const;

export const seriesColor = (index: number) => SERIES_COLORS[index % SERIES_COLORS.length];

/** Bars run from deep blue to the lighter brand blue at their tip, whichever side they grow from. */
export const barGradient = (rtl: boolean) =>
  `linear-gradient(to ${rtl ? 'left' : 'right'}, var(--color-secondary), var(--primary))`;
