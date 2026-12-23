import Link from "next/link";
import ProjectCard from "@/components/ProjectCard";
import { getPublishedProjects } from "@/lib/gallery-data";

// "Our recent work" on the homepage: up to 3 projects you marked as Featured.
// Shows nothing at all until you've featured at least one.
export default async function FeaturedWork() {
  const projects = await getPublishedProjects({ featuredOnly: true, limit: 3 });
  if (projects.length === 0) return null;

  return (
    <section className="mx-auto max-w-6xl px-6 py-16">
      <h2 className="text-center text-3xl font-bold">Our recent work</h2>
      <p className="mt-2 text-center text-gray-600">Drag the slider to see the difference.</p>
      <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {projects.map((p) => (
          <ProjectCard key={p.id} project={p} />
        ))}
      </div>
      <div className="mt-8 text-center">
        <Link href="/gallery" className="font-semibold text-brand hover:underline">
          See all our work →
        </Link>
      </div>
    </section>
  );
}
