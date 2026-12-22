import Link from "next/link";
import { requireAdmin } from "@/lib/auth";
import StatusBadge from "./StatusBadge";
import { STATUSES, formatDate, isStatus, statusLabels, type QuoteRequest } from "./requests";

export default async function AdminHome({ searchParams }: PageProps<"/admin">) {
  const { supabase } = await requireAdmin();

  // The filter comes from the URL: /admin?status=quoted. No filter = "new".
  const { status: param } = await searchParams;
  const filter = param === "all" ? "all" : isStatus(param) ? param : "new";

  // Build the query step by step, then run it with `await`.
  let query = supabase
    .from("quote_requests")
    .select("id, created_at, name, service, address, status")
    .order("created_at", { ascending: false }) // newest first
    .limit(100);
  if (filter !== "all") query = query.eq("status", filter);

  const { data, error } = await query;
  const requests = (data ?? []) as Pick<
    QuoteRequest,
    "id" | "created_at" | "name" | "service" | "address" | "status"
  >[];

  const tabs = [...STATUSES, "all"] as const;

  return (
    <section className="mx-auto max-w-5xl px-6 py-10">
      <h1 className="text-3xl font-bold">Quote requests</h1>

      {/* Filter tabs: each one is just a link with a different ?status= */}
      <nav className="mt-6 flex flex-wrap gap-2">
        {tabs.map((tab) => (
          <Link
            key={tab}
            href={`/admin?status=${tab}`}
            className={`rounded-lg px-3 py-1.5 text-sm font-medium ${
              tab === filter ? "bg-brand text-white" : "bg-gray-100 text-gray-700 hover:bg-gray-200"
            }`}
          >
            {tab === "all" ? "All" : statusLabels[tab]}
          </Link>
        ))}
      </nav>

      {error && <p className="mt-6 text-red-700">Couldn&apos;t load requests: {error.message}</p>}

      {!error && requests.length === 0 && (
        <p className="mt-10 text-center text-gray-500">Nothing here right now.</p>
      )}

      <ul className="mt-6 divide-y divide-gray-200 rounded-xl border border-gray-200 bg-white">
        {requests.map((r) => (
          <li key={r.id}>
            <Link
              href={`/admin/requests/${r.id}`}
              className="flex flex-col gap-1 px-5 py-4 hover:bg-gray-50 sm:flex-row sm:items-center sm:justify-between"
            >
              <div>
                <p className="font-semibold">
                  {r.name} <span className="font-normal text-gray-500">· {r.service}</span>
                </p>
                <p className="text-sm text-gray-500">{r.address}</p>
              </div>
              <div className="flex items-center gap-3 text-sm text-gray-500">
                {formatDate(r.created_at)}
                <StatusBadge status={r.status} />
              </div>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
