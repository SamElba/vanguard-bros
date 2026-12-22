import type { Metadata } from "next";
import { requireAdmin } from "@/lib/auth";
import { signOut } from "./actions";

export const metadata: Metadata = {
  title: "Admin",
  robots: { index: false },
};

// This page depends on who's logged in, so it can't be pre-built ahead of time.
// "instant = false" tells Next.js: build it fresh on every visit.
export const instant = false;

// Wraps every page under /admin with a small admin bar.
export default async function AdminLayout({ children }: LayoutProps<"/admin">) {
  const { user, role } = await requireAdmin();

  return (
    <div>
      <div className="border-b border-gray-200 bg-gray-50">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-6 py-3 text-sm">
          <span>
            Signed in as <strong>{user.email}</strong> ({role})
          </span>
          <form action={signOut}>
            <button type="submit" className="font-medium text-gray-600 hover:text-red-600">
              Sign out
            </button>
          </form>
        </div>
      </div>
      {children}
    </div>
  );
}
