import Link from "next/link";
import Logo from "@/components/Logo";
import { services, site } from "@/lib/site";

export default function Footer() {
  return (
    // pb-24 on phones leaves room for the sticky Call / Quote bar.
    <footer className="border-t border-gray-200 bg-gray-50 pb-24 sm:pb-0">
      <div className="mx-auto grid max-w-6xl gap-10 px-6 py-12 sm:grid-cols-3">
        <div>
          <Logo showTagline={false} />
          <p className="mt-4 text-sm text-gray-600">{site.description}</p>
        </div>
        <div>
          <h3 className="text-sm font-semibold uppercase tracking-wide text-gray-900">Services</h3>
          <ul className="mt-3 space-y-2 text-sm text-gray-600">
            {services.map((s) => <li key={s.title}>{s.title}</li>)}
          </ul>
        </div>
        <div>
          <h3 className="text-sm font-semibold uppercase tracking-wide text-gray-900">Contact</h3>
          <ul className="mt-3 space-y-2 text-sm text-gray-600">
            <li><a href={`tel:${site.phone}`} className="hover:text-brand">{site.phone}</a></li>
            <li><a href={`mailto:${site.email}`} className="hover:text-brand">{site.email}</a></li>
            <li>Serving {site.serviceArea}</li>
            <li><Link href="/quote" className="font-semibold text-brand hover:underline">Get a free quote →</Link></li>
          </ul>
        </div>
      </div>
      <div className="border-t border-gray-200">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-4 text-xs text-gray-500">
          <span>© 2026 {site.name}</span>
          {/* Small and quiet on purpose: customers won't notice it, staff know where it is. */}
          <Link href="/admin" className="text-gray-400 hover:text-gray-600">Staff login</Link>
        </div>
      </div>
    </footer>
  );
}
