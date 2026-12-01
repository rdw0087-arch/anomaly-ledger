
import { getDocuments } from "@/lib/records"; import { dailyBrief, weeklyReview } from "@/lib/data";
export const dynamic = "force-dynamic";
export default async function Briefs(){ const {docs}=await getDocuments(); return <div className="space-y-6"><h1 className="text-2xl font-bold">Briefs</h1><pre className="whitespace-pre-wrap rounded bg-white border p-4">{dailyBrief(docs)}</pre><pre className="whitespace-pre-wrap rounded bg-white border p-4">{weeklyReview(docs)}</pre></div>; }
