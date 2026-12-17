'use client';

import type { CookiePreferences } from '@/types/news';
import { loadCookiePreferences } from '@/utils/cookieConsent';

const VISITOR_TOKEN_KEY = 'w360_visitor_token_v1';

export function getOrCreateVisitorToken(): string {
  if (typeof window === 'undefined') return '';
  try {
    const existing = window.localStorage.getItem(VISITOR_TOKEN_KEY);
    if (existing && existing.length >= 8) return existing;
    const generated =
      typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
        ? `v360_${crypto.randomUUID().replace(/-/g, '')}`
        : `v360_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 12)}`;
    window.localStorage.setItem(VISITOR_TOKEN_KEY, generated);
    return generated;
  } catch {
    return '';
  }
}

export async function syncConsentToBackend(prefs: CookiePreferences): Promise<void> {
  const visitor_token = getOrCreateVisitorToken();
  if (!visitor_token) return;
  try {
    await fetch('/api/consent', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        visitor_token,
        analytics: Boolean(prefs.analytics),
        personalization: Boolean(prefs.personalization),
      }),
    });
  } catch {
    // Never disrupt UX on background consent sync failure
  }
}

export function trackAnalyticsEvent(payload: {
  event_type: 'PAGE_VIEW' | 'ARTICLE_READ';
  page_path: string;
  page_title?: string;
  article_slug?: string;
  time_spent_seconds?: number;
  max_scroll_percent?: number;
}): void {
  if (typeof window === 'undefined') return;
  const prefs = loadCookiePreferences();
  if (!prefs.analytics) return;

  const visitor_token = getOrCreateVisitorToken();
  if (!visitor_token) return;

  const body = JSON.stringify({
    visitor_token,
    referrer: document.referrer || '',
    ...payload,
  });

  try {
    if (typeof navigator !== 'undefined' && typeof navigator.sendBeacon === 'function') {
      const blob = new Blob([body], { type: 'application/json' });
      navigator.sendBeacon('/api/analytics', blob);
      return;
    }
    void fetch('/api/analytics', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body,
      keepalive: true,
    });
  } catch {
    // Ignore transport errors
  }
}
