import { describe, expect, it } from 'vitest';
import type { CardProps } from '@/types/card';
import type { CaseStudy } from '@/types/caseStudy';
import {
  formatContentDate,
  formatContentDuration,
  localizeCardDigits,
  localizeCaseStudyDigits,
  localizeDoc,
} from './localizeContent';

const card: CardProps = {
  id: 'episode-2',
  type: 'podcast',
  title: 'اپیزود 2',
  summary: 'در 5 دقیقه',
  href: '/podcasts/episode-2',
  image: '/img/cover-2.webp',
  audioSrc: '/audio/ep2.mp3',
  date: '2026-11-20',
  duration: '5 min',
  body: ['## بخش 1', 'سال 2026', '![عکس](/img/2.webp)'],
};

describe('localizeCardDigits', () => {
  it('converts what a visitor reads and nothing else', () => {
    const result = localizeCardDigits(card, 'fa');
    expect(result.title).toBe('اپیزود ۲');
    expect(result.summary).toBe('در ۵ دقیقه');
    expect(result.duration).toBe('۵ دقیقه');
    expect(result.body).toEqual(['## بخش ۱', 'سال ۲۰۲۶', '![عکس](/img/2.webp)']);
    expect(result.id).toBe('episode-2');
    expect(result.href).toBe('/podcasts/episode-2');
    expect(result.image).toBe('/img/cover-2.webp');
    expect(result.audioSrc).toBe('/audio/ep2.mp3');
  });

  it('shows an ISO date as a Jalali date with Persian digits', () => {
    expect(localizeCardDigits(card, 'fa').date).toMatch(/^[۰-۹]{1,2} \S+ ۱۴۰۵$/);
  });

  it('returns English content as it came', () => {
    expect(localizeCardDigits(card, 'en')).toBe(card);
  });

  it('gives the same result when run twice', () => {
    const once = localizeCardDigits(card, 'fa');
    expect(localizeCardDigits(once, 'fa')).toEqual(once);
  });
});

describe('formatContentDate / formatContentDuration', () => {
  it('only touches Farsi', () => {
    expect(formatContentDate('2026-11-20', 'en')).toBe('2026-11-20');
    expect(formatContentDuration('5 min', 'en')).toBe('5 min');
  });

  it('writes minutes in Persian', () => {
    expect(formatContentDuration('12 mins', 'fa')).toBe('۱۲ دقیقه');
    expect(formatContentDuration('28:40', 'fa')).toBe('۲۸:۴۰');
  });
});

describe('localizeDoc', () => {
  it('converts the words but not links, images or code', () => {
    const doc = {
      type: 'doc',
      content: [
        {
          type: 'paragraph',
          content: [
            { type: 'text', text: 'سال 2026 ' },
            {
              type: 'text',
              text: 'لینک 3',
              marks: [{ type: 'link', attrs: { href: 'https://a.com/2' } }],
            },
            { type: 'text', text: 'x10', marks: [{ type: 'code' }] },
          ],
        },
        { type: 'image', attrs: { src: '/img/2.webp', alt: 'عکس 2' } },
        { type: 'codeBlock', content: [{ type: 'text', text: 'const a = 10;' }] },
      ],
    };
    const result = localizeDoc(doc, 'fa');
    const paragraph = result.content?.[0].content;
    expect(paragraph?.[0].text).toBe('سال ۲۰۲۶ ');
    expect(paragraph?.[1].text).toBe('لینک ۳');
    expect(paragraph?.[1].marks?.[0].attrs?.href).toBe('https://a.com/2');
    expect(paragraph?.[2].text).toBe('x10');
    expect(result.content?.[1].attrs?.src).toBe('/img/2.webp');
    expect(result.content?.[2].content?.[0].text).toBe('const a = 10;');
  });
});

describe('localizeCaseStudyDigits', () => {
  it('converts titles and tags, not slugs or images', () => {
    const study: CaseStudy = {
      slug: 'project-2',
      title: 'پروژه 2',
      image: '/img/2.webp',
      tags: ['وب 2'],
      year: '2026',
    };
    const result = localizeCaseStudyDigits(study, 'fa');
    expect(result.title).toBe('پروژه ۲');
    expect(result.tags).toEqual(['وب ۲']);
    expect(result.slug).toBe('project-2');
    expect(result.image).toBe('/img/2.webp');
  });
});
