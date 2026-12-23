import Image from "next/image";
import Link from "next/link";
import { requireAdmin } from "@/lib/auth";
import { galleryPhotoUrl, type GalleryProject } from "@/lib/gallery";
import { deleteProject, setFlag } from "./actions";

export default async function AdminGalleryPage() {
  const { supabase } = await requireAdmin();
  const { data } = await supabase
    .from("gallery_projects")
    .select("*")
    .order("created_at", { ascending: false });
  const projects = (data ?? []) as GalleryProject[];

  const smallButton = "rounded-md border border-gray-300 px-2.5 py-1 text-xs font-medium hover:border-brand";

  return (
    <section className="mx-auto max-w-5xl px-6 py-10">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold">Gallery</h1>
        <Link href="/admin/gallery/new" className="rounded-lg bg-brand px-4 py-2 text-sm font-semibold text-white hover:bg-brand-dark">
          + Add project
        </Link>
      </div>

      {projects.length === 0 && (
        <p className="mt-10 text-center text-gray-500">No projects yet. Add your best before/after shots!</p>
      )}

      <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {projects.map((p) => (
          <div key={p.id} className={`overflow-hidden rounded-xl border bg-white ${p.published ? "border-gray-200" : "border-dashed border-gray-300 opacity-60"}`}>
            <div className="relative aspect-[4/3] bg-gray-100">
              {/* next/image shrinks big phone photos and serves a size that fits the screen. */}
              <Image src={galleryPhotoUrl(p.after_path)} alt={p.title} fill sizes="(min-width: 1024px) 33vw, 100vw" className="object-cover" />
              <div className="absolute left-2 top-2 flex gap-1">
                {p.featured && <span className="rounded-full bg-yellow-300 px-2 py-0.5 text-xs font-semibold">★ Featured</span>}
                {!p.published && <span className="rounded-full bg-gray-800 px-2 py-0.5 text-xs font-semibold text-white">Hidden</span>}
                {p.before_path && <span className="rounded-full bg-white/90 px-2 py-0.5 text-xs font-semibold">Before/after</span>}
              </div>
            </div>
            <div className="p-4">
              <p className="font-semibold">{p.title}</p>
              <p className="text-sm text-gray-500">
                {p.service}{p.neighbourhood && ` · ${p.neighbourhood}`}
              </p>
              <div className="mt-3 flex flex-wrap gap-2">
                <form action={setFlag.bind(null, p.id, "featured", !p.featured)}>
                  <button className={smallButton}>{p.featured ? "Unfeature" : "Feature"}</button>
                </form>
                <form action={setFlag.bind(null, p.id, "published", !p.published)}>
                  <button className={smallButton}>{p.published ? "Hide" : "Show"}</button>
                </form>
                <form action={deleteProject.bind(null, p.id)}>
                  <button className={`${smallButton} hover:border-red-600 hover:text-red-600`}>Delete</button>
                </form>
              </div>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
