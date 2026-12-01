import { getToken, request } from '@/lib/api';
import type { ContentKind } from '@/types/dashboard';

const SESSION_KEY = 'visit_sid';

export type TrackingEvent =
  | { type: 'pageview' }
  | { type: 'content'; kind: ContentKind; slug: string }
  | { type: 'play' | 'complete'; slug: string }
  | { type: 'time'; seconds: number };

// text/plain keeps these "simple" requests: no CORS preflight, which can't be relied on while a page closes.
// The backend reads a JSON body sent this way (see visitsRoute).
const report = (payload: object): RequestInit => ({
  method: 'POST',
  keepalive: true,
  headers: { 'Content-Type': 'text/plain' },
  body: JSON.stringify(payload),
});

// The admin panel and the owner browsing their own site are not visits.
const isTrackable = () => !window.location.pathname.startsWith('/admin') && !getToken();

/** A random id the backend accepts (16-64 letters, digits, - or _); it identifies no one. */
function newSessionId(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID().replace(/-/g, '');
  }
  const part = () => Math.random().toString(36).slice(2, 14).padEnd(12, '0');
  return `${Date.now().toString(36)}${part()}${part()}`;
}

async function openVisit(): Promise<string | null> {
  try {
    const known = window.sessionStorage.getItem(SESSION_KEY);
    if (known) return known;

    const sid = newSessionId();
    window.sessionStorage.setItem(SESSION_KEY, sid);
    await request(
      '/visits',
      report({ sid, referrer: document.referrer, language: document.documentElement.lang }),
    );
    return sid;
  } catch {
    // storage blocked (private mode, strict settings) or the API is down: skip rather than count every page view
    return null;
  }
}

let opening: Promise<string | null> | null = null;

/**
 * Starts this browser session's visit, once, and resolves with its id (null when it isn't tracked).
 * Every caller gets the same promise, so an event never reaches the backend before the visit it belongs to.
 */
export function ensureVisit(): Promise<string | null> {
  if (!isTrackable()) return Promise.resolve(null);
  opening ??= openVisit();
  return opening;
}

/** Reports something that happened during the visit. Failures are ignored: analytics must never get in a visitor's way. */
export async function trackEvent(event: TrackingEvent): Promise<void> {
  const sid = await ensureVisit();
  if (!sid) return;
  await request('/visits/events', report({ sid, ...event })).catch(() => undefined);
}
