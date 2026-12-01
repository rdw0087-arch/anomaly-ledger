import { dailyBrief, weeklyReview } from "@/lib/data";
export default function Briefs(){ return <div className="space-y-6"><h1 className="text-2xl font-bold">Briefs</h1><pre className="whitespace-pre-wrap rounded bg-white border p-4">{dailyBrief()}</pre><pre className="whitespace-pre-wrap rounded bg-white border p-4">{weeklyReview()}</pre></div>; }
