import { fetchPublishedNews } from '@/lib/websiteApi';
import { NewsPlatform } from '@/components/NewsPlatform';

export const revalidate = 300;

export default async function HomePage() {
  const { articles, weeklyArticles } = await fetchPublishedNews();

  return (
    <NewsPlatform
      initialArticles={articles}
      initialWeeklyArticles={weeklyArticles}
    />
  );
}
