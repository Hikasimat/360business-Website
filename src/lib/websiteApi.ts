import 'server-only';

import { NEWS_ARTICLES } from '@/data/newsData';
import { WEEKLY_ARTICLES } from '@/data/weeklyArticles';
import type { CountryCode, NewsArticle, NewsCategory } from '@/types/news';
import { filterNewsArticles, filterWeeklyArticles } from '@/utils/newsFilter';
import { fetchExternalApi } from './externalApi';

export interface PublishedNewsResponse {
  articles: NewsArticle[];
  weeklyArticles: NewsArticle[];
  total: number;
}

export interface PublishedArticleDetailResponse {
  article: NewsArticle;
  relatedArticles: NewsArticle[];
}

export interface SitemapArticleEntry {
  slug: string;
  country: string;
  category: string;
  editionType: string;
  publishedAt: string | null;
  updatedAt: string | null;
}

function isBackendConfigured(): boolean {
  return Boolean(process.env.EXTERNAL_API_BASE_URL && process.env.EXTERNAL_API_KEY);
}

/**
 * Fetches published daily & weekly news from the Market Intel DB `website_cms`
 * Django app. Gracefully falls back to local editorial seed data only when
 * EXTERNAL_API_BASE_URL / EXTERNAL_API_KEY are not yet configured.
 */
export async function fetchPublishedNews(params?: {
  country?: CountryCode | null;
  state?: string;
  city?: string;
  category?: NewsCategory | null;
  q?: string;
}): Promise<PublishedNewsResponse> {
  if (isBackendConfigured()) {
    const query = new URLSearchParams();
    if (params?.country) query.set('country', params.country);
    if (params?.state?.trim()) query.set('state', params.state.trim());
    if (params?.city?.trim()) query.set('city', params.city.trim());
    if (params?.category) query.set('category', params.category);
    if (params?.q?.trim()) query.set('q', params.q.trim());
    const suffix = query.toString() ? `?${query.toString()}` : '';

    try {
      return await fetchExternalApi<PublishedNewsResponse>(`/news/${suffix}`, {
        revalidateSeconds: 60,
      });
    } catch (error) {
      console.error('[websiteApi] Failed to fetch news from backend:', error);
    }
  }

  const filters = {
    selectedCountry: params?.country ?? null,
    selectedCategory: params?.category ?? null,
    searchQuery: params?.q ?? '',
  };
  const articles = filterNewsArticles(NEWS_ARTICLES, filters);
  const weeklyArticles = filterWeeklyArticles(WEEKLY_ARTICLES, filters);
  return {
    articles,
    weeklyArticles,
    total: articles.length + weeklyArticles.length,
  };
}

export async function fetchPublishedArticleBySlug(
  slug: string
): Promise<PublishedArticleDetailResponse | null> {
  if (isBackendConfigured()) {
    try {
      return await fetchExternalApi<PublishedArticleDetailResponse>(
        `/news/${encodeURIComponent(slug)}/`,
        { revalidateSeconds: 60 }
      );
    } catch (error) {
      console.error('[websiteApi] Failed to fetch article detail:', error);
    }
  }

  const all = [...NEWS_ARTICLES, ...WEEKLY_ARTICLES];
  const article = all.find((item) => item.id === slug);
  if (!article) return null;
  const relatedArticles = all
    .filter((item) => item.id !== article.id && (item.country === article.country || item.category === article.category))
    .slice(0, 3);
  return { article, relatedArticles };
}

export async function fetchSitemapArticles(): Promise<SitemapArticleEntry[]> {
  if (isBackendConfigured()) {
    try {
      const data = await fetchExternalApi<{ articles: SitemapArticleEntry[] }>('/sitemap/', {
        revalidateSeconds: 300,
      });
      return data.articles || [];
    } catch (error) {
      console.error('[websiteApi] Failed to fetch sitemap from backend:', error);
    }
  }

  return [...NEWS_ARTICLES, ...WEEKLY_ARTICLES].map((a) => ({
    slug: a.id,
    country: a.country,
    category: a.category,
    editionType: a.editionType || 'daily',
    publishedAt: a.publishedAt,
    updatedAt: a.publishedAt,
  }));
}
