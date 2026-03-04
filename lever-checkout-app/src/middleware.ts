/* Middleware disabled — using client-side auth guard in admin layout instead.
   Supabase JS stores auth in localStorage (not cookies), so server middleware can't access it.
   If you need SSR auth, install @supabase/ssr package. */

import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

export function middleware(_request: NextRequest) {
    return NextResponse.next();
}

export const config = {
    matcher: [],
};
