-- Anomaly Ledger — full apply for the pythia project's anomaly_ledger schema.
-- Equivalent to: prisma migrate deploy + supabase/rls.sql + seed, applied via SQL Editor
-- (search_path pins every object to anomaly_ledger). Safe to re-run: DDL is the initial migration;
-- if tables already exist, run only the seed section.
set search_path to anomaly_ledger;


-- Initial migration (Supabase/Postgres). RLS is enabled in supabase/rls.sql
CREATE TYPE "EvidenceTier" AS ENUM ('PRIMARY_OFFICIAL_RECORD','DIRECT_STATEMENT_OR_TESTIMONY','CREDIBLE_SECONDARY_REPORTING','UNVERIFIED_PUBLIC_CLAIM','COMMENTARY_OR_SPECULATION');
CREATE TYPE "ClaimStatus" AS ENUM ('DOCUMENTED','CORROBORATED','PARTIALLY_CORROBORATED','CONTESTED','UNVERIFIED','REFUTED','RETRACTED','INCONCLUSIVE','SUPERSEDED');
CREATE TYPE "RecordKind" AS ENUM ('DOCUMENT','STATEMENT','TESTIMONY','CLAIM','REPORT','DATASET','ARTICLE','CORRECTION');
CREATE TABLE "Source" ("id" TEXT NOT NULL,"slug" TEXT NOT NULL,"name" TEXT NOT NULL,"publisher" TEXT NOT NULL,"baseUrl" TEXT NOT NULL,"jurisdiction" TEXT NOT NULL DEFAULT 'US',"language" TEXT NOT NULL DEFAULT 'en',"tier" "EvidenceTier" NOT NULL,"adapter" TEXT NOT NULL,"enabled" BOOLEAN NOT NULL DEFAULT true,"reliability" DOUBLE PRECISION NOT NULL DEFAULT 0.5,"healthStatus" TEXT NOT NULL DEFAULT 'unknown',"lastCheckedAt" TIMESTAMP(3),"createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,"updatedAt" TIMESTAMP(3) NOT NULL, CONSTRAINT "Source_pkey" PRIMARY KEY ("id"));
CREATE UNIQUE INDEX "Source_slug_key" ON "Source"("slug");
CREATE TABLE "Document" ("id" TEXT NOT NULL,"canonicalUrl" TEXT NOT NULL,"title" TEXT NOT NULL,"publisher" TEXT NOT NULL,"publishedAt" TIMESTAMP(3),"retrievedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,"language" TEXT NOT NULL DEFAULT 'en',"jurisdiction" TEXT NOT NULL DEFAULT 'US',"tier" "EvidenceTier" NOT NULL,"kind" "RecordKind" NOT NULL DEFAULT 'DOCUMENT',"contentHash" TEXT NOT NULL,"fileHash" TEXT,"citationLocator" TEXT,"parserVersion" TEXT NOT NULL DEFAULT '1.0.0',"content" TEXT,"summary" TEXT,"sourceId" TEXT,"createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,"updatedAt" TIMESTAMP(3) NOT NULL, CONSTRAINT "Document_pkey" PRIMARY KEY ("id"));
CREATE UNIQUE INDEX "Document_canonicalUrl_key" ON "Document"("canonicalUrl");
CREATE INDEX "Document_contentHash_idx" ON "Document"("contentHash");
CREATE TABLE "DocumentVersion" ("id" TEXT NOT NULL,"documentId" TEXT NOT NULL,"version" INTEGER NOT NULL,"contentHash" TEXT NOT NULL,"content" TEXT,"changeSummary" TEXT,"retrievedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP, CONSTRAINT "DocumentVersion_pkey" PRIMARY KEY ("id"));
CREATE UNIQUE INDEX "DocumentVersion_documentId_version_key" ON "DocumentVersion"("documentId","version");
CREATE TABLE "Claim" ("id" TEXT NOT NULL,"text" TEXT NOT NULL,"status" "ClaimStatus" NOT NULL DEFAULT 'UNVERIFIED',"documentId" TEXT,"createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,"updatedAt" TIMESTAMP(3) NOT NULL, CONSTRAINT "Claim_pkey" PRIMARY KEY ("id"));
CREATE TABLE "Person" ("id" TEXT NOT NULL,"name" TEXT NOT NULL,"role" TEXT,"bio" TEXT, CONSTRAINT "Person_pkey" PRIMARY KEY ("id"));
CREATE TABLE "Organization" ("id" TEXT NOT NULL,"name" TEXT NOT NULL,"kind" TEXT, CONSTRAINT "Organization_pkey" PRIMARY KEY ("id"));
CREATE TABLE "Event" ("id" TEXT NOT NULL,"title" TEXT NOT NULL,"occurredAt" TIMESTAMP(3),"location" TEXT,"summary" TEXT, CONSTRAINT "Event_pkey" PRIMARY KEY ("id"));
CREATE TABLE "EvidenceEdge" ("id" TEXT NOT NULL,"relation" TEXT NOT NULL,"fromClaimId" TEXT NOT NULL,"toClaimId" TEXT NOT NULL,"note" TEXT, CONSTRAINT "EvidenceEdge_pkey" PRIMARY KEY ("id"));
CREATE TABLE "ReviewItem" ("id" TEXT NOT NULL,"documentId" TEXT,"reason" TEXT NOT NULL,"status" TEXT NOT NULL DEFAULT 'pending',"createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP, CONSTRAINT "ReviewItem_pkey" PRIMARY KEY ("id"));
CREATE TABLE "AuditLog" ("id" TEXT NOT NULL,"actor" TEXT,"action" TEXT NOT NULL,"entity" TEXT NOT NULL,"entityId" TEXT,"detail" JSONB,"createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP, CONSTRAINT "AuditLog_pkey" PRIMARY KEY ("id"));
CREATE TABLE "SavedSearch" ("id" TEXT NOT NULL,"userId" TEXT NOT NULL,"query" TEXT NOT NULL,"createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP, CONSTRAINT "SavedSearch_pkey" PRIMARY KEY ("id"));
CREATE TABLE "Brief" ("id" TEXT NOT NULL,"kind" TEXT NOT NULL,"title" TEXT NOT NULL,"body" TEXT NOT NULL,"generatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP, CONSTRAINT "Brief_pkey" PRIMARY KEY ("id"));
ALTER TABLE "Document" ADD CONSTRAINT "Document_sourceId_fkey" FOREIGN KEY ("sourceId") REFERENCES "Source"("id") ON DELETE SET NULL ON UPDATE CASCADE;
ALTER TABLE "DocumentVersion" ADD CONSTRAINT "DocumentVersion_documentId_fkey" FOREIGN KEY ("documentId") REFERENCES "Document"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "Claim" ADD CONSTRAINT "Claim_documentId_fkey" FOREIGN KEY ("documentId") REFERENCES "Document"("id") ON DELETE SET NULL ON UPDATE CASCADE;
ALTER TABLE "EvidenceEdge" ADD CONSTRAINT "EvidenceEdge_from_fkey" FOREIGN KEY ("fromClaimId") REFERENCES "Claim"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "EvidenceEdge" ADD CONSTRAINT "EvidenceEdge_to_fkey" FOREIGN KEY ("toClaimId") REFERENCES "Claim"("id") ON DELETE CASCADE ON UPDATE CASCADE;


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


-- Seed (synthetic documents clearly marked [SYNTHETIC])
insert into "Source" (id, slug, name, publisher, "baseUrl", jurisdiction, tier, adapter, "updatedAt") values ('seed-nara-rg615', 'nara-rg615', 'National Archives UAP Record Group 615', 'National Archives', 'https://www.archives.gov/research/catalog', 'US', 'PRIMARY_OFFICIAL_RECORD', 'manual', now()) on conflict (slug) do nothing;
insert into "Source" (id, slug, name, publisher, "baseUrl", jurisdiction, tier, adapter, "updatedAt") values ('seed-aaro', 'aaro', 'AARO', 'All-domain Anomaly Resolution Office', 'https://www.aaro.mil/', 'US', 'PRIMARY_OFFICIAL_RECORD', 'firecrawl', now()) on conflict (slug) do nothing;
insert into "Source" (id, slug, name, publisher, "baseUrl", jurisdiction, tier, adapter, "updatedAt") values ('seed-nasa', 'nasa', 'NASA UAP', 'NASA', 'https://www.nasa.gov/', 'US', 'PRIMARY_OFFICIAL_RECORD', 'nasa-rss', now()) on conflict (slug) do nothing;
insert into "Source" (id, slug, name, publisher, "baseUrl", jurisdiction, tier, adapter, "updatedAt") values ('seed-odni', 'odni', 'ODNI', 'Office of the Director of National Intelligence', 'https://www.dni.gov/', 'US', 'PRIMARY_OFFICIAL_RECORD', 'firecrawl', now()) on conflict (slug) do nothing;
insert into "Source" (id, slug, name, publisher, "baseUrl", jurisdiction, tier, adapter, "updatedAt") values ('seed-dod', 'dod', 'Department of Defense', 'U.S. Department of Defense', 'https://www.defense.gov/', 'US', 'PRIMARY_OFFICIAL_RECORD', 'firecrawl', now()) on conflict (slug) do nothing;
insert into "Source" (id, slug, name, publisher, "baseUrl", jurisdiction, tier, adapter, "updatedAt") values ('seed-congress', 'congress', 'Congress.gov & Committees', 'U.S. Congress', 'https://www.congress.gov/', 'US', 'PRIMARY_OFFICIAL_RECORD', 'exa', now()) on conflict (slug) do nothing;
insert into "Source" (id, slug, name, publisher, "baseUrl", jurisdiction, tier, adapter, "updatedAt") values ('seed-federal-register', 'federal-register', 'Federal Register', 'Federal Register', 'https://www.federalregister.gov/', 'US', 'PRIMARY_OFFICIAL_RECORD', 'federal-register', now()) on conflict (slug) do nothing;
insert into "Source" (id, slug, name, publisher, "baseUrl", jurisdiction, tier, adapter, "updatedAt") values ('seed-fbi-vault', 'fbi-vault', 'FBI Vault', 'FBI', 'https://vault.fbi.gov/', 'US', 'PRIMARY_OFFICIAL_RECORD', 'tinyfish', now()) on conflict (slug) do nothing;
insert into "Source" (id, slug, name, publisher, "baseUrl", jurisdiction, tier, adapter, "updatedAt") values ('seed-cia-foia', 'cia-foia', 'CIA FOIA Reading Room', 'CIA', 'https://www.cia.gov/readingroom/', 'US', 'PRIMARY_OFFICIAL_RECORD', 'tinyfish', now()) on conflict (slug) do nothing;
insert into "Source" (id, slug, name, publisher, "baseUrl", jurisdiction, tier, adapter, "updatedAt") values ('seed-nsa-declassified', 'nsa-declassified', 'NSA Declassified', 'NSA', 'https://www.nsa.gov/', 'US', 'PRIMARY_OFFICIAL_RECORD', 'firecrawl', now()) on conflict (slug) do nothing;
insert into "Source" (id, slug, name, publisher, "baseUrl", jurisdiction, tier, adapter, "updatedAt") values ('seed-inspectors-general', 'inspectors-general', 'Inspectors General', 'OIGs', 'https://www.ignet.gov/', 'US', 'PRIMARY_OFFICIAL_RECORD', 'exa', now()) on conflict (slug) do nothing;
insert into "Source" (id, slug, name, publisher, "baseUrl", jurisdiction, tier, adapter, "updatedAt") values ('seed-gao', 'gao', 'GAO', 'Government Accountability Office', 'https://www.gao.gov/', 'US', 'PRIMARY_OFFICIAL_RECORD', 'exa', now()) on conflict (slug) do nothing;
insert into "Source" (id, slug, name, publisher, "baseUrl", jurisdiction, tier, adapter, "updatedAt") values ('seed-faa-ntsb', 'faa-ntsb', 'FAA & NTSB', 'FAA / NTSB', 'https://www.ntsb.gov/', 'US', 'PRIMARY_OFFICIAL_RECORD', 'firecrawl', now()) on conflict (slug) do nothing;
insert into "Source" (id, slug, name, publisher, "baseUrl", jurisdiction, tier, adapter, "updatedAt") values ('seed-academic', 'academic', 'Academic repositories', 'Universities / arXiv', 'https://arxiv.org/', 'INTL', 'CREDIBLE_SECONDARY_REPORTING', 'exa', now()) on conflict (slug) do nothing;
insert into "Source" (id, slug, name, publisher, "baseUrl", jurisdiction, tier, adapter, "updatedAt") values ('seed-intl-archives', 'intl-archives', 'International government archives', 'International governments', 'https://www.gov.uk/', 'INTL', 'PRIMARY_OFFICIAL_RECORD', 'exa', now()) on conflict (slug) do nothing;
insert into "Source" (id, slug, name, publisher, "baseUrl", jurisdiction, tier, adapter, "updatedAt") values ('seed-gdelt', 'gdelt', 'GDELT', 'GDELT Project', 'https://www.gdeltproject.org/', 'INTL', 'CREDIBLE_SECONDARY_REPORTING', 'gdelt', now()) on conflict (slug) do nothing;
insert into "Source" (id, slug, name, publisher, "baseUrl", jurisdiction, tier, adapter, "updatedAt") values ('seed-publisher-rss', 'publisher-rss', 'Publisher RSS feeds', 'Multiple publishers', 'https://example.com/rss', 'INTL', 'CREDIBLE_SECONDARY_REPORTING', 'rss', now()) on conflict (slug) do nothing;
insert into "Document" (id, "canonicalUrl", title, publisher, "publishedAt", tier, "contentHash", "citationLocator", summary, "updatedAt") values ('seed-doc-1', 'https://www.aaro.mil/', '[SYNTHETIC] Example AARO public report listing', 'AARO (example seed)', '2024-03-08', 'PRIMARY_OFFICIAL_RECORD', 'aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa', 'seed:syn-1', 'Synthetic seed record pointing at the real AARO homepage. Replace with ingested records; do not cite as evidence.', now()) on conflict ("canonicalUrl") do nothing;
insert into "Document" (id, "canonicalUrl", title, publisher, "publishedAt", tier, "contentHash", "citationLocator", summary, "updatedAt") values ('seed-doc-2', 'https://www.congress.gov/', '[SYNTHETIC] Example congressional hearing record', 'Congress.gov (example seed)', '2023-07-26', 'DIRECT_STATEMENT_OR_TESTIMONY', 'bbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbb', 'seed:syn-2', 'Synthetic seed for testimony tracking UI. Testimony is a claim by a witness, not a verified fact.', now()) on conflict ("canonicalUrl") do nothing;
insert into "Document" (id, "canonicalUrl", title, publisher, "publishedAt", tier, "contentHash", "citationLocator", summary, "updatedAt") values ('seed-doc-3', 'https://example.com/anomaly-ledger-seed', '[SYNTHETIC] Contested claim example', 'Example News (seed)', '2024-01-15', 'CREDIBLE_SECONDARY_REPORTING', 'cccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccc', 'seed:syn-3', 'Synthetic example showing a contested claim with contradictory evidence surfaced alongside it.', now()) on conflict ("canonicalUrl") do nothing;

-- Verification (expect: sources 17, documents >= 3)
select (select count(*) from "Source") as sources, (select count(*) from "Document") as documents;
