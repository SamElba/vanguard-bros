import { services, site } from "@/lib/site";

// The site's real address. Set SITE_URL in Vercel when you get your own domain
// (e.g. https://vanguardbros.ca) and every link Google sees updates.
export const siteUrl = process.env.SITE_URL ?? "https://vanguard-bros.vercel.app";

// "Structured data": a small block of facts about the business, written for
// Google instead of for people. It helps Google show your name, phone and
// services properly. https://schema.org/LocalBusiness
export function localBusinessJsonLd() {
  return {
    "@context": "https://schema.org",
    "@type": "LocalBusiness",
    name: site.name,
    description: site.description,
    url: siteUrl,
    image: `${siteUrl}${site.heroImage}`,
    logo: `${siteUrl}${site.logo.mark}`,
    telephone: site.phone,
    email: site.email,
    areaServed: site.serviceArea,
    makesOffer: services.map((s) => ({
      "@type": "Offer",
      itemOffered: { "@type": "Service", name: s.title, description: s.description },
    })),
  };
}
