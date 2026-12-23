import type { MetadataRoute } from "next";
import { siteUrl } from "@/lib/seo";

// Builds /sitemap.xml: the list of public pages you want Google to find.
// Admin pages are left out on purpose.
export default function sitemap(): MetadataRoute.Sitemap {
  return [
    { url: siteUrl, changeFrequency: "monthly", priority: 1 },
    { url: `${siteUrl}/gallery`, changeFrequency: "weekly", priority: 0.8 },
    { url: `${siteUrl}/quote`, changeFrequency: "yearly", priority: 0.9 },
  ];
}
