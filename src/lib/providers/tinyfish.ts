
import { requireKey, type ProviderAdapter } from "./types";
/** TinyFish: use ONLY for browser-interaction value (dynamic pages, forms, paging). Search/fetch are the API routes. */
export class TinyFishAdapter implements ProviderAdapter {
  name="tinyfish"; constructor(private key=process.env.TINYFISH_API_KEY, private fetcher:typeof fetch=fetch) {}
  enabled(){ return Boolean(this.key); }
  async search(query:string){
    const key=requireKey("TINYFISH_API_KEY", this.key);
    const u=`https://api.search.tinyfish.ai/?${new URLSearchParams({query,purpose:"Anomaly Ledger source discovery"}).toString()}`;
    const res=await this.fetcher(u,{headers:{Authorization:`Bearer ${key}`}});
    if(!res.ok) throw new Error(`TinyFish search failed: ${res.status}`);
    const j:any=await res.json(); const rows=j.results??j.data??[];
    return rows.map((r:any)=>({url:r.url??r.link,title:r.title??r.url??"Untitled",highlights:[],publishedAt:null,author:null}));
  }
  async scrape(url:string){
    const key=requireKey("TINYFISH_API_KEY", this.key);
    const res=await this.fetcher("https://api.fetch.tinyfish.ai/",{method:"POST",headers:{"Content-Type":"application/json",Authorization:`Bearer ${key}`},body:JSON.stringify({urls:[url],purpose:"Extract public record content for Anomaly Ledger",format:"markdown"})});
    if(!res.ok) throw new Error(`TinyFish fetch failed: ${res.status}`);
    const j:any=await res.json(); const r=(j.results??j.data??[])[0]??{};
    return {url, title:r.title, markdown:r.markdown??r.content??r.text??"", metadata:{}, provider:this.name, fetchedAt:new Date().toISOString()};
  }
}
