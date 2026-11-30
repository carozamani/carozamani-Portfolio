import { notFound } from 'next/navigation';
import { getMediaBySlug } from '@/lib/api';
import { getSiteContent } from '@/lib/content';
import ArticleDetail from '@/features/media/components/ArticleDetail';
import { localizeCard } from '@/features/media/lib/localizeCard';
import { pickSuggestions } from '@/features/media/lib/pickSuggestions';
import { localizeCardDigits } from '@/lib/i18n/localizeContent';
import { getDictionary, getLocale } from '@/lib/i18n/server';

type PageProps = {
  params: Promise<{ slug: string }>;
};

export default async function ArticlePage({ params }: PageProps) {
  const { slug } = await params;
  const [fromApi, content] = await Promise.all([getMediaBySlug(slug), getSiteContent()]);
  const article =
    fromApi?.type === 'article'
      ? fromApi
      : (content.articles.find((item) => item.id === slug) ?? null);

  if (!article || article.type !== 'article') {
    notFound();
  }

  const [dict, locale] = await Promise.all([getDictionary(), getLocale()]);
  const suggestions = pickSuggestions(article, content.articles).map((item) =>
    localizeCard(item, dict),
  );

  return (
    <ArticleDetail
      article={localizeCard(localizeCardDigits(article, locale), dict)}
      suggestions={suggestions}
    />
  );
}
