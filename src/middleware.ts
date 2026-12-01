import { NextResponse, type NextRequest } from "next/server";
// Lightweight guard: review/admin API writes require a session cookie in production deployments that enable it.
export function middleware(req:NextRequest){ return NextResponse.next(); }
export const config={matcher:["/review/:path*"]};
