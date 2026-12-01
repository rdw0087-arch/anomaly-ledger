
import { getDocuments } from "@/lib/records";
export const dynamic = "force-dynamic";
export default async function Timeline(){ const {docs}=await getDocuments(); const sorted=[...docs].sort((a,b)=>a.publishedAt.localeCompare(b.publishedAt)); return <div><h1 className="text-2xl font-bold">Global Timeline & Geographic Explorer</h1><p className="text-sm mt-1">Grouped by jurisdiction; map explorer is list-based in this scaffold (see HANDOFF limitations).</p>{sorted.map(d=><div key={d.id} className="mt-3 border-l-2 border-teal-700 pl-4"><p className="text-xs">{d.publishedAt} · {d.jurisdiction} · {d.language}</p><p className="font-medium">{d.title}</p></div>)}</div>; }
