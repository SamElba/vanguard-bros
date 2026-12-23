import { createBrowserClient } from "@supabase/ssr";

// A Supabase connection for "use client" components that knows who's logged in.
// It reads the same login cookie as the server, so an admin uploading a gallery
// photo from the browser is recognised as an admin by the storage rules.
export function createSupabaseBrowser() {
  return createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
  );
}
