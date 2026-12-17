import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { fetchExternalApi } from '@/lib/externalApi';

const analyticsSchema = z.object({
  visitor_token: z.string().trim().min(6).max(120),
  event_type: z.enum(['PAGE_VIEW', 'ARTICLE_READ']).default('PAGE_VIEW'),
  page_path: z.string().trim().min(1).max(500),
  page_title: z.string().trim().max(300).optional(),
  article_slug: z.string().trim().max(220).optional(),
  time_spent_seconds: z.number().int().min(0).max(14400).optional(),
  max_scroll_percent: z.number().int().min(0).max(100).optional(),
  referrer: z.string().trim().max(500).optional(),
});

export async function POST(request: NextRequest) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: 'Invalid JSON body.' }, { status: 400 });
  }

  const parsed = analyticsSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: 'Invalid analytics payload.' }, { status: 400 });
  }

  if (process.env.EXTERNAL_API_BASE_URL && process.env.EXTERNAL_API_KEY) {
    try {
      const upstream = await fetchExternalApi('/analytics/track/', {
        method: 'POST',
        body: parsed.data,
      });
      return NextResponse.json(upstream);
    } catch (error) {
      console.error('[api/analytics] Upstream tracking failed:', error);
    }
  }

  return NextResponse.json({ tracked: false, reason: 'backend_not_configured' });
}
