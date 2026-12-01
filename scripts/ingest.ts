import { runIngestion } from "../src/lib/sources/adapters";
async function main(){ const r=await runIngestion(); console.log(JSON.stringify({count:r.records.length,errors:r.errors,fetchedAt:r.fetchedAt,titles:r.records.map(x=>x.title)},null,2)); }
main().catch(e=>{console.error(e);process.exit(1)});
