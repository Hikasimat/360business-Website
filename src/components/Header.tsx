'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { ChevronDown, Menu, Search, X } from 'lucide-react';
import type { CountryCode, NewsCategory } from '../types/news';
import { COUNTRIES, NEWS_CATEGORIES, getCountryByCode } from '../utils/newsFilter';
import { BrandWordmark } from './BrandWordmark';

interface HeaderProps {
  selectedCountry: CountryCode | null;
  selectedCategory: NewsCategory | null;
  onSelectCountry: (country: CountryCode | null) => void;
  onSelectCategory: (category: NewsCategory | null) => void;
  onSelectCountryAndCategory: (country: CountryCode, category: NewsCategory) => void;
  onResetAll: () => void;
  onOpenBriefing: () => void;
}

export function Header({
  selectedCountry,
  selectedCategory,
  onSelectCountry,
  onSelectCategory,
  onSelectCountryAndCategory,
  onResetAll,
  onOpenBriefing,
}: HeaderProps) {
  const [isCountryOpen, setIsCountryOpen] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [countrySearch, setCountrySearch] = useState('');
  const dropdownRef = useRef<HTMLDivElement | null>(null);
  const closeTimerRef = useRef<number | null>(null);

  const activeCountry = getCountryByCode(selectedCountry);

  const filteredCountries = useMemo(() => {
    const query = countrySearch.trim().toLowerCase();
    if (!query) return COUNTRIES;
    return COUNTRIES.filter(
      (country) =>
        country.name.toLowerCase().includes(query) ||
        country.capital.toLowerCase().includes(query) ||
        country.code.toLowerCase().includes(query) ||
        country.region.toLowerCase().includes(query)
    );
  }, [countrySearch]);

  const clearCloseTimer = () => {
    if (closeTimerRef.current !== null) {
      window.clearTimeout(closeTimerRef.current);
      closeTimerRef.current = null;
    }
  };

  const handleDropdownMouseEnter = () => {
    clearCloseTimer();
    setIsCountryOpen(true);
  };

  const handleDropdownMouseLeave = () => {
    clearCloseTimer();
    closeTimerRef.current = window.setTimeout(() => {
      setIsCountryOpen(false);
    }, 180);
  };

  useEffect(() => {
    function handleOutsideClick(event: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsCountryOpen(false);
      }
    }

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        setIsCountryOpen(false);
        setIsMobileMenuOpen(false);
      }
    }

    document.addEventListener('mousedown', handleOutsideClick);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      clearCloseTimer();
      document.removeEventListener('mousedown', handleOutsideClick);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, []);

  const handleChooseCountry = (code: CountryCode | null) => {
    clearCloseTimer();
    onSelectCountry(code);
    setCountrySearch('');
    setIsCountryOpen(false);
    setIsMobileMenuOpen(false);
  };

  const handleQuickCountryCategory = (code: CountryCode, category: NewsCategory) => {
    clearCloseTimer();
    onSelectCountryAndCategory(code, category);
    setCountrySearch('');
    setIsCountryOpen(false);
    setIsMobileMenuOpen(false);
  };

  const handleChooseCategory = (category: NewsCategory) => {
    onSelectCategory(selectedCategory === category ? null : category);
    setIsCountryOpen(false);
    setIsMobileMenuOpen(false);
  };

  return (
    <header className="sticky top-0 z-40 bg-[#E52222] border-b border-[#B81616]">
      <div className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-8">
        {/* Zone 1: Transparent 360 Logo + Business Wordmark */}
        <button
          type="button"
          onClick={onResetAll}
          className="inline-flex items-center font-silk font-float-nav text-[1.85rem] leading-none font-medium tracking-wide text-white hover:text-[#0A0A0A] whitespace-nowrap shrink-0 cursor-pointer"
          aria-label="360 Business Home"
        >
          <BrandWordmark size="header" />
        </button>

        {/* Zone 2: Primary Navigation Categories (Country, Industries, Technology, Economics) */}
        <nav
          aria-label="Primary news navigation"
          className="hidden md:flex items-center gap-7 lg:gap-9"
        >
          {/* Country Hover + Click Dropdown Trigger */}
          <div
            ref={dropdownRef}
            className="relative"
            onMouseEnter={handleDropdownMouseEnter}
            onMouseLeave={handleDropdownMouseLeave}
          >
            <button
              type="button"
              onClick={() => setIsCountryOpen((prev) => !prev)}
              aria-expanded={isCountryOpen}
              aria-haspopup="menu"
              data-testid="nav-country-trigger"
              className="group relative inline-flex items-center gap-1.5 py-2 font-silk font-float-nav text-[1.22rem] font-medium text-white hover:text-[#0A0A0A] whitespace-nowrap shrink-0 cursor-pointer"
            >
              <span>{activeCountry ? `Country: ${activeCountry.code}` : 'Country'}</span>
              <ChevronDown
                size={15}
                strokeWidth={1.6}
                aria-hidden="true"
                className={`transition-transform duration-150 ${isCountryOpen ? 'rotate-180' : ''}`}
              />
              <span
                aria-hidden="true"
                className={`absolute left-0 right-0 bottom-0 h-[1.5px] bg-[#0A0A0A] transition-opacity duration-150 ${
                  activeCountry || isCountryOpen
                    ? 'opacity-100'
                    : 'opacity-0 group-hover:opacity-100'
                }`}
              />
            </button>

            {isCountryOpen && (
              <div
                role="menu"
                aria-label="Select Country"
                data-testid="country-dropdown-menu"
                className="absolute left-0 top-full pt-2 z-50"
              >
                <div className="w-80 bg-[#FCF4DA] border border-[#19130D] rounded-none shadow-[0_14px_32px_rgba(25,19,13,0.2)] py-1.5">
                  <div className="px-4 py-2 border-b border-[#CEB36B] flex items-center justify-between">
                    <span className="font-silk italic text-sm text-[#4D3F2E]">
                      1-Click Regional Edition
                    </span>
                    {activeCountry && (
                      <button
                        type="button"
                        onClick={() => handleChooseCountry(null)}
                        className="text-xs font-medium text-[#B81616] hover:text-[#0A0A0A] underline underline-offset-2 cursor-pointer"
                      >
                        All Regions
                      </button>
                    )}
                  </div>

                  <div className="px-3 py-2 border-b border-[#CEB36B] bg-[#F6E5AE]/45">
                    <div className="relative">
                      <Search
                        size={14}
                        strokeWidth={1.6}
                        aria-hidden="true"
                        className="absolute left-2.5 top-1/2 -translate-y-1/2 text-[#6D5B45]"
                      />
                      <input
                        type="search"
                        value={countrySearch}
                        onChange={(e) => setCountrySearch(e.target.value)}
                        placeholder={`Search ${COUNTRIES.length} countries...`}
                        aria-label="Search countries"
                        className="w-full pl-8 pr-7 py-1.5 bg-[#FCF4DA] border border-[#CEB36B] rounded-none text-xs text-[#19130D] placeholder:text-[#7A664C] focus:border-[#19130D] focus:outline-none"
                      />
                      {countrySearch && (
                        <button
                          type="button"
                          onClick={() => setCountrySearch('')}
                          aria-label="Clear country search"
                          className="absolute right-2 top-1/2 -translate-y-1/2 text-[#6D5B45] hover:text-[#19130D] cursor-pointer"
                        >
                          <X size={13} />
                        </button>
                      )}
                    </div>
                  </div>

                  <button
                    type="button"
                    role="menuitemradio"
                    aria-checked={selectedCountry === null}
                    onClick={() => handleChooseCountry(null)}
                    className={`w-full text-left px-4 py-2.5 flex items-baseline justify-between border-b border-[#CEB36B]/50 transition-colors duration-150 cursor-pointer ${
                      selectedCountry === null
                        ? 'bg-[#E52222] text-white'
                        : 'text-[#19130D] hover:bg-[#F3DF9F]'
                    }`}
                  >
                    <span className="font-silk text-[1.1rem] font-medium">All Countries</span>
                    <span
                      className={`text-xs ${
                        selectedCountry === null ? 'text-white/90' : 'text-[#6D5B45]'
                      }`}
                    >
                      Global Desk
                    </span>
                  </button>

                  <div className="max-h-[380px] overflow-y-auto overscroll-contain">
                    {filteredCountries.length === 0 ? (
                      <p className="px-4 py-6 text-center text-xs text-[#6D5B45]">
                        No countries matching “{countrySearch}”
                      </p>
                    ) : (
                      filteredCountries.map((country) => {
                        const isSelected = selectedCountry === country.code;
                        return (
                          <div
                            key={country.code}
                            className={`border-b last:border-b-0 border-[#CEB36B]/40 transition-colors duration-150 ${
                              isSelected ? 'bg-[#E52222]/10' : 'hover:bg-[#F3DF9F]/70'
                            }`}
                          >
                            <button
                              type="button"
                              role="menuitemradio"
                              aria-checked={isSelected}
                              onClick={() => handleChooseCountry(country.code)}
                              className={`w-full text-left px-4 pt-2.5 pb-1 flex items-baseline justify-between gap-2 cursor-pointer ${
                                isSelected ? 'text-[#B81616]' : 'text-[#19130D]'
                              }`}
                            >
                              <span className="font-silk text-[1.1rem] font-semibold truncate">
                                {country.name}
                              </span>
                              <span className="text-xs text-[#6D5B45] shrink-0">
                                {country.capital}
                              </span>
                            </button>
                            <div className="px-4 pb-2 flex items-center gap-2 text-xs text-[#6D5B45]">
                              {NEWS_CATEGORIES.map((category, idx) => (
                                <span key={category} className="inline-flex items-center gap-2">
                                  {idx > 0 && <span aria-hidden="true">·</span>}
                                  <button
                                    type="button"
                                    onClick={() => handleQuickCountryCategory(country.code, category)}
                                    aria-label={`${country.name} ${category}`}
                                    className={`hover:text-[#0A0A0A] hover:underline underline-offset-2 transition-colors cursor-pointer ${
                                      isSelected && selectedCategory === category
                                        ? 'font-semibold text-[#B81616] underline'
                                        : ''
                                    }`}
                                  >
                                    {category}
                                  </button>
                                </span>
                              ))}
                            </div>
                          </div>
                        );
                      })
                    )}
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Industries, Technology, Economics */}
          {NEWS_CATEGORIES.map((category) => {
            const isActive = selectedCategory === category;
            return (
              <button
                key={category}
                type="button"
                onClick={() => handleChooseCategory(category)}
                aria-pressed={isActive}
                data-testid={`nav-category-${category.toLowerCase()}`}
                className="group relative py-2 font-silk font-float-nav text-[1.22rem] font-medium text-white hover:text-[#0A0A0A] whitespace-nowrap shrink-0 cursor-pointer"
              >
                <span>{category}</span>
                <span
                  aria-hidden="true"
                  className={`absolute left-0 right-0 bottom-0 h-[1.5px] bg-[#0A0A0A] transition-opacity duration-150 ${
                    isActive ? 'opacity-100' : 'opacity-0 group-hover:opacity-100'
                  }`}
                />
              </button>
            );
          })}
        </nav>

        {/* Zone 3: Single Primary Action (Desktop) + Mobile Drawer Toggle */}
        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={onOpenBriefing}
            className="hidden md:inline-flex items-center justify-center px-4 py-2 font-silk text-[1.02rem] font-semibold tracking-wide text-[#19130D] bg-[#FCF4DA] border border-[#19130D] rounded-none hover:bg-[#0A0A0A] hover:text-[#FCF4DA] transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer"
          >
            Daily Briefing
          </button>

          <button
            type="button"
            onClick={() => setIsMobileMenuOpen((prev) => !prev)}
            aria-expanded={isMobileMenuOpen}
            aria-label={isMobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            className="md:hidden inline-flex items-center justify-center w-11 h-11 text-white hover:text-[#0A0A0A] transition-colors duration-150 cursor-pointer"
          >
            {isMobileMenuOpen ? <X size={24} strokeWidth={1.75} /> : <Menu size={24} strokeWidth={1.75} />}
          </button>
        </div>
      </div>

      {/* Mobile Navigation Panel */}
      {isMobileMenuOpen && (
        <div
          data-testid="mobile-nav-panel"
          className="md:hidden bg-[#E52222] border-t border-[#B81616] px-4 py-4 space-y-4"
        >
          <div>
            <p className="font-silk italic text-sm text-white/90 mb-2">Country Edition</p>
            <div className="relative mb-2">
              <Search
                size={14}
                strokeWidth={1.6}
                aria-hidden="true"
                className="absolute left-3 top-1/2 -translate-y-1/2 text-[#6D5B45]"
              />
              <input
                type="search"
                value={countrySearch}
                onChange={(e) => setCountrySearch(e.target.value)}
                placeholder={`Search ${COUNTRIES.length} countries...`}
                aria-label="Search countries"
                className="w-full pl-8 pr-3 py-2 bg-[#FCF4DA] border border-[#19130D] rounded-none text-sm text-[#19130D] placeholder:text-[#7A664C] focus:outline-none"
              />
            </div>
            <div className="grid grid-cols-2 gap-1.5 max-h-56 overflow-y-auto overscroll-contain pr-0.5">
              <button
                type="button"
                onClick={() => handleChooseCountry(null)}
                className={`px-3 py-2 text-left font-silk text-base font-semibold rounded-none border transition-colors ${
                  selectedCountry === null
                    ? 'bg-[#FCF4DA] text-[#19130D] border-[#19130D]'
                    : 'bg-[#C81B1B] text-white border-white/25 hover:text-[#0A0A0A] hover:bg-[#FCF4DA]'
                }`}
              >
                All Countries
              </button>
              {filteredCountries.map((country) => (
                <button
                  key={country.code}
                  type="button"
                  onClick={() => handleChooseCountry(country.code)}
                  className={`px-3 py-2 text-left font-silk text-base font-semibold rounded-none border transition-colors truncate ${
                    selectedCountry === country.code
                      ? 'bg-[#FCF4DA] text-[#19130D] border-[#19130D]'
                      : 'bg-[#C81B1B] text-white border-white/25 hover:text-[#0A0A0A] hover:bg-[#FCF4DA]'
                  }`}
                >
                  {country.name}
                </button>
              ))}
            </div>
          </div>

          <div className="border-t border-white/20 pt-3">
            <p className="font-silk italic text-sm text-white/90 mb-2">Categories</p>
            <div className="flex flex-wrap gap-2">
              {NEWS_CATEGORIES.map((category) => {
                const isActive = selectedCategory === category;
                return (
                  <button
                    key={category}
                    type="button"
                    onClick={() => handleChooseCategory(category)}
                    className={`px-4 py-2 font-silk text-base font-semibold rounded-none border transition-colors ${
                      isActive
                        ? 'bg-[#FCF4DA] text-[#19130D] border-[#19130D]'
                        : 'text-white border-white/35 hover:text-[#0A0A0A] hover:bg-[#FCF4DA]'
                    }`}
                  >
                    {category}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="border-t border-white/20 pt-3">
            <button
              type="button"
              onClick={() => {
                setIsMobileMenuOpen(false);
                onOpenBriefing();
              }}
              className="w-full py-2.5 px-4 font-silk text-base font-semibold text-[#19130D] bg-[#FCF4DA] border border-[#19130D] rounded-none hover:bg-[#0A0A0A] hover:text-[#FCF4DA] transition-colors"
            >
              Subscribe to Daily Briefing
            </button>
          </div>
        </div>
      )}
    </header>
  );
}
