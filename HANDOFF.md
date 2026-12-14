# HANDOFF — Anomaly Ledger v0.1.0-scaffold

## REFRESH 2026-12-14 (Dean: refresh + KB sync + Claude recommendation review)
- Architecture ruling (Dean, 2026-12-12; Brain claim DEC-ANOMALY-001): Anomaly Ledger is NOT part of the main MusicForge architecture — separate lane, finish the deploy, then park it (no features, no build time) until it earns attention. Connection to the main line is method only (hash everything; repetition ≠ corroboration).
- Verified 2026-12-14: repo main a9bc30d, unchanged since 2026-12-12; scheduled workflows green (no-ops without secrets); pythia anomaly_ledger schema serving (REST 200).
- Netlify deploy STILL not done and now confirmed un-created: anomaly-ledger.netlify.app returns Netlify "site not found". The 2026-12-12 retry stalled at the Google password step (Dean was to take over the live tab and hand back) and the browser window closed before completion. Retry still needs Dean present at the sign-in step, or a Netlify PAT via secure entry.
- Open design item (Dean, 2026-12-13): no login / no lead capture anywhere. Recommendation on file, Dean's pick pending: keep public read open (evidence credibility), add brief-subscription email capture on top; reviewer auth later via Supabase Auth.

## REFRESH 2026-12-12
- Verified live: repo main at 5c04d2c; pythia anomaly_ledger schema still serving (REST read returns the 3 seed documents); scheduled GitHub workflows (briefs, discovery) running green (no-op without provider/DB secrets in Actions).
- ONLY OPEN ITEM: Netlify deploy. Blocked 2026-12-01 at sign-in: saved GitHub login rejected by GitHub; Google 2-step security-code session expired before Dean completed it. Retry needs Dean present to enter the Google security code promptly (Gmail/Google app → profile → Manage Google Account → Security → Security code), or a Netlify PAT via secure entry.
- REPOS.md corrected 2026-12-12 (it still said dashboard steps were pending; they completed 2026-12-01).

## HOSTED DATABASE LIVE (2026-12-01, Dean: "handle all of it")
- pythia project (xkaqvepajlcmsiaqzujn): schema anomaly_ledger created, exposed via Data API (4 of 4 schemas exposed), tables+RLS+seed applied via SQL Editor (supabase/anomaly_ledger_apply.sql). Verified: sources=17, documents=3; RLS enabled on Source/Document/Claim/Brief; grants refreshed after DDL.
- App gained a PostgREST public-read path (anon key + Accept-Profile header) so the hosted site serves live data without the DB password. Ingestion writes still need DATABASE_URL (pythia DB password) — not yet wired.

## Live provider proof + pythia schema packet (2026-12-01, Claude-sequence, Dean-approved)
- LIVE PROVIDERS (via Muse's connector routes, keys never extracted): Exa search HTTP 200 — top result the real AARO FY24 Consolidated Annual Report on UAP (media.defense.gov PDF, author OSD); TinyFish search HTTP 200 — found the FY25 AARO report on aaro.mil; Firecrawl scrape of aaro.mil returned clean main content.
- ROUND-TRIP PROVEN: the real Exa FY24 record (7,498 chars of report highlights) was fed through the app's own persistDocuments into a real Postgres: inserted=1, repeat=unchanged, changed content=updated, DB row verified with 2 DocumentVersions.
- PYTHIA SCHEMA PACKET READY: supabase/anomaly_ledger_bootstrap.sql (schema + service_role grants + anon/authenticated SELECT + default privileges) and docs/PYTHIA_SCHEMA_DEPLOY.md (Dean's 2 dashboard steps, env shapes with connection_limit=3 co-tenancy cap, migrate/RLS/seed commands, verification queries, rollback). Remaining: Dean's dashboard steps, then migrate/seed, then Netlify.

## Postgres wire-up (2026-12-01, Dean "Go")
- Pages and APIs now read Postgres via Prisma (`src/lib/records.ts`): home, search, timeline, briefs, /api/search, /api/briefs, /api/health — all force-dynamic, DB-first with synthetic fallback when no database is configured/reachable (fallback is labelled in the UI and API `source` field).
- Ingestion persists: `persistDocuments` upserts by canonicalUrl; a changed contentHash writes a new DocumentVersion (proven: insert=1, repeat=unchanged, changed=updated).
- Seed now writes Sources AND synthetic Documents.
- END-TO-END PROOF (local, 2026-12-01): real Postgres (PGlite over the wire protocol on this VM — no local pg/docker and hosted Supabase is at its Free 2-active ceiling) → `prisma migrate deploy` applied → seed wrote 17 sources + 3 documents → production server returned `records: "database"` from /api/health, `source: "database"` from /api/search and /api/briefs, and "Postgres (live)" on the home page. Note: PGlite is single-session, so its test URL needed `pgbouncer=true&connection_limit=1` (the same setting Supabase's transaction pooler requires); a normal multi-connection Postgres does not.
- STILL OPEN for hosted production: a Supabase project for Anomaly Ledger (Free ceiling: musicforge-rights-protocol + pythia are the 2 active projects — creating a third needs pausing one, a dedicated schema in an existing project, or Pro), Netlify deploy, and live provider keys.

## Claude review adoption (2026-12-01, Dean-approved)
Claude (sonnet-4-6) returned NO-GO on "production-ready"; Dean adopted fixes 2-5 + relabel:
- (2) Corroboration fixed: dedupe by contentHash, one unit per publisher, shared wireSource counts once; regression tests for wire copy (50 outlets = 1 unit), same-publisher corrections, and shared wire source.
- (3) GET /api/ingest now requires the INGEST_SECRET header when configured, same as POST.
- (4) Playwright is in the CI gate.
- (5) Evidence-tier / claim-status implementation state documented in README.
- Relabelled: package version 0.1.0, status "scaffold" — production-ready requires Postgres wire-up + Supabase provisioning + deploy (below).

## Completed
- Next.js 14 App Router, strict TypeScript, Tailwind, ESLint/Prettier clean, production build passes (13 routes).
- Prisma schema (valid) + SQL migration + Supabase RLS (`supabase/rls.sql`): public read, no public writes; service role is server-only.
- Evidence engine: 5 tiers, 9 claim statuses, SHA-256 content/file hashing, URL normalization, dedup, version diff, and `independentCorroboration` (repetition ≠ corroboration).
- Providers behind a common tested interface: Firecrawl, Exa, TinyFish (`src/lib/providers/`) — enable/disable via env keys, clear error when unconfigured, never fabricate results.
- Source registry: 17 sources (NARA RG 615, AARO, NASA, ODNI, DoD, Congress, Federal Register, FBI Vault, CIA FOIA, NSA, IGs, GAO, FAA/NTSB, academic, international archives, GDELT, RSS).
- Working live adapters (3): Federal Register API (verified live 2026-12-01: 37 documents match "unidentified anomalous phenomena", incl. an AARO notice), NASA RSS (verified live: RSS XML returned), GDELT API (adapter unit-tested on the real API shape; the live GDELT call returned empty within a 15s curl window on this VM — re-check in production).
- UI/API: home with labelled records, /search, /timeline (jurisdiction explorer, list-based), /sources, /briefs (Daily Signal Brief + Weekly Evidence Review), /review queue, /api/search, /api/briefs, /api/health, /api/ingest (secret-gated POST, 20s per-adapter timeout, per-source error collection).
- Seed: synthetic only, marked [SYNTHETIC] (`npm run db:seed`, dry-run verified: 17 sources, 3 documents).
- GitHub Actions: CI (typecheck/lint/test/build), scheduled ingest, briefs, security (audit + gitleaks), link check — with concurrency, timeouts, secrets via GitHub secrets.
- Netlify: `netlify.toml` valid (build `npm run build`, publish `.next`, @netlify/plugin-nextjs).
- Tests: Vitest 12/12 pass (evidence, hash/dedup/diff, providers, adapters). Playwright e2e specs written (`tests/e2e/home.spec.ts`) — not run in this environment (browser download not attempted); run `npm run test:e2e` in CI/local with a dev server.
- No secrets committed (scan clean; only `.env.example` placeholders).

## Required environment variables
DATABASE_URL, DIRECT_URL, NEXT_PUBLIC_SUPABASE_URL, NEXT_PUBLIC_SUPABASE_ANON_KEY, SUPABASE_SERVICE_ROLE_KEY (server-only), FIRECRAWL_API_KEY, EXA_API_KEY, TINYFISH_API_KEY, NEXT_PUBLIC_APP_URL, INGEST_SECRET (optional, gates POST /api/ingest), INGEST_USER_AGENT. See `.env.example`.

## Known limitations
- No live Supabase project was provisioned in this build session: migrations/seed were validated and dry-run, not applied to a hosted database. Auth is wired via Supabase clients + RLS; reviewer sign-in UI is the next increment.
- Node `fetch` from this build VM hangs intermittently on some hosts (documented VM egress quirk); ingestion has a 20s per-adapter timeout and collects errors instead of hanging. In production (Netlify/GitHub Actions) the same adapters run without that proxy.
- Extraction (claim/person/org/event) is schema + graph-model ready; automated NLP extraction is not in v1 — claims enter via the review queue.
- Geographic explorer is jurisdiction-grouped list, not a map, in v1.
- Firecrawl/Exa/TinyFish live calls require Dean's keys set as env/secrets; in this repo they execute through the tested provider interfaces (mocked-fetch unit tests + registry health at /api/health). Dean's existing connector keys are NOT copied into this repo.

## Exact next production step
1. Create a Supabase project, set the env vars above in Netlify + GitHub secrets, then:
   `npx prisma migrate deploy && psql "$DATABASE_URL" -f supabase/rls.sql && SEED_DRY_RUN=0 npm run db:seed`
2. Import this repo in Netlify (netlify.toml is ready) and trigger the first deploy.
3. Run `npm run ingest` from GitHub Actions (workflow_dispatch: Scheduled discovery & monitoring) to populate real records.
