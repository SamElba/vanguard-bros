import Link from "next/link";
import { requireAdmin } from "@/lib/auth";
import GalleryForm from "./GalleryForm";

export default async function NewGalleryProjectPage({ searchParams }: PageProps<"/admin/gallery/new">) {
  const { supabase } = await requireAdmin();
  const { quote } = await searchParams;

  // Closed requests, for the "Linked job" dropdown.
  const { data } = await supabase
    .from("quote_requests")
    .select("id, name, service")
    .eq("status", "closed")
    .order("created_at", { ascending: false })
    .limit(50);
  const jobs = data ?? [];

  // Arriving from a job's "Add to gallery" button: /admin/gallery/new?quote=<id>
  const preselectedJob = jobs.find((j) => j.id === quote);

  return (
    <section className="mx-auto max-w-3xl px-6 py-10">
      <Link href="/admin/gallery" className="text-sm text-gray-500 hover:text-brand">← Gallery</Link>
      <h1 className="mt-4 text-3xl font-bold">Add a project</h1>
      <p className="mt-1 text-gray-500">
        Tip: take the before and after photos from the same spot and angle. It makes the slider look great.
      </p>
      <div className="mt-8">
        <GalleryForm jobs={jobs} preselectedJob={preselectedJob} />
      </div>
    </section>
  );
}
