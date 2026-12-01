
import { FirecrawlAdapter } from "./firecrawl"; import { ExaAdapter } from "./exa"; import { TinyFishAdapter } from "./tinyfish";
export function providerRegistry(){ const all=[new FirecrawlAdapter(), new ExaAdapter(), new TinyFishAdapter()]; return Object.fromEntries(all.map(p=>[p.name,{adapter:p,enabled:p.enabled()}])); }
export * from "./firecrawl"; export * from "./exa"; export * from "./tinyfish"; export * from "./types";
