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
      {/* Billowing Golden-Milk Silk Waves Backdrop */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
        {/* Soft luminous milk-and-gold sheen */}
        <div
          className="silk-sheen-glow absolute -inset-x-24 top-1/4 h-72 rounded-full blur-3xl"
          style={{
            background:
              'radial-gradient(ellipse at center, rgba(255, 251, 232, 0.72) 0%, rgba(244, 212, 114, 0.34) 55%, rgba(245, 220, 142, 0) 100%)',
          }}
        />

        <svg
          className="absolute inset-0 h-full w-full"
          viewBox="0 0 1440 900"
          preserveAspectRatio="none"
          fill="none"
        >
          <defs>
            <linearGradient id="silkVeilCream" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#FFFDF2" stopOpacity="0.62" />
              <stop offset="48%" stopColor="#F8E4A0" stopOpacity="0.44" />
              <stop offset="100%" stopColor="#E4B84B" stopOpacity="0.22" />
            </linearGradient>

            <linearGradient id="silkVeilTurmeric" x1="100%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#E8BE52" stopOpacity="0.34" />
              <stop offset="52%" stopColor="#FBF0C9" stopOpacity="0.54" />
              <stop offset="100%" stopColor="#DDA936" stopOpacity="0.22" />
            </linearGradient>

            <linearGradient id="silkVeilGold" x1="0%" y1="50%" x2="100%" y2="50%">
              <stop offset="0%" stopColor="#FFF9E3" stopOpacity="0.16" />
              <stop offset="45%" stopColor="#FFFDF4" stopOpacity="0.58" />
              <stop offset="100%" stopColor="#DFAD3B" stopOpacity="0.28" />
            </linearGradient>

            <linearGradient id="silkThreadGold" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#C89B3C" stopOpacity="0" />
              <stop offset="35%" stopColor="#FFF8DE" stopOpacity="0.85" />
              <stop offset="70%" stopColor="#C99A34" stopOpacity="0.5" />
              <stop offset="100%" stopColor="#C89B3C" stopOpacity="0" />
            </linearGradient>
          </defs>

          {/* Silk Veil 1 — broad sweeping ribbon rising across the canvas */}
          <g className="silk-veil-1">
            <path
              d="M-140 520 C 180 340, 440 620, 780 430 C 1060 270, 1270 430, 1580 280 L 1580 510 C 1260 660, 1020 490, 750 640 C 420 820, 160 550, -140 710 Z"
              fill="url(#silkVeilCream)"
            />
            <path
              d="M-140 520 C 180 340, 440 620, 780 430 C 1060 270, 1270 430, 1580 280"
              stroke="url(#silkThreadGold)"
              strokeWidth="1.6"
            />
          </g>

          {/* Silk Veil 2 — counter-drifting turmeric-gold wave */}
          <g className="silk-veil-2">
            <path
              d="M-160 290 C 140 430, 460 150, 820 330 C 1100 470, 1300 220, 1600 350 L 1600 540 C 1290 420, 1080 650, 790 500 C 440 320, 150 600, -160 450 Z"
              fill="url(#silkVeilTurmeric)"
            />
            <path
              d="M-160 290 C 140 430, 460 150, 820 330 C 1100 470, 1300 220, 1600 350"
              stroke="url(#silkThreadGold)"
              strokeWidth="1.25"
            />
          </g>

          {/* Silk Veil 3 — weightless upper translucent fold */}
          <g className="silk-veil-3">
            <path
              d="M-120 690 C 260 540, 560 760, 940 580 C 1190 460, 1370 590, 1560 480 L 1560 690 C 1340 800, 1140 650, 890 770 C 520 940, 220 730, -120 860 Z"
              fill="url(#silkVeilGold)"
            />
          </g>
        </svg>
      </div>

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
        <p className="landing-reveal text-xs sm:text-[13px] uppercase tracking-[0.28em] text-[#B81616] font-medium mb-4">
          Industries · Technology · Economics
        </p>

        <h1 className="landing-reveal font-silk font-float-hero headline-balance text-5xl sm:text-7xl lg:text-[5.25rem] font-medium leading-[1.02] tracking-[0.02em] text-[#19130D]">
          360 Business
        </h1>

        <div
          className="landing-reveal-delay-1 w-24 h-px bg-[#C49A3E] my-6 sm:my-7"
          aria-hidden="true"
        />

        <p className="landing-reveal-delay-1 silk-italic font-float-silk text-xl sm:text-2xl lg:text-[1.65rem] leading-relaxed text-[#45351F] max-w-xl">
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
            className="landing-reveal-delay-2 group mt-9 sm:mt-10 w-full max-w-xl text-left bg-[#FBF2D2]/75 backdrop-blur-[3px] border border-[#C89F46] hover:border-[#19130D] rounded-none px-5 py-4 transition-colors cursor-pointer"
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
