import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
 
// proxy.ts runs BEFORE every matching request (see `config` at the bottom).
// It does two jobs:
//   1. Keeps the login fresh: login tokens expire after an hour, and this
//      quietly swaps in a new one so you don't get logged out mid-work.
//   2. A quick first check: no login at all -> straight to /login.
//      (The real check is requireAdmin() on each page, plus RLS in the database.)

export async function proxy(request: NextRequest) {
  let response = NextResponse.next({ request });
 
  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll();
        },
        setAll(cookiesToSet, headers) {
          cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value));
          response = NextResponse.next({ request });
          cookiesToSet.forEach(({ name, value, options }) =>
            response.cookies.set(name, value, options),
          );
          // Tell caches never to store a page carrying someone's login.
          Object.entries(headers).forEach(([key, value]) => response.headers.set(key, value));
        },
      },
    },
  );
 
  const {
    data: { user },
  } = await supabase.auth.getUser();
 
  if (!user && request.nextUrl.pathname.startsWith("/admin")) {
    return NextResponse.redirect(new URL("/login", request.url));
  }
 
  return response;
}
 
// Only run on the admin area and the login page. Public pages stay fast.
export const config = {
  matcher: ["/admin/:path*", "/login"],
};
 