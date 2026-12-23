import { cacheLife, cacheTag } from "next/cache";
import { supabase } from "@/lib/supabase";
import type { GalleryProject } from "@/lib/gallery";

// Reads the PUBLISHED gallery projects for the public pages.
//
// "use cache" = Next.js remembers the result instead of asking the database on
// every visit, so the gallery and homepage load instantly. cacheTag("gallery")
// labels the saved result, and the admin actions call updateTag("gallery")
// whenever you add, hide, feature or delete a project, so visitors see the
// change right away.
export async function getPublishedProjects(options: { featuredOnly?: boolean; limit?: number } = {}) {
  "use cache";
  cacheTag("gallery");
  cacheLife("days");

  let query = supabase
    .from("gallery_projects")
    .select("id, title, service, neighbourhood, description, completed_on, before_path, after_path, featured")
    .eq("published", true)
    .order("completed_on", { ascending: false, nullsFirst: false })
    .order("created_at", { ascending: false });

  if (options.featuredOnly) query = query.eq("featured", true);
  if (options.limit) query = query.limit(options.limit);

  const { data, error } = await query;
  if (error) {
    console.error("Loading gallery failed:", error);
    return [];
  }
  return data as Omit<GalleryProject, "created_at" | "published" | "quote_id">[];
}

export type PublicProject = Awaited<ReturnType<typeof getPublishedProjects>>[number];
