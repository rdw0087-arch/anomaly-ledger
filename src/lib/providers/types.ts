
import { z } from "zod";
export const ScrapeResultSchema = z.object({ url: z.string().url(), title: z.string().optional(), markdown: z.string(), metadata: z.record(z.unknown()).default({}), provider: z.string(), fetchedAt: z.string().datetime() });
export type ScrapeResult = z.infer<typeof ScrapeResultSchema>;
export const SearchResultSchema = z.object({ url: z.string().url(), title: z.string(), publishedAt: z.string().optional().nullable(), author: z.string().optional().nullable(), highlights: z.array(z.string()).default([]), score: z.number().optional() });
export type SearchResult = z.infer<typeof SearchResultSchema>;
export interface ProviderAdapter { name: string; enabled(): boolean; scrape(url:string): Promise<ScrapeResult>; search(query:string, opts?:{numResults?:number}): Promise<SearchResult[]>; }
export function requireKey(name:string, v:string|undefined): string { if(!v) throw new Error(`${name} is not configured: set its API key env var or disable the provider`); return v; }
export async function fetchWithTimeout(url:string, init:RequestInit={}, ms=15000): Promise<Response> { const c=new AbortController(); const t=setTimeout(()=>c.abort(),ms); try { return await fetch(url,{...init,signal:c.signal}); } finally { clearTimeout(t); } }
