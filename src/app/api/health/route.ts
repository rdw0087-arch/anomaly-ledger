export const dynamic = "force-dynamic";

import { NextResponse } from "next/server"; import { providerRegistry } from "@/lib/providers"; import { sourceRegistry } from "@/lib/sources/registry"; import { getDocuments } from "@/lib/records";
export async function GET(){ const {docs,source}=await getDocuments(); return NextResponse.json({ok:true,records:source,documents:docs.length,providers:Object.fromEntries(Object.entries(providerRegistry()).map(([k,v])=>[k,v.enabled])),sources:sourceRegistry.length,at:new Date().toISOString()}); }
