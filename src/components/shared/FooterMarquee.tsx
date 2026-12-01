'use client';

import { useRef } from 'react';

import { footerMarquee } from '@/data/footerMarquee';
import { useLocale } from '@/lib/i18n/LocaleProvider';
import styles from './FooterMarquee.module.css';

const GROUPS = ['original', 'copy'] as const;

export function FooterMarquee() {
  const trackRef = useRef<HTMLDivElement>(null);
  const dragRef = useRef({ active: false, startX: 0, startOffset: 0, groupWidth: 0 });
  const { locale } = useLocale();
  const lines = footerMarquee[locale];
  const dir = locale === 'fa' ? 'rtl' : 'ltr';

  return (
    <div
      className={styles.marquee}
      onPointerDown={(event) => {
        const track = trackRef.current;
        if (!track) return;
        const group = track.firstElementChild;
        if (!group) return;
        const width = group.getBoundingClientRect().width;
        const matrix = new DOMMatrixReadOnly(getComputedStyle(track).transform);
        dragRef.current = {
          active: true,
          startX: event.clientX,
          startOffset: matrix.m41,
          groupWidth: width,
        };
        track.style.animationPlayState = 'paused';
        track.setPointerCapture(event.pointerId);
      }}
      onPointerMove={(event) => {
        const drag = dragRef.current;
        const track = trackRef.current;
        if (!drag.active || !track || drag.groupWidth === 0) return;
        let offset = drag.startOffset + (event.clientX - drag.startX);
        offset = ((offset % drag.groupWidth) + drag.groupWidth) % drag.groupWidth;
        track.style.transform = `translate3d(${offset - drag.groupWidth}px, 0, 0)`;
      }}
      onPointerUp={(event) => {
        dragRef.current.active = false;
        const track = trackRef.current;
        if (track) {
          track.style.transform = '';
          track.style.animationPlayState = '';
          if (track.hasPointerCapture(event.pointerId))
            track.releasePointerCapture(event.pointerId);
        }
      }}
      onPointerCancel={(event) => {
        dragRef.current.active = false;
        const track = trackRef.current;
        if (track) {
          track.style.transform = '';
          track.style.animationPlayState = '';
          if (track.hasPointerCapture(event.pointerId))
            track.releasePointerCapture(event.pointerId);
        }
      }}
    >
      <div ref={trackRef} className={styles.track}>
        {GROUPS.map((group) => (
          <ul
            key={group}
            className={styles.group}
            aria-hidden={group === 'copy' ? true : undefined}
          >
            {lines.map((line) => (
              <li key={line} className={styles.item}>
                <span className={styles.text} dir={dir}>
                  {line}
                </span>
                <span className={styles.separator} aria-hidden="true">
                  ✦
                </span>
              </li>
            ))}
          </ul>
        ))}
      </div>
    </div>
  );
}
