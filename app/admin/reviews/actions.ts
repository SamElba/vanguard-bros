"use server";

import { revalidatePath, updateTag } from "next/cache";
import { requireAdmin } from "@/lib/auth";
import { publicName, UUID_PATTERN } from "@/lib/reviews";

function refresh(quoteId?: string | null) {
  revalidatePath("/admin/reviews");
  if (quoteId) revalidatePath(`/admin/requests/${quoteId}`);
  updateTag("reviews"); // refresh the homepage reviews right away
}

// From a finished job's page: make a private review link for that customer.
export async function createReviewLink(quoteId: string) {
  const { supabase } = await requireAdmin();
  if (!UUID_PATTERN.test(quoteId)) throw new Error("Invalid request.");

  const { data: request } = await supabase
    .from("quote_requests")
    .select("name, service")
    .eq("id", quoteId)
    .maybeSingle();
  if (!request) throw new Error("Request not found.");

  // One link per job: if one exists already, do nothing.
  const { data: existing } = await supabase.from("reviews").select("id").eq("quote_id", quoteId).maybeSingle();
  if (!existing) {
    const { error } = await supabase.from("reviews").insert({
      quote_id: quoteId,
      service: request.service,
      name: publicName(request.name),
    });
    if (error) throw new Error(`Couldn't create the link: ${error.message}`);
  }
  refresh(quoteId);
}

export async function setReviewApproved(id: string, approved: boolean) {
  const { supabase } = await requireAdmin();
  if (!UUID_PATTERN.test(id)) throw new Error("Invalid review.");
  const { error } = await supabase.from("reviews").update({ approved }).eq("id", id);
  if (error) throw new Error(`Couldn't update: ${error.message}`);
  refresh();
}

export async function deleteReview(id: string) {
  const { supabase } = await requireAdmin();
  if (!UUID_PATTERN.test(id)) throw new Error("Invalid review.");
  const { data } = await supabase.from("reviews").delete().eq("id", id).select("quote_id").maybeSingle();
  refresh(data?.quote_id);
}
