
import type { EvidenceTier } from "../evidence";
export interface SourceDef { slug:string; name:string; publisher:string; baseUrl:string; jurisdiction:string; tier:EvidenceTier; adapter:string }
export const sourceRegistry: SourceDef[] = [
 {slug:"nara-rg615",name:"National Archives UAP Record Group 615",publisher:"National Archives",baseUrl:"https://www.archives.gov/research/catalog",jurisdiction:"US",tier:"PRIMARY_OFFICIAL_RECORD",adapter:"manual"},
 {slug:"aaro",name:"AARO",publisher:"All-domain Anomaly Resolution Office",baseUrl:"https://www.aaro.mil/",jurisdiction:"US",tier:"PRIMARY_OFFICIAL_RECORD",adapter:"firecrawl"},
 {slug:"nasa",name:"NASA UAP",publisher:"NASA",baseUrl:"https://www.nasa.gov/",jurisdiction:"US",tier:"PRIMARY_OFFICIAL_RECORD",adapter:"nasa-rss"},
 {slug:"odni",name:"ODNI",publisher:"Office of the Director of National Intelligence",baseUrl:"https://www.dni.gov/",jurisdiction:"US",tier:"PRIMARY_OFFICIAL_RECORD",adapter:"firecrawl"},
 {slug:"dod",name:"Department of Defense",publisher:"U.S. Department of Defense",baseUrl:"https://www.defense.gov/",jurisdiction:"US",tier:"PRIMARY_OFFICIAL_RECORD",adapter:"firecrawl"},
 {slug:"congress",name:"Congress.gov & Committees",publisher:"U.S. Congress",baseUrl:"https://www.congress.gov/",jurisdiction:"US",tier:"PRIMARY_OFFICIAL_RECORD",adapter:"exa"},
 {slug:"federal-register",name:"Federal Register",publisher:"Federal Register",baseUrl:"https://www.federalregister.gov/",jurisdiction:"US",tier:"PRIMARY_OFFICIAL_RECORD",adapter:"federal-register"},
 {slug:"fbi-vault",name:"FBI Vault",publisher:"FBI",baseUrl:"https://vault.fbi.gov/",jurisdiction:"US",tier:"PRIMARY_OFFICIAL_RECORD",adapter:"tinyfish"},
 {slug:"cia-foia",name:"CIA FOIA Reading Room",publisher:"CIA",baseUrl:"https://www.cia.gov/readingroom/",jurisdiction:"US",tier:"PRIMARY_OFFICIAL_RECORD",adapter:"tinyfish"},
 {slug:"nsa-declassified",name:"NSA Declassified",publisher:"NSA",baseUrl:"https://www.nsa.gov/",jurisdiction:"US",tier:"PRIMARY_OFFICIAL_RECORD",adapter:"firecrawl"},
 {slug:"inspectors-general",name:"Inspectors General",publisher:"OIGs",baseUrl:"https://www.ignet.gov/",jurisdiction:"US",tier:"PRIMARY_OFFICIAL_RECORD",adapter:"exa"},
 {slug:"gao",name:"GAO",publisher:"Government Accountability Office",baseUrl:"https://www.gao.gov/",jurisdiction:"US",tier:"PRIMARY_OFFICIAL_RECORD",adapter:"exa"},
 {slug:"faa-ntsb",name:"FAA & NTSB",publisher:"FAA / NTSB",baseUrl:"https://www.ntsb.gov/",jurisdiction:"US",tier:"PRIMARY_OFFICIAL_RECORD",adapter:"firecrawl"},
 {slug:"academic",name:"Academic repositories",publisher:"Universities / arXiv",baseUrl:"https://arxiv.org/",jurisdiction:"INTL",tier:"CREDIBLE_SECONDARY_REPORTING",adapter:"exa"},
 {slug:"intl-archives",name:"International government archives",publisher:"International governments",baseUrl:"https://www.gov.uk/",jurisdiction:"INTL",tier:"PRIMARY_OFFICIAL_RECORD",adapter:"exa"},
 {slug:"gdelt",name:"GDELT",publisher:"GDELT Project",baseUrl:"https://www.gdeltproject.org/",jurisdiction:"INTL",tier:"CREDIBLE_SECONDARY_REPORTING",adapter:"gdelt"},
 {slug:"publisher-rss",name:"Publisher RSS feeds",publisher:"Multiple publishers",baseUrl:"https://example.com/rss",jurisdiction:"INTL",tier:"CREDIBLE_SECONDARY_REPORTING",adapter:"rss"},
];
