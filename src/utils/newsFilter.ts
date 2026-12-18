import type {
  CountryCode,
  CountryOption,
  NewsArticle,
  NewsCategory,
  NewsFilterState,
} from '../types/news';
import { ALL_COUNTRIES, FEATURED_COUNTRIES } from '../data/countries';

export const COUNTRIES: CountryOption[] = ALL_COUNTRIES;
export { FEATURED_COUNTRIES };

export const NEWS_CATEGORIES: NewsCategory[] = ['Industries', 'Technology', 'Economics'];

export function getCountryByCode(code: CountryCode | null): CountryOption | null {
  if (!code) return null;
  return COUNTRIES.find((c) => c.code === code) ?? null;
}

export function formatArticleLocation(
  article: Pick<NewsArticle, 'country' | 'state' | 'city'>
): string {
  const country = getCountryByCode(article.country);
  const countryLabel = country ? country.name : article.country;
  const parts: string[] = [];
  const city = article.city?.trim();
  const state = article.state?.trim();
  if (city) parts.push(city);
  if (state && state.toLowerCase() !== city?.toLowerCase()) {
    parts.push(state);
  }
  parts.push(countryLabel);
  return parts.join(', ');
}

/**
 * Strictly filters news articles by selected country, category, and optional search term.
 * When both selectedCountry and selectedCategory are set, only articles matching BOTH
 * the selected country and category are returned.
 */
export function filterNewsArticles(
  articles: NewsArticle[],
  filters: NewsFilterState
): NewsArticle[] {
  const normalizedQuery = filters.searchQuery.trim().toLowerCase();

  return articles.filter((article) => {
    if (filters.selectedCountry && article.country !== filters.selectedCountry) {
      return false;
    }
    if (filters.selectedCategory && article.category !== filters.selectedCategory) {
      return false;
    }
    if (normalizedQuery.length > 0) {
      const haystack = `${article.title} ${article.excerpt} ${article.author} ${article.category} ${article.state ?? ''} ${article.city ?? ''}`.toLowerCase();
      if (!haystack.includes(normalizedQuery)) {
        return false;
      }
    }
    return true;
  });
}

/**
 * Partitions filtered articles into the 3-tier editorial broadsheet hierarchy:
 * 1. Lead story (dominant hero anchor)
 * 2. Secondary featured cards (up to 6 structured sharp-edged cards)
 * 3. Desk dispatches (compact editorial rows for remaining items)
 */
export function partitionEditorialTiers(articles: NewsArticle[]): {
  lead: NewsArticle | null;
  secondary: NewsArticle[];
  dispatches: NewsArticle[];
} {
  if (articles.length === 0) {
    return { lead: null, secondary: [], dispatches: [] };
  }

  const featuredIndex = articles.findIndex((item) => item.featured);
  const leadIndex = featuredIndex >= 0 ? featuredIndex : 0;
  const lead = articles[leadIndex];
  const remaining = articles.filter((_, idx) => idx !== leadIndex);

  // When multiple countries are present (e.g. Global Front Page or Global Category),
  // interleave remaining stories round-robin by country (prioritizing featured items)
  // so the 6-card grid showcases international diversity rather than clustering one country.
  const distinctCountries = Array.from(new Set(remaining.map((a) => a.country)));
  let orderedRemaining: NewsArticle[];

  if (distinctCountries.length > 1) {
    const buckets = new Map<CountryCode, NewsArticle[]>();
    // Put other countries before the lead's country so the grid immediately broadens scope
    const rotatedCountries = [
      ...distinctCountries.filter((c) => c !== lead.country),
      ...distinctCountries.filter((c) => c === lead.country),
    ];

    for (const code of rotatedCountries) {
      const items = remaining
        .filter((a) => a.country === code)
        .sort((a, b) => Number(Boolean(b.featured)) - Number(Boolean(a.featured)));
      buckets.set(code, items);
    }

    orderedRemaining = [];
    let added = true;
    while (added) {
      added = false;
      for (const code of rotatedCountries) {
        const list = buckets.get(code);
        if (list && list.length > 0) {
          orderedRemaining.push(list.shift()!);
          added = true;
        }
      }
    }
  } else {
    orderedRemaining = remaining;
  }

  return {
    lead,
    secondary: orderedRemaining.slice(0, 6),
    dispatches: orderedRemaining.slice(6),
  };
}

/**
 * Filters Weekly Articles strictly by selected country, category, and search query.
 * On multi-country views, orders featured weekly essays first across distinct countries.
 */
export function filterWeeklyArticles(
  weeklyArticles: NewsArticle[],
  filters: NewsFilterState
): NewsArticle[] {
  const matched = filterNewsArticles(weeklyArticles, filters);
  const distinctCountries = Array.from(new Set(matched.map((a) => a.country)));

  if (distinctCountries.length <= 1) {
    return matched;
  }

  // Prioritize featured cover essays and interleave across countries
  const buckets = new Map<CountryCode, NewsArticle[]>();
  for (const code of distinctCountries) {
    const items = matched
      .filter((a) => a.country === code)
      .sort((a, b) => Number(Boolean(b.featured)) - Number(Boolean(a.featured)));
    buckets.set(code, items);
  }

  const ordered: NewsArticle[] = [];
  let added = true;
  while (added) {
    added = false;
    for (const code of distinctCountries) {
      const list = buckets.get(code);
      if (list && list.length > 0) {
        ordered.push(list.shift()!);
        added = true;
      }
    }
  }
  return ordered;
}

/**
 * Counts articles per category within the currently selected country (or globally if null).
 */
export function countArticlesByCategory(
  articles: NewsArticle[],
  selectedCountry: CountryCode | null
): Record<NewsCategory, number> {
  const counts: Record<NewsCategory, number> = {
    Industries: 0,
    Technology: 0,
    Economics: 0,
  };

  for (const article of articles) {
    if (selectedCountry && article.country !== selectedCountry) continue;
    counts[article.category] += 1;
  }

  return counts;
}

/**
 * Selects up to `limit` related stories preferring the same country and category.
 */
export function getRelatedArticles(
  articles: NewsArticle[],
  currentArticle: NewsArticle,
  limit = 3
): NewsArticle[] {
  return articles
    .filter((a) => a.id !== currentArticle.id)
    .sort((a, b) => {
      const scoreA =
        (a.country === currentArticle.country ? 2 : 0) +
        (a.category === currentArticle.category ? 1 : 0);
      const scoreB =
        (b.country === currentArticle.country ? 2 : 0) +
        (b.category === currentArticle.category ? 1 : 0);
      return scoreB - scoreA;
    })
    .slice(0, limit);
}

/**
 * Produces a concise editorial section title reflecting active country and category.
 */
export function buildEditionHeading(
  selectedCountry: CountryCode | null,
  selectedCategory: NewsCategory | null
): string {
  const country = getCountryByCode(selectedCountry);
  if (country && selectedCategory) {
    return `${country.name} — ${selectedCategory}`;
  }
  if (country) {
    return `${country.name} Edition`;
  }
  if (selectedCategory) {
    return `Global ${selectedCategory}`;
  }
  return 'International Front Page';
}
