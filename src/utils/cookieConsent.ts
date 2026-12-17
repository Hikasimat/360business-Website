import type { CookiePreferences } from '../types/news';

export const COOKIE_STORAGE_KEY = 'plus_chronicle_cookie_preferences_v1';

export const DEFAULT_COOKIE_PREFERENCES: CookiePreferences = {
  essential: true,
  analytics: false,
  personalization: false,
  decidedAt: null,
};

export function createAcceptedAllPreferences(nowIso = new Date().toISOString()): CookiePreferences {
  return {
    essential: true,
    analytics: true,
    personalization: true,
    decidedAt: nowIso,
  };
}

export function createEssentialOnlyPreferences(nowIso = new Date().toISOString()): CookiePreferences {
  return {
    essential: true,
    analytics: false,
    personalization: false,
    decidedAt: nowIso,
  };
}

export function parseCookiePreferences(raw: string | null): CookiePreferences {
  if (!raw) return DEFAULT_COOKIE_PREFERENCES;
  try {
    const parsed = JSON.parse(raw) as Partial<CookiePreferences>;
    return {
      essential: true,
      analytics: Boolean(parsed.analytics),
      personalization: Boolean(parsed.personalization),
      decidedAt: typeof parsed.decidedAt === 'string' ? parsed.decidedAt : null,
    };
  } catch {
    return DEFAULT_COOKIE_PREFERENCES;
  }
}

export function loadCookiePreferences(): CookiePreferences {
  if (typeof window === 'undefined') return DEFAULT_COOKIE_PREFERENCES;
  try {
    return parseCookiePreferences(window.localStorage.getItem(COOKIE_STORAGE_KEY));
  } catch {
    return DEFAULT_COOKIE_PREFERENCES;
  }
}

export function saveCookiePreferences(prefs: CookiePreferences): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(COOKIE_STORAGE_KEY, JSON.stringify(prefs));
  } catch {
    // Gracefully ignore storage quota / privacy mode failures
  }
}
