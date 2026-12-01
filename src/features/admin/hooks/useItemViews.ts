import { useEffect, useState } from 'react';
import type { ContentKind, ItemViews } from '@/types/dashboard';
import { analyticsApi } from '../lib/analyticsApi';
import { popularSlugs } from '../lib/popularContent';

/**
 * Views (last 30 days) of each item of one content type, for the views column and the
 * popular flag of that type's admin table. An item nobody opened has 0 views.
 */
export function useItemViews(kind: ContentKind) {
  // null = not loaded yet (or the request failed): the column shows a dash instead of a made-up number
  const [views, setViews] = useState<ItemViews | null>(null);

  useEffect(() => {
    let cancelled = false;
    analyticsApi
      .itemViews(kind)
      .then((data) => {
        if (!cancelled) setViews(data);
      })
      .catch(() => undefined);
    return () => {
      cancelled = true;
    };
  }, [kind]);

  const popular = popularSlugs(views);
  return {
    viewsOf: (id: string) => (views ? (views[id] ?? 0) : undefined),
    isPopular: (id: string) => popular.has(id),
  };
}
