'use client';

import { useEffect, useRef } from 'react';
import { trackAnalyticsEvent } from '@/lib/visitorClient';

interface ArticleAnalyticsBeaconProps {
  articleSlug: string;
  articleTitle: string;
}

/**
 * Tracks a PAGE_VIEW on mount and sends an ARTICLE_READ event with active reading
 * duration (seconds) and maximum scroll percentage when the reader leaves the page
 * — strictly ONLY if the visitor accepted analytics cookies.
 */
export function ArticleAnalyticsBeacon({
  articleSlug,
  articleTitle,
}: ArticleAnalyticsBeaconProps) {
  const startedAtRef = useRef<number>(Date.now());
  const maxScrollRef = useRef<number>(0);
  const flushedRef = useRef<boolean>(false);

  useEffect(() => {
    try {
      window.sessionStorage.setItem('wb360_landing_seen_v1', '1');
    } catch {
      // Ignore storage errors
    }
    startedAtRef.current = Date.now();
    maxScrollRef.current = 0;
    flushedRef.current = false;

    const pagePath = `/articles/${articleSlug}`;
    trackAnalyticsEvent({
      event_type: 'PAGE_VIEW',
      page_path: pagePath,
      page_title: articleTitle,
      article_slug: articleSlug,
    });

    const onScroll = () => {
      const doc = document.documentElement;
      const scrollable = doc.scrollHeight - window.innerHeight;
      if (scrollable > 0) {
        const pct = Math.min(100, Math.max(0, Math.round((window.scrollY / scrollable) * 100)));
        if (pct > maxScrollRef.current) maxScrollRef.current = pct;
      }
    };

    const flushRead = () => {
      if (flushedRef.current) return;
      const seconds = Math.round((Date.now() - startedAtRef.current) / 1000);
      if (seconds < 2) return;
      flushedRef.current = true;
      trackAnalyticsEvent({
        event_type: 'ARTICLE_READ',
        page_path: pagePath,
        page_title: articleTitle,
        article_slug: articleSlug,
        time_spent_seconds: seconds,
        max_scroll_percent: maxScrollRef.current,
      });
    };

    const onVisibilityChange = () => {
      if (document.visibilityState === 'hidden') flushRead();
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    document.addEventListener('visibilitychange', onVisibilityChange);
    window.addEventListener('pagehide', flushRead);

    return () => {
      flushRead();
      window.removeEventListener('scroll', onScroll);
      document.removeEventListener('visibilitychange', onVisibilityChange);
      window.removeEventListener('pagehide', flushRead);
    };
  }, [articleSlug, articleTitle]);

  return null;
}
