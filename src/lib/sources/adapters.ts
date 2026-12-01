
import { contentHash } from "../hash";
import type { LedgerRecord } from "../evidence";
function rec(p:Partial<LedgerRecord>&{canonicalUrl:string;title:string;publisher:string;content:string}): LedgerRecord {
  return { canonicalUrl:p.canonicalUrl, title:p.title, publisher:p.publisher, publishedAt:p.publishedAt??null, retrievedAt:new Date().toISOString(), language:p.language??"en", jurisdiction:p.jurisdiction??"US", tier:p.tier??"PRIMARY_OFFICIAL_RECORD", contentHash:contentHash(p.content), fileHash:null, citationLocator:p.canonicalUrl, parserVersion:"1.0.0", content:p.content, summary:p.content.slice(0,280) } as LedgerRecord;
}
export interface SourceAdapter { id:string; fetchLatest(fetcher?:typeof fetch): Promise<LedgerRecord[]> }
/** Real public API — no key required. */
export const FederalRegisterAdapter: SourceAdapter = { id:"federal-register", async fetchLatest(fetcher=fetch){
  const u="https://www.federalregister.gov/api/v1/documents.json?per_page=5&order=newest&conditions%5Bterm%5D=unidentified%20anomalous%20phenomena";
  const r=await fetcher(u); if(!r.ok) throw new Error(`Federal Register ${r.status}`); const j:any=await r.json();
  return (j.results??[]).map((d:any)=>rec({canonicalUrl:d.html_url,title:d.title??"Federal Register document",publisher:"Federal Register",publishedAt:d.publication_date?new Date(d.publication_date).toISOString():null,content:d.abstract??d.title??"",citationLocator:d.document_number}));
}};
/** Real public API — no key required. */
export const GdeltAdapter: SourceAdapter = { id:"gdelt", async fetchLatest(fetcher=fetch){
  const u="https://api.gdeltproject.org/api/v2/doc/doc?query=UAP&mode=ArtList&maxrecords=5&format=json&sort=DateDesc";
  const r=await fetcher(u); if(!r.ok) throw new Error(`GDELT ${r.status}`); const j:any=await r.json();
  return (j.articles??[]).map((a:any)=>rec({canonicalUrl:a.url,title:a.title??"GDELT article",publisher:a.domain??"GDELT",tier:"CREDIBLE_SECONDARY_REPORTING",jurisdiction:"INTL",publishedAt:a.seendate?new Date(a.seendate.replace(/^(\d{4})(\d{2})(\d{2})T(\d{2})(\d{2})(\d{2})Z$/,"$1-$2-$3T$4:$5:$6Z")).toISOString():null,content:a.title??""}));
}};
/** Real public RSS feed. */
export const NasaRssAdapter: SourceAdapter = { id:"nasa-rss", async fetchLatest(fetcher=fetch){
  const r=await fetcher("https://www.nasa.gov/feed/"); if(!r.ok) throw new Error(`NASA RSS ${r.status}`); const xml=await r.text();
  const items=[...xml.matchAll(/<item>([\s\S]*?)<\/item>/g)].slice(0,5);
  return items.map(m=>{ const b=m[1]??""; const pick=(t:string)=>{ const x=b.match(new RegExp(`<${t}[^>]*>(?:<!\\[CDATA\\[)?([\\s\\S]*?)(?:\\]\\]>)?</${t}>`)); return (x?.[1]??"").trim(); };
    return rec({canonicalUrl:pick("link"),title:pick("title")||"NASA release",publisher:"NASA",publishedAt:pick("pubDate")?new Date(pick("pubDate")).toISOString():null,content:pick("description")||pick("title")}); });
}};
export const sourceAdapters: SourceAdapter[] = [FederalRegisterAdapter, GdeltAdapter, NasaRssAdapter];
export async function runIngestion(fetcher:typeof fetch=fetch){ const out:LedgerRecord[]=[]; const errors:{adapter:string;error:string}[]=[];
  for(const a of sourceAdapters){ try{ const timeout=new Promise<never>((_,rej)=>setTimeout(()=>rej(new Error("adapter timeout 20s")),20000)); out.push(...await Promise.race([a.fetchLatest(fetcher),timeout])); }catch(e){ errors.push({adapter:a.id,error:e instanceof Error?e.message:String(e)}); } }
  // Dedup by URL or content hash
  const seen=new Set<string>(); const deduped=out.filter(r=>{ const k=r.canonicalUrl+"::"+r.contentHash; if(seen.has(k)) return false; seen.add(k); return true; });
  return { records:deduped, errors, fetchedAt:new Date().toISOString() };
}
