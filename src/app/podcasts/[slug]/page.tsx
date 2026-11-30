import { notFound } from 'next/navigation';
import { getMediaBySlug } from '@/lib/api';
import { getSiteContent } from '@/lib/content';
import { PodcastDetail } from '@/features/media/components/PodcastDetail';
import { localizeCard } from '@/features/media/lib/localizeCard';
import { pickSuggestions } from '@/features/media/lib/pickSuggestions';
import { localizeCardDigits } from '@/lib/i18n/localizeContent';
import { getDictionary, getLocale } from '@/lib/i18n/server';

type PageProps = {
  params: Promise<{ slug: string }>;
};

export default async function PodcastPage({ params }: PageProps) {
  const { slug } = await params;
  const [fromApi, content] = await Promise.all([getMediaBySlug(slug), getSiteContent()]);
  const episode =
    fromApi?.type === 'podcast'
      ? fromApi
      : (content.podcasts.find((item) => item.id === slug) ?? null);

  if (!episode || episode.type !== 'podcast') {
    notFound();
  }

  const [dict, locale] = await Promise.all([getDictionary(), getLocale()]);
  const suggestions = pickSuggestions(episode, content.podcasts).map((item) =>
    localizeCard(item, dict),
  );

  return (
    <PodcastDetail
      episode={localizeCard(localizeCardDigits(episode, locale), dict)}
      suggestions={suggestions}
    />
  );
}
