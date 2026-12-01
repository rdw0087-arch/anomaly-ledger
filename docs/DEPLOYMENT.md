# Deployment (Netlify)
1. Import the GitHub repo in Netlify. 2. Build command `npm run build`, publish `.next`, plugin @netlify/plugin-nextjs (netlify.toml). 3. Set env vars from .env.example in Netlify + Supabase project. 4. Run `npx prisma migrate deploy` against Supabase, apply supabase/rls.sql, run seed. See HANDOFF.md for exact commands.
