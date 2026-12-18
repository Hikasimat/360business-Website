'use client';

import Link from 'next/link';
import { ArrowUpRight, Bookmark } from 'lucide-react';
import type { CountryOption, NewsArticle, NewsCategory } from '../types/news';
import { formatArticleLocation } from '../utils/newsFilter';
import { EditorialImage } from './EditorialImage';

interface WeeklySectionProps {
  articles: NewsArticle[];
  activeCountry: CountryOption | null;
  activeCategory: NewsCategory | null;
  savedIds: string[];
  onToggleSave: (articleId: string) => void;
  onOpenArticle?: (article: NewsArticle) => void;
}

const markLandingSeen = () => {
  try {
    window.sessionStorage.setItem('wb360_landing_seen_v1', '1');
  } catch {
    // Ignore storage errors
  }
};

export function WeeklySection({
  articles,
  activeCountry,
  activeCategory,
  savedIds,
  onToggleSave,
}: WeeklySectionProps) {
  if (articles.length === 0) return null;

  const coverArticle = articles[0];
  const companionArticles = articles.slice(1, 4);

  const sectionSubtitle =
    activeCountry && activeCategory
      ? `${activeCountry.name} · ${activeCategory}`
      : activeCountry
        ? `${activeCountry.name} Weekly Dossier`
        : activeCategory
          ? `Global ${activeCategory} Weekly Review`
          : 'Weekly Issue No. 50 · Week of December 14–20, 2026';

  const coverLocation = formatArticleLocation(coverArticle);
  const coverSaved = savedIds.includes(coverArticle.id);

  return (
    <section
      aria-label="Weekly Articles"
      data-testid="weekly-articles-section"
      className="pt-2"
    >
      {/* Editorial Section Masthead */}
      <div className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-2 border-t-2 border-[#E52222] border-b border-b-[#CEB36B] py-3.5 mb-6">
        <div className="flex flex-wrap items-baseline gap-x-4 gap-y-1">
          <h2 className="font-silk font-float-card text-2xl sm:text-[2rem] font-medium text-[#19130D]">
            Weekly Article
          </h2>
          <span className="silk-italic font-float-silk text-sm sm:text-base text-[#B81616]">
            {sectionSubtitle}
          </span>
        </div>

        <span className="text-xs tracking-wide text-[#6D5B45] tabular-figures">
          Long-Form Editorial · {articles.length}{' '}
          {articles.length === 1 ? 'essay' : 'essays'}
        </span>
      </div>

      {/* Main Weekly Feature Card (Sharp Straight Edges) */}
      <div
        className={`grid grid-cols-1 gap-6 ${
          companionArticles.length > 0 ? 'lg:grid-cols-12 items-stretch' : ''
        }`}
      >
        {/* Flagship Weekly Cover Essay */}
        <article
          data-testid="weekly-card-cover"
          data-country={coverArticle.country}
          data-category={coverArticle.category}
          className={`group bg-[#FCF4DA] border border-[#CEB36B] rounded-none transition-colors duration-150 hover:border-[#19130D] flex flex-col ${
            companionArticles.length > 0 ? 'lg:col-span-7' : 'md:grid md:grid-cols-12 items-stretch'
          }`}
        >
          <Link
            href={`/articles/${coverArticle.id}`}
            onClick={markLandingSeen}
            aria-label={`Read weekly article: ${coverArticle.title}`}
            className={`text-left cursor-pointer focus-visible:outline-none block ${
              companionArticles.length > 0
                ? 'border-b border-[#CEB36B]'
                : 'md:col-span-5 border-b md:border-b-0 md:border-r border-[#CEB36B]'
            }`}
          >
            <EditorialImage
              src={coverArticle.imageUrl}
              alt={coverArticle.title}
              aspectClassName={
                companionArticles.length > 0
                  ? 'aspect-[16/9]'
                  : 'aspect-[16/10] md:aspect-auto md:h-full min-h-[240px]'
              }
            />
          </Link>

          <div
            className={`p-6 sm:p-7 flex flex-col justify-between gap-5 flex-1 ${
              companionArticles.length > 0 ? '' : 'md:col-span-7'
            }`}
          >
            <Link
              href={`/articles/${coverArticle.id}`}
              onClick={markLandingSeen}
              className="text-left cursor-pointer focus-visible:outline-none block"
            >
              <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs tracking-wide text-[#6D5B45] mb-3">
                <span className="font-semibold text-[#B81616]">Weekly Cover</span>
                <span aria-hidden="true">·</span>
                <span className="font-medium text-[#19130D]">{coverLocation}</span>
                <span aria-hidden="true">·</span>
                <span>{coverArticle.category}</span>
                <span aria-hidden="true">·</span>
                <span className="tabular-figures">{coverArticle.readTimeMinutes} min read</span>
              </div>

              <h3 className="font-silk font-float-card headline-balance text-2xl sm:text-[2rem] leading-[1.14] font-medium text-[#19130D] group-hover:text-[#B81616]">
                {coverArticle.title}
              </h3>

              <p className="mt-3 font-float-prose text-[1.03rem] leading-[1.62] text-[#3B3022]">
                {coverArticle.excerpt}
              </p>

              <p className="mt-4 pt-3.5 border-t border-[#CEB36B]/70 silk-italic font-float-silk text-[1.05rem] leading-snug text-[#4D3F2E]">
                “{coverArticle.pullQuote}”
              </p>
            </Link>

            <div className="pt-4 border-t border-[#CEB36B] flex items-center justify-between gap-3">
              <div className="text-sm text-[#4D3F2E] min-w-0 truncate">
                <span className="font-medium text-[#19130D]">{coverArticle.author}</span>
                <span aria-hidden="true" className="mx-1.5">
                  ·
                </span>
                <span>{coverArticle.weekLabel ?? coverArticle.publishedAt}</span>
              </div>

              <div className="flex items-center gap-3 shrink-0">
                <button
                  type="button"
                  onClick={() => onToggleSave(coverArticle.id)}
                  aria-pressed={coverSaved}
                  aria-label={
                    coverSaved
                      ? `Remove "${coverArticle.title}" from saved`
                      : `Save "${coverArticle.title}"`
                  }
                  className={`inline-flex items-center justify-center w-8 h-8 border rounded-none transition-colors cursor-pointer ${
                    coverSaved
                      ? 'bg-[#19130D] text-[#FCF4DA] border-[#19130D]'
                      : 'text-[#4D3F2E] border-[#CEB36B] hover:border-[#19130D] hover:text-[#19130D]'
                  }`}
                >
                  <Bookmark
                    size={14}
                    fill={coverSaved ? 'currentColor' : 'none'}
                    aria-hidden="true"
                  />
                </button>

                <Link
                  href={`/articles/${coverArticle.id}`}
                  onClick={markLandingSeen}
                  className="inline-flex items-center gap-1 font-silk text-base font-medium text-[#19130D] hover:text-[#B81616] transition-colors whitespace-nowrap cursor-pointer"
                >
                  Read Essay
                  <ArrowUpRight size={15} strokeWidth={1.5} aria-hidden="true" />
                </Link>
              </div>
            </div>
          </div>
        </article>

        {/* Companion Weekly Essays Column */}
        {companionArticles.length > 0 && (
          <div className="lg:col-span-5 flex flex-col justify-between gap-4">
            {companionArticles.map((article, index) => {
              const locationLabel = formatArticleLocation(article);
              const isSaved = savedIds.includes(article.id);
              return (
                <article
                  key={article.id}
                  data-testid="weekly-card-item"
                  data-country={article.country}
                  data-category={article.category}
                  className="group flex-1 bg-[#FCF4DA] border border-[#CEB36B] rounded-none p-5 flex flex-col justify-between gap-4 transition-colors duration-150 hover:border-[#19130D]"
                >
                  <Link
                    href={`/articles/${article.id}`}
                    onClick={markLandingSeen}
                    className="text-left cursor-pointer focus-visible:outline-none block"
                  >
                    <div className="flex flex-wrap items-center gap-x-2 text-xs tracking-wide text-[#6D5B45] mb-2">
                      <span className="font-semibold text-[#B81616] tabular-figures">
                        0{index + 2}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span className="font-medium text-[#19130D]">{locationLabel}</span>
                      <span aria-hidden="true">·</span>
                      <span>{article.category}</span>
                    </div>

                    <h3 className="font-silk font-float-card headline-balance text-[1.42rem] leading-[1.18] font-medium text-[#19130D] group-hover:text-[#B81616]">
                      {article.title}
                    </h3>

                    <p className="mt-2 font-float-prose text-[0.95rem] leading-[1.55] text-[#4D3F2E] line-clamp-2">
                      {article.excerpt}
                    </p>
                  </Link>

                  <div className="pt-3 border-t border-[#CEB36B]/75 flex items-center justify-between gap-2 text-xs text-[#6D5B45]">
                    <div className="min-w-0 truncate">
                      <span className="font-medium text-[#19130D]">{article.author}</span>
                      <span aria-hidden="true" className="mx-1.5">
                        ·
                      </span>
                      <span className="tabular-figures">{article.readTimeMinutes} min read</span>
                    </div>

                    <button
                      type="button"
                      onClick={() => onToggleSave(article.id)}
                      aria-pressed={isSaved}
                      aria-label={
                        isSaved
                          ? `Remove "${article.title}" from saved`
                          : `Save "${article.title}"`
                      }
                      className={`inline-flex items-center justify-center w-7 h-7 border rounded-none transition-colors shrink-0 cursor-pointer ${
                        isSaved
                          ? 'bg-[#19130D] text-[#FCF4DA] border-[#19130D]'
                          : 'text-[#4D3F2E] border-[#CEB36B] hover:border-[#19130D] hover:text-[#19130D]'
                      }`}
                    >
                      <Bookmark
                        size={13}
                        fill={isSaved ? 'currentColor' : 'none'}
                        aria-hidden="true"
                      />
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}
