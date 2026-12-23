import type { Metadata } from "next";
import Link from "next/link";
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
  const { name, role } = await requireAdmin();

  return (
    <div>
      <div className="border-b border-gray-200 bg-gray-50">
        <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-3 px-6 py-3 text-sm">
          <nav className="flex flex-wrap gap-x-4 gap-y-1 font-medium">
            <Link href="/admin" className="hover:text-brand">Requests</Link>
            <Link href="/admin/schedule" className="hover:text-brand">Schedule</Link>
            <Link href="/admin/gallery" className="hover:text-brand">Gallery</Link>
            <Link href="/admin/reviews" className="hover:text-brand">Reviews</Link>
            <Link href="/admin/reports" className="hover:text-brand">Reports</Link>
            {/* Only owners see the Team link (and the page itself checks too). */}
            {role === "owner" && <Link href="/admin/team" className="hover:text-brand">Team</Link>}
          </nav>
          <div className="flex items-center gap-4">
            <span>
              <strong>{name}</strong> <span className="text-gray-500">({role})</span>
            </span>
            <form action={signOut}>
              <button type="submit" className="font-medium text-gray-600 hover:text-red-600">
                Sign out
              </button>
            </form>
          </div>
        </div>
      </div>
      {children}
    </div>
  );
}
