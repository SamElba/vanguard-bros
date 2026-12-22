import Link from "next/link";
import { site } from "@/lib/site";
 
export default function Footer() {
  return (
    <footer className="border-t border-gray-200 bg-gray-50">
      <div className="mx-auto flex max-w-5xl items-center justify-between px-6 py-8 text-sm text-gray-500">
        <span>
          © 2026 {site.name}. Serving {site.serviceArea}.
        </span>
        {/* Small and quiet on purpose: customers won't notice it, staff know where it is. */}
        <Link href="/admin" className="text-xs text-gray-400 hover:text-gray-600">
          Staff login
        </Link>
      </div>
    </footer>
  );
}
 