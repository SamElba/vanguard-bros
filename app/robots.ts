import type { MetadataRoute } from "next";
import { siteUrl } from "@/lib/seo";

// Builds /robots.txt: tells search engines what they may look at.
// Private pages are hidden from search (they're still protected by login either way).
export default function robots(): MetadataRoute.Robots {
  return {
    rules: { userAgent: "*", allow: "/", disallow: ["/admin", "/login", "/review"] },
    sitemap: `${siteUrl}/sitemap.xml`,
  };
}
