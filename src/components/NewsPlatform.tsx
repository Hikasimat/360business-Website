'use client';

import { useEffect, useMemo, useState } from 'react';
import dynamic from 'next/dynamic';
import { useRouter } from 'next/navigation';
import { Bookmark, RotateCcw, Search, X } from 'lucide-react';
import type { CookiePreferences, CountryCode, NewsArticle, NewsCategory } from '@/types/news';
import {
  NEWS_CATEGORIES,
  buildEditionHeading,
  filterNewsArticles,
  filterWeeklyArticles,
  getCountryByCode,
  partitionEditorialTiers,
} from '@/utils/newsFilter';
import { isValidCountryCode } from '@/data/countries';
import {
  DEFAULT_COOKIE_PREFERENCES,
  loadCookiePreferences,
  saveCookiePreferences,
} from '@/utils/cookieConsent';
import { syncConsentToBackend, trackAnalyticsEvent } from '@/lib/visitorClient';
import { Header } from './Header';
import { NewsCard } from './NewsCard';
import { WeeklySection } from './WeeklySection';
import { Footer } from './Footer';

const UaeMapBanner = dynamic(() => import('./UaeMapBanner').then((m) => m.UaeMapBanner), {
  ssr: false,
});
const LandingSplash = dynamic(() => import('./LandingSplash').then((m) => m.LandingSplash), {
  ssr: false,
});
const BriefingModal = dynamic(() => import('./BriefingModal').then((m) => m.BriefingModal), {
  ssr: false,
});
const CookieConsent = dynamic(() => import('./CookieConsent').then((m) => m.CookieConsent), {
  ssr: false,
});

const SAVED_ARTICLES_KEY = 'plus_chronicle_saved_ids_v1';
const LANDING_SEEN_KEY = 'wb360_landing_seen_v1';

interface NewsPlatformProps {
  initialArticles: NewsArticle[];
  initialWeeklyArticles: NewsArticle[];
}

function loadSavedIds(): string[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(SAVED_ARTICLES_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.filter((id): id is string => typeof id === 'string') : [];
  } catch {
    return [];
  }
}

export function NewsPlatform({
  initialArticles,
  initialWeeklyArticles,
}: NewsPlatformProps) {
  const router = useRouter();
  const [selectedCountry, setSelectedCountry] = useState<CountryCode | null>(null);
  const [selectedCategory, setSelectedCategory] = useState<NewsCategory | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [showSavedOnly, setShowSavedOnly] = useState(false);

  const [savedIds, setSavedIds] = useState<string[]>([]);
  const [isBriefingOpen, setIsBriefingOpen] = useState(false);
  const [briefingMode, setBriefingMode] = useState<'subscribe' | 'unsubscribe'>('subscribe');

  const [cookiePreferences, setCookiePreferences] = useState<CookiePreferences>(
    DEFAULT_COOKIE_PREFERENCES
  );
  const [hasHydratedPreferences, setHasHydratedPreferences] = useState(false);
  const [isCookieModalOpen, setIsCookieModalOpen] = useState(false);
  const [showLanding, setShowLanding] = useState(false);
  const [hasHydratedUrl, setHasHydratedUrl] = useState(false);

  // Restore filter state from URL query params & decide whether to show LandingSplash
  // (shows on fresh first visit to `/`, never blocks refreshes or deep-linked filters/articles)
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const urlCountry = params.get('country')?.trim().toUpperCase() || '';
    const urlCategory = params.get('category')?.trim() || '';
    const urlQ = params.get('q') || '';
    const urlSaved = params.get('saved') === '1';

    let hasUrlFilters = false;
    if (urlCountry && isValidCountryCode(urlCountry)) {
      setSelectedCountry(urlCountry);
      hasUrlFilters = true;
    }
    if (urlCategory && (NEWS_CATEGORIES as string[]).includes(urlCategory)) {
      setSelectedCategory(urlCategory as NewsCategory);
      hasUrlFilters = true;
    }
    if (urlQ.trim()) {
      setSearchQuery(urlQ);
      hasUrlFilters = true;
    }
    if (urlSaved) {
      setShowSavedOnly(true);
      hasUrlFilters = true;
    }

    let alreadySeen = false;
    try {
      alreadySeen = window.sessionStorage.getItem(LANDING_SEEN_KEY) === '1';
    } catch {
      alreadySeen = false;
    }

    if (!alreadySeen && !hasUrlFilters) {
      setShowLanding(true);
    }

    setHasHydratedUrl(true);
    setSavedIds(loadSavedIds());
    const prefs = loadCookiePreferences();
    setCookiePreferences(prefs);
    setHasHydratedPreferences(true);
    if (prefs.analytics) {
      trackAnalyticsEvent({
        event_type: 'PAGE_VIEW',
        page_path: window.location.pathname + window.location.search,
        page_title: document.title || '360 Business',
      });
    }
  }, []);

  // Keep URL query params synced with active filters so browser refresh preserves exact view
  useEffect(() => {
    if (!hasHydratedUrl) return;
    const params = new URLSearchParams();
    if (selectedCountry) params.set('country', selectedCountry);
    if (selectedCategory) params.set('category', selectedCategory);
    if (searchQuery.trim()) params.set('q', searchQuery.trim());
    if (showSavedOnly) params.set('saved', '1');
    const nextSearch = params.toString();
    const nextUrl = nextSearch ? `${window.location.pathname}?${nextSearch}` : window.location.pathname;
    if (nextUrl !== window.location.pathname + window.location.search) {
      window.history.replaceState(null, '', nextUrl);
    }
  }, [hasHydratedUrl, selectedCountry, selectedCategory, searchQuery, showSavedOnly]);

  const markLandingSeen = () => {
    try {
      window.sessionStorage.setItem(LANDING_SEEN_KEY, '1');
    } catch {
      // Ignore private mode storage errors
    }
    setShowLanding(false);
  };

  const handleOpenArticle = (article: NewsArticle) => {
    markLandingSeen();
    router.push(`/articles/${article.id}`);
  };

  const filteredArticles = useMemo(() => {
    const base = filterNewsArticles(initialArticles, {
      selectedCountry,
      selectedCategory,
      searchQuery,
    });
    if (showSavedOnly) {
      return base.filter((article) => savedIds.includes(article.id));
    }
    return base;
  }, [initialArticles, selectedCountry, selectedCategory, searchQuery, showSavedOnly, savedIds]);

  const filteredWeeklyArticles = useMemo(() => {
    const base = filterWeeklyArticles(initialWeeklyArticles, {
      selectedCountry,
      selectedCategory,
      searchQuery,
    });
    if (showSavedOnly) {
      return base.filter((article) => savedIds.includes(article.id));
    }
    return base;
  }, [
    initialWeeklyArticles,
    selectedCountry,
    selectedCategory,
    searchQuery,
    showSavedOnly,
    savedIds,
  ]);

  const { lead, secondary, dispatches } = useMemo(
    () => partitionEditorialTiers(filteredArticles),
    [filteredArticles]
  );

  const activeCountryOption = getCountryByCode(selectedCountry);
  const editionHeading = buildEditionHeading(selectedCountry, selectedCategory);
  const totalVisibleReports = filteredArticles.length + filteredWeeklyArticles.length;

  const handleToggleSave = (articleId: string) => {
    setSavedIds((prev) => {
      const next = prev.includes(articleId)
        ? prev.filter((id) => id !== articleId)
        : [...prev, articleId];
      try {
        window.localStorage.setItem(SAVED_ARTICLES_KEY, JSON.stringify(next));
      } catch {
        // Ignore storage restrictions
      }
      return next;
    });
  };

  const handleSaveCookies = (prefs: CookiePreferences) => {
    setCookiePreferences(prefs);
    saveCookiePreferences(prefs);
    void syncConsentToBackend(prefs).then(() => {
      if (prefs.analytics) {
        trackAnalyticsEvent({
          event_type: 'PAGE_VIEW',
          page_path: typeof window !== 'undefined' ? window.location.pathname : '/',
          page_title: typeof document !== 'undefined' ? document.title : '360 Business',
        });
      }
    });
  };

  const handleResetFilters = () => {
    setSelectedCountry(null);
    setSelectedCategory(null);
    setSearchQuery('');
    setShowSavedOnly(false);
  };

  const hasActiveFilters =
    selectedCountry !== null ||
    selectedCategory !== null ||
    searchQuery.trim().length > 0 ||
    showSavedOnly;

  const cookieSummary =
    cookiePreferences.decidedAt === null
      ? 'Not yet selected'
      : cookiePreferences.analytics && cookiePreferences.personalization
        ? 'All cookies accepted'
        : cookiePreferences.analytics || cookiePreferences.personalization
          ? 'Custom preferences saved'
          : 'Essential cookies only';

  const cookieBannerVisible =
    hasHydratedPreferences && cookiePreferences.decidedAt === null && !isCookieModalOpen;

  return (
    <div className={`min-h-screen flex flex-col ${cookieBannerVisible ? 'pb-16 sm:pb-20' : ''}`}>
      <Header
        selectedCountry={selectedCountry}
        selectedCategory={selectedCategory}
        onSelectCountry={(country) => {
          setSelectedCountry(country);
          setShowSavedOnly(false);
        }}
        onSelectCategory={(category) => {
          setSelectedCategory(category);
          setShowSavedOnly(false);
        }}
        onSelectCountryAndCategory={(country, category) => {
          setSelectedCountry(country);
          setSelectedCategory(category);
          setShowSavedOnly(false);
        }}
        onResetAll={handleResetFilters}
        onOpenBriefing={() => setIsBriefingOpen(true)}
      />

      <main className="flex-1 max-w-[1200px] w-full mx-auto px-4 sm:px-6 lg:px-8 pt-8 sm:pt-10">
        {/* Clean Editorial Masthead (navigation stays exclusively in the bright red header) */}
        <section aria-label="Edition overview" className="border-b border-[#CEB36B] pb-6 mb-8">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-5 lg:gap-6">
            <div className="min-w-0">
              <p className="text-xs sm:text-[13px] tracking-[0.14em] text-[#6D5B45] mb-2 tabular-figures">
                Wednesday, December 16, 2026 · Abu Dhabi · London · New York · Frankfurt ·
                Singapore · Tokyo
              </p>
              <h1
                data-testid="edition-heading"
                className="font-silk font-float-hero headline-balance text-3xl sm:text-5xl lg:text-[3.25rem] leading-[1.08] font-medium text-[#19130D]"
              >
                {editionHeading}
              </h1>
              <p className="mt-2.5 silk-italic font-float-silk text-base sm:text-[1.22rem] text-[#4D3F2E] max-w-2xl">
                {activeCountryOption && selectedCategory
                  ? `Showing ${selectedCategory} coverage and weekly analysis reported exclusively from ${activeCountryOption.name}.`
                  : activeCountryOption
                    ? `Daily reports and weekly essays from ${activeCountryOption.name}. Hover Country or pick a desk in the header to narrow further.`
                    : selectedCategory
                      ? `International ${selectedCategory} reporting and weekly features across our global bureaus.`
                      : 'Curated reporting and weekly essays on global industries, frontier technology, and macroeconomic policy.'}
              </p>
            </div>

            {/* Compact Search, Saved & Active Filter Reset Controls */}
            <div className="flex flex-wrap sm:flex-nowrap items-center gap-2 shrink-0">
              <div className="relative flex-1 sm:flex-initial">
                <label htmlFor="news-search-input" className="sr-only">
                  Search headlines
                </label>
                <Search
                  size={15}
                  strokeWidth={1.6}
                  aria-hidden="true"
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-[#6D5B45]"
                />
                <input
                  id="news-search-input"
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Filter headlines..."
                  className="w-full sm:w-52 pl-9 pr-8 py-2 bg-[#FCF4DA] border border-[#CEB36B] rounded-none text-sm text-[#19130D] placeholder:text-[#7A664C] focus:border-[#19130D] focus:outline-none"
                />
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => setSearchQuery('')}
                    aria-label="Clear search query"
                    className="absolute right-2 top-1/2 -translate-y-1/2 text-[#6D5B45] hover:text-[#19130D] cursor-pointer"
                  >
                    <X size={14} />
                  </button>
                )}
              </div>

              <button
                type="button"
                onClick={() => setShowSavedOnly((prev) => !prev)}
                aria-pressed={showSavedOnly}
                className={`inline-flex items-center justify-center gap-1.5 px-3.5 py-2 font-silk text-base font-medium border rounded-none transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  showSavedOnly
                    ? 'bg-[#19130D] text-[#FCF4DA] border-[#19130D]'
                    : 'bg-[#FCF4DA] text-[#19130D] border-[#CEB36B] hover:border-[#19130D]'
                }`}
              >
                <Bookmark
                  size={14}
                  fill={showSavedOnly ? 'currentColor' : 'none'}
                  aria-hidden="true"
                />
                <span className="tabular-figures">Saved ({savedIds.length})</span>
              </button>

              {hasActiveFilters && (
                <button
                  type="button"
                  onClick={handleResetFilters}
                  className="inline-flex items-center gap-1.5 px-3 py-2 font-silk text-base font-medium text-[#B81616] bg-[#FCF4DA] border border-[#CEB36B] rounded-none hover:border-[#19130D] hover:text-[#19130D] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <RotateCcw size={13} aria-hidden="true" />
                  <span>Reset</span>
                </button>
              )}
            </div>
          </div>

          {selectedCountry === 'UAE' && <UaeMapBanner />}
        </section>

        {/* Empty State */}
        {totalVisibleReports === 0 ? (
          <section
            data-testid="empty-news-state"
            className="bg-[#FCF4DA] border border-[#CEB36B] rounded-none p-12 text-center max-w-2xl mx-auto my-10"
          >
            <h2 className="font-silk font-float-hero text-3xl font-medium text-[#19130D]">
              No matching reports in this view
            </h2>
            <p className="mt-3 text-base text-[#4D3F2E] leading-relaxed">
              {showSavedOnly
                ? 'You have not saved any reports or weekly articles matching the active filters yet.'
                : 'Try broadening your search keywords or switching to another country desk from the header.'}
            </p>
            <button
              type="button"
              onClick={handleResetFilters}
              className="mt-6 px-5 py-2.5 font-silk text-base font-medium text-white bg-[#E52222] border border-[#B81616] rounded-none hover:bg-[#0A0A0A] hover:border-[#0A0A0A] transition-colors cursor-pointer"
            >
              Show All International Reports
            </button>
          </section>
        ) : (
          <div className="space-y-12">
            {/* Tier 1: Dominant Lead Report */}
            {lead && (
              <section aria-label="Lead report">
                <NewsCard
                  article={lead}
                  variant="lead"
                  isSaved={savedIds.includes(lead.id)}
                  onToggleSave={handleToggleSave}
                  onOpenArticle={handleOpenArticle}
                />
              </section>
            )}

            {/* Weekly Article Showcase */}
            <WeeklySection
              articles={filteredWeeklyArticles}
              activeCountry={activeCountryOption}
              activeCategory={selectedCategory}
              savedIds={savedIds}
              onToggleSave={handleToggleSave}
              onOpenArticle={handleOpenArticle}
            />

            {/* Tier 2: Sharp-Edged Structured Card Grid */}
            {secondary.length > 0 && (
              <section aria-label="Featured coverage">
                <div className="flex items-baseline justify-between border-b border-[#CEB36B] pb-3 mb-6">
                  <h2 className="font-silk font-float-card text-2xl sm:text-[1.9rem] font-medium text-[#19130D]">
                    {activeCountryOption && selectedCategory
                      ? `More in ${activeCountryOption.name} · ${selectedCategory}`
                      : activeCountryOption
                        ? `${activeCountryOption.name} Desk Highlights`
                        : selectedCategory
                          ? `Featured ${selectedCategory} Reports`
                          : 'Latest Global Coverage'}
                  </h2>
                  <span className="silk-italic font-float-silk text-sm text-[#6D5B45] hidden sm:inline">
                    Selected by our editorial board
                  </span>
                </div>

                {secondary.length === 1 ? (
                  <div data-testid="news-grid">
                    <NewsCard
                      article={secondary[0]}
                      variant="horizontal"
                      isSaved={savedIds.includes(secondary[0].id)}
                      onToggleSave={handleToggleSave}
                      onOpenArticle={handleOpenArticle}
                    />
                  </div>
                ) : (
                  <div
                    data-testid="news-grid"
                    className={`grid grid-cols-1 gap-6 ${
                      secondary.length === 2
                        ? 'md:grid-cols-2'
                        : 'md:grid-cols-2 lg:grid-cols-3'
                    }`}
                  >
                    {secondary.map((article) => (
                      <NewsCard
                        key={article.id}
                        article={article}
                        variant="grid"
                        isSaved={savedIds.includes(article.id)}
                        onToggleSave={handleToggleSave}
                        onOpenArticle={handleOpenArticle}
                      />
                    ))}
                  </div>
                )}
              </section>
            )}

            {/* Tier 3: Additional Desk Dispatches */}
            {dispatches.length > 0 && (
              <section aria-label="Additional desk dispatches">
                <div className="flex items-baseline justify-between border-b border-[#CEB36B] pb-3 mb-5">
                  <h2 className="font-silk font-float-card text-2xl sm:text-[1.75rem] font-medium text-[#19130D]">
                    Bureau Dispatches
                  </h2>
                  <span className="text-xs text-[#6D5B45] tabular-figures">
                    {dispatches.length} additional reports
                  </span>
                </div>

                <div className="space-y-4">
                  {dispatches.slice(0, 8).map((article) => (
                    <NewsCard
                      key={article.id}
                      article={article}
                      variant="dispatch"
                      isSaved={savedIds.includes(article.id)}
                      onToggleSave={handleToggleSave}
                      onOpenArticle={handleOpenArticle}
                    />
                  ))}
                </div>
              </section>
            )}
          </div>
        )}
      </main>

      <Footer
        onSelectCountry={(country) => {
          setSelectedCountry(country);
          setShowSavedOnly(false);
        }}
        onSelectCategory={(category) => {
          setSelectedCategory(category);
          setShowSavedOnly(false);
        }}
        onOpenCookieSettings={() => setIsCookieModalOpen(true)}
        onOpenUnsubscribe={() => {
          setBriefingMode('unsubscribe');
          setIsBriefingOpen(true);
        }}
        cookieSummary={cookieSummary}
      />

      {isBriefingOpen && (
        <BriefingModal
          isOpen={isBriefingOpen}
          defaultCountry={selectedCountry}
          initialMode={briefingMode}
          onClose={() => {
            setIsBriefingOpen(false);
            setBriefingMode('subscribe');
          }}
        />
      )}

      {showLanding && (
        <LandingSplash
          leadArticle={lead ?? initialArticles[0] ?? null}
          onComplete={markLandingSeen}
          onSelectArticle={handleOpenArticle}
        />
      )}

      {!showLanding && hasHydratedPreferences && (
        <CookieConsent
          preferences={cookiePreferences}
          isModalOpen={isCookieModalOpen}
          onOpenModal={() => setIsCookieModalOpen(true)}
          onCloseModal={() => setIsCookieModalOpen(false)}
          onSavePreferences={handleSaveCookies}
        />
      )}
    </div>
  );
}
