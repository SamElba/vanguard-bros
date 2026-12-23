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
    .select("role, active, display_name")
    .eq("user_id", user.id)
    .maybeSingle();

  if (!admin || !admin.active) redirect("/login?error=no-access");

  // Show their name if they have one, otherwise fall back to their email.
  const name: string = admin.display_name || user.email || "Admin";

  return { supabase, user, name, role: admin.role as AdminRole };
}

// Like requireAdmin(), but only lets OWNERS through (for the Team page).
// Staff who try are sent back to the dashboard.
export async function requireOwner() {
  const admin = await requireAdmin();
  if (admin.role !== "owner") redirect("/admin");
  return admin;
}
