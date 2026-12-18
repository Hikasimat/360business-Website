'use client';

import { Clock, ExternalLink, Globe, Mail, MapPin, Phone } from 'lucide-react';
import type { CountryCode, NewsCategory } from '../types/news';
import { FEATURED_COUNTRIES, NEWS_CATEGORIES } from '../utils/newsFilter';
import { BrandWordmark } from './BrandWordmark';

interface FooterProps {
  onSelectCountry: (country: CountryCode | null) => void;
  onSelectCategory: (category: NewsCategory | null) => void;
  onOpenCookieSettings: () => void;
  onOpenUnsubscribe: () => void;
  cookieSummary: string;
}

export function Footer({
  onSelectCountry,
  onSelectCategory,
  onOpenCookieSettings,
  onOpenUnsubscribe,
  cookieSummary,
}: FooterProps) {
  return (
    <footer className="mt-20 border-t-4 border-[#E52222] bg-[#9B1212] text-[#FDF6DF]">
      {/* Bright Red Accent Masthead Band complementing Header */}
      <div className="bg-[#E52222] border-b border-[#B81616]">
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 py-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <p className="font-silk font-float-nav text-2xl sm:text-[1.95rem] font-medium leading-none text-white">
              <BrandWordmark size="footer" />
            </p>
            <p className="silk-italic font-float-silk text-base text-white/95 mt-1.5">
              Global Industries, Technology &amp; Economics Desk — Published in partnership with
              Plus UAE
            </p>
          </div>

          <a
            href="https://plusuae.com/"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 px-4 py-2 font-silk text-base font-semibold text-[#19130D] bg-[#FCF4DA] border border-[#19130D] rounded-none hover:bg-[#0A0A0A] hover:text-[#FCF4DA] transition-colors whitespace-nowrap self-start sm:self-auto"
          >
            <span>Visit plusuae.com</span>
            <ExternalLink size={15} strokeWidth={1.6} aria-hidden="true" />
          </a>
        </div>
      </div>

      {/* Main Footer Grid */}
      <div className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 py-12 grid grid-cols-1 md:grid-cols-12 gap-10">
        {/* Plus UAE Corporate Address & Details */}
        <div className="md:col-span-5 space-y-4">
          <h2 className="font-silk text-2xl font-semibold text-white">
            Plus UAE — Corporate Headquarters
          </h2>
          <p className="text-[0.98rem] leading-relaxed text-[#F8E7B8]">
            Plus UAE Business Consultancy &amp; Representation Services supports local and
            international investors with UAE company formation, government licensing, corporate
            sponsorship, compliance, and energy-sector advisory in Abu Dhabi.
          </p>

          <address className="not-italic space-y-2.5 pt-2 text-[0.96rem] text-[#FDF6DF]">
            <div className="flex items-start gap-2.5">
              <MapPin size={17} strokeWidth={1.6} className="mt-1 text-[#F6E5AE] shrink-0" aria-hidden="true" />
              <span>
                Suite 202, Tessco Corporate Tower (Tower 1020), E11 Street, Al Danah, Al
                Markaziyah, Abu Dhabi, United Arab Emirates
              </span>
            </div>

            <div className="flex items-center gap-2.5">
              <Phone size={16} strokeWidth={1.6} className="text-[#F6E5AE] shrink-0" aria-hidden="true" />
              <span className="tabular-figures">
                Direct: +971 2 491 9050 · WhatsApp: +971 56 103 3299 · Fax: +971 2 491 9060
              </span>
            </div>

            <div className="flex items-center gap-2.5">
              <Mail size={16} strokeWidth={1.6} className="text-[#F6E5AE] shrink-0" aria-hidden="true" />
              <a
                href="mailto:marketing@plusuae.com"
                className="underline decoration-[#F6E5AE]/50 underline-offset-4 hover:text-[#0A0A0A] hover:bg-[#F6E5AE] px-0.5 transition-colors"
              >
                marketing@plusuae.com
              </a>
            </div>

            <div className="flex items-center gap-2.5">
              <Globe size={16} strokeWidth={1.6} className="text-[#F6E5AE] shrink-0" aria-hidden="true" />
              <a
                href="https://plusuae.com/"
                target="_blank"
                rel="noopener noreferrer"
                className="underline decoration-[#F6E5AE]/50 underline-offset-4 hover:text-[#0A0A0A] hover:bg-[#F6E5AE] px-0.5 transition-colors"
              >
                https://plusuae.com
              </a>
            </div>

            <div className="flex items-center gap-2.5">
              <Clock size={16} strokeWidth={1.6} className="text-[#F6E5AE] shrink-0" aria-hidden="true" />
              <span>Monday to Friday — 9:00 AM to 6:00 PM (GST)</span>
            </div>
          </address>
        </div>

        {/* Regional Desks */}
        <div className="md:col-span-4 space-y-3">
          <h3 className="font-silk text-xl font-semibold text-white border-b border-[#F6E5AE]/30 pb-2">
            Regional Editions
          </h3>
          <ul className="grid grid-cols-2 gap-x-4 gap-y-2 text-[0.98rem]">
            {FEATURED_COUNTRIES.map((country) => (
              <li key={country.code}>
                <button
                  type="button"
                  onClick={() => {
                    onSelectCountry(country.code);
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                  className="text-left text-[#F8E7B8] hover:text-[#0A0A0A] hover:bg-[#F6E5AE] px-1 -mx-1 transition-colors cursor-pointer"
                >
                  {country.name}
                </button>
              </li>
            ))}
          </ul>
        </div>

        {/* Coverage Desks & Privacy */}
        <div className="md:col-span-3 space-y-6">
          <div className="space-y-3">
            <h3 className="font-silk text-xl font-semibold text-white border-b border-[#F6E5AE]/30 pb-2">
              Coverage Desks
            </h3>
            <ul className="space-y-2 text-[0.98rem]">
              {NEWS_CATEGORIES.map((category) => (
                <li key={category}>
                  <button
                    type="button"
                    onClick={() => {
                      onSelectCategory(category);
                      window.scrollTo({ top: 0, behavior: 'smooth' });
                    }}
                    className="text-left text-[#F8E7B8] hover:text-[#0A0A0A] hover:bg-[#F6E5AE] px-1 -mx-1 transition-colors cursor-pointer"
                  >
                    {category}
                  </button>
                </li>
              ))}
            </ul>
          </div>

          <div className="space-y-2 pt-2 border-t border-[#F6E5AE]/25">
            <p className="text-xs text-[#F6E5AE]/85">Privacy Status: {cookieSummary}</p>
            <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
              <button
                type="button"
                onClick={onOpenCookieSettings}
                data-testid="footer-cookie-settings"
                className="font-silk text-base font-semibold text-[#FCF4DA] underline decoration-[#F6E5AE]/60 underline-offset-4 hover:text-[#0A0A0A] hover:bg-[#F6E5AE] px-1 -mx-1 transition-colors cursor-pointer"
              >
                Cookie Settings
              </button>
              <button
                type="button"
                onClick={onOpenUnsubscribe}
                data-testid="footer-unsubscribe"
                className="font-silk text-base font-semibold text-[#FCF4DA] underline decoration-[#F6E5AE]/60 underline-offset-4 hover:text-[#0A0A0A] hover:bg-[#F6E5AE] px-1 -mx-1 transition-colors cursor-pointer"
              >
                Unsubscribe
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Legal Row */}
      <div className="border-t border-[#F6E5AE]/25 bg-[#7E0E0E]">
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 py-4 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-[#F8E7B8]">
          <p>
            © {new Date().getFullYear()} 360 Business &amp; Plus UAE Representation Services,
            Abu Dhabi, UAE. All rights reserved.
          </p>
          <p className="silk-italic text-sm text-[#F6E5AE]">
            Independent Business &amp; Economic Journalism
          </p>
        </div>
      </div>
    </footer>
  );
}
