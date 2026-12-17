import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { ExternalApiError, fetchExternalApi } from '@/lib/externalApi';

const unsubscribeSchema = z.object({
  email: z.string().trim().email('Please enter a valid email address.'),
});

export async function POST(request: NextRequest) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: 'Invalid JSON request body.' }, { status: 400 });
  }

  const parsed = unsubscribeSchema.safeParse(body);
  if (!parsed.success) {
    const firstIssue = parsed.error.issues[0]?.message ?? 'Invalid email address.';
    return NextResponse.json({ error: firstIssue }, { status: 400 });
  }

  if (process.env.EXTERNAL_API_BASE_URL && process.env.EXTERNAL_API_KEY) {
    try {
      const upstream = await fetchExternalApi<{
        unsubscribed: boolean;
        email: string;
        message?: string;
      }>('/unsubscribe/', {
        method: 'POST',
        body: { email: parsed.data.email },
      });
      return NextResponse.json(upstream, { status: 200 });
    } catch (error) {
      if (error instanceof ExternalApiError && error.status === 404) {
        return NextResponse.json(
          { error: 'No subscription found for this email address.' },
          { status: 404 }
        );
      }
      console.error('[api/unsubscribe] Failed to unsubscribe via Django backend:', error);
      return NextResponse.json(
        { error: 'Unable to unsubscribe right now. Please try again.' },
        { status: 502 }
      );
    }
  }

  return NextResponse.json(
    {
      unsubscribed: true,
      email: parsed.data.email,
      message: 'You have been unsubscribed from 360 Business article notifications.',
    },
    { status: 200 }
  );
}
