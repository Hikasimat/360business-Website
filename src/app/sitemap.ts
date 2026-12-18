import type { MetadataRoute } from 'next';
import { fetchSitemapArticles } from '@/lib/websiteApi';

export const revalidate = 300;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const configured = (process.env.NEXT_PUBLIC_SITE_URL || '').trim().replace(/\/+$/, '');
  const siteUrl =
    configured && !configured.includes('localhost') && !configured.includes('127.0.0.1')
      ? configured
      : 'https://worldbusiness360.com';
  const articles = await fetchSitemapArticles();

  const seen = new Set<string>();
  const entries: MetadataRoute.Sitemap = [
    {
      url: `${siteUrl}/`,
      lastModified: new Date(),
    },
  ];
  seen.add(`${siteUrl}/`);

  for (const item of articles) {
    const targetUrl =
      'canonicalUrl' in item && typeof item.canonicalUrl === 'string' && item.canonicalUrl.trim()
        ? item.canonicalUrl.trim()
        : `${siteUrl}/articles/${item.slug}`;
    if (seen.has(targetUrl)) continue;
    seen.add(targetUrl);
    const parsedDate = item.updatedAt ? new Date(item.updatedAt) : null;
    const lastModified =
      parsedDate && !Number.isNaN(parsedDate.getTime()) ? parsedDate : new Date();
    entries.push({
      url: targetUrl,
      lastModified,
    });
  }

  return entries;
}
