'use client';

import { createContext, useContext, type ReactNode } from 'react';
import type { CaseStudy } from '@/types/caseStudy';
import type { CardProps } from '@/types/card';
import type { Testimonial } from '@/types/testimonial';
import { RESUME_HREFS } from '@/lib/resume';

export interface SiteContent {
  caseStudies: CaseStudy[];
  podcasts: CardProps[];
  articles: CardProps[];
  testimonials: Testimonial[];
  resumes: { en: string; fa: string };
}

const ContentContext = createContext<SiteContent>({
  caseStudies: [],
  podcasts: [],
  articles: [],
  testimonials: [],
  resumes: { ...RESUME_HREFS },
});

export function ContentProvider({
  content,
  children,
}: {
  content: SiteContent;
  children: ReactNode;
}) {
  return <ContentContext.Provider value={content}>{children}</ContentContext.Provider>;
}

export function useContent() {
  return useContext(ContentContext);
}

export type ContentSection = 'projects' | 'media' | 'testimonials';

export function useHasSection(section: ContentSection) {
  const { caseStudies, podcasts, articles, testimonials } = useContent();
  if (section === 'projects') return caseStudies.length > 0;
  if (section === 'testimonials') return (testimonials ?? []).length > 0;
  return podcasts.length + articles.length > 0;
}
