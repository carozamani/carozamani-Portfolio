'use client';

import { useRef } from 'react';
import Image from 'next/image';
import type { CardProps } from '@/types/card';
import { SectionRulerNav } from '@/components/shared/SectionRulerNav';
import { useSectionHeadings } from '@/hooks/useSectionHeadings';
import { useTrackContent } from '@/hooks/useTrackContent';
import { renderRichText } from '@/lib/rich-text/render';
import { useLocale } from '@/lib/i18n/LocaleProvider';
import { ArticleSuggestions } from './ArticleSuggestions';
import { MediaBreadcrumb } from './MediaBreadcrumb';
import { ProseSections } from './ProseSections';
import styles from './MediaDetail.module.css';
import '@/styles/rich-content.css';

type Props = {
  article: CardProps;
  /** Other articles to read next; the box is left out when there are none. */
  suggestions?: CardProps[];
};

export default function ArticleDetail({ article, suggestions = [] }: Props) {
  const { dict } = useLocale();
  useTrackContent('article', article.id);
  const meta = [article.date, article.readTime].filter(Boolean).join(' · ');
  const proseRef = useRef<HTMLDivElement>(null);
  const richHtml = article.content ? renderRichText(article.content) : '';
  const revision = article.content ? richHtml : (article.body ?? []).join('\n');
  const sections = useSectionHeadings(proseRef, revision);
  const hasBody = Boolean(article.content || article.body?.length);

  return (
    <div className={styles.page}>
      <SectionRulerNav items={sections} ariaLabel={dict.media.sections} />

      <div className={styles.layout}>
        <div className={`${styles.textPanel} ${styles.textHeading}`}>
          <div className={styles.metaRow}>
            {meta && <p className={styles.meta}>{meta}</p>}
            <MediaBreadcrumb
              section={{ label: dict.media.articles.title, href: '/articles' }}
              current={article.title}
              className={styles.crumbs}
            />
          </div>
          <h1 className={styles.title}>{article.title}</h1>

          {article.summary && (
            <section className={styles.about} aria-label={dict.media.articles.about}>
              <h2 className={styles.aboutLabel}>{dict.media.articles.about}</h2>
              <blockquote className={styles.aboutText}>{article.summary}</blockquote>
            </section>
          )}
        </div>

        <aside className={styles.sidebar}>
          <div className={styles.cover}>
            {article.image ? (
              <Image
                src={article.image}
                alt={article.title}
                fill
                sizes="(max-width: 900px) 100vw, 22rem"
                className={styles.coverImage}
                priority
              />
            ) : (
              <span className={styles.coverGlyph}>{article.title.charAt(0)}</span>
            )}
          </div>

          <ArticleSuggestions articles={suggestions} className={styles.suggestionsDesktop} />
        </aside>

        <article className={`${styles.content} ${hasBody ? styles.textPanel : ''}`}>
          {article.content ? (
            <div
              ref={proseRef}
              className={`rich-content ${styles.richBody}`}
              dangerouslySetInnerHTML={{ __html: richHtml }}
            />
          ) : article.body?.length ? (
            <div ref={proseRef}>
              <ProseSections paragraphs={article.body} className={styles.body} />
            </div>
          ) : null}
        </article>

        {/* Narrow screens: the sidebar sits above the text, so the suggestions go after it instead */}
        <ArticleSuggestions articles={suggestions} className={styles.suggestionsMobile} />
      </div>
    </div>
  );
}
