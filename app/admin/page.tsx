import { requireAdmin } from "@/lib/auth";

export default async function AdminHome() {
  // Check again here: layouts and pages load separately, so each page protects itself.
  const { supabase } = await requireAdmin();

  // count: "exact" + head: true = "just tell me how many rows, don't send them".
  const { count, error } = await supabase
    .from("quote_requests")
    .select("*", { count: "exact", head: true })
    .eq("status", "new");

  return (
    <section className="mx-auto max-w-5xl px-6 py-12">
      <h1 className="text-3xl font-bold">Dashboard</h1>
      {error ? (
        <p className="mt-4 text-red-700">Couldn&apos;t load requests: {error.message}</p>
      ) : (
        <p className="mt-4 text-lg text-gray-600">
          You have <strong className="text-brand">{count ?? 0}</strong> new quote{" "}
          {count === 1 ? "request" : "requests"}.
        </p>
      )}
      <p className="mt-2 text-sm text-gray-500">The full list is coming in the next sitting.</p>
    </section>
  );
}
