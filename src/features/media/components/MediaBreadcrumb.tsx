'use client';

import Link from 'next/link';
import { useDictionary } from '@/lib/i18n/LocaleProvider';
import styles from './MediaBreadcrumb.module.css';

type Props = {
  /** The list the page belongs to (Podcasts or Articles). */
  section: { label: string; href: string };
  /** The page itself: the episode or the article title. */
  current: string;
  /** Lets the parent place the trail (it sets no margin or order of its own). */
  className?: string;
};

/** Home / Podcasts (or Articles) / the episode or article: where the page sits, with a way back up. */
export function MediaBreadcrumb({ section, current, className }: Props) {
  const dict = useDictionary();

  return (
    <nav aria-label={dict.media.breadcrumb} className={`${styles.nav} ${className ?? ''}`.trim()}>
      <ol className={styles.list}>
        <li className={styles.item}>
          <Link href="/" className={styles.link}>
            {dict.nav.home}
          </Link>
        </li>
        <li className={styles.item}>
          <Link href={section.href} className={styles.link}>
            {section.label}
          </Link>
        </li>
        <li className={`${styles.item} ${styles.currentItem}`} aria-current="page">
          <span className={styles.current} dir="auto" title={current}>
            {current}
          </span>
        </li>
      </ol>
    </nav>
  );
}
