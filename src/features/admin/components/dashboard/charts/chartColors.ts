/** Chart series: the two brand blues, then a neutral. The palette has no third hue. */
const SERIES_COLORS = [
  'var(--primary)',
  'var(--color-secondary)',
  'var(--color-text-muted)',
] as const;

export const seriesColor = (index: number) => SERIES_COLORS[index % SERIES_COLORS.length];

/**
 * Traffic sources: each platform keeps its own brand color (fixed, independent of the theme).
 * `direct` has no brand, so it uses the site's primary; `other` is the neutral.
 * LinkedIn and Castbox use the same values as the site's social icons.
 */
export const SOURCE_COLORS = {
  direct: 'var(--primary)',
  linkedin: 'var(--color-social-linkedin)',
  google: '#4285f4',
  castbox: '#ff6b00',
  youtube: '#ff0000',
  other: 'var(--color-text-muted)',
} as const;

/** Bars run from deep blue to the lighter brand blue at their tip, whichever side they grow from. */
export const barGradient = (rtl: boolean) =>
  `linear-gradient(to ${rtl ? 'left' : 'right'}, var(--color-secondary), var(--primary))`;
