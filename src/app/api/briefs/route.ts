export const dynamic = "force-dynamic";

import { NextResponse } from "next/server"; import { getDocuments } from "@/lib/records"; import { dailyBrief, weeklyReview } from "@/lib/data";
export async function GET(){ const {docs,source}=await getDocuments(); return NextResponse.json({source,daily:dailyBrief(docs),weekly:weeklyReview(docs)}); }
