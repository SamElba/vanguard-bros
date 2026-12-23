"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import Icon from "@/components/icons";
import { site } from "@/lib/site";

// Stuck to the bottom of the screen on phones: the two things a visitor most wants to do.
export default function MobileCallBar() {
  // Not needed in the admin area, on the login page, or on the quote page itself.
  const pathname = usePathname();
  if (["/admin", "/login", "/quote"].some((p) => pathname.startsWith(p))) return null;

  return (
    <div className="fixed inset-x-0 bottom-0 z-40 grid grid-cols-2 gap-2 border-t border-gray-200 bg-white/95 p-3 backdrop-blur sm:hidden">
      <a href={`tel:${site.phone}`} className="flex items-center justify-center gap-2 rounded-lg border border-brand py-3 font-semibold text-brand">
        <Icon name="phone" className="h-5 w-5" /> Call
      </a>
      <Link href="/quote" className="flex items-center justify-center gap-2 rounded-lg bg-brand py-3 font-semibold text-white">
        <Icon name="camera" className="h-5 w-5" /> Free quote
      </Link>
    </div>
  );
}
