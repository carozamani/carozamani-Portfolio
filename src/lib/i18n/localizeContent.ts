import type { JSONContent } from '@tiptap/react';
import type { SiteContent } from '@/lib/ContentProvider';
import type { CardProps } from '@/types/card';
import type { CaseStudy } from '@/types/caseStudy';
import type { Testimonial } from '@/types/testimonial';
import type { Locale } from './config';
import { localizeDigitsInText } from './numerals';

/**
 * The backend stores plain English digits ("2026-11-20", "5 min", "Project 2"). In Farsi everything a
 * visitor reads has to use Persian digits, so the text that comes from the backend goes through here
 * once, on the server, before it reaches a component. Only the fields a person reads are converted:
 * ids, slugs, links and image paths are never touched, and English is returned as it came.
 * Every function is safe to run twice on the same data.
 */

const persianDate = new Intl.DateTimeFormat('fa-IR-u-ca-persian', {
  year: 'numeric',
  month: 'long',
  day: 'numeric',
  timeZone: 'UTC',
});

const ISO_DATE = /^(\d{4})-(\d{2})-(\d{2})(?:$|T)/;

/** "2026-11-20" → "۲۹ آبان ۱۴۰۵"; any other text only gets Persian digits. */
export function formatContentDate(value: string, locale: Locale): string {
  if (locale !== 'fa') return value;
  const iso = ISO_DATE.exec(value.trim());
  if (iso) {
    const [, year, month, day] = iso;
    const date = new Date(Date.UTC(Number(year), Number(month) - 1, Number(day)));
    if (!Number.isNaN(date.getTime())) return persianDate.format(date);
  }
  return localizeDigitsInText(value);
}

/** "5 min" → "۵ دقیقه"; "28:40" → "۲۸:۴۰". */
export function formatContentDuration(value: string, locale: Locale): string {
  if (locale !== 'fa') return value;
  return localizeDigitsInText(value.replace(/\s*\b(?:mins?|minutes?)\b\.?/gi, ' دقیقه').trim());
}

/** Rich-text article body: only the words are converted; links, images and code stay as they are. */
export function localizeDoc(node: JSONContent, locale: Locale): JSONContent {
  if (locale !== 'fa') return node;
  return localizeNode(node);
}

function localizeNode(node: JSONContent): JSONContent {
  if (node.type === 'codeBlock') return node;
  const next: JSONContent = { ...node };
  if (typeof node.text === 'string' && !node.marks?.some((mark) => mark.type === 'code')) {
    next.text = localizeDigitsInText(node.text);
  }
  if (node.content) next.content = node.content.map(localizeNode);
  return next;
}

export function localizeCardDigits(card: CardProps, locale: Locale): CardProps {
  if (locale !== 'fa') return card;
  return {
    ...card,
    title: localizeDigitsInText(card.title),
    summary: localizeDigitsInText(card.summary),
    date: formatContentDate(card.date, locale),
    duration: card.duration && formatContentDuration(card.duration, locale),
    readTime: card.readTime && formatContentDuration(card.readTime, locale),
    body: card.body?.map(localizeDigitsInText),
    content: card.content && localizeDoc(card.content, locale),
  };
}

export function localizeCaseStudyDigits(study: CaseStudy, locale: Locale): CaseStudy {
  if (locale !== 'fa') return study;
  return {
    ...study,
    title: localizeDigitsInText(study.title),
    description: study.description && localizeDigitsInText(study.description),
    tag: study.tag && localizeDigitsInText(study.tag),
    tags: study.tags?.map(localizeDigitsInText),
    caseImageTitles: study.caseImageTitles?.map(localizeDigitsInText),
    companyName: study.companyName && localizeDigitsInText(study.companyName),
  };
}

export function localizeTestimonialDigits(item: Testimonial, locale: Locale): Testimonial {
  if (locale !== 'fa') return item;
  return {
    ...item,
    name: localizeDigitsInText(item.name),
    role: localizeDigitsInText(item.role ?? ''),
    quote: localizeDigitsInText(item.quote),
  };
}

export function localizeSiteContent(content: SiteContent, locale: Locale): SiteContent {
  if (locale !== 'fa') return content;
  return {
    ...content,
    caseStudies: content.caseStudies.map((study) => localizeCaseStudyDigits(study, locale)),
    podcasts: content.podcasts.map((card) => localizeCardDigits(card, locale)),
    articles: content.articles.map((card) => localizeCardDigits(card, locale)),
    testimonials: content.testimonials.map((item) => localizeTestimonialDigits(item, locale)),
  };
}
