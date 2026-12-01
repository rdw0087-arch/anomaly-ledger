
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
