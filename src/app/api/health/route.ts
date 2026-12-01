import { NextResponse } from "next/server"; import { providerRegistry } from "@/lib/providers"; import { sourceRegistry } from "@/lib/sources/registry";
export async function GET(){ return NextResponse.json({ok:true,providers:Object.fromEntries(Object.entries(providerRegistry()).map(([k,v])=>[k,v.enabled])),sources:sourceRegistry.length,at:new Date().toISOString()}); }
