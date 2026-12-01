
import { prisma } from "./prisma";
import { syntheticDocs, type Doc } from "./data";
import type { ClaimStatus } from "./evidence";

export function dbConfigured(): boolean {
  const u = process.env.DATABASE_URL ?? "";
  return u.startsWith("postgresql://") && !u.includes("example") && !u.includes("password@localhost");
}

/** DB-first records. Falls back to synthetic seed data when no database is configured or reachable. */
export async function getDocuments(): Promise<{ docs: Doc[]; source: "database" | "synthetic-fallback" }> {
  if (!dbConfigured()) return { docs: syntheticDocs, source: "synthetic-fallback" };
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
