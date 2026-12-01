import { NextResponse } from "next/server"; import { runIngestion } from "@/lib/sources/adapters";
// Server-only ingestion trigger. Protect in production with a cron secret / admin session.
export async function POST(req:Request){ if(process.env.INGEST_SECRET && req.headers.get("x-ingest-secret")!==process.env.INGEST_SECRET) return NextResponse.json({error:"unauthorized"},{status:401}); const r=await runIngestion(); return NextResponse.json(r); }
export async function GET(){ const r=await runIngestion(); return NextResponse.json({records:r.records.length,errors:r.errors,fetchedAt:r.fetchedAt,sample:r.records.slice(0,3)}); }
