"use client";

import Link from "next/link";
import { useState } from "react";
import Icon from "@/components/icons";

type Props = { links: { href: string; label: string }[] };

// The ☰ button and drop-down menu on phones. Hidden on bigger screens.
export default function MobileMenu({ links }: Props) {
  const [open, setOpen] = useState(false);

  return (
    <div className="sm:hidden">
      <button
        onClick={() => setOpen(!open)}
        aria-label={open ? "Close menu" : "Open menu"}
        aria-expanded={open}
        className="rounded-lg p-2 text-gray-700 hover:bg-gray-100"
      >
        <Icon name={open ? "close" : "menu"} />
      </button>

      {open && (
        <nav className="absolute inset-x-0 top-full border-b border-gray-200 bg-white px-6 py-4 shadow-lg">
          {links.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              onClick={() => setOpen(false)} // close the menu after picking a page
              className="block py-3 text-lg font-medium text-gray-800"
            >
              {link.label}
            </Link>
          ))}
        </nav>
      )}
    </div>
  );
}
