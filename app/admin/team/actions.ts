"use server";

import { revalidatePath } from "next/cache";
import { requireOwner } from "@/lib/auth";

export type TeamState = { ok: boolean; message: string } | null;

// Give an existing login admin access. The database function double-checks
// that YOU are an owner, so this is safe even if someone calls it directly.
export async function addMember(_prev: TeamState, formData: FormData): Promise<TeamState> {
  const { supabase } = await requireOwner();
  const email = String(formData.get("email") ?? "").trim();
  const name = String(formData.get("name") ?? "").trim();
  const role = String(formData.get("role") ?? "staff");

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return { ok: false, message: "Enter a valid email." };
  if (!name || name.length > 40) return { ok: false, message: "Enter a short display name." };

  const { data, error } = await supabase.rpc("add_team_member", { p_email: email, p_name: name, p_role: role });
  if (error) return { ok: false, message: `Couldn't add: ${error.message}` };
  if (data !== "ok") return { ok: false, message: String(data) };

  revalidatePath("/admin/team");
  return { ok: true, message: `${name} now has access.` };
}

// Revoke / restore access, or switch role.
export async function updateMember(userId: string, active: boolean, role: string) {
  const { supabase } = await requireOwner();
  const { data, error } = await supabase.rpc("update_team_member", { p_user: userId, p_active: active, p_role: role });
  if (error) throw new Error(error.message);
  if (data !== "ok") throw new Error(String(data));
  revalidatePath("/admin/team");
}
