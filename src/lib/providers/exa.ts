
import { requireKey, type ProviderAdapter, SearchResultSchema } from "./types";
export class ExaAdapter implements ProviderAdapter {
  name="exa"; constructor(private key=process.env.EXA_API_KEY, private fetcher:typeof fetch=fetch) {}
  enabled(){ return Boolean(this.key); }
  async search(query:string, opts:{numResults?:number}={}){
    const key=requireKey("EXA_API_KEY", this.key);
    const res=await this.fetcher("https://api.exa.ai/search",{method:"POST",headers:{"Content-Type":"application/json","x-api-key":key},body:JSON.stringify({query,numResults:opts.numResults??10,type:"auto",contents:{highlights:true}})});
    if(!res.ok) throw new Error(`Exa search failed: ${res.status}`);
    const j:any=await res.json();
    return (j.results??[]).map((r:any)=>SearchResultSchema.parse({url:r.url,title:r.title??r.url,publishedAt:r.publishedDate??null,author:r.author??null,highlights:r.highlights??[],score:r.score}));
  }
  async scrape(url:string){
    const key=requireKey("EXA_API_KEY", this.key);
    const res=await this.fetcher("https://api.exa.ai/contents",{method:"POST",headers:{"Content-Type":"application/json","x-api-key":key},body:JSON.stringify({urls:[url],text:true})});
    if(!res.ok) throw new Error(`Exa contents failed: ${res.status}`);
    const j:any=await res.json(); const r=j.results?.[0]??{};
    return {url, title:r.title, markdown:r.text??"", metadata:{}, provider:this.name, fetchedAt:new Date().toISOString()};
  }
}
