# Deploy Runbook — Anomaly Ledger schema inside the pythia project

Decision (2026-12-01): Claude review + Dean approval — Option A, dedicated schema `anomaly_ledger`
in the **pythia** project (ref `xkaqvepajlcmsiaqzujn`). NOT musicforge-rights-protocol (production blast radius).

## Co-tenancy mitigations (Claude's named risk)
- Anomaly Ledger is scheduled, low-write: ingestion workflow concurrency is 1 (GitHub Actions `concurrency` group).
- Cap Prisma connections in every Anomaly Ledger env: append `&connection_limit=3` to DATABASE_URL.
- Never run bulk re-ingestion while Pythia is serving an event; briefs/ingest run on the existing cron windows.

## Steps
1. **Bootstrap (Dean, dashboard — 2 min):** Supabase → pythia project → SQL Editor → run `supabase/anomaly_ledger_bootstrap.sql`.
2. **Expose schema (Dean, dashboard — 1 min):** Project Settings → Data API → Exposed schemas → add `anomaly_ledger`. (Pythia lesson: without this, PostgREST/edge access 500s even with correct grants.)
3. **Env (from the pythia project's Connect panel; values never in chat or git):**
   - `DATABASE_URL` = transaction pooler (port 6543) + `?schema=anomaly_ledger&pgbouncer=true&connection_limit=3`
   - `DIRECT_URL` = direct connection (port 5432) + `?schema=anomaly_ledger`
   - `NEXT_PUBLIC_SUPABASE_URL` = `https://xkaqvepajlcmsiaqzujn.supabase.co`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY` / `SUPABASE_SERVICE_ROLE_KEY` = pythia project keys (server-only for the service role).
4. **Migrate + RLS + seed (terminal):**
   ```bash
   npx prisma migrate deploy
   # Apply RLS inside the schema: re-run supabase/rls.sql with search_path set to anomaly_ledger
   psql "$DIRECT_URL" -c "set search_path to anomaly_ledger; \i supabase/rls.sql"
   SEED_DRY_RUN=0 npm run db:seed
   ```
5. **Verify:**
   ```sql
   select count(*) from anomaly_ledger."Source";   -- expect 17
   select count(*) from anomaly_ledger."Document"; -- expect >= 3 (synthetic seed)
   select schemaname, tablename, rowsecurity from pg_tables where schemaname='anomaly_ledger'; -- rowsecurity = true
   ```
   Then set the same env in Netlify, deploy, and confirm `GET /api/health` returns `records: "database"`.
6. **Rollback:** `drop schema anomaly_ledger cascade;` removes everything Anomaly Ledger owns and touches nothing of Pythia's (destructive — Dean-only decision).

## Status
- [x] Bootstrap SQL + runbook prepared (this packet)
- [x] Live provider round-trip proven locally (Exa/Firecrawl/TinyFish live; real AARO FY24 record persisted with version history)
- [x] APPLIED LIVE 2026-12-01 (Dean: "handle all of it"): schema created + exposed (4 of 4 schemas) in pythia via dashboard; tables/RLS/seed applied via SQL Editor from supabase/anomaly_ledger_apply.sql — verified sources=17, documents=3, RLS on Source/Document/Claim/Brief; grants refreshed post-DDL. Public reads work via PostgREST with the anon key (Accept-Profile: anomaly_ledger); the app has a REST read path (src/lib/records.ts getDocumentsViaRest) so the public site needs no DB password. Prisma/DATABASE_URL remains the path for ingestion writes (needs the pythia DB password, set by Dean — not yet wired).
- [ ] Netlify deploy + health check
