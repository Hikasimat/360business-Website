'use client';

import { useEffect, useState, type FormEvent } from 'react';
import { Check, X } from 'lucide-react';
import type { CountryCode } from '../types/news';
import { COUNTRIES } from '../utils/newsFilter';
import { getOrCreateVisitorToken } from '../lib/visitorClient';

interface BriefingModalProps {
  isOpen: boolean;
  defaultCountry: CountryCode | null;
  initialMode?: 'subscribe' | 'unsubscribe';
  onClose: () => void;
}

export function BriefingModal({
  isOpen,
  defaultCountry,
  initialMode = 'subscribe',
  onClose,
}: BriefingModalProps) {
  const [mode, setMode] = useState<'subscribe' | 'unsubscribe'>(initialMode);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [companyName, setCompanyName] = useState('');
  const [edition, setEdition] = useState<string>(defaultCountry ?? 'ALL');
  const [consentGiven, setConsentGiven] = useState(true);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [completedAction, setCompletedAction] = useState<'subscribed' | 'unsubscribed' | null>(null);
  const [completedEmail, setCompletedEmail] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setMode(initialMode);
      setEdition(defaultCountry ?? 'ALL');
      setErrorMessage(null);
      setCompletedAction(null);
      setCompletedEmail(null);
    }
  }, [isOpen, defaultCountry, initialMode]);

  useEffect(() => {
    if (!isOpen) return;
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') onClose();
    }
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    const trimmed = email.trim();
    if (!trimmed) {
      setErrorMessage(
        mode === 'unsubscribe'
          ? 'Please enter the email address you wish to unsubscribe.'
          : 'Please enter your email address to receive the morning edition.'
      );
      return;
    }
    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailPattern.test(trimmed)) {
      setErrorMessage('Please enter a valid email address (for example, reader@company.com).');
      return;
    }

    if (mode === 'subscribe' && !consentGiven) {
      setErrorMessage('Please confirm your consent to receive news notifications and updates.');
      return;
    }

    setErrorMessage(null);
    setIsSubmitting(true);

    try {
      const endpoint = mode === 'unsubscribe' ? '/api/unsubscribe' : '/api/briefing';
      const bodyPayload =
        mode === 'unsubscribe'
          ? { email: trimmed }
          : {
              email: trimmed,
              name: name.trim(),
              phone: phone.trim(),
              company_name: companyName.trim(),
              edition,
              consent_given: consentGiven,
              visitor_token: getOrCreateVisitorToken(),
              source_page: typeof window !== 'undefined' ? window.location.pathname : '/',
            };

      const response = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(bodyPayload),
      });

      const payload = (await response.json()) as { error?: string };

      if (!response.ok) {
        setErrorMessage(
          payload.error ??
            (mode === 'unsubscribe'
              ? 'Unable to unsubscribe right now.'
              : 'Unable to complete subscription right now.')
        );
        return;
      }

      setCompletedEmail(trimmed);
      setCompletedAction(mode === 'unsubscribe' ? 'unsubscribed' : 'subscribed');
    } catch {
      setErrorMessage('Network error while processing your request. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="briefing-modal-title"
      data-testid="briefing-modal"
      className="fixed inset-0 z-50 bg-[#19130D]/70 flex items-center justify-center p-4"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="w-full max-w-lg bg-[#FCF4DA] border border-[#19130D] rounded-none shadow-2xl max-h-[92vh] overflow-y-auto">
        <div className="bg-[#E52222] px-6 py-4 flex items-center justify-between border-b border-[#B81616]">
          <h2 id="briefing-modal-title" className="font-silk text-2xl font-semibold text-white">
            {mode === 'unsubscribe' ? 'Unsubscribe from Briefing' : 'Daily Editorial Briefing'}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close Daily Briefing dialog"
            className="inline-flex items-center justify-center w-9 h-9 text-white hover:text-[#0A0A0A] transition-colors cursor-pointer"
          >
            <X size={20} strokeWidth={1.75} />
          </button>
        </div>

        <div className="p-6 sm:p-8">
          {!completedAction && (
            <div className="flex border-b border-[#CEB36B] mb-5">
              <button
                type="button"
                onClick={() => {
                  setMode('subscribe');
                  setErrorMessage(null);
                }}
                className={`px-4 py-2 font-silk text-sm font-semibold border-b-2 transition-colors cursor-pointer ${
                  mode === 'subscribe'
                    ? 'border-[#E52222] text-[#19130D]'
                    : 'border-transparent text-[#6D5B45] hover:text-[#19130D]'
                }`}
              >
                Subscribe
              </button>
              <button
                type="button"
                onClick={() => {
                  setMode('unsubscribe');
                  setErrorMessage(null);
                }}
                className={`px-4 py-2 font-silk text-sm font-semibold border-b-2 transition-colors cursor-pointer ${
                  mode === 'unsubscribe'
                    ? 'border-[#E52222] text-[#19130D]'
                    : 'border-transparent text-[#6D5B45] hover:text-[#19130D]'
                }`}
              >
                Unsubscribe
              </button>
            </div>
          )}

          {completedAction && completedEmail ? (
            <div className="space-y-4">
              <div className="inline-flex items-center gap-2 text-[#19130D] font-silk text-xl font-semibold">
                <Check size={20} className="text-[#B81616]" aria-hidden="true" />
                <span>
                  {completedAction === 'unsubscribed'
                    ? 'Unsubscribed Successfully'
                    : 'Subscription Confirmed'}
                </span>
              </div>
              {completedAction === 'unsubscribed' ? (
                <p className="text-base leading-relaxed text-[#3B3022]">
                  <strong className="font-semibold text-[#19130D]">{completedEmail}</strong> has
                  been removed from 360 Business article notifications. You can re-subscribe here
                  anytime.
                </p>
              ) : (
                <p className="text-base leading-relaxed text-[#3B3022]">
                  Updates for{' '}
                  <strong className="font-semibold text-[#19130D]">
                    {edition === 'ALL'
                      ? 'All International Editions'
                      : COUNTRIES.find((c) => c.code === edition)?.name ?? edition}
                  </strong>{' '}
                  will be delivered to{' '}
                  <strong className="font-semibold text-[#19130D]">{completedEmail}</strong>{' '}
                  whenever new articles are published.
                </p>
              )}
              <div className="pt-2 flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={() => {
                    setCompletedAction(null);
                    setCompletedEmail(null);
                    setName('');
                    setEmail('');
                    setPhone('');
                    setCompanyName('');
                    onClose();
                  }}
                  className="px-5 py-2.5 font-silk text-base font-semibold text-white bg-[#E52222] border border-[#B81616] rounded-none hover:bg-[#0A0A0A] hover:border-[#0A0A0A] transition-colors cursor-pointer"
                >
                  Return to Front Page
                </button>
              </div>
            </div>
          ) : mode === 'unsubscribe' ? (
            <form onSubmit={handleSubmit} noValidate className="space-y-4">
              <p className="text-base leading-relaxed text-[#3B3022]">
                Enter your subscribed email address below to stop receiving 360 Business article
                notifications.
              </p>

              <div>
                <label
                  htmlFor="briefing-unsubscribe-email"
                  className="block font-silk text-sm font-semibold text-[#19130D] mb-1"
                >
                  Subscribed Email Address *
                </label>
                <input
                  id="briefing-unsubscribe-email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    if (errorMessage) setErrorMessage(null);
                  }}
                  placeholder="name@organization.com"
                  className="w-full px-3.5 py-2 bg-[#F6E5AE]/60 border border-[#CEB36B] rounded-none text-[#19130D] placeholder:text-[#7A664C] focus:border-[#19130D] focus:outline-none"
                />
              </div>

              {errorMessage && (
                <p role="alert" className="text-sm text-[#B81616] font-medium">
                  {errorMessage}
                </p>
              )}

              <div className="pt-2 flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={onClose}
                  className="px-4 py-2.5 font-silk text-base font-semibold text-[#19130D] border border-[#CEB36B] rounded-none hover:border-[#19130D] transition-colors cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="px-5 py-2.5 font-silk text-base font-semibold text-white bg-[#19130D] border border-[#19130D] rounded-none hover:bg-[#E52222] hover:border-[#B81616] disabled:opacity-60 transition-colors cursor-pointer"
                >
                  {isSubmitting ? 'Unsubscribing...' : 'Unsubscribe'}
                </button>
              </div>
            </form>
          ) : (
            <form onSubmit={handleSubmit} noValidate className="space-y-4">
              <p className="text-base leading-relaxed text-[#3B3022]">
                Subscribe to receive instant alerts whenever new articles are published across
                Industries, Technology, and Economics.
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label
                    htmlFor="briefing-name"
                    className="block font-silk text-sm font-semibold text-[#19130D] mb-1"
                  >
                    Full Name
                  </label>
                  <input
                    id="briefing-name"
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Alex Morgan"
                    className="w-full px-3.5 py-2 bg-[#F6E5AE]/60 border border-[#CEB36B] rounded-none text-[#19130D] placeholder:text-[#7A664C] focus:border-[#19130D] focus:outline-none"
                  />
                </div>
                <div>
                  <label
                    htmlFor="briefing-phone"
                    className="block font-silk text-sm font-semibold text-[#19130D] mb-1"
                  >
                    Phone Number
                  </label>
                  <input
                    id="briefing-phone"
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+971 50 000 0000"
                    className="w-full px-3.5 py-2 bg-[#F6E5AE]/60 border border-[#CEB36B] rounded-none text-[#19130D] placeholder:text-[#7A664C] focus:border-[#19130D] focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="briefing-email"
                  className="block font-silk text-sm font-semibold text-[#19130D] mb-1"
                >
                  Work or Personal Email *
                </label>
                <input
                  id="briefing-email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    if (errorMessage) setErrorMessage(null);
                  }}
                  placeholder="name@organization.com"
                  className="w-full px-3.5 py-2 bg-[#F6E5AE]/60 border border-[#CEB36B] rounded-none text-[#19130D] placeholder:text-[#7A664C] focus:border-[#19130D] focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label
                    htmlFor="briefing-company"
                    className="block font-silk text-sm font-semibold text-[#19130D] mb-1"
                  >
                    Organization
                  </label>
                  <input
                    id="briefing-company"
                    type="text"
                    value={companyName}
                    onChange={(e) => setCompanyName(e.target.value)}
                    placeholder="Company name (optional)"
                    className="w-full px-3.5 py-2 bg-[#F6E5AE]/60 border border-[#CEB36B] rounded-none text-[#19130D] placeholder:text-[#7A664C] focus:border-[#19130D] focus:outline-none"
                  />
                </div>
                <div>
                  <label
                    htmlFor="briefing-edition"
                    className="block font-silk text-sm font-semibold text-[#19130D] mb-1"
                  >
                    Regional Edition
                  </label>
                  <select
                    id="briefing-edition"
                    value={edition}
                    onChange={(e) => setEdition(e.target.value)}
                    className="w-full px-3.5 py-2 bg-[#F6E5AE]/60 border border-[#CEB36B] rounded-none text-[#19130D] focus:border-[#19130D] focus:outline-none"
                  >
                    <option value="ALL">All International Editions</option>
                    {COUNTRIES.map((country) => (
                      <option key={country.code} value={country.code}>
                        {country.name} ({country.capital})
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <label className="flex items-start gap-2.5 text-xs text-[#3B3022] cursor-pointer">
                <input
                  type="checkbox"
                  checked={consentGiven}
                  onChange={(e) => {
                    setConsentGiven(e.target.checked);
                    if (errorMessage) setErrorMessage(null);
                  }}
                  className="mt-0.5 accent-[#E52222]"
                />
                <span>
                  I consent to 360 Business storing my details to send article updates and editorial
                  communications. You can unsubscribe anytime on worldbusiness360.com.
                </span>
              </label>

              {errorMessage && (
                <p role="alert" className="text-sm text-[#B81616] font-medium">
                  {errorMessage}
                </p>
              )}

              <div className="pt-2 flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={onClose}
                  className="px-4 py-2.5 font-silk text-base font-semibold text-[#19130D] border border-[#CEB36B] rounded-none hover:border-[#19130D] transition-colors cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="px-5 py-2.5 font-silk text-base font-semibold text-white bg-[#E52222] border border-[#B81616] rounded-none hover:bg-[#0A0A0A] hover:border-[#0A0A0A] disabled:opacity-60 transition-colors cursor-pointer"
                >
                  {isSubmitting ? 'Subscribing...' : 'Subscribe'}
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
