import type { Metadata } from "next";
import Link from "next/link";
import { getPublishedProjects } from "@/lib/gallery-data";
import { site } from "@/lib/site";
import GalleryGrid from "./GalleryGrid";

export const metadata: Metadata = {
  title: `Our work | ${site.name}`,
  description: `Before and after photos of real lawn care and yard cleanup jobs by ${site.name}.`,
};

export default async function GalleryPage() {
  const projects = await getPublishedProjects();

  return (
    <section className="mx-auto max-w-6xl px-6 py-16">
      <div className="text-center">
        <h1 className="text-4xl font-bold">Our work</h1>
        <p className="mx-auto mt-3 max-w-2xl text-lg text-gray-600">
          Real yards, real results. Drag the slider on any photo to see the before and after.
        </p>
      </div>

      {projects.length === 0 ? (
        <p className="mt-12 text-center text-gray-500">New projects coming soon.</p>
      ) : (
        <GalleryGrid projects={projects} />
      )}

      <div className="mt-16 rounded-2xl bg-green-50 p-10 text-center">
        <h2 className="text-2xl font-bold">Want results like these?</h2>
        <Link href="/quote" className="mt-6 inline-block rounded-lg bg-brand px-6 py-3 font-semibold text-white hover:bg-brand-dark">
          Get a free quote
        </Link>
      </div>
    </section>
  );
}
