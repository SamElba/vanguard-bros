"use server";

import { revalidatePath, updateTag } from "next/cache";
import { requireAdmin } from "@/lib/auth";
import { services } from "@/lib/site";
import { GALLERY_BUCKET } from "@/lib/gallery";

// Photo names the form creates: a random ID + extension.
const PATH_PATTERN = /^[0-9a-f-]{36}\.(jpeg|png|webp)$/;
const UUID_PATTERN = /^[0-9a-f-]{36}$/;

export type NewProject = {
  title: string;
  service: string;
  neighbourhood: string;
  description: string;
  completedOn: string;
  beforePath: string | null;
  afterPath: string;
  featured: boolean;
  quoteId: string;
};

export async function createProject(input: NewProject): Promise<{ ok: boolean; error?: string }> {
  const { supabase } = await requireAdmin();

  const title = String(input.title ?? "").trim();
  const neighbourhood = String(input.neighbourhood ?? "").trim();
  const description = String(input.description ?? "").trim();
  const completedOn = String(input.completedOn ?? "");
  const quoteId = String(input.quoteId ?? "");

  if (!title || title.length > 120) return { ok: false, error: "Please give the project a short title." };
  if (![...services.map((s) => s.title), "Other"].includes(input.service)) {
    return { ok: false, error: "Please choose a service." };
  }
  if (neighbourhood.length > 80 || description.length > 1000) {
    return { ok: false, error: "The neighbourhood or description is too long." };
  }
  if (completedOn && !/^\d{4}-\d{2}-\d{2}$/.test(completedOn)) return { ok: false, error: "Invalid date." };
  if (!PATH_PATTERN.test(String(input.afterPath))) return { ok: false, error: "An 'after' photo is required." };
  if (input.beforePath && !PATH_PATTERN.test(String(input.beforePath))) {
    return { ok: false, error: "Something was wrong with the 'before' photo." };
  }
  if (quoteId && !UUID_PATTERN.test(quoteId)) return { ok: false, error: "Invalid job." };

  const { error } = await supabase.from("gallery_projects").insert({
    title,
    service: input.service,
    neighbourhood: neighbourhood || null,
    description: description || null,
    completed_on: completedOn || null,
    before_path: input.beforePath || null,
    after_path: input.afterPath,
    featured: Boolean(input.featured),
    quote_id: quoteId || null,
  });
  if (error) return { ok: false, error: `Couldn't save: ${error.message}` };

  revalidatePath("/admin/gallery");
  updateTag("gallery"); // refresh the public gallery and homepage right away
  return { ok: true };
}

// Used by the Feature / Hide buttons. `field` is limited to these two on purpose.
export async function setFlag(id: string, field: "featured" | "published", value: boolean) {
  const { supabase } = await requireAdmin();
  if (field !== "featured" && field !== "published") throw new Error("Unknown field");

  const { error } = await supabase.from("gallery_projects").update({ [field]: value }).eq("id", id);
  if (error) throw new Error(error.message);
  revalidatePath("/admin/gallery");
  updateTag("gallery"); // refresh the public gallery and homepage right away
}

export async function deleteProject(id: string) {
  const { supabase } = await requireAdmin();

  // Find the photos first, so we can delete the files too (not just the row).
  const { data } = await supabase
    .from("gallery_projects")
    .select("before_path, after_path")
    .eq("id", id)
    .maybeSingle();

  const { error } = await supabase.from("gallery_projects").delete().eq("id", id);
  if (error) throw new Error(error.message);

  const paths = [data?.before_path, data?.after_path].filter((p): p is string => Boolean(p));
  if (paths.length) await supabase.storage.from(GALLERY_BUCKET).remove(paths);

  revalidatePath("/admin/gallery");
  updateTag("gallery"); // refresh the public gallery and homepage right away
}
