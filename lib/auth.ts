import { redirect } from "next/navigation";
import { createSupabaseServer } from "@/lib/supabase-server";
 
export type AdminRole = "owner" | "staff";
 
// Call this at the top of every admin page and admin action.
// It returns the logged-in admin, or sends the visitor to the login page.
export async function requireAdmin() {
  const supabase = await createSupabaseServer();
 
  // 1. Is anyone logged in? getUser() double-checks the login with Supabase,
  //    so a faked cookie doesn't get through.
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");
 
  // 2. Is this person on the admins list, and still active?
  const { data: admin } = await supabase
    .from("admins")
    .select("role, active")
    .eq("user_id", user.id)
    .maybeSingle();
 
  if (!admin || !admin.active) redirect("/login?error=no-access");
 
  return { supabase, user, role: admin.role as AdminRole };
}
 