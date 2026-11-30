import { notFound } from 'next/navigation';
import { getSiteContent } from '@/lib/content';
import { MEDIA_PREVIEW_LIMIT } from '@/data/media';
import MediaListPage from '@/features/media/components/MediaListPage';

export default async function Page() {
  const { articles: articleCards } = await getSiteContent();

  if (articleCards.length <= MEDIA_PREVIEW_LIMIT) {
    notFound();
  }

  return <MediaListPage kind="articles" cards={articleCards} />;
}
