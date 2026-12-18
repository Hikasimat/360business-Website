'use client';

import Link from 'next/link';
import { ArrowUpRight, Bookmark } from 'lucide-react';
import type { NewsArticle } from '../types/news';
import { formatArticleLocation } from '../utils/newsFilter';
import { EditorialImage } from './EditorialImage';

interface NewsCardProps {
  article: NewsArticle;
  variant: 'lead' | 'horizontal' | 'grid' | 'dispatch';
  isSaved: boolean;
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

export function NewsCard({
  article,
  variant,
  isSaved,
  onToggleSave,
}: NewsCardProps) {
  const locationLabel = formatArticleLocation(article);
  const articleHref = `/articles/${article.id}`;

  if (variant === 'lead') {
    return (
      <article
        data-testid="news-card-lead"
        data-country={article.country}
        data-category={article.category}
        className="group bg-[#FCF4DA] border border-[#CEB36B] rounded-none transition-colors duration-150 hover:border-[#19130D] grid grid-cols-1 lg:grid-cols-12 items-stretch"
      >
        <Link
          href={articleHref}
          onClick={markLandingSeen}
          aria-label={`Read lead report: ${article.title}`}
          className="lg:col-span-7 border-b lg:border-b-0 lg:border-r border-[#CEB36B] text-left cursor-pointer focus-visible:outline-none block"
        >
          <EditorialImage
            src={article.imageUrl}
            alt={article.title}
            aspectClassName="aspect-[16/10] lg:aspect-auto lg:h-full min-h-[260px]"
          />
        </Link>

        <div className="lg:col-span-5 p-6 sm:p-8 lg:p-9 flex flex-col justify-between gap-6">
          <Link
            href={articleHref}
            onClick={markLandingSeen}
            className="text-left cursor-pointer focus-visible:outline-none block"
          >
            <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs sm:text-[13px] tracking-wide text-[#6D5B45] mb-4">
              <span className="font-semibold text-[#B81616]">{locationLabel}</span>
              <span aria-hidden="true">·</span>
              <span>{article.category}</span>
              <span aria-hidden="true">·</span>
              <span className="tabular-figures">{article.publishedAt}</span>
            </div>

            <h2 className="font-silk font-float-card headline-balance text-3xl sm:text-[2.35rem] leading-[1.12] font-medium text-[#19130D] group-hover:text-[#B81616]">
              {article.title}
            </h2>

            <p className="mt-4 font-float-prose text-[1.06rem] leading-[1.64] text-[#3B3022]">
              {article.excerpt}
            </p>

            <p className="mt-5 pt-4 border-t border-[#CEB36B]/70 silk-italic font-float-silk text-[1.08rem] leading-snug text-[#4D3F2E]">
              “{article.pullQuote}”
            </p>
          </Link>

          <div className="flex items-center justify-between gap-3 pt-4 border-t border-[#CEB36B]">
            <div className="text-sm text-[#4D3F2E] min-w-0 truncate">
              <span className="font-medium text-[#19130D]">{article.author}</span>
              <span aria-hidden="true" className="mx-1.5">
                ·
              </span>
              <span className="tabular-figures">{article.readTimeMinutes} min read</span>
            </div>

            <div className="flex items-center gap-3 shrink-0">
              <button
                type="button"
                onClick={() => onToggleSave(article.id)}
                aria-pressed={isSaved}
                aria-label={isSaved ? `Remove "${article.title}" from saved` : `Save "${article.title}"`}
                className={`inline-flex items-center justify-center w-8 h-8 border rounded-none transition-colors cursor-pointer ${
                  isSaved
                    ? 'bg-[#19130D] text-[#FCF4DA] border-[#19130D]'
                    : 'text-[#4D3F2E] border-[#CEB36B] hover:border-[#19130D] hover:text-[#19130D]'
                }`}
              >
                <Bookmark size={14} fill={isSaved ? 'currentColor' : 'none'} aria-hidden="true" />
              </button>

              <Link
                href={articleHref}
                onClick={markLandingSeen}
                className="inline-flex items-center gap-1 font-silk text-base font-medium text-[#19130D] hover:text-[#B81616] transition-colors whitespace-nowrap cursor-pointer"
              >
                Read Report
                <ArrowUpRight size={16} strokeWidth={1.5} aria-hidden="true" />
              </Link>
            </div>
          </div>
        </div>
      </article>
    );
  }

  if (variant === 'horizontal') {
    return (
      <article
        data-testid="news-card"
        data-country={article.country}
        data-category={article.category}
        className="group bg-[#FCF4DA] border border-[#CEB36B] rounded-none transition-colors duration-150 hover:border-[#19130D] grid grid-cols-1 md:grid-cols-12 items-stretch"
      >
        <Link
          href={articleHref}
          onClick={markLandingSeen}
          aria-label={`Read report: ${article.title}`}
          className="md:col-span-5 border-b md:border-b-0 md:border-r border-[#CEB36B] text-left cursor-pointer focus-visible:outline-none block"
        >
          <EditorialImage
            src={article.imageUrl}
            alt={article.title}
            aspectClassName="aspect-[16/10] md:aspect-auto md:h-full min-h-[220px]"
          />
        </Link>

        <div className="md:col-span-7 p-6 sm:p-7 flex flex-col justify-between gap-5">
          <Link
            href={articleHref}
            onClick={markLandingSeen}
            className="text-left cursor-pointer focus-visible:outline-none block"
          >
            <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs tracking-wide text-[#6D5B45] mb-3">
              <span className="font-semibold text-[#B81616]">{locationLabel}</span>
              <span aria-hidden="true">·</span>
              <span>{article.category}</span>
              <span aria-hidden="true">·</span>
              <span className="tabular-figures">{article.publishedAt}</span>
            </div>

            <h3 className="font-silk font-float-card headline-balance text-2xl sm:text-[1.95rem] leading-[1.15] font-medium text-[#19130D] group-hover:text-[#B81616]">
              {article.title}
            </h3>

            <p className="mt-3 font-float-prose text-[1.02rem] leading-[1.6] text-[#3B3022] max-w-2xl">
              {article.excerpt}
            </p>
          </Link>

          <div className="pt-4 border-t border-[#CEB36B]/80 flex items-center justify-between gap-4 text-sm text-[#4D3F2E]">
            <div className="min-w-0 truncate">
              <span className="font-medium text-[#19130D]">{article.author}</span>
              <span aria-hidden="true" className="mx-1.5">
                ·
              </span>
              <span className="tabular-figures">{article.readTimeMinutes} min read</span>
            </div>

            <div className="flex items-center gap-3 shrink-0">
              <button
                type="button"
                onClick={() => onToggleSave(article.id)}
                aria-pressed={isSaved}
                aria-label={isSaved ? `Remove "${article.title}" from saved` : `Save "${article.title}"`}
                className={`inline-flex items-center justify-center w-8 h-8 border rounded-none transition-colors cursor-pointer ${
                  isSaved
                    ? 'bg-[#19130D] text-[#FCF4DA] border-[#19130D]'
                    : 'text-[#4D3F2E] border-[#CEB36B] hover:border-[#19130D] hover:text-[#19130D]'
                }`}
              >
                <Bookmark size={14} fill={isSaved ? 'currentColor' : 'none'} aria-hidden="true" />
              </button>

              <Link
                href={articleHref}
                onClick={markLandingSeen}
                className="inline-flex items-center gap-1 font-silk text-base font-medium text-[#19130D] hover:text-[#B81616] transition-colors whitespace-nowrap cursor-pointer"
              >
                Read Report
                <ArrowUpRight size={15} strokeWidth={1.5} aria-hidden="true" />
              </Link>
            </div>
          </div>
        </div>
      </article>
    );
  }

  if (variant === 'dispatch') {
    return (
      <article
        data-testid="news-card-dispatch"
        data-country={article.country}
        data-category={article.category}
        className="group bg-[#FCF4DA] border border-[#CEB36B] rounded-none transition-colors duration-150 hover:border-[#19130D] p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
      >
        <Link
          href={articleHref}
          onClick={markLandingSeen}
          className="text-left min-w-0 flex-1 cursor-pointer focus-visible:outline-none block"
        >
          <div className="flex flex-wrap items-center gap-x-2 text-xs tracking-wide text-[#6D5B45] mb-1.5">
            <span className="font-semibold text-[#B81616]">{locationLabel}</span>
            <span aria-hidden="true">·</span>
            <span>{article.category}</span>
            <span aria-hidden="true">·</span>
            <span className="tabular-figures">{article.publishedAt}</span>
          </div>
          <h3 className="font-silk font-float-card headline-balance text-xl sm:text-[1.45rem] leading-[1.2] font-medium text-[#19130D] group-hover:text-[#B81616]">
            {article.title}
          </h3>
          <p className="mt-1.5 font-float-prose text-[0.98rem] leading-relaxed text-[#4D3F2E] line-clamp-2 max-w-3xl">
            {article.excerpt}
          </p>
        </Link>

        <div className="flex items-center justify-between sm:justify-end gap-4 shrink-0 text-xs text-[#6D5B45]">
          <div className="flex sm:flex-col sm:items-end gap-2 sm:gap-0.5">
            <span className="font-medium text-[#19130D] whitespace-nowrap">{article.author}</span>
            <span className="tabular-figures whitespace-nowrap">
              {article.readTimeMinutes} min read
            </span>
          </div>

          <button
            type="button"
            onClick={() => onToggleSave(article.id)}
            aria-pressed={isSaved}
            aria-label={isSaved ? `Remove "${article.title}" from saved` : `Save "${article.title}"`}
            className={`inline-flex items-center justify-center w-8 h-8 border rounded-none transition-colors cursor-pointer ${
              isSaved
                ? 'bg-[#19130D] text-[#FCF4DA] border-[#19130D]'
                : 'text-[#4D3F2E] border-[#CEB36B] hover:border-[#19130D] hover:text-[#19130D]'
            }`}
          >
            <Bookmark size={14} fill={isSaved ? 'currentColor' : 'none'} aria-hidden="true" />
          </button>
        </div>
      </article>
    );
  }

  // Default: sharp-edged consistent grid card
  return (
    <article
      data-testid="news-card"
      data-country={article.country}
      data-category={article.category}
      className="group bg-[#FCF4DA] border border-[#CEB36B] rounded-none flex flex-col transition-colors duration-150 hover:border-[#19130D]"
    >
      <Link
        href={articleHref}
        onClick={markLandingSeen}
        className="w-full text-left flex flex-col flex-1 cursor-pointer focus-visible:outline-none"
      >
        <div className="w-full border-b border-[#CEB36B]">
          <EditorialImage
            src={article.imageUrl}
            alt={article.title}
            aspectClassName="aspect-[4/3]"
          />
        </div>

        <div className="p-5 sm:p-6 pb-4 flex flex-col flex-1">
          <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs tracking-wide text-[#6D5B45] mb-3">
            <span className="font-semibold text-[#B81616]">{locationLabel}</span>
            <span aria-hidden="true">·</span>
            <span>{article.category}</span>
          </div>

          <h3 className="font-silk font-float-card headline-balance text-[1.5rem] leading-[1.18] font-medium text-[#19130D] group-hover:text-[#B81616]">
            {article.title}
          </h3>

          <p className="mt-3 font-float-prose text-[0.98rem] leading-[1.58] text-[#3B3022] line-clamp-3">
            {article.excerpt}
          </p>
        </div>
      </Link>

      <div className="mx-5 sm:mx-6 py-3.5 border-t border-[#CEB36B]/80 flex items-center justify-between gap-2 text-xs text-[#6D5B45]">
        <div className="min-w-0 truncate">
          <span className="font-medium text-[#19130D]">{article.author}</span>
          <span aria-hidden="true" className="mx-1.5">
            ·
          </span>
          <span className="tabular-figures">{article.readTimeMinutes} min</span>
        </div>

        <button
          type="button"
          onClick={() => onToggleSave(article.id)}
          aria-pressed={isSaved}
          aria-label={isSaved ? `Remove "${article.title}" from saved` : `Save "${article.title}"`}
          className={`inline-flex items-center justify-center w-7 h-7 border rounded-none transition-colors shrink-0 cursor-pointer ${
            isSaved
              ? 'bg-[#19130D] text-[#FCF4DA] border-[#19130D]'
              : 'text-[#4D3F2E] border-[#CEB36B] hover:border-[#19130D] hover:text-[#19130D]'
          }`}
        >
          <Bookmark size={13} fill={isSaved ? 'currentColor' : 'none'} aria-hidden="true" />
        </button>
      </div>
    </article>
  );
}
