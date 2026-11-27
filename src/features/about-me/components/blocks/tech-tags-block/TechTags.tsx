'use client';

import Image from 'next/image';
import {
  Component,
  Lightbulb,
  MousePointerClick,
  PanelsTopLeft,
  UserSearch,
  Workflow,
  type LucideIcon,
} from 'lucide-react';
import { useEffect, useMemo, useRef, useState, type PointerEvent } from 'react';
import { techLogos } from '@/data/techLogos';
import { usePrefersReducedMotion } from '@/hooks/usePrefersReducedMotion';
import styles from './TechTags.module.css';
import TypographyComponent from '@/components/ui/Typography';
import { useDictionary } from '@/lib/i18n/LocaleProvider';

interface AutoScrollColumnProps {
  tags: string[];
  reverse?: boolean;
  horizontal?: boolean;
  offsetClass?: string;
}

const LOOP_SECONDS = 90;
const FRICTION = 0.94;
// The rows move at the same pixel speed whatever the number of cards in them
const ROW_SPEED_PX = 28;
// Intrinsic size handed to next/image; the logos are SVG and are drawn at the height set in the CSS
const LOGO_PX = 64;

// A tag is looked up by its text, which differs by language. The Persian word for Figma is the same
// product, so it takes Figma's logo.
const LOGO_ALIASES: Record<string, string> = {
  فیگما: 'Figma',
};

// The design skills have no product logo, so each gets an icon that shows the idea instead, in both
// languages. Keyed by the tag's text, like techLogos.
const TAG_ICONS: Record<string, LucideIcon> = {
  // Product thinking: an idea
  'Product Thinking': Lightbulb,
  'تفکر محصول': Lightbulb,
  // User research: looking into a person
  'User Research': UserSearch,
  'پژوهش کاربر': UserSearch,
  // UX flows: steps joined into a path
  'UX Flows': Workflow,
  'مسیرهای UX': Workflow,
  // UI design: a screen laid out in panels
  'UI Design': PanelsTopLeft,
  'طراحی UI': PanelsTopLeft,
  // Prototyping: an interface you click through
  Prototyping: MousePointerClick,
  نمونه‌سازی: MousePointerClick,
  // Design systems: reusable components
  'Design Systems': Component,
  'سیستم طراحی': Component,
};

function AutoScrollColumn({
  tags,
  reverse = false,
  horizontal = false,
  offsetClass = '',
}: AutoScrollColumnProps) {
  const infiniteTags = useMemo(() => [...tags, ...tags, ...tags], [tags]);
  const reduceMotion = usePrefersReducedMotion();
  const targetRef = useRef<HTMLDivElement>(null);
  const [isDragging, setIsDragging] = useState(false);

  // offset lives in refs: it changes every frame and must not re-render React
  const offset = useRef(0);
  const velocity = useRef(0);
  const drag = useRef({ active: false, lastPos: 0, hovered: false });

  useEffect(() => {
    const target = targetRef.current;
    if (!target) return;

    let frame = 0;
    let last = performance.now();

    const tick = (now: number) => {
      const dt = Math.min(now - last, 64) / 1000;
      last = now;

      const loop = (horizontal ? target.scrollWidth : target.scrollHeight) / 3;
      if (loop > 0) {
        const baseSpeed = horizontal ? ROW_SPEED_PX : loop / LOOP_SECONDS;
        const autoSpeed = reduceMotion || drag.current.hovered ? 0 : baseSpeed;
        if (!drag.current.active) {
          offset.current += (reverse ? -autoSpeed : autoSpeed) * dt + velocity.current;
          velocity.current *= FRICTION;
          if (Math.abs(velocity.current) < 0.01) velocity.current = 0;
        }
        offset.current = ((offset.current % loop) + loop) % loop;
        target.style.transform = horizontal
          ? `translateX(${-offset.current}px)`
          : `translateY(${-offset.current}px)`;
      }

      frame = requestAnimationFrame(tick);
    };

    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [reverse, reduceMotion, horizontal]);

  // Vertical columns are dragged by mouse only (a touch there scrolls the page). A horizontal row
  // can be swiped by touch too, because the page never scrolls sideways.
  const canDrag = (event: PointerEvent<HTMLDivElement>) =>
    horizontal || event.pointerType !== 'touch';

  const position = (event: PointerEvent<HTMLDivElement>) =>
    horizontal ? event.clientX : event.clientY;

  const handlePointerDown = (event: PointerEvent<HTMLDivElement>) => {
    if (!canDrag(event)) return;
    event.currentTarget.setPointerCapture(event.pointerId);
    drag.current.active = true;
    drag.current.lastPos = position(event);
    velocity.current = 0;
    setIsDragging(true);
  };

  const handlePointerMove = (event: PointerEvent<HTMLDivElement>) => {
    if (!drag.current.active) return;
    const delta = position(event) - drag.current.lastPos;
    drag.current.lastPos = position(event);
    offset.current -= delta;
    velocity.current = -delta;
  };

  const endDrag = () => {
    if (!drag.current.active) return;
    drag.current.active = false;
    setIsDragging(false);
  };

  return (
    <div
      className={`${styles.scrollColumn} ${horizontal ? styles.horizontalRow : ''} ${
        isDragging ? styles.dragging : ''
      } ${offsetClass}`}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={endDrag}
      onPointerCancel={endDrag}
      onPointerEnter={() => (drag.current.hovered = true)}
      onPointerLeave={() => (drag.current.hovered = false)}
    >
      <div ref={targetRef} className={styles.scrollTarget}>
        {infiniteTags.map((tag, index) => {
          const logo = techLogos[LOGO_ALIASES[tag] ?? tag];
          const Icon = logo ? undefined : TAG_ICONS[tag];
          return (
            <div key={`${tag}-${index}`} className={styles.tagItem}>
              {logo || Icon ? (
                // Every tag shows its name first and a picture after it, in one row: the product's logo
                // where there is one, otherwise an icon for the idea. The name carries the meaning, so
                // the picture is decorative.
                <span className={styles.tagContent}>
                  <span className={styles.tagLabel}>{tag}</span>
                  {logo ? (
                    <Image
                      src={logo.src}
                      alt=""
                      width={LOGO_PX}
                      height={LOGO_PX}
                      className={styles.tagLogo}
                      draggable={false}
                    />
                  ) : (
                    Icon && (
                      <Icon className={styles.tagIcon} strokeWidth={1.75} aria-hidden="true" />
                    )
                  )}
                </span>
              ) : (
                tag
              )}
              <div className={styles.glowBackground}></div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

const LONG_WORD_LENGTH = 10;

export default function BlockTechTags() {
  const { about } = useDictionary();

  return (
    <div className={`cardFrame cardFrameFaint ${styles.blockContainer}`}>
      <div className={styles.gridContainer}>
        {/* بخش چپ */}
        <div className={styles.leftSection}>
          <TypographyComponent variant="body2" color="text-secondary" className="mb-2">
            {about.techSubtitle}
          </TypographyComponent>
          <TypographyComponent variant="h2" color="text-primary" className="mb-4">
            {about.techTitle.split(' ').map((word, index) => (
              <span key={index}>
                {index > 0 && (word === '&' ? '\u00A0' : ' ')}
                {word.length >= LONG_WORD_LENGTH ? (
                  <span className={styles.longWord}>{word}</span>
                ) : (
                  word
                )}
              </span>
            ))}
          </TypographyComponent>
        </div>

        {/* ستون راست: دو ستون عمودی در دسکتاپ، دو ردیف افقی در موبایل */}
        <div className={styles.rightSection}>
          <AutoScrollColumn
            key="column-design"
            tags={about.tagsLeft}
            offsetClass={styles.verticalOnly}
          />
          <AutoScrollColumn
            key="column-tech"
            tags={about.tagsRight}
            reverse
            offsetClass={`${styles.offsetTop} ${styles.verticalOnly}`}
          />
          <AutoScrollColumn
            key="row-design"
            tags={about.tagsLeft}
            horizontal
            offsetClass={styles.horizontalOnly}
          />
          <AutoScrollColumn
            key="row-tech"
            tags={about.tagsRight}
            horizontal
            reverse
            offsetClass={styles.horizontalOnly}
          />
        </div>
      </div>
    </div>
  );
}
