import test from 'node:test';
import assert from 'node:assert/strict';
import {
  DEFAULT_COOKIE_PREFERENCES,
  createAcceptedAllPreferences,
  createEssentialOnlyPreferences,
  parseCookiePreferences,
} from './cookieConsent';

test('parseCookiePreferences returns defaults on null or invalid JSON', () => {
  assert.deepEqual(parseCookiePreferences(null), DEFAULT_COOKIE_PREFERENCES);
  assert.deepEqual(parseCookiePreferences('not-valid-json'), DEFAULT_COOKIE_PREFERENCES);
});

test('createAcceptedAllPreferences enables analytics and personalization with timestamp', () => {
  const ts = '2026-12-16T10:00:00.000Z';
  const prefs = createAcceptedAllPreferences(ts);
  assert.equal(prefs.essential, true);
  assert.equal(prefs.analytics, true);
  assert.equal(prefs.personalization, true);
  assert.equal(prefs.decidedAt, ts);
});

test('createEssentialOnlyPreferences disables optional cookies while keeping essential true', () => {
  const ts = '2026-12-16T10:05:00.000Z';
  const prefs = createEssentialOnlyPreferences(ts);
  assert.equal(prefs.essential, true);
  assert.equal(prefs.analytics, false);
  assert.equal(prefs.personalization, false);
  assert.equal(prefs.decidedAt, ts);
});

test('parseCookiePreferences round-trips valid serialized JSON and always forces essential true', () => {
  const raw = JSON.stringify({
    essential: false,
    analytics: true,
    personalization: false,
    decidedAt: '2026-12-16T10:10:00.000Z',
  });
  const parsed = parseCookiePreferences(raw);
  assert.equal(parsed.essential, true);
  assert.equal(parsed.analytics, true);
  assert.equal(parsed.personalization, false);
  assert.equal(parsed.decidedAt, '2026-12-16T10:10:00.000Z');
});
