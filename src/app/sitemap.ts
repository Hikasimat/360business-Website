import type { MetadataRoute } from 'next';
import { fetchSitemapArticles } from '@/lib/websiteApi';

export const revalidate = 300;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL || 'https://worldbusiness360.com').replace(/\/+$/, '');
  const articles = await fetchSitemapArticles();

  const entries: MetadataRoute.Sitemap = [
    {
      url: `${siteUrl}/`,
      lastModified: new Date(),
      changeFrequency: 'daily',
      priority: 1.0,
    },
  ];

  for (const item of articles) {
    const parsedDate = item.updatedAt ? new Date(item.updatedAt) : null;
    const lastModified =
      parsedDate && !Number.isNaN(parsedDate.getTime()) ? parsedDate : new Date();
    entries.push({
      url: `${siteUrl}/articles/${item.slug}`,
      lastModified,
      changeFrequency: 'weekly',
      priority: item.editionType === 'weekly' ? 0.85 : 0.8,
    });
  }

  return entries;
}
