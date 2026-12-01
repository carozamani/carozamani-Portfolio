'use client';

import { useEffect } from 'react';
import { trackEvent } from '@/lib/tracking';
import type { ContentKind } from '@/types/dashboard';

/**
 * Reports that a visitor opened a podcast, article or case study, so the dashboard's views, top content
 * and funnel have something to count. The backend counts one item once per visit, so a re-render or a
 * second open of the same page does not inflate the number. Pass `enabled: false` while the content is
 * still locked.
 */
export function useTrackContent(kind: ContentKind, slug: string | undefined, enabled = true) {
  useEffect(() => {
    if (!enabled || !slug) return;
    void trackEvent({ type: 'content', kind, slug });
  }, [kind, slug, enabled]);
}
