# Anomaly Ledger

Evidence-first global intelligence platform for government UAP/UFO records, declassified files, official reports, hearings, legislation, testimony, whistleblower claims, scientific research, and credible journalism — with corrections, contradictions, and source changes surfaced, never buried.

**Labels, always:** documented facts · official statements · testimony · allegations · analysis · speculation · machine inferences are kept separate, with evidence tiers and claim statuses on every record.

## Quick start
```bash
cp .env.example .env.local   # fill in Supabase + provider keys (server-only secrets stay server-only)
npm ci
npx prisma generate
npx prisma migrate deploy    # against your Supabase Postgres
npm run db:seed              # synthetic seed, clearly marked [SYNTHETIC]
npm run dev                  # http://localhost:3000
npm test && npm run build
npm run ingest               # live: Federal Register + GDELT + NASA RSS
```

## Stack
Next.js 14 App Router · Strict TypeScript · Supabase (Postgres, Auth, RLS) · Prisma (server/admin; browser via Supabase client) · Tailwind · Netlify · GitHub Actions · Zod · Vitest · Playwright · ESLint · Prettier · MIT

## Providers
Firecrawl (crawl/scrape/monitor), Exa (semantic search/contents), TinyFish (browser-value search/fetch) — adapters in `src/lib/providers/`, each independently enable/disable/test via env keys. No paywall/robots/rate-limit bypass; no private data.

## Docs
docs/ARCHITECTURE.md · DATA_MODEL.md · SECURITY.md · METHODOLOGY.md · EDITORIAL_POLICY.md · OPERATIONS.md · DEPLOYMENT.md · SOURCE_REGISTRY.md · HANDOFF.md

## License
MIT
