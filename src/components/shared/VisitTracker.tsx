'use client';

import { useEffect, useRef } from 'react';
import { usePathname } from 'next/navigation';
import { getToken } from '@/lib/api';
import { ensureVisit, trackEvent } from '@/lib/tracking';

// A report past this long would mean the tab stayed open while the computer slept, not that it was read.
const MAX_EVENT_SECONDS = 600;

/**
 * Opens the visit on the first page, reports every later page as a pageview, and reports time spent
 * on each page before the visitor leaves it. Renders nothing.
 */
export function VisitTracker() {
  const pathname = usePathname();
  const hasOpened = useRef(false);
  const lastMark = useRef(0);

  useEffect(() => {
    // The admin panel and the owner browsing their own site are not visits.
    if (pathname.startsWith('/admin') || getToken()) return;

    if (!hasOpened.current) {
      hasOpened.current = true;
      void ensureVisit();
    } else {
      void trackEvent({ type: 'pageview' });
    }
    lastMark.current = Date.now();

    const reportTime = () => {
      const seconds = Math.min(
        MAX_EVENT_SECONDS,
        Math.round((Date.now() - lastMark.current) / 1000),
      );
      // reset first so a second call right after (pagehide following visibilitychange) reports ~0, not twice
      lastMark.current = Date.now();
      if (seconds >= 1) void trackEvent({ type: 'time', seconds });
    };

    const onVisibilityChange = () => {
      if (document.visibilityState === 'hidden') reportTime();
    };

    document.addEventListener('visibilitychange', onVisibilityChange);
    window.addEventListener('pagehide', reportTime);

    return () => {
      document.removeEventListener('visibilitychange', onVisibilityChange);
      window.removeEventListener('pagehide', reportTime);
      reportTime();
    };
  }, [pathname]);

  return null;
}
