export type CountryCode = string;

export type NewsCategory = 'Industries' | 'Technology' | 'Economics';

export interface CountryOption {
  code: CountryCode;
  name: string;
  capital: string;
  region: string;
}

export interface NewsArticle {
  id: string;
  title: string;
  excerpt: string;
  country: CountryCode;
  state?: string;
  city?: string;
  category: NewsCategory;
  author: string;
  authorRole: string;
  publishedAt: string;
  readTimeMinutes: number;
  imageUrl: string;
  imageCaption: string;
  featured?: boolean;
  editionType?: 'daily' | 'weekly';
  weekLabel?: string;
  issueNumber?: string;
  pullQuote: string;
  body: string[];
}

export interface NewsFilterState {
  selectedCountry: CountryCode | null;
  selectedCategory: NewsCategory | null;
  searchQuery: string;
}

export interface CookiePreferences {
  essential: true;
  analytics: boolean;
  personalization: boolean;
  decidedAt: string | null;
}
