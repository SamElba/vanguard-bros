import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { createSupabaseServer } from "@/lib/supabase-server";
import LoginForm from "./LoginForm";

export const metadata: Metadata = {
  title: "Admin login",
  robots: { index: false }, // keep this page out of Google
};

// This page depends on who's logged in, so it can't be pre-built ahead of time.
// "instant = false" tells Next.js: build it fresh on every visit.
export const instant = false;

export default async function LoginPage({ searchParams }: PageProps<"/login">) {
  const { error } = await searchParams;
  const supabase = await createSupabaseServer();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  // Someone who's logged in AND not bounced for "no access" goes straight to the dashboard.
  if (user && error !== "no-access") redirect("/admin");

  return (
    <section className="mx-auto max-w-sm px-6 py-16">
      <h1 className="text-2xl font-bold">Admin login</h1>
      <div className="mt-6">
        <LoginForm
          notice={error === "no-access" ? "This account doesn't have admin access." : undefined}
        />
      </div>
    </section>
  );
}
