
import { prisma } from "./prisma";
import { syntheticDocs, type Doc } from "./data";
import type { ClaimStatus } from "./evidence";

export function dbConfigured(): boolean {
  const u = process.env.DATABASE_URL ?? "";
  return u.startsWith("postgresql://") && !u.includes("example") && !u.includes("password@localhost");
}

/** Public-read path via Supabase PostgREST (anon key, RLS public-read, schema anomaly_ledger).
 * Lets a hosted deployment serve live data with only NEXT_PUBLIC_* env vars — no DB password needed for reads. */
export async function getDocumentsViaRest(): Promise<Doc[] | null> {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL ?? process.env.SUPABASE_URL; const anon = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? process.env.SUPABASE_ANON_KEY;
  if (!url || !anon || url.includes("example.supabase.co") || anon.length < 20) return null;
  try {
    const res = await fetch(`${url}/rest/v1/Document?select=id,title,publisher,canonicalUrl,publishedAt,retrievedAt,language,jurisdiction,tier,contentHash,citationLocator,summary&order=publishedAt.desc&limit=200`, { headers: { apikey: anon, Authorization: `Bearer ${anon}`, "Accept-Profile": "anomaly_ledger" }, signal: AbortSignal.timeout(8000) });
    if (!res.ok) return null;
    const rows: Record<string, string | null>[] = await res.json();
    if (!rows.length) return null;
    return rows.map(r => ({ id: r.id ?? "", title: r.title ?? "", publisher: r.publisher ?? "", canonicalUrl: r.canonicalUrl ?? "", publishedAt: (r.publishedAt ?? r.retrievedAt ?? "").slice(0, 10), retrievedAt: (r.retrievedAt ?? "").slice(0, 10), language: r.language ?? "en", jurisdiction: r.jurisdiction ?? "US", tier: (r.tier ?? "PRIMARY_OFFICIAL_RECORD") as Doc["tier"], status: "DOCUMENTED" as Doc["status"], summary: r.summary ?? "", contentHash: r.contentHash ?? "", citationLocator: r.citationLocator ?? r.canonicalUrl ?? "" }));
  } catch { return null; }
}

/** DB-first records: Prisma when a DB connection is configured, else Supabase REST public read,
 * else synthetic seed data (always labelled). */
export async function getDocuments(): Promise<{ docs: Doc[]; source: "database" | "synthetic-fallback" }> {
  if (!dbConfigured()) { const rest = await getDocumentsViaRest(); if (rest) return { docs: rest, source: "database" }; return { docs: syntheticDocs, source: "synthetic-fallback" }; }
  try {
    const rows = await prisma.document.findMany({ orderBy: [{ publishedAt: "desc" }], include: { claims: { take: 1 } }, take: 200 });
    if (rows.length === 0) return { docs: syntheticDocs, source: "synthetic-fallback" };
    const docs: Doc[] = rows.map(r => ({
      id: r.id, title: r.title, publisher: r.publisher, canonicalUrl: r.canonicalUrl,
      publishedAt: (r.publishedAt ?? r.retrievedAt).toISOString().slice(0, 10), retrievedAt: r.retrievedAt.toISOString().slice(0, 10),
      language: r.language, jurisdiction: r.jurisdiction, tier: r.tier as Doc["tier"],
      status: ((r.claims[0]?.status as ClaimStatus | undefined) ?? "DOCUMENTED") as Doc["status"],
      summary: r.summary ?? "", contentHash: r.contentHash, citationLocator: r.citationLocator ?? r.canonicalUrl,
    }));
    return { docs, source: "database" };
  } catch { return { docs: syntheticDocs, source: "synthetic-fallback" }; }
}

export async function searchDocuments(q: string): Promise<{ docs: Doc[]; source: "database" | "synthetic-fallback" }> {
  const { docs, source } = await getDocuments();
  const s = q.trim().toLowerCase();
  if (!s) return { docs, source };
  return { docs: docs.filter(d => `${d.title} ${d.publisher} ${d.summary}`.toLowerCase().includes(s)), source };
}

/** Persist ingested records: upsert by canonicalUrl; a changed contentHash creates a new DocumentVersion. */
export async function persistDocuments(records: import("./evidence").LedgerRecord[]): Promise<{ inserted: number; updated: number; unchanged: number; persisted: boolean }> {
  if (!dbConfigured()) return { inserted: 0, updated: 0, unchanged: 0, persisted: false };
  let inserted = 0, updated = 0, unchanged = 0;
  for (const r of records) {
    const existing = await prisma.document.findUnique({ where: { canonicalUrl: r.canonicalUrl } });
    if (!existing) {
      const doc = await prisma.document.create({ data: { canonicalUrl: r.canonicalUrl, title: r.title, publisher: r.publisher, publishedAt: r.publishedAt ? new Date(r.publishedAt) : null, language: r.language, jurisdiction: r.jurisdiction, tier: r.tier as never, contentHash: r.contentHash, fileHash: r.fileHash ?? null, citationLocator: r.citationLocator ?? r.canonicalUrl, parserVersion: r.parserVersion, content: r.content ?? null, summary: r.summary ?? null } });
      await prisma.documentVersion.create({ data: { documentId: doc.id, version: 1, contentHash: r.contentHash, content: r.content ?? null, changeSummary: "Initial version" } });
      inserted++;
    } else if (existing.contentHash !== r.contentHash) {
      const count = await prisma.documentVersion.count({ where: { documentId: existing.id } });
      await prisma.document.update({ where: { id: existing.id }, data: { contentHash: r.contentHash, content: r.content ?? null, summary: r.summary ?? null, retrievedAt: new Date() } });
      await prisma.documentVersion.create({ data: { documentId: existing.id, version: count + 1, contentHash: r.contentHash, content: r.content ?? null, changeSummary: "Content changed (hash mismatch with previous version)" } });
      updated++;
    } else unchanged++;
  }
  return { inserted, updated, unchanged, persisted: true };
}
