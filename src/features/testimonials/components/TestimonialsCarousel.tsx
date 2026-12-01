'use client';

import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  type KeyboardEvent,
  type MouseEvent,
  type PointerEvent,
} from 'react';

import { format, useLocale } from '@/lib/i18n/LocaleProvider';
import type { Testimonial } from '@/types/testimonial';

import { centreOf, jumpBy, middleOf, nearestCard, runsFor } from '../lib/carouselGeometry';
import { TestimonialCard } from './TestimonialCard';
import styles from './TestimonialsModule.module.css';

interface DragState {
  startX: number;
  startScroll: number;
  pointerId: number;
  /** False until the mouse has moved far enough to count as a drag rather than a click */
  active: boolean;
}

/** How long the scrolling must be still before the row steps back to the middle run */
const REST_MS = 150;
/** A mouse that moves less than this between press and release is clicking, not dragging */
const DRAG_THRESHOLD_PX = 6;

interface TestimonialsCarouselProps {
  testimonials: Testimonial[];
}

// The row never ends: the recommendations are laid out in several identical runs, and whenever the
// scrolling comes to rest, the row quietly steps back to the same card in the middle run. Nothing
// moves on screen on its own; the row only scrolls when the visitor swipes, drags or uses the arrow
// keys. A single recommendation has nothing to loop.
export function TestimonialsCarousel({ testimonials }: TestimonialsCarouselProps) {
  const { dict, locale } = useLocale();
  const trackRef = useRef<HTMLUListElement>(null);
  const frameRef = useRef(0);
  const restRef = useRef(0);
  const dragRef = useRef<DragState | null>(null);
  const swallowClickRef = useRef(false);

  const count = testimonials.length;
  const copies = runsFor(count);
  const middleCopy = (copies - 1) / 2;

  // Sets --focus (1 = exactly in the middle, 0 = a full card away or more) on every card
  const updateFocus = useCallback(() => {
    const track = trackRef.current;
    if (!track) return;
    const middle = middleOf(track);
    let closest: HTMLElement | null = null;
    let closestDistance = Number.POSITIVE_INFINITY;

    for (const child of Array.from(track.children)) {
      const item = child as HTMLElement;
      const distance = Math.abs(centreOf(item) - middle);
      const reach = item.offsetWidth * 1.05;
      const focus = Math.max(0, 1 - distance / reach);
      item.style.setProperty('--focus', focus.toFixed(3));
      if (distance < closestDistance) {
        closestDistance = distance;
        closest = item;
      }
    }

    for (const child of Array.from(track.children)) {
      const item = child as HTMLElement;
      if (item === closest) item.setAttribute('data-active', 'true');
      else item.removeAttribute('data-active');
    }
  }, []);

  const scheduleUpdate = useCallback(() => {
    cancelAnimationFrame(frameRef.current);
    frameRef.current = requestAnimationFrame(updateFocus);
  }, [updateFocus]);

  // Steps to the same card in the middle run when the row is showing a card from outside it
  const recenter = useCallback(() => {
    const track = trackRef.current;
    if (!track || dragRef.current?.active || copies < 2) return;
    const { items, index } = nearestCard(track);
    if (index < 0) return;
    const target = items[middleCopy * count + (index % count)];
    if (!target || target === items[index]) return;
    jumpBy(track, centreOf(target) - centreOf(items[index]));
    scheduleUpdate();
  }, [scheduleUpdate, copies, middleCopy, count]);

  const scheduleRecenter = useCallback(
    (delay: number) => {
      window.clearTimeout(restRef.current);
      restRef.current = window.setTimeout(recenter, delay);
    },
    [recenter],
  );

  // Starts on the first recommendation of the middle run, before the first paint. Persian mirrors the row,
  // so the start is found again when the language changes.
  useLayoutEffect(() => {
    const track = trackRef.current;
    const first = track?.children[middleCopy * count] as HTMLElement | undefined;
    if (!track || !first) return;
    jumpBy(track, centreOf(first) - middleOf(track));
    updateFocus();
  }, [locale, updateFocus, middleCopy, count]);

  useEffect(() => {
    const onResize = () => {
      scheduleUpdate();
      scheduleRecenter(REST_MS);
    };
    window.addEventListener('resize', onResize);
    return () => {
      window.removeEventListener('resize', onResize);
      cancelAnimationFrame(frameRef.current);
      window.clearTimeout(restRef.current);
    };
  }, [scheduleUpdate, scheduleRecenter]);

  const onScroll = () => {
    scheduleUpdate();
    scheduleRecenter(REST_MS);
  };

  // Glides the card nearest the middle to exactly the middle
  const settle = useCallback(() => {
    const track = trackRef.current;
    if (!track) return;
    const { items, index } = nearestCard(track);
    if (index < 0) return;
    const offset = centreOf(items[index]) - middleOf(track);
    track.scrollTo({ left: track.scrollLeft + offset, behavior: 'smooth' });
    // If it was already in the middle nothing scrolls, so nothing else would call for the step back
    scheduleRecenter(450);
  }, [scheduleRecenter]);

  // Touch and trackpads scroll natively; a mouse needs a drag to do the same. The drag only starts once
  // the mouse has really moved: capturing the pointer on a plain press would swallow the click that a
  // card with a link needs.
  const onPointerDown = (event: PointerEvent<HTMLUListElement>) => {
    if (event.pointerType !== 'mouse' || event.button !== 0) return;
    dragRef.current = {
      startX: event.clientX,
      startScroll: event.currentTarget.scrollLeft,
      pointerId: event.pointerId,
      active: false,
    };
  };

  const onPointerMove = (event: PointerEvent<HTMLUListElement>) => {
    const drag = dragRef.current;
    if (!drag) return;
    const track = event.currentTarget;
    const moved = event.clientX - drag.startX;

    if (!drag.active) {
      if (Math.abs(moved) < DRAG_THRESHOLD_PX) return;
      drag.active = true;
      track.style.scrollSnapType = 'none';
      track.setPointerCapture(drag.pointerId);
      track.setAttribute('data-dragging', 'true');
    }
    track.scrollLeft = drag.startScroll - moved;
  };

  const endDrag = (event: PointerEvent<HTMLUListElement>) => {
    const drag = dragRef.current;
    if (!drag) return;
    dragRef.current = null;
    if (!drag.active) return;

    const track = event.currentTarget;
    if (track.hasPointerCapture(drag.pointerId)) track.releasePointerCapture(drag.pointerId);
    track.removeAttribute('data-dragging');
    track.style.scrollSnapType = '';

    // Letting go after a drag must not also open the card under the mouse
    swallowClickRef.current = true;
    window.setTimeout(() => {
      swallowClickRef.current = false;
    }, 0);
    settle();
  };

  const onClickCapture = (event: MouseEvent<HTMLUListElement>) => {
    if (!swallowClickRef.current) return;
    event.preventDefault();
    event.stopPropagation();
  };

  const onKeyDown = (event: KeyboardEvent<HTMLUListElement>) => {
    if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
    const track = event.currentTarget;
    const first = track.firstElementChild as HTMLElement | null;
    if (!first) return;
    event.preventDefault();
    const step = first.offsetWidth + parseFloat(getComputedStyle(track).columnGap || '0');
    track.scrollBy({ left: event.key === 'ArrowRight' ? step : -step, behavior: 'smooth' });
  };

  const cards = Array.from({ length: copies }, (_, copy) =>
    testimonials.map((testimonial) => ({ testimonial, copy })),
  ).flat();

  return (
    <section className={styles.section} aria-label={dict.testimonials.label}>
      <ul
        ref={trackRef}
        className={styles.track}
        aria-label={dict.testimonials.listLabel}
        aria-roledescription="carousel"
        tabIndex={0}
        onScroll={onScroll}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={endDrag}
        onPointerCancel={endDrag}
        onClickCapture={onClickCapture}
        onKeyDown={onKeyDown}
      >
        {cards.map(({ testimonial, copy }) => (
          <TestimonialCard
            key={`${testimonial.id}-${copy}`}
            testimonial={testimonial}
            locale={locale}
            openLabel={format(dict.testimonials.openLabel, { name: testimonial.name })}
            repeated={copy !== middleCopy}
          />
        ))}
      </ul>
    </section>
  );
}
