
import { z } from "zod";
export const EvidenceTiers = ["PRIMARY_OFFICIAL_RECORD","DIRECT_STATEMENT_OR_TESTIMONY","CREDIBLE_SECONDARY_REPORTING","UNVERIFIED_PUBLIC_CLAIM","COMMENTARY_OR_SPECULATION"] as const;
export type EvidenceTier = (typeof EvidenceTiers)[number];
export const TierLabels: Record<EvidenceTier,string> = {PRIMARY_OFFICIAL_RECORD:"Primary official record",DIRECT_STATEMENT_OR_TESTIMONY:"Direct public statement or testimony",CREDIBLE_SECONDARY_REPORTING:"Credible secondary reporting",UNVERIFIED_PUBLIC_CLAIM:"Unverified public claim",COMMENTARY_OR_SPECULATION:"Commentary or speculation"};
export const ClaimStatuses = ["DOCUMENTED","CORROBORATED","PARTIALLY_CORROBORATED","CONTESTED","UNVERIFIED","REFUTED","RETRACTED","INCONCLUSIVE","SUPERSEDED"] as const;
export type ClaimStatus = (typeof ClaimStatuses)[number];
export const RecordSchema = z.object({
  canonicalUrl: z.string().url(), title: z.string().min(1), publisher: z.string().min(1),
  publishedAt: z.string().datetime().optional().nullable(), retrievedAt: z.string().datetime(),
  language: z.string().default("en"), jurisdiction: z.string().default("US"),
  tier: z.enum(EvidenceTiers), contentHash: z.string().min(16), fileHash: z.string().optional().nullable(),
  citationLocator: z.string().optional().nullable(), wireSource: z.string().optional().nullable(), parserVersion: z.string().default("1.0.0"),
  content: z.string().optional(), summary: z.string().optional(),
});
export type LedgerRecord = z.infer<typeof RecordSchema>;
export interface CorroborationInput { publisher: string; contentHash: string; wireSource?: string | null }
/**
 * Repetition is NOT corroboration (Claude review 2026-12-01, adopted):
 * - Identical content (same contentHash) counts ONCE, however many publishers republish it (wire/syndication copy).
 * - One publisher contributes at most ONE unit, however many versions/corrections it publishes.
 * - Records sharing a declared wire/origin source (wireSource, e.g. "AP" / "Reuters") count as ONE unit.
 * A unit is therefore an independent editorial origin with unique content.
 */
export function independentCorroboration(records: CorroborationInput[]): number {
  const byHash = new Map<string, CorroborationInput>();
  for (const r of records) if (!byHash.has(r.contentHash)) byHash.set(r.contentHash, r);
  const units = new Set<string>();
  for (const r of byHash.values()) units.add(r.wireSource ? `wire:${r.wireSource}` : `publisher:${r.publisher}`);
  return units.size;
}
export function deriveStatus(records: CorroborationInput[], contested=false): ClaimStatus {
  const n = independentCorroboration(records);
  if (contested && n>=2) return "CONTESTED";
  if (n>=2) return "CORROBORATED";
  if (n===1) return "DOCUMENTED";
  return "UNVERIFIED";
}
