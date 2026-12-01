import { useEffect, useState } from 'react';
import type { PublishStatus } from '@/types/admin';
import type { ContentKind, ContentViews } from '@/types/dashboard';
import { caseStudiesApi, mediaApi } from '../lib/adminApi';
import { analyticsApi } from '../lib/analyticsApi';

export type Inventory = { published: number; draft: number };

// null = not loaded yet (or the request failed): shown as a dash instead of a made-up number
type ContentOverview = { inventory: Inventory | null; views: ContentViews | null };

const countByStatus = (items: { status: PublishStatus }[]): Inventory => ({
  published: items.filter((item) => item.status === 'published').length,
  draft: items.filter((item) => item.status === 'draft').length,
});

/**
 * How many items of one content type exist and how much they are read, for that type's own
 * admin page. Each number comes from its own request, so one failing source doesn't blank the other.
 */
export function useContentOverview(kind: ContentKind): ContentOverview {
  const [overview, setOverview] = useState<ContentOverview>({ inventory: null, views: null });

  useEffect(() => {
    let cancelled = false;
    const put = (change: Partial<ContentOverview>) => {
      if (!cancelled) setOverview((prev) => ({ ...prev, ...change }));
    };

    const items: Promise<{ status: PublishStatus }[]> =
      kind === 'caseStudy' ? caseStudiesApi.list() : mediaApi(kind).list();
    items.then((list) => put({ inventory: countByStatus(list) })).catch(() => undefined);

    analyticsApi
      .contentViews()
      .then((byKind) => put({ views: byKind[kind] }))
      .catch(() => undefined);

    return () => {
      cancelled = true;
    };
  }, [kind]);

  return overview;
}
