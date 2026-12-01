
import { ScrapeResultSchema, requireKey, fetchWithTimeout, type ProviderAdapter } from "./types";
export class FirecrawlAdapter implements ProviderAdapter {
  name="firecrawl"; constructor(private key=process.env.FIRECRAWL_API_KEY, private fetcher:typeof fetch=fetch) {}
  enabled(){ return Boolean(this.key); }
  async scrape(url:string){
    const key=requireKey("FIRECRAWL_API_KEY", this.key);
    const res=await this.fetcher("https://api.firecrawl.dev/v1/scrape",{method:"POST",headers:{"Content-Type":"application/json",Authorization:`Bearer ${key}`},body:JSON.stringify({url,formats:["markdown"],onlyMainContent:true})});
    if(!res.ok) throw new Error(`Firecrawl scrape failed: ${res.status}`);
    const j:any=await res.json(); const md=j?.data?.markdown ?? j?.markdown ?? "";
    return ScrapeResultSchema.parse({url, title:j?.data?.metadata?.title, markdown:md, metadata:j?.data?.metadata??{}, provider:this.name, fetchedAt:new Date().toISOString()});
  }
  async search(query:string){ // Firecrawl search endpoint
    const key=requireKey("FIRECRAWL_API_KEY", this.key);
    const res=await this.fetcher("https://api.firecrawl.dev/v1/search",{method:"POST",headers:{"Content-Type":"application/json",Authorization:`Bearer ${key}`},body:JSON.stringify({query,limit:5})});
    if(!res.ok) throw new Error(`Firecrawl search failed: ${res.status}`);
    const j:any=await res.json(); return (j?.data??[]).map((d:any)=>({url:d.url,title:d.title??d.url,highlights:[],publishedAt:null,author:null}));
  }
}
export { fetchWithTimeout };
