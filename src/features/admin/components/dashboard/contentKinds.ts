import { Briefcase, FileText, Mic, type LucideIcon } from 'lucide-react';
import type { adminNav } from '@/data/admin';
import type { ContentKind } from '@/types/dashboard';

type NavKey = (typeof adminNav)[number]['key'];

export const CONTENT_KINDS: Record<
  ContentKind,
  {
    Icon: LucideIcon;
    navKey: Extract<NavKey, 'podcasts' | 'articles' | 'caseStudies'>;
    href: string;
  }
> = {
  podcast: { Icon: Mic, navKey: 'podcasts', href: '/admin/podcasts' },
  article: { Icon: FileText, navKey: 'articles', href: '/admin/articles' },
  caseStudy: { Icon: Briefcase, navKey: 'caseStudies', href: '/admin/case-studies' },
};

export const CONTENT_ORDER: ContentKind[] = ['podcast', 'article', 'caseStudy'];
