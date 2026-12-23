import { cacheLife, cacheTag } from "next/cache";
import { supabase } from "@/lib/supabase";

// APPROVED reviews for the homepage. Cached like the gallery: the admin
// review actions call updateTag("reviews") so changes show right away.
export async function getApprovedReviews(limit = 6) {
  "use cache";
  cacheTag("reviews");
  cacheLife("days");

  const { data, error } = await supabase
    .from("reviews")
    .select("id, service, name, rating, body, submitted_at")
    .eq("approved", true)
    .not("submitted_at", "is", null)
    .order("submitted_at", { ascending: false })
    .limit(limit);

  if (error) {
    console.error("Loading reviews failed:", error);
    return [];
  }
  return data as { id: string; service: string; name: string; rating: number; body: string | null; submitted_at: string }[];
}
