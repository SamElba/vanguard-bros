import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";
 
// A Supabase connection for server code that knows WHO is logged in.
// It reads the login cookie from the visitor's request, so database rules (RLS)
// see "this is Osama, an admin" instead of "an anonymous visitor".
// Create a new one for every request; never share one between visitors.
export async function createSupabaseServer() {
  const cookieStore = await cookies();
 
  return createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
    {
      cookies: {
        getAll() {
          return cookieStore.getAll();
        },
        setAll(cookiesToSet) {
          try {
            cookiesToSet.forEach(({ name, value, options }) =>
              cookieStore.set(name, value, options),
            );
          } catch {
            // Pages can't change cookies, only actions and proxy.ts can.
            // That's fine: proxy.ts keeps the login fresh on every request.
          }
        },
      },
    },
  );
}
 