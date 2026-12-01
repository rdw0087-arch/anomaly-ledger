import { NextResponse } from "next/server"; import { dailyBrief, weeklyReview } from "@/lib/data";
export async function GET(){ return NextResponse.json({daily:dailyBrief(),weekly:weeklyReview()}); }
