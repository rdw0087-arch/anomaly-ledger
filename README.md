# Anomaly Ledger

> **Status: v0.1.0-scaffold** (relabelled 2026-12-01 on Claude's review, adopted by Dean). The scaffold builds, tests, and passes CI; Pages now read Postgres (DB-first, synthetic fallback); it is **not** production-ready until a hosted Supabase project is provisioned and seeded and the app is deployed. See HANDOFF.md.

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

## Implementation state (evidence tiers & claim statuses)
- **Evidence tiers (5): implemented** — assigned at source-registry/adapter level; every record carries its tier. Per-document automated tier classification is not in this scaffold.
- **Claim statuses (9): schema-complete** — all 9 exist in the Prisma `ClaimStatus` enum. Four are auto-derived by `deriveStatus` (DOCUMENTED, CORROBORATED, CONTESTED, UNVERIFIED); five are human-reviewer states set in the review queue (PARTIALLY_CORROBORATED, REFUTED, RETRACTED, INCONCLUSIVE, SUPERSEDED).
- **Corroboration rule:** identical content counts once regardless of republication count, one publisher contributes at most one unit, and records sharing a declared wire/origin source count once. Near-duplicate (edited) copy detection is a known open gap.

## License
MIT
