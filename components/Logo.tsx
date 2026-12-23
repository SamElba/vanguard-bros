import Image from "next/image";
import Link from "next/link";
import { site } from "@/lib/site";

// The one place the logo is drawn. Header, footer, anywhere: use <Logo />.
// Everything it shows comes from site.logo in lib/site.ts.
export default function Logo({ showTagline = true }: { showTagline?: boolean }) {
  const { logo, name } = site;

  if (logo.fullImage) {
    return (
      <Link href="/" aria-label={`${name} home`}>
        <Image src={logo.fullImage} alt={name} width={220} height={56} priority className="h-12 w-auto" />
      </Link>
    );
  }

  // Split "Vanguard Bros" so the last word can be green, like the logo design.
  const words = name.split(" ");
  const last = words.pop();

  return (
    <Link href="/" className="flex items-center gap-2.5" aria-label={`${name} home`}>
      <Image src={logo.mark} alt="" width={40} height={42} priority className="h-10 w-auto" />
      <span className="leading-none">
        <span className="block whitespace-nowrap text-xl font-extrabold tracking-tight text-gray-900">
          {words.join(" ")} <span className="text-brand">{last}</span>
        </span>
        {showTagline && (
          <span className="mt-1 hidden text-[10px] font-medium uppercase tracking-[0.2em] text-gray-500 sm:block">
            {logo.tagline}
          </span>
        )}
      </span>
    </Link>
  );
}
