import Icon from "@/components/icons";
import type { Service } from "@/lib/site";

// A component is a function that returns HTML-like markup (JSX).
// "Props" are its inputs, like constructor parameters in Java.
export default function ServiceCard({ title, description, icon, startingAt }: Service) {
  return (
    <div className="group h-full rounded-2xl border border-gray-200 bg-white p-6 shadow-sm transition hover:-translate-y-1 hover:shadow-md">
      <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-green-50 text-brand transition group-hover:bg-brand group-hover:text-white">
        <Icon name={icon} />
      </div>
      <h3 className="mt-4 text-lg font-semibold">{title}</h3>
      <p className="mt-2 text-gray-600">{description}</p>
      {startingAt !== undefined && (
        <p className="mt-4 text-sm font-semibold text-brand">From ${startingAt}</p>
      )}
    </div>
  );
}
