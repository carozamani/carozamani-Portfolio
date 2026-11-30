'use client';

import Image from 'next/image';
import Link from 'next/link';
import type { CardProps } from '@/types/card';
import { useDictionary } from '@/lib/i18n/LocaleProvider';
import styles from './MediaSuggestions.module.css';

type Props = {
  articles: CardProps[];
  /** Lets the parent decide where the box shows (it sets no `display` of its own). */
  className?: string;
};

/** The "suggested articles" box under an article: a compact list of other articles to read next. */
export function ArticleSuggestions({ articles, className }: Props) {
  const dict = useDictionary();
  if (articles.length === 0) return null;

  const label = dict.media.articles.suggested;

  return (
    <section className={`${styles.box} ${className ?? ''}`.trim()} aria-label={label}>
      <h2 className={styles.label}>{label}</h2>

      <ul className={styles.list}>
        {articles.map((item) => {
          const meta = [item.date, item.readTime].filter(Boolean).join(' · ');

          return (
            <li key={item.id}>
              <Link href={item.href ?? `/articles/${item.id}`} className={styles.item}>
                <span className={styles.thumb}>
                  {item.image ? (
                    <Image
                      src={item.image}
                      alt=""
                      fill
                      sizes="2.75rem"
                      className={styles.thumbImage}
                    />
                  ) : (
                    <span className={styles.glyph} aria-hidden="true">
                      {item.title.charAt(0)}
                    </span>
                  )}
                </span>

                <span className={styles.text}>
                  <span className={styles.title} dir="auto">
                    {item.title}
                  </span>
                  {meta && (
                    <span className={styles.meta} dir="auto">
                      {meta}
                    </span>
                  )}
                </span>
              </Link>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
