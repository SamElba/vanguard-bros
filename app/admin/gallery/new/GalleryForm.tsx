"use client";

import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { createSupabaseBrowser } from "@/lib/supabase-browser";
import { GALLERY_BUCKET } from "@/lib/gallery";
import { services } from "@/lib/site";
import { createProject } from "../actions";
import PhotoField from "./PhotoField";

const inputClass =
  "mt-1 w-full rounded-lg border border-gray-300 px-3 py-2 focus:border-brand focus:outline-none";
const labelClass = "block text-sm font-medium text-gray-700";

type Job = { id: string; name: string; service: string };
type Props = { jobs: Job[]; preselectedJob?: Job };

export default function GalleryForm({ jobs, preselectedJob }: Props) {
  const router = useRouter(); // lets us move to another page from code
  const [before, setBefore] = useState<File | null>(null);
  const [after, setAfter] = useState<File | null>(null);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  async function upload(file: File) {
    const supabase = createSupabaseBrowser();
    const path = `${crypto.randomUUID()}.${file.type.split("/")[1]}`;
    const { error } = await supabase.storage.from(GALLERY_BUCKET).upload(path, file, { contentType: file.type });
    if (error) throw new Error(error.message);
    return path;
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formElement = event.currentTarget; // keep a handle on the form for resetting later
    const form = new FormData(formElement);
    if (!after) return setError("Please add an 'after' photo. It's the one people want to see.");

    setSaving(true);
    setError("");
    try {
      const afterPath = await upload(after);
      const beforePath = before ? await upload(before) : null;

      const result = await createProject({
        title: String(form.get("title") ?? ""),
        service: String(form.get("service") ?? ""),
        neighbourhood: String(form.get("neighbourhood") ?? ""),
        description: String(form.get("description") ?? ""),
        completedOn: String(form.get("completedOn") ?? ""),
        featured: form.get("featured") === "on",
        quoteId: String(form.get("quoteId") ?? ""),
        beforePath,
        afterPath,
      });
      if (!result.ok) throw new Error(result.error);

      // Clear everything before leaving. Next.js keeps recently visited pages alive in
      // the background (so "back" is instant), which means this form would otherwise
      // still be filled in next time you open it.
      formElement.reset();
      setBefore(null);
      setAfter(null);
      setSaving(false);

      router.push("/admin/gallery"); // back to the list
    } catch (e) {
      setError(e instanceof Error ? e.message : "Something went wrong.");
      setSaving(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      <div className="grid gap-4 sm:grid-cols-2">
        <PhotoField label="Before (optional)" file={before} onChange={setBefore} onError={setError} />
        <PhotoField label="After" file={after} onChange={setAfter} onError={setError} />
      </div>

      <div>
        <label htmlFor="title" className={labelClass}>Title</label>
        <input id="title" name="title" required maxLength={120}
          placeholder="Overgrown backyard brought back to life" className={inputClass} />
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <div>
          <label htmlFor="service" className={labelClass}>Service</label>
          <select id="service" name="service" required defaultValue={preselectedJob?.service ?? ""} className={inputClass}>
            <option value="" disabled>Choose a service</option>
            {services.map((s) => <option key={s.title} value={s.title}>{s.title}</option>)}
            <option value="Other">Other</option>
          </select>
        </div>
        <div>
          <label htmlFor="neighbourhood" className={labelClass}>Neighbourhood</label>
          <input id="neighbourhood" name="neighbourhood" maxLength={80}
            placeholder="Not the street address" className={inputClass} />
        </div>
        <div>
          <label htmlFor="completedOn" className={labelClass}>Completed</label>
          <input id="completedOn" name="completedOn" type="date" className={inputClass} />
        </div>
      </div>

      <div>
        <label htmlFor="description" className={labelClass}>Description (optional)</label>
        <textarea id="description" name="description" rows={3} maxLength={1000}
          placeholder="What we did, how long it took, what the customer wanted..." className={inputClass} />
      </div>

      <div>
        <label htmlFor="quoteId" className={labelClass}>Linked job (optional, only staff see this)</label>
        <select id="quoteId" name="quoteId" defaultValue={preselectedJob?.id ?? ""} className={inputClass}>
          <option value="">None</option>
          {jobs.map((j) => <option key={j.id} value={j.id}>{j.name} · {j.service}</option>)}
        </select>
      </div>

      <label className="flex items-center gap-2">
        <input type="checkbox" name="featured" />
        Feature on the homepage
      </label>

      {error && <p className="rounded-lg bg-red-50 p-3 text-sm text-red-700">{error}</p>}

      <button type="submit" disabled={saving}
        className="w-full rounded-lg bg-brand px-6 py-3 font-semibold text-white hover:bg-brand-dark disabled:opacity-60">
        {saving ? "Uploading..." : "Add to gallery"}
      </button>
    </form>
  );
}
