export const dynamic = "force-dynamic";
import { NextResponse } from "next/server"; import { runIngestion } from "@/lib/sources/adapters"; import { persistDocuments } from "@/lib/records";
// Server-only ingestion trigger. Both GET and POST require the INGEST_SECRET header when it is configured
// (Claude review 2026-12-01: an unauthenticated GET previously ran a live ingestion round).
function authorized(req:Request){ return !process.env.INGEST_SECRET || req.headers.get("x-ingest-secret")===process.env.INGEST_SECRET; }
export async function POST(req:Request){ if(!authorized(req)) return NextResponse.json({error:"unauthorized"},{status:401}); const r=await runIngestion(); const p=await persistDocuments(r.records); return NextResponse.json({...r,persistence:p}); }
export async function GET(req:Request){ if(!authorized(req)) return NextResponse.json({error:"unauthorized: x-ingest-secret header required"},{status:401}); const r=await runIngestion(); const p=await persistDocuments(r.records); return NextResponse.json({records:r.records.length,errors:r.errors,fetchedAt:r.fetchedAt,persistence:p,sample:r.records.slice(0,3)}); }
