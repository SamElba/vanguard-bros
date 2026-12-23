"use server";

import { sendNewReviewAlert } from "@/lib/email";
import { supabase } from "@/lib/supabase";
import { UUID_PATTERN } from "@/lib/reviews";

export type ReviewState = { ok: boolean; message: string } | null;

// Runs on the server when the customer presses "Send review".
export async function submitReview(token: string, _prev: ReviewState, formData: FormData): Promise<ReviewState> {
  const rating = Number(formData.get("rating"));
  const name = String(formData.get("name") ?? "").trim();
  const body = String(formData.get("body") ?? "").trim();

  if (!UUID_PATTERN.test(token)) return { ok: false, message: "This review link isn't valid." };
  if (!Number.isInteger(rating) || rating < 1 || rating > 5) return { ok: false, message: "Please pick 1 to 5 stars." };
  if (name.length > 60) return { ok: false, message: "Please keep your name short, like \"Sarah M.\"" };
  if (body.length > 1500) return { ok: false, message: "That's a bit long. Please keep it under 1500 characters." };

  // submit_review only works once per link, so the same link can't be used twice.
  const { data, error } = await supabase.rpc("submit_review", {
    p_token: token,
    p_name: name,
    p_rating: rating,
    p_body: body,
  });
  if (error) return { ok: false, message: "Something went wrong. Please try again." };
  if (!data) return { ok: false, message: "This link has already been used." };

  await sendNewReviewAlert({ name: name || "A customer", rating, body });
  return { ok: true, message: "Thanks! Your review was sent." };
}
