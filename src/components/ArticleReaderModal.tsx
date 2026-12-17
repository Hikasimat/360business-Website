'use client';

import { useEffect, useState } from 'react';
import { Bookmark, Check, Link2, X } from 'lucide-react';
import type { NewsArticle } from '../types/news';
import { getCountryByCode } from '../utils/newsFilter';
import { EditorialImage } from './EditorialImage';

interface ArticleReaderModalProps {
  article: NewsArticle | null;
  relatedArticles: NewsArticle[];
  isSaved: boolean;
  onToggleSave: (articleId: string) => void;
  onSelectRelated: (article: NewsArticle) => void;
  onClose: () => void;
}

export function ArticleReaderModal({
  article,
  relatedArticles,
  isSaved,
  onToggleSave,
  onSelectRelated,
  onClose,
}: ArticleReaderModalProps) {
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!article) return;

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        onClose();
      }
    }

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    document.addEventListener('keydown', handleKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [article, onClose]);

  useEffect(() => {
    setCopied(false);
  }, [article?.id]);

  if (!article) return null;

  const country = getCountryByCode(article.country);
  const countryName = country ? country.name : article.country;

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(`${window.location.origin}/articles/${article.id}`);
      setCopied(true);
      setTimeout(() => setCopied(false), 2200);
    } catch {
      setCopied(true);
      setTimeout(() => setCopied(false), 2200);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="article-reader-title"
      data-testid="article-reader-modal"
      className="fixed inset-0 z-50 bg-[#19130D]/70 flex justify-center overflow-y-auto p-0 sm:p-6 lg:p-10"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="relative w-full max-w-4xl bg-[#FCF4DA] border border-[#19130D] rounded-none my-auto shadow-2xl">
        {/* Top Crimson Editorial Bar */}
        <div className="bg-[#E52222] px-6 sm:px-8 py-3.5 flex items-center justify-between gap-4 border-b border-[#B81616]">
          <div className="flex items-center gap-2 text-sm text-white">
            <span className="font-silk font-semibold tracking-wide">{countryName}</span>
            <span aria-hidden="true">/</span>
            <span className="font-silk italic">{article.category}</span>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => onToggleSave(article.id)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-white border border-white/40 rounded-none hover:bg-[#FCF4DA] hover:text-[#0A0A0A] transition-colors cursor-pointer whitespace-nowrap"
            >
              <Bookmark size={14} fill={isSaved ? 'currentColor' : 'none'} aria-hidden="true" />
              <span>{isSaved ? 'Saved' : 'Save'}</span>
            </button>

            <button
              type="button"
              onClick={handleCopyLink}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-white border border-white/40 rounded-none hover:bg-[#FCF4DA] hover:text-[#0A0A0A] transition-colors cursor-pointer whitespace-nowrap"
            >
              {copied ? <Check size={14} aria-hidden="true" /> : <Link2 size={14} aria-hidden="true" />}
              <span>{copied ? 'Copied' : 'Share'}</span>
            </button>

            <button
              type="button"
              onClick={onClose}
              aria-label="Close article reader"
              className="inline-flex items-center justify-center w-9 h-9 text-white hover:text-[#0A0A0A] transition-colors cursor-pointer"
            >
              <X size={20} strokeWidth={1.75} />
            </button>
          </div>
        </div>

        {/* Monograph Content */}
        <div className="px-6 sm:px-10 lg:px-14 py-8 sm:py-10">
          <div className="max-w-2xl mx-auto">
            <div className="flex flex-wrap items-center gap-x-2 text-xs tracking-wide text-[#6D5B45] mb-3">
              <span className="font-semibold text-[#B81616]">{countryName}</span>
              <span aria-hidden="true">·</span>
              <span>{article.category}</span>
              <span aria-hidden="true">·</span>
              <span className="tabular-figures">{article.publishedAt}</span>
              <span aria-hidden="true">·</span>
              <span className="tabular-figures">{article.readTimeMinutes} min read</span>
            </div>

            <h1
              id="article-reader-title"
              className="font-silk font-float-hero headline-balance text-3xl sm:text-[2.7rem] leading-[1.1] font-medium text-[#19130D]"
            >
              {article.title}
            </h1>

            <p className="mt-4 silk-italic font-float-silk text-xl sm:text-[1.35rem] leading-snug text-[#4D3F2E]">
              {article.excerpt}
            </p>

            <div className="mt-5 pb-6 border-b border-[#CEB36B] text-sm text-[#4D3F2E]">
              By <span className="font-semibold text-[#19130D]">{article.author}</span>
              <span aria-hidden="true" className="mx-1.5">
                —
              </span>
              <span>{article.authorRole}</span>
            </div>
          </div>

          <figure className="my-8 max-w-3xl mx-auto">
            <div className="border border-[#CEB36B] rounded-none">
              <EditorialImage
                src={article.imageUrl}
                alt={article.title}
                aspectClassName="aspect-[16/9]"
              />
            </div>
            <figcaption className="mt-2.5 text-xs italic text-[#6D5B45]">
              {article.imageCaption}
            </figcaption>
          </figure>

          <div className="max-w-2xl mx-auto space-y-5 font-float-prose text-[1.1rem] leading-[1.82] text-[#19130D]">
            {article.body.map((paragraph, idx) => (
              <p
                key={idx}
                className={
                  idx === 0
                    ? 'first-letter:font-silk first-letter:text-[3.6rem] first-letter:font-medium first-letter:float-left first-letter:mr-3 first-letter:mt-1 first-letter:leading-[0.82] first-letter:text-[#B81616]'
                    : ''
                }
              >
                {paragraph}
              </p>
            ))}

            {/* Pull Quote with Top & Bottom Fine Pencil Hairlines */}
            <blockquote className="my-8 py-6 border-y border-[#CEB36B] text-center">
              <p className="silk-italic font-float-silk text-2xl sm:text-[1.75rem] leading-snug text-[#19130D]">
                “{article.pullQuote}”
              </p>
            </blockquote>
          </div>

          {/* Related Stories */}
          {relatedArticles.length > 0 && (
            <section className="mt-10 pt-8 border-t border-[#CEB36B]">
              <h2 className="font-silk text-2xl font-semibold text-[#19130D] mb-5">
                Further Reading
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                {relatedArticles.map((related) => {
                  const relCountry = getCountryByCode(related.country)?.name ?? related.country;
                  return (
                    <button
                      key={related.id}
                      type="button"
                      onClick={() => onSelectRelated(related)}
                      className="text-left p-4 bg-[#F6E5AE] border border-[#CEB36B] rounded-none hover:border-[#19130D] transition-colors cursor-pointer"
                    >
                      <div className="text-xs text-[#6D5B45] mb-1.5">
                        <span className="font-semibold text-[#B81616]">{relCountry}</span> ·{' '}
                        {related.category}
                      </div>
                      <p className="font-silk text-lg font-semibold leading-snug text-[#19130D]">
                        {related.title}
                      </p>
                    </button>
                  );
                })}
              </div>
            </section>
          )}
        </div>
      </div>
    </div>
  );
}
