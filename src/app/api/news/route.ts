import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { isValidCountryCode } from '@/data/countries';
import { fetchPublishedNews } from '@/lib/websiteApi';
import type { CountryCode, NewsCategory } from '@/types/news';

const querySchema = z.object({
  country: z
    .string()
    .trim()
    .refine((value) => isValidCountryCode(value), 'Unsupported country code.')
    .optional(),
  state: z.string().trim().max(120).optional(),
  city: z.string().trim().max(120).optional(),
  category: z.enum(['Industries', 'Technology', 'Economics']).optional(),
  q: z.string().trim().max(120).optional(),
});

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);

  const parsed = querySchema.safeParse({
    country: searchParams.get('country') ?? undefined,
    state: searchParams.get('state') ?? undefined,
    city: searchParams.get('city') ?? undefined,
    category: searchParams.get('category') ?? undefined,
    q: searchParams.get('q') ?? undefined,
  });

  if (!parsed.success) {
    return NextResponse.json(
      { error: 'Invalid query parameters.', details: parsed.error.flatten().fieldErrors },
      { status: 400 }
    );
  }

  const data = await fetchPublishedNews({
    country: (parsed.data.country ?? null) as CountryCode | null,
    state: parsed.data.state ?? '',
    city: parsed.data.city ?? '',
    category: (parsed.data.category ?? null) as NewsCategory | null,
    q: parsed.data.q ?? '',
  });

  return NextResponse.json(data, {
    headers: {
      'Cache-Control': 'public, s-maxage=60, stale-while-revalidate=300',
    },
  });
}
