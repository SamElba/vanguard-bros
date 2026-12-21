import type { Service } from "@/lib/site";

export default function ServiceCard({ title, description }: Service) {
  return (
    <div className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
      <h3 className="text-lg font-semibold text-brand">{title}</h3>
      <p className="mt-2 text-gray-600">{description}</p>
    </div>
  );
}
