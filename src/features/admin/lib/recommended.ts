/** The same cap the backend enforces on a podcast's `recommended` list. */
export const MAX_RECOMMENDED = 12;

/** How many suggestions an episode page shows; picks beyond it wait as spares for skipped ones. */
export const SHOWN_RECOMMENDED = 3;

export function toggleRecommended(
  list: string[],
  id: string,
  max: number = MAX_RECOMMENDED,
): string[] {
  if (list.includes(id)) return list.filter((item) => item !== id);
  return list.length >= max ? list : [...list, id];
}

export function moveRecommended(list: string[], index: number, delta: -1 | 1): string[] {
  const target = index + delta;
  if (index < 0 || index >= list.length || target < 0 || target >= list.length) return list;
  const next = [...list];
  [next[index], next[target]] = [next[target], next[index]];
  return next;
}
