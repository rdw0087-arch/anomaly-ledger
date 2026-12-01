# Security
No secrets in repo (.env.example only). Service-role key is server-only, never NEXT_PUBLIC_. Supabase RLS: public read, no public writes (supabase/rls.sql). Auth: Supabase Auth; reviewer writes go through server routes. Respect robots, paywalls, rate limits; no private data; no de-anonymization.
