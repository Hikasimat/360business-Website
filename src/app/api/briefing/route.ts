import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { isValidCountryCode } from '@/data/countries';
import { fetchExternalApi } from '@/lib/externalApi';

const briefingSchema = z.object({
  email: z.string().trim().email('Please enter a valid email address.'),
  name: z.string().trim().max(150).optional().default(''),
  phone: z.string().trim().max(50).optional().default(''),
  company_name: z.string().trim().max(180).optional().default(''),
  edition: z
    .string()
    .trim()
    .refine(
      (value) => value === 'ALL' || isValidCountryCode(value),
      'Unsupported regional edition.'
    )
    .default('ALL'),
  consent_given: z.boolean().default(true),
  visitor_token: z.string().trim().max(120).optional().default(''),
  source_page: z.string().trim().max(500).optional().default('/'),
});

export async function POST(request: NextRequest) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: 'Invalid JSON request body.' }, { status: 400 });
  }

  const parsed = briefingSchema.safeParse(body);
  if (!parsed.success) {
    const firstIssue = parsed.error.issues[0]?.message ?? 'Invalid subscription details.';
    return NextResponse.json({ error: firstIssue }, { status: 400 });
  }

  if (!parsed.data.consent_given) {
    return NextResponse.json(
      { error: 'Please confirm your consent to receive news updates.' },
      { status: 400 }
    );
  }

  if (process.env.EXTERNAL_API_BASE_URL && process.env.EXTERNAL_API_KEY) {
    try {
      const upstream = await fetchExternalApi<{
        subscribed: boolean;
        email: string;
        edition: string;
        message?: string;
      }>('/subscribe/', {
        method: 'POST',
        body: parsed.data,
      });
      return NextResponse.json(upstream, { status: 201 });
    } catch (error) {
      console.error('[api/briefing] Failed to forward subscription to Django backend:', error);
      return NextResponse.json(
        { error: 'Unable to complete subscription right now. Please try again.' },
        { status: 502 }
      );
    }
  }

  return NextResponse.json(
    {
      subscribed: true,
      email: parsed.data.email,
      edition: parsed.data.edition,
    },
    { status: 201 }
  );
}
