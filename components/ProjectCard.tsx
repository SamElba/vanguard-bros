import Image from "next/image";
import BeforeAfterSlider from "@/components/BeforeAfterSlider";
import { galleryPhotoUrl } from "@/lib/gallery";
import type { PublicProject } from "@/lib/gallery-data";

const sizes = "(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw";

export default function ProjectCard({ project }: { project: PublicProject }) {
  const after = galleryPhotoUrl(project.after_path);

  return (
    <article className="overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm">
      <div className="relative aspect-[4/5] bg-gray-100">
        {project.before_path ? (
          <BeforeAfterSlider before={galleryPhotoUrl(project.before_path)} after={after} alt={project.title} sizes={sizes} />
        ) : (
          <Image src={after} alt={project.title} fill sizes={sizes} className="object-cover" />
        )}
      </div>
      <div className="p-5">
        <p className="text-xs font-semibold uppercase tracking-wide text-brand">{project.service}</p>
        <h3 className="mt-1 text-lg font-semibold">{project.title}</h3>
        {project.neighbourhood && <p className="text-sm text-gray-500">{project.neighbourhood}</p>}
        {project.description && <p className="mt-2 text-sm text-gray-600">{project.description}</p>}
      </div>
    </article>
  );
}
