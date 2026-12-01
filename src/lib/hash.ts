
import { createHash } from "crypto";
export function contentHash(content: string): string { return createHash("sha256").update(content.normalize("NFC").trim()).digest("hex"); }
export function fileHash(bytes: Uint8Array): string { return createHash("sha256").update(bytes).digest("hex"); }
export function normalizeUrl(raw: string): string { const u=new URL(raw); u.hash=""; ["utm_source","utm_medium","utm_campaign","fbclid","gclid"].forEach(k=>u.searchParams.delete(k)); return u.toString(); }
export function isDuplicate(a:{canonicalUrl:string;contentHash:string}, b:{canonicalUrl:string;contentHash:string}): boolean { return normalizeUrl(a.canonicalUrl)===normalizeUrl(b.canonicalUrl) || a.contentHash===b.contentHash; }
export function diffSummary(oldContent:string, newContent:string): string {
  if (oldContent===newContent) return "No content change";
  const o=new Set(oldContent.split(/\s+/)); const n=new Set(newContent.split(/\s+/));
  const added=[...n].filter(x=>!o.has(x)).length; const removed=[...o].filter(x=>!n.has(x)).length;
  return `Changed: ~${added} words added, ~${removed} words removed`;
}
