import { syntheticDocs } from "../src/lib/data"; import { sourceRegistry } from "../src/lib/sources/registry";
// Synthetic seed — clearly marked. With DATABASE_URL set to a real Postgres, upserts via Prisma; otherwise dry-run validates the seed.
async function main(){ console.log(`Seed (synthetic): ${sourceRegistry.length} sources, ${syntheticDocs.length} documents`);
  if(!process.env.DATABASE_URL || process.env.DATABASE_URL.includes("localhost") && process.env.SEED_DRY_RUN==="1"){ console.log("Dry-run mode: set a real DATABASE_URL and SEED_DRY_RUN=0 to write. Synthetic records are marked [SYNTHETIC]."); return; }
  const { PrismaClient } = await import("@prisma/client"); const prisma=new PrismaClient();
  for(const s of sourceRegistry){ await prisma.source.upsert({where:{slug:s.slug},update:{},create:{slug:s.slug,name:s.name,publisher:s.publisher,baseUrl:s.baseUrl,jurisdiction:s.jurisdiction,tier:s.tier as never,adapter:s.adapter}}); }
  for(const d of syntheticDocs){ await prisma.document.upsert({where:{canonicalUrl:d.canonicalUrl},update:{},create:{canonicalUrl:d.canonicalUrl,title:d.title,publisher:d.publisher,publishedAt:new Date(d.publishedAt),language:d.language,jurisdiction:d.jurisdiction,tier:d.tier as never,contentHash:d.contentHash,citationLocator:d.citationLocator,summary:d.summary}}); }
  console.log("Seed written via Prisma (sources + synthetic documents)."); await prisma.$disconnect(); }
main().catch(e=>{console.error(e);process.exit(1)});
