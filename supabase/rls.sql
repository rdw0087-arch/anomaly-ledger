-- Row Level Security: public read of published records; writes require authenticated reviewer/admin via service role or policy.
alter table "Source" enable row level security;
alter table "Document" enable row level security;
alter table "Claim" enable row level security;
alter table "Brief" enable row level security;
create policy "public read sources" on "Source" for select using (true);
create policy "public read documents" on "Document" for select using (true);
create policy "public read claims" on "Claim" for select using (true);
create policy "public read briefs" on "Brief" for select using (true);
-- No public insert/update/delete policies: writes go through server/admin Prisma client with SUPABASE_SERVICE_ROLE_KEY (server-only).
