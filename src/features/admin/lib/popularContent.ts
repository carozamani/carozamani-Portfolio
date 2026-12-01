const POPULAR_COUNT = 3;

/** The few most viewed items (at least one view each), flagged as popular in the admin tables. */
export function popularSlugs(
  views: Record<string, number> | null,
  count = POPULAR_COUNT,
): Set<string> {
  if (!views) return new Set();
  const ranked = Object.entries(views)
    .filter(([, total]) => total > 0)
    .sort(([slugA, totalA], [slugB, totalB]) => totalB - totalA || slugA.localeCompare(slugB));
  return new Set(ranked.slice(0, count).map(([slug]) => slug));
}
