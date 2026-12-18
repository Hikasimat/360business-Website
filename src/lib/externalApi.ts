import 'server-only';

export interface ExternalApiRequestOptions {
  method?: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';
  body?: unknown;
  headers?: Record<string, string>;
  timeoutMs?: number;
  revalidateSeconds?: number;
}

export class ExternalApiError extends Error {
  readonly status: number;

  constructor(message: string, status: number) {
    super(message);
    this.name = 'ExternalApiError';
    this.status = status;
  }
}

/**
 * Server-only helper for calling external service APIs securely from Next.js
 * Server Components and Route Handlers on Cloudflare Workers.
 *
 * Keeps EXTERNAL_API_BASE_URL and EXTERNAL_API_KEY strictly on the server.
 */
export async function fetchExternalApi<T>(
  path: string,
  options: ExternalApiRequestOptions = {}
): Promise<T> {
  const baseUrl = process.env.EXTERNAL_API_BASE_URL;
  const apiKey = process.env.EXTERNAL_API_KEY;

  if (!baseUrl) {
    throw new ExternalApiError('EXTERNAL_API_BASE_URL is not configured.', 500);
  }

  const normalizedPath = path.startsWith('/') ? path : `/${path}`;
  const url = `${baseUrl.replace(/\/+$/, '')}${normalizedPath}`;
  const { method = 'GET', body, headers = {}, timeoutMs = 4500, revalidateSeconds } = options;

  const requestHeaders: Record<string, string> = {
    Accept: 'application/json',
    ...headers,
  };

  if (apiKey) {
    requestHeaders['X-Website-API-Key'] = apiKey;
    requestHeaders.Authorization = `Bearer ${apiKey}`;
  }

  if (body !== undefined) {
    requestHeaders['Content-Type'] = 'application/json';
  }

  const fetchInit: RequestInit & { next?: { revalidate: number } } = {
    method,
    headers: requestHeaders,
    body: body !== undefined ? JSON.stringify(body) : undefined,
    signal: AbortSignal.timeout(timeoutMs),
  };

  if (method === 'GET' && typeof revalidateSeconds === 'number') {
    fetchInit.next = { revalidate: revalidateSeconds };
  }

  const response = await fetch(url, fetchInit);

  if (!response.ok) {
    throw new ExternalApiError(
      `External API request failed with status ${response.status}.`,
      response.status
    );
  }

  return (await response.json()) as T;
}
