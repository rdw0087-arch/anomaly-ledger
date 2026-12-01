import { NextResponse } from "next/server"; import { searchDocs } from "@/lib/data";
export async function GET(req:Request){ const q=new URL(req.url).searchParams.get("q")??""; return NextResponse.json({query:q,results:searchDocs(q)}); }
