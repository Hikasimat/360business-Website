'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { ArrowRight } from 'lucide-react';
import type { NewsArticle } from '@/types/news';
import { getCountryByCode } from '@/utils/newsFilter';

interface LandingSplashProps {
  leadArticle: NewsArticle | null;
  onComplete: () => void;
  onSelectArticle?: (article: NewsArticle) => void;
}

const DURATION_SECONDS = 5;
const EXIT_TRANSITION_MS = 520;

export function LandingSplash({
  leadArticle,
  onComplete,
  onSelectArticle,
}: LandingSplashProps) {
  const [secondsLeft, setSecondsLeft] = useState(DURATION_SECONDS);
  const [isExiting, setIsExiting] = useState(false);
  const hasExitedRef = useRef(false);

  const dismiss = useCallback(
    (selectedArticle?: NewsArticle) => {
      if (hasExitedRef.current) return;
      hasExitedRef.current = true;
      setIsExiting(true);

      window.setTimeout(() => {
        if (selectedArticle && onSelectArticle) {
          onSelectArticle(selectedArticle);
        }
        onComplete();
      }, EXIT_TRANSITION_MS);
    },
    [onComplete, onSelectArticle]
  );

  useEffect(() => {
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const intervalId = window.setInterval(() => {
      setSecondsLeft((prev) => (prev > 1 ? prev - 1 : 0));
    }, 1000);

    const timerId = window.setTimeout(() => {
      dismiss();
    }, DURATION_SECONDS * 1000);

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape' || event.key === 'Enter') {
        dismiss();
      }
    };

    document.addEventListener('keydown', handleKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.clearInterval(intervalId);
      window.clearTimeout(timerId);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [dismiss]);

  const leadCountry = leadArticle
    ? (getCountryByCode(leadArticle.country)?.name ?? leadArticle.country)
    : null;

  return (
    <section
      role="dialog"
      aria-modal="true"
      aria-label="360 Business Welcome Edition"
      data-testid="landing-splash"
      className={`fixed inset-0 z-[60] flex flex-col justify-between bg-[#F6E5AE] text-[#19130D] transition-all duration-500 ease-out ${
        isExiting ? 'opacity-0 -translate-y-2 pointer-events-none' : 'opacity-100 translate-y-0'
      }`}
      style={{
        backgroundImage:
          'radial-gradient(ellipse at 50% 42%, rgba(255, 250, 232, 0.72) 0%, rgba(246, 229, 174, 0.25) 55%, rgba(234, 210, 140, 0.5) 100%)',
      }}
    >
      {/* Fine Crimson Top Hairline */}
      <div className="w-full h-1 bg-[#E52222]" aria-hidden="true" />

      {/* Minimalist Top Masthead Bar */}
      <div className="w-full max-w-[1200px] mx-auto px-6 sm:px-10 pt-6 sm:pt-8 flex items-center justify-between gap-4">
        <p className="text-[11px] sm:text-xs uppercase tracking-[0.22em] text-[#6D5B45] tabular-figures">
          International Edition · Est. Abu Dhabi
        </p>

        <button
          type="button"
          onClick={() => dismiss()}
          data-testid="landing-skip-button"
          className="inline-flex items-center gap-2 px-4 py-2 font-silk text-sm sm:text-base font-medium text-[#19130D] bg-[#FCF4DA] border border-[#CEB36B] rounded-none hover:border-[#19130D] hover:bg-[#19130D] hover:text-[#FCF4DA] transition-colors cursor-pointer"
        >
          <span>Enter Edition</span>
          <ArrowRight size={14} strokeWidth={1.6} aria-hidden="true" />
        </button>
      </div>

      {/* Centered Editorial Cover Piece */}
      <div className="w-full max-w-3xl mx-auto px-6 sm:px-10 py-8 text-center flex flex-col items-center">
        <p className="landing-reveal text-xs sm:text-[13px] uppercase tracking-[0.28em] text-[#B81616] font-medium mb-4">
          Industries · Technology · Economics
        </p>

        <h1 className="landing-reveal font-silk headline-balance text-5xl sm:text-7xl lg:text-[5.25rem] font-medium leading-[1.02] tracking-[0.02em] text-[#19130D]">
          360 Business
        </h1>

        <div className="landing-reveal-delay-1 w-20 h-px bg-[#CEB36B] my-6 sm:my-7" aria-hidden="true" />

        <p className="landing-reveal-delay-1 silk-italic text-xl sm:text-2xl lg:text-[1.65rem] leading-relaxed text-[#4D3F2E] max-w-xl">
          Independent global journalism across six international bureaus, curated in partnership
          with Plus UAE.
        </p>

        {/* Restrained Live Lead Dispatch Preview */}
        {leadArticle && (
          <button
            type="button"
            onClick={() => dismiss(leadArticle)}
            className="landing-reveal-delay-2 group mt-9 sm:mt-10 w-full max-w-xl text-left bg-[#FCF4DA]/85 border border-[#CEB36B] hover:border-[#19130D] rounded-none px-5 py-4 transition-colors cursor-pointer"
          >
            <div className="flex items-center justify-between gap-3 text-[11px] uppercase tracking-[0.18em] text-[#6D5B45] mb-1.5">
              <span>
                <span className="text-[#B81616] font-semibold">Lead Dispatch</span>
                {leadCountry ? ` · ${leadCountry}` : ''}
              </span>
              <span className="inline-flex items-center gap-1 text-[#19130D] group-hover:text-[#B81616] transition-colors">
                Read
                <ArrowRight size={12} strokeWidth={1.6} aria-hidden="true" />
              </span>
            </div>
            <p className="font-silk text-lg sm:text-xl leading-snug font-medium text-[#19130D] group-hover:text-[#B81616] transition-colors line-clamp-2">
              {leadArticle.title}
            </p>
          </button>
        )}
      </div>

      {/* Quiet Editorial Footer & 5-Second Progress Hairline */}
      <div className="w-full">
        <div className="max-w-[1200px] mx-auto px-6 sm:px-10 pb-5 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs tracking-[0.14em] uppercase text-[#6D5B45]">
          <span>Abu Dhabi · London · New York · Frankfurt · Singapore · Tokyo</span>
          <span className="tabular-figures" aria-live="polite">
            {secondsLeft > 0 ? `Opening front page in ${secondsLeft}s` : 'Opening front page…'}
          </span>
        </div>

        <div className="w-full h-[3px] bg-[#CEB36B]/35 overflow-hidden" aria-hidden="true">
          <div className="h-full w-full bg-[#E52222] landing-progress-bar" />
        </div>
      </div>
    </section>
  );
}
