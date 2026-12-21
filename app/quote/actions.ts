"use server";
// Everything in this file runs ONLY on the server, never in the visitor's browser.
// The form calls submitQuote() 

import { supabase } from "@/lib/supabase";
import { services } from "@/lib/site";
import { CONTACT_METHODS, MAX_PHOTOS, type QuoteInput, type SubmitResult, isValidPhone } from "./quote";

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
// Photo names the form creates look like "3f2a...-....jpeg" (a random ID + extension).
const PHOTO_PATH_PATTERN = /^[0-9a-f-]{36}\.(jpeg|png|webp|heic)$/;

function fail(error: string): SubmitResult {
  return { ok: false, error };
}

export async function submitQuote(input: QuoteInput): Promise<SubmitResult> {
  //re-check every field here even though the form checks them too.
  const name = String(input.name ?? "").trim();
  const phone = String(input.phone ?? "").trim();
  const email = String(input.email ?? "").trim();
  const address = String(input.address ?? "").trim();
  const service = String(input.service ?? "");
  const description = String(input.description ?? "").trim();
  const photoPaths = Array.isArray(input.photoPaths) ? input.photoPaths : [];

  if (!name || name.length > 100) return fail("Please enter your name.");
  if (!CONTACT_METHODS.includes(input.contactMethod)) return fail("Please choose how to contact you.");
  if (input.contactMethod === "email" && !email) return fail("Please enter your email.");
  if (input.contactMethod !== "email" && !phone) return fail("Please enter your phone number.");
  if (email && !EMAIL_PATTERN.test(email)) return fail("That email address doesn't look right.");
  if (phone && !isValidPhone(phone)) return fail("Please enter a valid 10-digit phone number.");
  if (!address || address.length > 300) return fail("Please enter your address.");

  const allowedServices = [...services.map((s) => s.title), "Other"];
  if (!allowedServices.includes(service)) return fail("Please choose a service.");
  if (description.length > 2000) return fail("Please keep the description under 2000 characters.");

  if (photoPaths.length > MAX_PHOTOS) return fail(`Please attach at most ${MAX_PHOTOS} photos.`);
  if (!photoPaths.every((p) => typeof p === "string" && PHOTO_PATH_PATTERN.test(p))) {
    return fail("Something was wrong with the photos. Please try again.");
  }

  // Save it. Column names in the database use snake_case.
  const { error } = await supabase.from("quote_requests").insert({
    name,
    contact_method: input.contactMethod,
    phone: phone || null,
    email: email || null,
    address,
    service,
    description: description || null,
    photo_paths: photoPaths,
  });

  if (error) {
    console.error("Saving quote request failed:", error); // shows in the terminal / Vercel logs
    return fail("Something went wrong on our end. Please try again, or call us.");
  }

  return { ok: true };
}
