"use server";

import { redirect } from "next/navigation";
import { createSupabaseServer } from "@/lib/supabase-server";

export type LoginState = { error: string } | null;

// Called by the login form. Supabase checks the password and, if it's right,
// stores a login cookie in the browser through createSupabaseServer().
export async function signIn(_prev: LoginState, formData: FormData): Promise<LoginState> {
  const email = String(formData.get("email") ?? "").trim();
  const password = String(formData.get("password") ?? "");

  if (!email || !password) return { error: "Please enter your email and password." };

  const supabase = await createSupabaseServer();
  const { error } = await supabase.auth.signInWithPassword({ email, password });

  // Same message for "no such email" and "wrong password", so nobody can use
  // this form to find out which emails have accounts.
  if (error) return { error: "Wrong email or password." };

  redirect("/admin");
}
