"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireAdmin } from "@/lib/auth";
import { createSupabaseServer } from "@/lib/supabase-server";
import { isStatus, type FormState } from "./requests";

export async function signOut() {
  const supabase = await createSupabaseServer();
  await supabase.auth.signOut(); // deletes the login cookie
  redirect("/login");
}

// Called by the status buttons on a request's page.
export async function updateStatus(id: string, status: string) {
  // Every action checks for itself. Never assume "only admins can see the button".
  const { supabase } = await requireAdmin();
  if (!isStatus(status) || status === "closed") throw new Error("Use the close form to close a request.");

  const { error } = await supabase.from("quote_requests").update({ status }).eq("id", id);
  if (error) throw new Error(`Couldn't update status: ${error.message}`);

  // Tell Next.js these pages changed, so they show the new status.
  revalidatePath("/admin");
  revalidatePath(`/admin/requests/${id}`);
}

// ---------- helpers for reading form fields ----------

class InvalidField extends Error {}

// "" -> null, "45.50" -> 45.5, "abc" or "-3" -> error
function money(formData: FormData, field: string, label: string): number | null {
  const raw = String(formData.get(field) ?? "").trim().replace(/[$,\s]/g, "");
  if (raw === "") return null;
  const value = Number(raw);
  if (!Number.isFinite(value) || value < 0 || value > 1_000_000) {
    throw new InvalidField(`${label} must be a number, like 120 or 89.50.`);
  }
  return Math.round(value * 100) / 100; // keep it to cents
}

// "" -> null, "2026-06-14" -> "2026-06-14", anything else -> error
function date(formData: FormData, field: string, label: string): string | null {
  const raw = String(formData.get(field) ?? "").trim();
  if (raw === "") return null;
  if (!/^\d{4}-\d{2}-\d{2}$/.test(raw)) throw new InvalidField(`${label} isn't a valid date.`);
  return raw;
}

// "" -> null, "09:30" -> "09:30", anything else -> error
function time(formData: FormData, field: string, label: string): string | null {
  const raw = String(formData.get(field) ?? "").trim();
  if (raw === "") return null;
  if (!/^([01]\d|2[0-3]):[0-5]\d(:[0-5]\d)?$/.test(raw)) throw new InvalidField(`${label} isn't a valid time.`);
  return raw;
}

// "" -> null, otherwise it must look like a user id
function userId(formData: FormData, field: string): string | null {
  const raw = String(formData.get(field) ?? "").trim();
  if (raw === "") return null;
  if (!/^[0-9a-f-]{36}$/.test(raw)) throw new InvalidField("Pick someone from the list.");
  return raw;
}

// Saves (creates or updates) the staff-only details for one request.
async function saveDetails(id: string, values: Record<string, unknown>): Promise<FormState> {
  const { supabase, user } = await requireAdmin();

  // upsert = "insert, or update if a row for this quote already exists"
  const { error } = await supabase.from("quote_details").upsert({
    quote_id: id,
    ...values,
    updated_at: new Date().toISOString(),
    updated_by: user.id,
  });
  if (error) return { ok: false, message: `Couldn't save: ${error.message}` };

  revalidatePath(`/admin/requests/${id}`);
  revalidatePath("/admin/reports");
  revalidatePath("/admin/schedule");
  return { ok: true, message: "Saved." };
}

// "Job details" form: estimate, agreed date, final price, notes.
export async function saveJobDetails(id: string, _prev: FormState, formData: FormData): Promise<FormState> {
  try {
    const notes = String(formData.get("internal_notes") ?? "").trim();
    if (notes.length > 5000) return { ok: false, message: "Notes are too long." };

    return await saveDetails(id, {
      estimated_price: money(formData, "estimated_price", "Estimated price"),
      agreed_date: date(formData, "agreed_date", "Agreed date"),
      start_time: time(formData, "start_time", "Start time"),
      assigned_to: userId(formData, "assigned_to"),
      final_price: money(formData, "final_price", "Final price"),
      internal_notes: notes || null,
    });
  } catch (e) {
    if (e instanceof InvalidField) return { ok: false, message: e.message };
    throw e;
  }
}

// "Close request" form: was the job done, and what did it earn and cost?
export async function closeRequest(id: string, _prev: FormState, formData: FormData): Promise<FormState> {
  try {
    const outcome = formData.get("outcome");
    if (outcome !== "done" && outcome !== "not_done") {
      return { ok: false, message: "Choose whether the job was done." };
    }

    const values =
      outcome === "done"
        ? {
            outcome,
            completed_on: date(formData, "completed_on", "Completion date"),
            final_price: money(formData, "final_price", "Final price"),
            labour_hours: money(formData, "labour_hours", "Labour hours"),
            labour_cost: money(formData, "labour_cost", "Labour cost"),
            material_cost: money(formData, "material_cost", "Material cost"),
            other_cost: money(formData, "other_cost", "Other costs"),
          }
        : // Not done: clear any job numbers so they don't count in reports.
          { outcome, completed_on: null, labour_hours: null, labour_cost: null, material_cost: null, other_cost: null };

    if (outcome === "done" && (!values.completed_on || values.final_price === null)) {
      return { ok: false, message: "A finished job needs a completion date and a final price." };
    }

    const saved = await saveDetails(id, values);
    if (!saved?.ok) return saved;

    const { supabase } = await requireAdmin();
    const { error } = await supabase.from("quote_requests").update({ status: "closed" }).eq("id", id);
    if (error) return { ok: false, message: `Saved, but couldn't close: ${error.message}` };

    revalidatePath("/admin");
    revalidatePath(`/admin/requests/${id}`);
    return { ok: true, message: "Request closed." };
  } catch (e) {
    if (e instanceof InvalidField) return { ok: false, message: e.message };
    throw e;
  }
}
