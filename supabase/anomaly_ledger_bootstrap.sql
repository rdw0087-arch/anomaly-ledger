-- Anomaly Ledger — dedicated-schema bootstrap for the pythia Supabase project (ref xkaqvepajlcmsiaqzujn)
-- Run ONCE in the Supabase SQL Editor (or via Management API) BEFORE `prisma migrate deploy`.
-- Pattern follows the Pythia deploy lessons (2026-11-30): a custom schema needs BOTH
-- explicit service_role grants AND the schema added to Exposed schemas (dashboard step, see docs/PYTHIA_SCHEMA_DEPLOY.md).

create schema if not exists anomaly_ledger;

-- Roles: service_role (server/admin writes via Prisma) gets full access;
-- anon/authenticated get SELECT only (public read), and RLS policies in supabase/rls.sql still apply per table.
grant usage on schema anomaly_ledger to anon, authenticated, service_role;
grant all on all tables in schema anomaly_ledger to service_role;
grant select on all tables in schema anomaly_ledger to anon, authenticated;
grant all on all sequences in schema anomaly_ledger to service_role;
alter default privileges in schema anomaly_ledger grant all on tables to service_role;
alter default privileges in schema anomaly_ledger grant select on tables to anon, authenticated;
alter default privileges in schema anomaly_ledger grant all on sequences to service_role;

-- NOTE: run the grants again AFTER `prisma migrate deploy` if any table was created after this bootstrap
-- (default privileges above should cover new tables created by the migration role; verify with the queries in the runbook).
