'use client';

import { useEffect, useRef, useState } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { COVER_MS, createBlastEngine } from '@/lib/transition/blastEngine';
import type { Point } from '@/lib/transition/blastMath';
import { registerTransitionRunner } from '@/lib/transition/transitionBus';
import { resolveTransitionHref } from '@/lib/transition/transitionTarget';
import { useLocale } from '@/lib/i18n/LocaleProvider';
import { Wordmark } from '@/components/ui/Wordmark';
import styles from './PageTransition.module.css';

// A navigation that never lands (offline, a redirect back to the same path) must not strand the
// visitor behind a black screen
const NAVIGATION_TIMEOUT_MS = 4000;
const PAINT_FALLBACK_MS = 120;
// The first visit holds the black at least this long, so the logo is seen rather than flashed
const BOOT_MIN_HOLD_MS = 350;
// Where the opening retreats to when no header logo is on screen: the top-left corner
const CORNER_ORIGIN: Point = { x: 56, y: 44 };

// The brand mark, filled with the brand colour: the SVG itself is not recolourable, so it is used as a
// mask over a solid colour instead
const LOGO_MASK = 'url(/image/LogoMark.svg)';

// Runs while the page is still being parsed, before the black screen can be painted: a refresh is
// marked on <html> so the stylesheet can show the page instead of the black (see `data-nav`)
const RELOAD_FLAG_SCRIPT = `try{var n=performance.getEntriesByType('navigation')[0];if(n&&n.type==='reload')document.documentElement.dataset.nav='reload'}catch(e){}`;

// What the black screen is waiting for: `isDone` is checked whenever the route or the language changes
type Arrival = { isDone: () => boolean; resolve: () => void };

const nextPaint = () =>
  new Promise<void>((resolve) => {
    // requestAnimationFrame is paused in background tabs, so a timer guarantees the reveal runs
    const timer = window.setTimeout(resolve, PAINT_FALLBACK_MS);
    window.requestAnimationFrame(() =>
      window.requestAnimationFrame(() => {
        window.clearTimeout(timer);
        resolve();
      }),
    );
  });

const wait = (ms: number) => new Promise<void>((resolve) => window.setTimeout(resolve, ms));

// The page is ready once it and its fonts have loaded, or after the same timeout a navigation gets
const whenPageReady = () =>
  new Promise<void>((resolve) => {
    const timer = window.setTimeout(resolve, NAVIGATION_TIMEOUT_MS);
    const done = () => {
      window.clearTimeout(timer);
      resolve();
    };
    const afterLoad = () => void document.fonts.ready.then(done, done);
    if (document.readyState === 'complete') afterLoad();
    else window.addEventListener('load', afterLoad, { once: true });
  });

// A keyboard activation reports detail 0 and no pointer position, so the blast starts at the element
const clickOrigin = (event: MouseEvent, element: Element): Point => {
  if (event.detail > 0) return { x: event.clientX, y: event.clientY };
  const rect = element.getBoundingClientRect();
  return { x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 };
};

// The header logo the black retreats into: the leftmost logo link that is on screen (the compact
// menu on phones has its own, the desktop header's sits at the top-left; it holds the bare mark on
// tablets and the wordmark from lg), or the top-left corner
const logoOrigin = (): Point => {
  const rect = Array.from(document.querySelectorAll<HTMLElement>('[data-site-chrome] a[href="/"]'))
    .map((element) => element.getBoundingClientRect())
    .filter((box) => box.width > 0 && box.height > 0)
    .sort((a, b) => a.left - b.left)[0];
  if (!rect) return CORNER_ORIGIN;
  return { x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 };
};

/**
 * Plays the blast on every internal link that changes page, and on a language switch: the screen is
 * blown to black from the click point, the route (or the language) changes underneath, then the black
 * runs back and shrinks into the header logo (the mark, or the wordmark where the header shows it)
 * to reveal the new page. The retreat always lands on the logo, wherever the click was, the same way
 * the opening does.
 * The first visit opens already black, with the logo up, and plays that same retreat once the page
 * has loaded, shrinking into the header logo at the top-left of the screen. The server renders that
 * black (`data-boot`) so the page is never seen before it. A refresh plays nothing: the page is shown
 * as it is (the stylesheet lifts the server's black on `data-nav="reload"`). The admin area has no
 * opening.
 * A small logo in the brand colour, with the "carozamani" wordmark under it in that same colour, is in
 * the middle of the screen from the first frame: it fades up
 * over the same `COVER_MS` the blast takes to spread, so it reaches full opacity exactly when the
 * screen is fully black, never before. The black clears as soon as the new page is ready, with no
 * extra hold.
 * Links opt out with `data-page-transition="off"` on themselves or an ancestor.
 * Other code (the language switch) plays it through the transition bus.
 */
export function PageTransition() {
  const router = useRouter();
  const pathname = usePathname();
  const { locale } = useLocale();
  const [boot] = useState(() => !pathname.startsWith('/admin'));
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const logoRef = useRef<HTMLDivElement>(null);
  const latestRef = useRef({ pathname, locale });
  const arrivalRef = useRef<Arrival | null>(null);

  useEffect(() => {
    latestRef.current = { pathname, locale };
    const waiting = arrivalRef.current;
    if (waiting?.isDone()) waiting.resolve();
  }, [pathname, locale]);

  useEffect(() => {
    const canvas = canvasRef.current;
    const engine = canvas ? createBlastEngine(canvas) : null;

    const showLogo = (visible: boolean) => {
      if (logoRef.current) logoRef.current.dataset.visible = String(visible);
    };

    // Hands the server-rendered black over to the engine (or removes it when there is no engine)
    const endBoot = () => {
      if (canvas) canvas.dataset.boot = 'false';
      if (logoRef.current) logoRef.current.dataset.boot = 'false';
    };

    if (!engine) {
      endBoot();
      if (canvas) canvas.dataset.active = 'false';
      showLogo(false);
      return;
    }

    let busy = false;
    let disposed = false;
    // Where the last click landed: a language switch starts its blast from the button that was pressed
    let lastOrigin: Point | null = null;

    const waitForArrival = (isDone: () => boolean) =>
      new Promise<void>((resolve) => {
        let timer = 0;
        const arrive = () => {
          window.clearTimeout(timer);
          arrivalRef.current = null;
          resolve();
        };
        timer = window.setTimeout(arrive, NAVIGATION_TIMEOUT_MS);
        arrivalRef.current = { isDone, resolve: arrive };
      });

    // `change` is what happens under the black screen; `isDone` says when its result is on screen
    const play = async (change: () => void, isDone: () => boolean, origin: Point) => {
      busy = true;
      // Shown before the blast starts, not after it ends: the fade is a compositor transition that
      // is already running when the main thread gets busy with the change
      showLogo(true);
      try {
        await engine.cover(origin);
        const arrival = waitForArrival(isDone);
        change();
        await arrival;
        await nextPaint();
        // The black retreats into the header logo, not back into the click point. The header is
        // measured now, with the new page in place (it may have changed with the route or the
        // language); the screen is fully black, so moving the point shows nothing
        if (!disposed) engine.hold(logoOrigin());
      } finally {
        // It starts leaving as the black starts to clear, well before the front reaches the middle
        showLogo(false);
        await engine.reveal();
        busy = false;
      }
    };

    // Opening the page. A first visit is already black (rendered by the server), so there is no
    // cover, only the retreat into the header logo once the page is ready. A refresh plays nothing
    // at all: the page is already visible, so the server's black is just handed back
    const open = async () => {
      if (document.documentElement.dataset.nav === 'reload') {
        showLogo(false);
        endBoot();
        canvas!.dataset.active = 'false';
        return;
      }

      busy = true;
      try {
        // Already on in the server's markup; set again for a remount, which would have switched it off
        showLogo(true);
        engine.hold(logoOrigin());
        endBoot();
        await Promise.all([whenPageReady(), wait(BOOT_MIN_HOLD_MS)]);
        await nextPaint();
        // The header may have settled (fonts, layout) while the page was black, so the point the
        // black retreats into is measured again now. The screen is black, so nothing shows
        if (!disposed) engine.hold(logoOrigin());
      } finally {
        if (!disposed) {
          showLogo(false);
          await engine.reveal();
        }
        busy = false;
      }
    };
    if (boot) void open();
    else endBoot();

    // Capture phase on window: this runs before Next's <Link> handler, which skips any click that
    // is already default-prevented, while other onClick handlers on the link still fire
    const onClick = (event: MouseEvent) => {
      if (!(event.target instanceof Element)) return;
      lastOrigin = clickOrigin(
        event,
        event.target.closest('button, a[href], [role="option"]') ?? event.target,
      );
      if (event.defaultPrevented) return;
      const anchor = event.target.closest('a[href]');
      if (!(anchor instanceof HTMLAnchorElement)) return;

      const href = resolveTransitionHref(
        {
          href: anchor.href,
          target: anchor.getAttribute('target'),
          download: anchor.hasAttribute('download'),
          optedOut: anchor.closest('[data-page-transition="off"]') !== null,
        },
        event,
        { origin: window.location.origin, pathname: window.location.pathname },
      );
      if (!href) return;

      event.preventDefault();
      if (busy) return;
      const from = latestRef.current.pathname;
      void play(
        () => router.push(href),
        () => latestRef.current.pathname !== from,
        lastOrigin ?? clickOrigin(event, anchor),
      );
    };

    // The language switch: the same black screen, with the new language swapped in underneath it
    const unregister = registerTransitionRunner((start) => {
      if (busy || latestRef.current.pathname.startsWith('/admin')) return false;
      const from = latestRef.current.locale;
      void play(
        start,
        () => latestRef.current.locale !== from,
        lastOrigin ?? { x: window.innerWidth / 2, y: window.innerHeight / 2 },
      );
      return true;
    });

    window.addEventListener('click', onClick, true);
    return () => {
      disposed = true;
      window.removeEventListener('click', onClick, true);
      unregister();
      arrivalRef.current = null;
      showLogo(false);
      engine.destroy();
    };
  }, [router, boot]);

  return (
    <>
      {/* A fixed, trusted string with no input from users or data: it has to run before first paint */}
      <script dangerouslySetInnerHTML={{ __html: RELOAD_FLAG_SCRIPT }} />
      <canvas
        ref={canvasRef}
        className={styles.canvas}
        data-active={String(boot)}
        data-boot={String(boot)}
        aria-hidden="true"
      />
      <div
        ref={logoRef}
        className={styles.logo}
        data-visible={String(boot)}
        data-boot={String(boot)}
        aria-hidden="true"
        style={{ '--logo-fade-ms': `${COVER_MS}ms` } as React.CSSProperties}
      >
        <span className={styles.badge}>
          <span
            className={styles.mark}
            style={{ maskImage: LOGO_MASK, WebkitMaskImage: LOGO_MASK }}
          />
          <Wordmark uniform className={styles.name} />
        </span>
      </div>
    </>
  );
}
