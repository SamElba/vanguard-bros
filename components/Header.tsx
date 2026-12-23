import Link from "next/link";
import Icon from "@/components/icons";
import Logo from "@/components/Logo";
import MobileMenu from "@/components/MobileMenu";
import { site } from "@/lib/site";

const links = [
  { href: "/#services", label: "Services" },
  { href: "/gallery", label: "Our work" },
  { href: "/#about", label: "About us" },
  { href: "/quote", label: "Free quote" },
];

export default function Header() {
  return (
    // sticky top-0: the header stays at the top while you scroll. backdrop-blur frosts what's behind it.
    <header className="sticky top-0 z-40 border-b border-gray-200 bg-white/90 backdrop-blur">
      <div className="relative mx-auto flex max-w-6xl items-center justify-between px-6 py-3">
        <Logo />

        <nav className="hidden items-center gap-6 text-sm font-medium sm:flex">
          {links.slice(0, 3).map((link) => (
            <Link key={link.href} href={link.href} className="hover:text-brand">
              {link.label}
            </Link>
          ))}
          <a href={`tel:${site.phone}`} className="hidden items-center gap-1.5 font-semibold text-gray-800 hover:text-brand lg:flex">
            <Icon name="phone" className="h-4 w-4" />
            {site.phone}
          </a>
          <Link href="/quote" className="rounded-lg bg-brand px-4 py-2 text-white hover:bg-brand-dark">
            Free quote
          </Link>
        </nav>

        <MobileMenu links={links} />
      </div>
    </header>
  );
}
