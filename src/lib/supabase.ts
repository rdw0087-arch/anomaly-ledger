
import { createClient } from "@supabase/supabase-js";
export function supabaseBrowser(){ return createClient(process.env.NEXT_PUBLIC_SUPABASE_URL??"", process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY??""); }
export function supabaseAdmin(){ if(!process.env.SUPABASE_SERVICE_ROLE_KEY) throw new Error("SUPABASE_SERVICE_ROLE_KEY is server-only and not configured"); return createClient(process.env.NEXT_PUBLIC_SUPABASE_URL??"", process.env.SUPABASE_SERVICE_ROLE_KEY); }
