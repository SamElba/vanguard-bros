"use client";

import { useState } from "react";
import ProjectCard from "@/components/ProjectCard";
import type { PublicProject } from "@/lib/gallery-data";

// Filtering happens in the browser: the page loads every project once,
// and the buttons just choose which ones to show.
export default function GalleryGrid({ projects }: { projects: PublicProject[] }) {
  const [filter, setFilter] = useState("All");
  const services = ["All", ...new Set(projects.map((p) => p.service))];
  const shown = filter === "All" ? projects : projects.filter((p) => p.service === filter);

  return (
    <>
      {services.length > 2 && (
        <div className="mt-8 flex flex-wrap justify-center gap-2">
          {services.map((s) => (
            <button
              key={s}
              onClick={() => setFilter(s)}
              className={`rounded-full px-4 py-1.5 text-sm font-medium ${
                s === filter ? "bg-brand text-white" : "bg-gray-100 text-gray-700 hover:bg-gray-200"
              }`}
            >
              {s}
            </button>
          ))}
        </div>
      )}
      <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {shown.map((p) => (
          <ProjectCard key={p.id} project={p} />
        ))}
      </div>
    </>
  );
}
