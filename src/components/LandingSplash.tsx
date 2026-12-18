'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { ArrowRight } from 'lucide-react';
import type { NewsArticle } from '@/types/news';
import { getCountryByCode } from '@/utils/newsFilter';
import { SilkFabricBackground } from './SilkFabricBackground';

interface LandingSplashProps {
  leadArticle: NewsArticle | null;
  onComplete: () => void;
  onSelectArticle?: (article: NewsArticle) => void;
}

const EXIT_TRANSITION_MS = 520;

export function LandingSplash({
  leadArticle,
  onComplete,
  onSelectArticle,
}: LandingSplashProps) {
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

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape' || event.key === 'Enter' || event.key === ' ') {
        event.preventDefault();
        dismiss();
      }
    };

    const handleWheel = (event: WheelEvent) => {
      if (Math.abs(event.deltaY) > 10) {
        dismiss();
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    window.addEventListener('wheel', handleWheel, { passive: true });

    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('wheel', handleWheel);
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
      onClick={() => dismiss()}
      className={`landing-turmeric-milk fixed inset-0 z-[60] flex flex-col justify-between overflow-hidden text-[#19130D] cursor-pointer select-none transition-all duration-500 ease-out ${
        isExiting ? 'opacity-0 -translate-y-2 pointer-events-none' : 'opacity-100 translate-y-0'
      }`}
    >
      {/* Natural Wind-Driven Waving Silk Fabric Backdrop */}
      <SilkFabricBackground variant="landing" className="absolute inset-0 h-full w-full" />

      {/* Fine Crimson Top Hairline */}
      <div className="relative z-10 w-full h-1 bg-[#E52222]" aria-hidden="true" />

      {/* Minimalist Top Masthead Bar */}
      <div className="relative z-10 w-full max-w-[1200px] mx-auto px-6 sm:px-10 pt-6 sm:pt-8 flex items-center justify-between gap-4">
        <p className="text-[11px] sm:text-xs uppercase tracking-[0.22em] text-[#5E4A2E] tabular-figures">
          International Edition · Est. Abu Dhabi
        </p>

        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            dismiss();
          }}
          data-testid="landing-skip-button"
          className="inline-flex items-center gap-2 px-4 py-2 font-silk text-sm sm:text-base font-medium text-[#19130D] bg-[#FBF2D2]/80 backdrop-blur-[2px] border border-[#C89F46] rounded-none hover:border-[#19130D] hover:bg-[#19130D] hover:text-[#FCF4DA] transition-colors cursor-pointer"
        >
          <span>Enter Edition</span>
          <ArrowRight size={14} strokeWidth={1.6} aria-hidden="true" />
        </button>
      </div>

      {/* Centered Editorial Cover Piece */}
      <div className="relative z-10 w-full max-w-3xl mx-auto px-6 sm:px-10 py-8 text-center flex flex-col items-center">
        <p className="landing-reveal sea-float-subtle text-xs sm:text-[13px] uppercase tracking-[0.28em] text-[#B81616] font-medium mb-4">
          Industries · Technology · Economics
        </p>

        <h1
          aria-label="360 Business"
          className="landing-reveal font-silk headline-balance text-5xl sm:text-7xl lg:text-[5.25rem] font-medium leading-[1.08] tracking-[0.02em] text-[#19130D]"
        >
          {'360 Business'.split('').map((char, index) => (
            <span
              key={index}
              aria-hidden="true"
              className="sea-wave-letter"
              style={{ animationDelay: `${index * 0.16}s` }}
            >
              {char === ' ' ? '\u00A0' : char}
            </span>
          ))}
        </h1>

        <div
          className="landing-reveal-delay-1 sea-float-subtle w-24 h-px bg-[#C49A3E] my-6 sm:my-7"
          aria-hidden="true"
        />

        <p className="landing-reveal-delay-1 sea-float-swell silk-italic text-xl sm:text-2xl lg:text-[1.65rem] leading-relaxed text-[#45351F] max-w-xl">
          Independent global journalism across six international bureaus, curated in partnership
          with Plus UAE.
        </p>

        {/* Restrained Live Lead Dispatch Preview */}
        {leadArticle && (
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              dismiss(leadArticle);
            }}
            className="landing-reveal-delay-2 sea-float-subtle group mt-9 sm:mt-10 w-full max-w-xl text-left bg-[#FBF2D2]/75 backdrop-blur-[3px] border border-[#C89F46] hover:border-[#19130D] rounded-none px-5 py-4 transition-colors cursor-pointer"
          >
            <div className="flex items-center justify-between gap-3 text-[11px] uppercase tracking-[0.18em] text-[#5E4A2E] mb-1.5">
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

      {/* Quiet Editorial Footer */}
      <div className="relative z-10 w-full border-t border-[#C89F46]/45">
        <div className="max-w-[1200px] mx-auto px-6 sm:px-10 py-5 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs tracking-[0.14em] uppercase text-[#5E4A2E]">
          <span>Abu Dhabi · London · New York · Frankfurt · Singapore · Tokyo</span>
          <span>Tap, click, or scroll to enter</span>
        </div>
      </div>
    </section>
  );
}
