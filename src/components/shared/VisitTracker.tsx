'use client';

import { useEffect } from 'react';
import { usePathname } from 'next/navigation';
import { getToken, recordVisit } from '@/lib/api';

const SESSION_KEY = 'visit_counted';

/** Reports one visit per browser session. Renders nothing. */
export function VisitTracker() {
  const pathname = usePathname();

  useEffect(() => {
    // The admin panel and the owner browsing their own site are not visits.
    if (pathname.startsWith('/admin') || getToken()) return;

    try {
      if (window.sessionStorage.getItem(SESSION_KEY)) return;
      window.sessionStorage.setItem(SESSION_KEY, '1');
    } catch {
      // storage blocked (private mode, strict settings): skip rather than count every page view
      return;
    }

    void recordVisit();
  }, [pathname]);

  return null;
}
