export const dynamic = "force-dynamic";

import { NextResponse } from "next/server"; import { searchDocuments } from "@/lib/records";
export async function GET(req:Request){ const q=new URL(req.url).searchParams.get("q")??""; const {docs,source}=await searchDocuments(q); return NextResponse.json({query:q,source,results:docs}); }
