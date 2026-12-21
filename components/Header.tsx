import Link from "next/link";
import { site } from "@/lib/site";

export default function Header() {
    return (
        <header className="border-b border-gray-200 bg-white">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-6 py-4">
            <Link href="/" className="text-xl font-bold text-brand">
            {site.name}
            </Link>
            <nav className="flex items-center gap-6 text-sm font-medium">
            <a href="#services" className="hover:text-brand">
                Services
            </a>
            <a
                href="#contact"
                className="rounded-lg bg-brand px-4 py-2 text-white hover:bg-brand-dark"
            >
                Free quote
            </a>
            </nav>
        </div>
        </header>
    );
}
