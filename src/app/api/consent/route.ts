import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { fetchExternalApi } from '@/lib/externalApi';

const consentSchema = z.object({
  visitor_token: z.string().trim().min(6).max(120),
  analytics: z.boolean(),
  personalization: z.boolean(),
  marketing_consent: z.boolean().optional(),
  name: z.string().trim().max(150).optional(),
  email: z.string().trim().email().or(z.literal('')).optional(),
  phone: z.string().trim().max(50).optional(),
  company_name: z.string().trim().max(180).optional(),
  job_title: z.string().trim().max(150).optional(),
  country: z.string().trim().max(100).optional(),
});

export async function POST(request: NextRequest) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: 'Invalid JSON request body.' }, { status: 400 });
  }

  const parsed = consentSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: 'Invalid consent payload.' }, { status: 400 });
  }

  if (process.env.EXTERNAL_API_BASE_URL && process.env.EXTERNAL_API_KEY) {
    try {
      const upstream = await fetchExternalApi('/consent/', {
        method: 'POST',
        body: parsed.data,
      });
      return NextResponse.json(upstream);
    } catch (error) {
      console.error('[api/consent] Upstream sync failed:', error);
    }
  }

  return NextResponse.json({ recorded: true, ...parsed.data });
}
