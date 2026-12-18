'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import type { NewsArticle } from '@/types/news';
import { getCountryByCode } from '@/utils/newsFilter';
import { SeaBreezeAudioEngine } from '@/lib/seaBreezeAudio';
import { HairStrandMasthead } from './HairStrandMasthead';
import { SilkFabricBackground } from './SilkFabricBackground';

interface LandingSplashProps {
  leadArticle: NewsArticle | null;
  onComplete: () => void;
  onSelectArticle?: (article: NewsArticle) => void;
}

const EXIT_TRANSITION_MS = 620;

export function LandingSplash({
  leadArticle,
  onComplete,
  onSelectArticle,
}: LandingSplashProps) {
  const [isExiting, setIsExiting] = useState(false);
  const [isAudioPlaying, setIsAudioPlaying] = useState(false);
  const hasExitedRef = useRef(false);
  const audioEngineRef = useRef<SeaBreezeAudioEngine | null>(null);

  const dismiss = useCallback(
    (selectedArticle?: NewsArticle) => {
      if (hasExitedRef.current) return;
      hasExitedRef.current = true;
      setIsExiting(true);

      audioEngineRef.current?.stop();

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
    const engine = new SeaBreezeAudioEngine(1.0); // 100% Sea Breeze volume
    audioEngineRef.current = engine;

    return () => {
      engine.dispose();
      audioEngineRef.current = null;
    };
  }, []);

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

  const handleToggleAudio = async (event: React.MouseEvent<HTMLButtonElement>) => {
    event.stopPropagation();
    if (!audioEngineRef.current) return;
    const playing = await audioEngineRef.current.toggle();
    setIsAudioPlaying(playing);
  };

  const leadCountry = leadArticle
    ? (getCountryByCode(leadArticle.country)?.name ?? leadArticle.country)
    : 'United Arab Emirates';

  return (
    <section
      role="dialog"
      aria-modal="true"
      aria-label="360 Business Welcome Edition"
      data-testid="landing-splash"
      onClick={() => dismiss()}
      className={`fixed inset-0 z-[60] flex flex-col justify-between overflow-hidden bg-[#e4c98d] text-[#171411] border-t-[3px] border-[#b51f29] cursor-pointer select-none transition-all duration-[650ms] ease-out ${
        isExiting ? 'opacity-0 -translate-y-4 pointer-events-none' : 'opacity-100 translate-y-0'
      }`}
    >
      {/* Fullscreen 100% Cotton Fabric WebGL Canvas (Fold Depth 2.20, Weave 0.20, Wind 2.00) */}
      <SilkFabricBackground
        foldDepth={2.2}
        weaveStrength={0.2}
        windSpeed={2.0}
        className="absolute inset-0 h-full w-full z-0"
      />

      {/* Subtle Edge Vignette Framing the Cotton Folds */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-[1]"
        style={{
          background:
            'radial-gradient(ellipse at 50% 48%, rgba(255, 250, 238, 0.08) 0%, rgba(255, 248, 232, 0.0) 58%, rgba(96, 72, 34, 0.16) 100%)',
        }}
      />

      {/* Top Editorial Bar */}
      <header className="relative z-10 flex items-center justify-between gap-4 px-5 sm:px-10 lg:px-24 pt-5 sm:pt-7 pb-2">
        <div
          className="font-silk text-[0.68rem] sm:text-[0.82rem] font-semibold tracking-[0.24em] uppercase text-[#171411]"
          style={{ textShadow: '0 1px 0 rgba(255, 250, 235, 0.55)' }}
        >
          INTERNATIONAL EDITION · EST. ABU DHABI
        </div>

        <div className="flex items-center gap-2.5 sm:gap-3 shrink-0">
          <button
            type="button"
            onClick={handleToggleAudio}
            aria-pressed={isAudioPlaying}
            title="Toggle Sea Breeze Ambient Music"
            className={`inline-flex items-center gap-2 px-3.5 sm:px-4.5 py-2 sm:py-2.5 font-silk text-sm sm:text-[0.95rem] font-semibold tracking-[0.04em] text-[#171411] backdrop-blur-md border rounded-[6px] shadow-[0_4px_14px_rgba(72,52,20,0.06)] transition-all duration-200 hover:-translate-y-px hover:bg-[#fffcf4]/92 cursor-pointer ${
              isAudioPlaying
                ? 'border-[#b51f29] bg-[#fffaf0]/88'
                : 'border-[#9a7a44]/40 bg-[#fef9ed]/68 hover:border-[#80602c]/70'
            }`}
          >
            <span className="inline-flex items-end gap-[2.5px] h-3 w-3.5" aria-hidden="true">
              {[0, 0.22, 0.48, 0.7].map((delay, idx) => (
                <span
                  key={idx}
                  className={`block w-[2px] rounded-[1px] transition-all duration-200 ${
                    isAudioPlaying
                      ? 'bg-[#b51f29] breeze-bar-active'
                      : 'h-1 bg-[#171411]'
                  }`}
                  style={isAudioPlaying ? { animationDelay: `${delay}s` } : undefined}
                />
              ))}
            </span>
            <span>{isAudioPlaying ? 'Sea Breeze On' : 'Sea Breeze'}</span>
          </button>

          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              dismiss();
            }}
            data-testid="landing-skip-button"
            className="inline-flex items-center gap-2 px-3.5 sm:px-4.5 py-2 sm:py-2.5 font-silk text-sm sm:text-[0.95rem] font-semibold tracking-[0.04em] text-[#171411] bg-[#fef9ed]/68 backdrop-blur-md border border-[#9a7a44]/40 rounded-[6px] shadow-[0_4px_14px_rgba(72,52,20,0.06)] transition-all duration-200 hover:-translate-y-px hover:bg-[#fffcf4]/92 hover:border-[#80602c]/70 cursor-pointer"
          >
            <span>Enter Edition</span>
            <span aria-hidden="true">→</span>
          </button>
        </div>
      </header>

      {/* Center Hero Content */}
      <div className="relative z-10 flex flex-col items-center justify-center text-center px-4 sm:px-8 -mt-3">
        <div
          className="font-silk text-[0.76rem] sm:text-[0.92rem] font-semibold tracking-[0.34em] uppercase text-[#b51f29] mb-1.5 sm:mb-2.5"
          style={{ textShadow: '0 1px 10px rgba(255, 249, 235, 0.65)' }}
        >
          INDUSTRIES · TECHNOLOGY · ECONOMICS
        </div>

        {/* Procedural Organic Hair-Strand Typographic Masthead (Click to Re-comb) */}
        <HairStrandMasthead text="360 Business" density={1.0} chaos={0.35} windSpeed={2.0} />

        {/* Subtle Gold Gradient Divider */}
        <div
          aria-hidden="true"
          className="w-[78px] h-px mb-3.5 sm:mb-5"
          style={{
            background:
              'linear-gradient(90deg, transparent, rgba(128, 95, 42, 0.85), transparent)',
          }}
        />

        {/* Editorial Italic Subtitle */}
        <p
          className="max-w-[600px] font-silk italic font-medium text-[1.14rem] sm:text-[1.56rem] leading-[1.48] text-[#171411] mb-5 sm:mb-8"
          style={{ textShadow: '0 1px 12px rgba(255, 250, 236, 0.7)' }}
        >
          Independent global journalism across six international bureaus, curated in partnership
          with Plus UAE.
        </p>

        {/* Lead Dispatch Preview Card */}
        {leadArticle && (
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              dismiss(leadArticle);
            }}
            className="w-[min(90vw,520px)] bg-[#fcf6e8]/72 backdrop-blur-[10px] border border-[#9a7a44]/38 rounded-[6px] px-6 pt-4.5 pb-5 text-left shadow-[0_10px_28px_rgba(72,52,20,0.08)] transition-all duration-200 hover:-translate-y-0.5 hover:bg-[#fffbf1]/88 hover:shadow-[0_14px_34px_rgba(72,52,20,0.13)] cursor-pointer"
          >
            <div className="flex items-center justify-between gap-3 mb-2 text-[0.66rem] font-semibold tracking-[0.16em] uppercase">
              <div className="text-[#b51f29]">
                LEAD DISPATCH <span className="text-[#3c342a]">· {leadCountry}</span>
              </div>
              <div className="text-[#171411] inline-flex items-center gap-1">
                READ <span aria-hidden="true">→</span>
              </div>
            </div>
            <div className="font-silk text-[1.25rem] font-semibold text-[#171411] line-clamp-2">
              {leadArticle.title}
            </div>
          </button>
        )}
      </div>

      {/* Bottom Bureau Footer Bar */}
      <footer className="relative z-10 flex flex-wrap items-center justify-center sm:justify-between gap-3 px-5 sm:px-10 lg:px-24 py-4 border-t border-[#8a6a34]/25 bg-[#fcf6e8]/28 backdrop-blur-[4px] font-silk text-[0.68rem] sm:text-[0.8rem] font-semibold tracking-[0.2em] uppercase text-[#171411]">
        <div>ABU DHABI · LONDON · NEW YORK · FRANKFURT · SINGAPORE · TOKYO</div>
        <div className="enter-prompt-pulse">TAP, CLICK, OR SCROLL TO ENTER</div>
      </footer>
    </section>
  );
}
