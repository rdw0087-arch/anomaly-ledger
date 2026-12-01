
import { PrismaClient } from "@prisma/client";
// Browser client: use @supabase/supabase-js in client components (see supabase.ts). Server/admin clients:
const g=globalThis as unknown as {prisma?:PrismaClient};
export const prisma = g.prisma ?? new PrismaClient(); if(process.env.NODE_ENV!=="production") g.prisma=prisma;
export function adminPrisma(){ return prisma; } // server-only; DATABASE_URL must be the service-role connection in production
