import { useEffect, useState } from 'react';
import type { PublishStatus } from '@/types/admin';
import type { ContentKind } from '@/types/dashboard';
import { caseStudiesApi, mediaApi } from '../lib/adminApi';

export type Inventory = { published: number; draft: number };

// null = not loaded yet (or the request failed): shown as a dash instead of a made-up number
export type ContentInventory = Record<ContentKind, Inventory | null>;

const EMPTY: ContentInventory = { podcast: null, article: null, caseStudy: null };

const countByStatus = (items: { status: PublishStatus }[]): Inventory => ({
  published: items.filter((item) => item.status === 'published').length,
  draft: items.filter((item) => item.status === 'draft').length,
});

/** How many podcasts, articles and case studies exist. Each comes from its own request. */
export function useContentInventory(): ContentInventory {
  const [inventory, setInventory] = useState<ContentInventory>(EMPTY);

  useEffect(() => {
    let cancelled = false;
    const put = (kind: ContentKind, items: { status: PublishStatus }[]) => {
      if (!cancelled) setInventory((prev) => ({ ...prev, [kind]: countByStatus(items) }));
    };

    mediaApi('podcast')
      .list()
      .then((items) => put('podcast', items))
      .catch(() => undefined);
    mediaApi('article')
      .list()
      .then((items) => put('article', items))
      .catch(() => undefined);
    caseStudiesApi
      .list()
      .then((items) => put('caseStudy', items))
      .catch(() => undefined);

    return () => {
      cancelled = true;
    };
  }, []);

  return inventory;
}
