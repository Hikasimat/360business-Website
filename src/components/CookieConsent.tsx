'use client';

import { useEffect, useState } from 'react';
import { ShieldCheck, X } from 'lucide-react';
import type { CookiePreferences } from '../types/news';
import {
  createAcceptedAllPreferences,
  createEssentialOnlyPreferences,
} from '../utils/cookieConsent';

interface CookieConsentProps {
  preferences: CookiePreferences;
  isModalOpen: boolean;
  onOpenModal: () => void;
  onCloseModal: () => void;
  onSavePreferences: (prefs: CookiePreferences) => void;
}

export function CookieConsent({
  preferences,
  isModalOpen,
  onOpenModal,
  onCloseModal,
  onSavePreferences,
}: CookieConsentProps) {
  const [analyticsEnabled, setAnalyticsEnabled] = useState(preferences.analytics);
  const [personalizationEnabled, setPersonalizationEnabled] = useState(
    preferences.personalization
  );

  useEffect(() => {
    setAnalyticsEnabled(preferences.analytics);
    setPersonalizationEnabled(preferences.personalization);
  }, [preferences, isModalOpen]);

  useEffect(() => {
    if (!isModalOpen) return;
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') onCloseModal();
    }
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [isModalOpen, onCloseModal]);

  const showBanner = preferences.decidedAt === null && !isModalOpen;

  const handleAcceptAll = () => {
    onSavePreferences(createAcceptedAllPreferences());
  };

  const handleEssentialOnly = () => {
    onSavePreferences(createEssentialOnlyPreferences());
  };

  const handleSaveCustom = () => {
    onSavePreferences({
      essential: true,
      analytics: analyticsEnabled,
      personalization: personalizationEnabled,
      decidedAt: new Date().toISOString(),
    });
    onCloseModal();
  };

  return (
    <>
      {/* Compact Sharp-Edged Cookie Consent Bar */}
      {showBanner && (
        <aside
          role="region"
          aria-label="Cookie consent notice"
          data-testid="cookie-banner"
          className="fixed bottom-0 inset-x-0 z-40 bg-[#FCF4DA] border-t-2 border-[#E52222] shadow-[0_-6px_24px_rgba(25,19,13,0.14)]"
        >
          <div className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 py-2.5 sm:py-3.5 flex items-center justify-between gap-3 sm:gap-6">
            <div className="flex items-center gap-3 min-w-0">
              <ShieldCheck
                size={18}
                strokeWidth={1.6}
                className="hidden sm:block text-[#B81616] shrink-0"
                aria-hidden="true"
              />
              <p className="text-xs sm:text-[0.95rem] leading-snug text-[#19130D] truncate sm:whitespace-normal">
                <span className="font-silk font-semibold text-sm sm:text-base mr-1.5">
                  Cookie Notice:
                </span>
                <span className="hidden sm:inline">
                  360 Business uses essential cookies to preserve your regional edition and
                  optional cookies to measure readership.
                </span>
                <span className="sm:hidden">We use essential &amp; optional cookies.</span>
              </p>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={onOpenModal}
                className="px-2.5 sm:px-3.5 py-1.5 sm:py-2 font-silk text-sm sm:text-base font-semibold text-[#19130D] border border-[#CEB36B] bg-transparent rounded-none hover:border-[#19130D] transition-colors whitespace-nowrap cursor-pointer"
              >
                <span className="hidden sm:inline">Manage Preferences</span>
                <span className="sm:hidden">Manage</span>
              </button>
              <button
                type="button"
                onClick={handleEssentialOnly}
                className="hidden sm:inline-flex px-3.5 py-2 font-silk text-base font-semibold text-[#19130D] bg-[#F6E5AE] border border-[#19130D] rounded-none hover:bg-[#19130D] hover:text-[#FCF4DA] transition-colors whitespace-nowrap cursor-pointer"
              >
                Essential Only
              </button>
              <button
                type="button"
                onClick={handleAcceptAll}
                className="px-3 sm:px-4 py-1.5 sm:py-2 font-silk text-sm sm:text-base font-semibold text-white bg-[#E52222] border border-[#B81616] rounded-none hover:bg-[#0A0A0A] hover:border-[#0A0A0A] transition-colors whitespace-nowrap cursor-pointer"
              >
                Accept All
              </button>
            </div>
          </div>
        </aside>
      )}

      {/* Cookie Preferences Modal */}
      {isModalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="cookie-preferences-title"
          data-testid="cookie-preferences-modal"
          className="fixed inset-0 z-50 bg-[#19130D]/70 flex items-center justify-center p-4"
          onClick={(e) => {
            if (e.target === e.currentTarget) onCloseModal();
          }}
        >
          <div className="w-full max-w-lg bg-[#FCF4DA] border border-[#19130D] rounded-none shadow-2xl">
            <div className="bg-[#E52222] px-6 py-4 flex items-center justify-between border-b border-[#B81616]">
              <h2
                id="cookie-preferences-title"
                className="font-silk text-2xl font-semibold text-white"
              >
                Cookie Preferences
              </h2>
              <button
                type="button"
                onClick={onCloseModal}
                aria-label="Close Cookie Preferences"
                className="inline-flex items-center justify-center w-9 h-9 text-white hover:text-[#0A0A0A] transition-colors cursor-pointer"
              >
                <X size={20} strokeWidth={1.75} />
              </button>
            </div>

            <div className="p-6 space-y-5">
              <p className="text-[0.98rem] leading-relaxed text-[#3B3022]">
                Choose which cookies 360 Business and Plus UAE digital services may store on
                your browser. Your choice is stored locally and can be changed anytime from the
                footer.
              </p>

              {/* Strictly Necessary */}
              <div className="p-4 bg-[#F6E5AE]/70 border border-[#CEB36B] rounded-none flex items-start justify-between gap-4">
                <div>
                  <p className="font-silk text-lg font-semibold text-[#19130D]">
                    Strictly Necessary Cookies
                  </p>
                  <p className="text-sm text-[#4D3F2E] mt-0.5">
                    Required for navigation, regional edition selection, and saving your privacy
                    settings.
                  </p>
                </div>
                <span className="text-xs font-semibold text-[#6D5B45] whitespace-nowrap pt-1">
                  Always Active
                </span>
              </div>

              {/* Analytics */}
              <label
                htmlFor="cookie-analytics-toggle"
                className="p-4 bg-[#F6E5AE]/40 border border-[#CEB36B] rounded-none flex items-start justify-between gap-4 cursor-pointer"
              >
                <div>
                  <span className="block font-silk text-lg font-semibold text-[#19130D]">
                    Readership Analytics
                  </span>
                  <span className="block text-sm text-[#4D3F2E] mt-0.5">
                    Helps our editors understand which country desks and sectors matter most to
                    readers.
                  </span>
                </div>
                <input
                  id="cookie-analytics-toggle"
                  type="checkbox"
                  checked={analyticsEnabled}
                  onChange={(e) => setAnalyticsEnabled(e.target.checked)}
                  className="mt-1.5 h-5 w-5 accent-[#E52222] rounded-none cursor-pointer shrink-0"
                />
              </label>

              {/* Editorial Personalization */}
              <label
                htmlFor="cookie-personalization-toggle"
                className="p-4 bg-[#F6E5AE]/40 border border-[#CEB36B] rounded-none flex items-start justify-between gap-4 cursor-pointer"
              >
                <div>
                  <span className="block font-silk text-lg font-semibold text-[#19130D]">
                    Edition Personalization
                  </span>
                  <span className="block text-sm text-[#4D3F2E] mt-0.5">
                    Remembers your saved reports and preferred regional focus across visits.
                  </span>
                </div>
                <input
                  id="cookie-personalization-toggle"
                  type="checkbox"
                  checked={personalizationEnabled}
                  onChange={(e) => setPersonalizationEnabled(e.target.checked)}
                  className="mt-1.5 h-5 w-5 accent-[#E52222] rounded-none cursor-pointer shrink-0"
                />
              </label>

              <div className="pt-2 flex flex-wrap items-center justify-end gap-2.5 border-t border-[#CEB36B]">
                <button
                  type="button"
                  onClick={() => {
                    handleEssentialOnly();
                    onCloseModal();
                  }}
                  className="px-4 py-2 font-silk text-base font-semibold text-[#19130D] border border-[#CEB36B] rounded-none hover:border-[#19130D] transition-colors cursor-pointer"
                >
                  Essential Only
                </button>
                <button
                  type="button"
                  onClick={() => {
                    handleAcceptAll();
                    onCloseModal();
                  }}
                  className="px-4 py-2 font-silk text-base font-semibold text-[#19130D] bg-[#F6E5AE] border border-[#19130D] rounded-none hover:bg-[#19130D] hover:text-[#FCF4DA] transition-colors cursor-pointer"
                >
                  Accept All
                </button>
                <button
                  type="button"
                  onClick={handleSaveCustom}
                  className="px-5 py-2 font-silk text-base font-semibold text-white bg-[#E52222] border border-[#B81616] rounded-none hover:bg-[#0A0A0A] hover:border-[#0A0A0A] transition-colors cursor-pointer"
                >
                  Save Preferences
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
