import { runIngestion } from "../src/lib/sources/adapters";
import { persistDocuments } from "../src/lib/records";
async function main(){ const r=await runIngestion(); const p=await persistDocuments(r.records); console.log(JSON.stringify({count:r.records.length,errors:r.errors,fetchedAt:r.fetchedAt,persistence:p,titles:r.records.map(x=>x.title)},null,2)); }
main().catch(e=>{console.error(e);process.exit(1)});
