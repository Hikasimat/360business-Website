# 360 Business — Global News & Editorial Platform

Built with **Next.js (App Router)**, **React 19**, **TypeScript**, and **Tailwind CSS v4**, configured for deployment on **Cloudflare Workers** via `@opennextjs/cloudflare`.

## Local Development

```bash
npm install
npm run dev
```

Open `http://localhost:3000`.

## Scripts

- `npm run dev` — Start the Next.js development server
- `npm run build` — Create a production Next.js build
- `npm run lint` — Type-check with `tsc --noEmit`
- `npm test` — Run unit tests (`newsFilter` & `cookieConsent`)
- `npm run preview` — Build and preview locally in Cloudflare Workers runtime (`opennextjs-cloudflare`)
- `npm run deploy` — Build and deploy to Cloudflare Workers (`wrangler`)

## External Service APIs & Secrets

1. Copy `.env.example` to `.env.local` for Next.js dev (and `.dev.vars` for local Cloudflare preview).
2. Keep API keys server-only (do **not** prefix with `NEXT_PUBLIC_`). Use `fetchExternalApi` in `src/lib/externalApi.ts` from Server Components or Route Handlers (`src/app/api/*`).
3. For production on Cloudflare Workers, set secrets via Wrangler:

```bash
npx wrangler secret put EXTERNAL_API_KEY
```

## Deploying to Cloudflare Workers

```bash
npx wrangler login
npm run deploy
```
