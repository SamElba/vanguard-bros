import Link from "next/link";
import Logo from "@/components/Logo";

export default function Header() {
  return (
    <header className="border-b border-gray-200 bg-white">
      <div className="mx-auto flex max-w-5xl items-center justify-between px-6 py-4">
        <Logo />
        <nav className="flex items-center gap-6 whitespace-nowrap text-sm font-medium">
          <Link href="/#services" className="hidden hover:text-brand sm:inline">
            Services
          </Link>
          <Link href="/gallery" className="hidden hover:text-brand sm:inline">
            Our work
          </Link>
          <Link
            href="/quote"
            className="rounded-lg bg-brand px-4 py-2 text-white hover:bg-brand-dark"
          >
            Free quote
          </Link>
        </nav>
      </div>
    </header>
  );
}
