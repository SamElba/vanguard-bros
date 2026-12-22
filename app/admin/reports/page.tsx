import Link from "next/link";
import { requireAdmin } from "@/lib/auth";
import { formatMoney, todayInToronto } from "../requests";

const DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/;

// Date helpers that work on "YYYY-MM-DD" strings.
function lastDayOfMonth(year: number, month: number) {
  // Day 0 of the NEXT month is the last day of this one.
  return new Date(Date.UTC(year, month, 0)).toISOString().slice(0, 10);
}
function addDays(day: string, days: number) {
  const d = new Date(`${day}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().slice(0, 10);
}

function presets(today: string) {
  const [y, m] = today.split("-").map(Number);
  const lastMonthYear = m === 1 ? y - 1 : y;
  const lastMonth = m === 1 ? 12 : m - 1;
  const pad = (n: number) => String(n).padStart(2, "0");
  return [
    { label: "This month", from: `${y}-${pad(m)}-01`, to: today },
    {
      label: "Last month",
      from: `${lastMonthYear}-${pad(lastMonth)}-01`,
      to: lastDayOfMonth(lastMonthYear, lastMonth),
    },
    { label: "This year", from: `${y}-01-01`, to: today },
    { label: "Last 12 months", from: addDays(today, -365), to: today },
  ];
}

type JobRow = {
  final_price: number | null;
  labour_hours: number | null;
  labour_cost: number | null;
  material_cost: number | null;
  other_cost: number | null;
  // Supabase returns the joined request as an object (or an array, depending on the relation).
  quote_requests: { service: string } | { service: string }[] | null;
};

export default async function ReportsPage({ searchParams }: PageProps<"/admin/reports">) {
  const { supabase } = await requireAdmin();

  // The period comes from the URL (?from=2026-06-01&to=2026-06-30). Default: this month.
  const today = todayInToronto();
  const options = presets(today);
  const params = await searchParams;
  const from = typeof params.from === "string" && DATE_PATTERN.test(params.from) ? params.from : options[0].from;
  const to = typeof params.to === "string" && DATE_PATTERN.test(params.to) ? params.to : options[0].to;

  // 1. Finished jobs in the period, with the service from the linked request.
  const { data: jobsData, error } = await supabase
    .from("quote_details")
    .select("final_price, labour_hours, labour_cost, material_cost, other_cost, quote_requests(service)")
    .eq("outcome", "done")
    .gte("completed_on", from)
    .lte("completed_on", to);
  const jobs = (jobsData ?? []) as JobRow[];

  // 2. How many requests came in during the period (Toronto time, roughly: ignores daylight saving).
  const { count: received } = await supabase
    .from("quote_requests")
    .select("*", { count: "exact", head: true })
    .gte("created_at", `${from}T00:00:00-05:00`)
    .lt("created_at", `${addDays(to, 1)}T00:00:00-05:00`);

  // 3. Add everything up. `?? 0` treats empty fields as zero.
  const sum = (pick: (j: JobRow) => number | null) => jobs.reduce((total, j) => total + (pick(j) ?? 0), 0);
  const revenue = sum((j) => j.final_price);
  const labour = sum((j) => j.labour_cost);
  const materials = sum((j) => j.material_cost);
  const other = sum((j) => j.other_cost);
  const hours = sum((j) => j.labour_hours);
  const costs = labour + materials + other;
  const profit = revenue - costs;
  const margin = revenue > 0 ? Math.round((profit / revenue) * 100) : 0;

  // 4. The same numbers per service, to see which services are worth the most.
  const byService = new Map<string, { jobs: number; revenue: number; profit: number }>();
  for (const job of jobs) {
    const request = Array.isArray(job.quote_requests) ? job.quote_requests[0] : job.quote_requests;
    const service = request?.service ?? "Unknown";
    const row = byService.get(service) ?? { jobs: 0, revenue: 0, profit: 0 };
    const jobCosts = (job.labour_cost ?? 0) + (job.material_cost ?? 0) + (job.other_cost ?? 0);
    row.jobs += 1;
    row.revenue += job.final_price ?? 0;
    row.profit += (job.final_price ?? 0) - jobCosts;
    byService.set(service, row);
  }
  const services = [...byService.entries()].sort((a, b) => b[1].revenue - a[1].revenue);

  const cards = [
    { label: "Revenue", value: formatMoney(revenue) },
    { label: "Costs", value: formatMoney(costs) },
    { label: "Profit", value: formatMoney(profit), highlight: true },
    { label: "Profit margin", value: `${margin}%` },
    { label: "Jobs done", value: String(jobs.length) },
    { label: "Average job", value: formatMoney(jobs.length ? revenue / jobs.length : 0) },
    { label: "Revenue per labour hour", value: hours > 0 ? formatMoney(revenue / hours) : "—" },
    { label: "Requests received", value: String(received ?? 0) },
  ];

  return (
    <section className="mx-auto max-w-5xl px-6 py-10">
      <h1 className="text-3xl font-bold">Reports</h1>
      <p className="mt-1 text-gray-500">
        Finished jobs completed from {from} to {to}.
      </p>

      {/* Period picker: preset links, plus a small form for any custom range. */}
      <div className="mt-6 flex flex-wrap items-end gap-2">
        {options.map((p) => (
          <Link
            key={p.label}
            href={`/admin/reports?from=${p.from}&to=${p.to}`}
            className={`rounded-lg px-3 py-1.5 text-sm font-medium ${
              p.from === from && p.to === to ? "bg-brand text-white" : "bg-gray-100 text-gray-700 hover:bg-gray-200"
            }`}
          >
            {p.label}
          </Link>
        ))}
        {/* A GET form just puts the fields into the URL, e.g. ?from=...&to=... */}
        <form className="flex items-end gap-2 text-sm">
          <input type="date" name="from" defaultValue={from} className="rounded-lg border border-gray-300 px-2 py-1" />
          <span className="pb-1">to</span>
          <input type="date" name="to" defaultValue={to} className="rounded-lg border border-gray-300 px-2 py-1" />
          <button type="submit" className="rounded-lg bg-gray-800 px-3 py-1.5 font-medium text-white">Show</button>
        </form>
      </div>

      {error && <p className="mt-6 text-red-700">Couldn&apos;t load the report: {error.message}</p>}

      <div className="mt-8 grid grid-cols-2 gap-4 sm:grid-cols-4">
        {cards.map((c) => (
          <div key={c.label} className="rounded-xl border border-gray-200 bg-white p-4">
            <p className="text-sm text-gray-500">{c.label}</p>
            <p className={`mt-1 text-2xl font-bold ${c.highlight ? (profit >= 0 ? "text-brand" : "text-red-600") : ""}`}>
              {c.value}
            </p>
          </div>
        ))}
      </div>

      <div className="mt-8 grid gap-6 sm:grid-cols-2">
        <div className="rounded-xl border border-gray-200 bg-white p-6">
          <h2 className="font-semibold">Where the money went</h2>
          <dl className="mt-3 space-y-2 text-sm">
            {[["Labour", labour], ["Materials", materials], ["Other (fuel, dump fees...)", other]].map(([label, amount]) => (
              <div key={label as string} className="flex justify-between">
                <dt className="text-gray-600">{label}</dt>
                <dd className="font-medium">{formatMoney(amount as number)}</dd>
              </div>
            ))}
          </dl>
        </div>

        <div className="rounded-xl border border-gray-200 bg-white p-6">
          <h2 className="font-semibold">By service</h2>
          {services.length === 0 ? (
            <p className="mt-3 text-sm text-gray-500">No finished jobs in this period yet.</p>
          ) : (
            <table className="mt-3 w-full text-sm">
              <thead className="text-left text-gray-500">
                <tr><th className="font-normal">Service</th><th className="font-normal">Jobs</th><th className="font-normal">Revenue</th><th className="font-normal">Profit</th></tr>
              </thead>
              <tbody>
                {services.map(([service, row]) => (
                  <tr key={service} className="border-t border-gray-100">
                    <td className="py-1.5">{service}</td>
                    <td>{row.jobs}</td>
                    <td>{formatMoney(row.revenue)}</td>
                    <td className={row.profit < 0 ? "text-red-600" : ""}>{formatMoney(row.profit)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </section>
  );
}
