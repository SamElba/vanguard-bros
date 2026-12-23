import Link from "next/link";
import { requireAdmin } from "@/lib/auth";
import { formatDay, formatTime, todayInToronto, type QuoteRequest, type TeamMember } from "../requests";

// One open job with its schedule info.
type Job = Pick<QuoteRequest, "id" | "name" | "service" | "address" | "phone" | "status"> & {
  date: string | null;
  time: string | null;
  assignedTo: string | null;
};

// Builds an "add to Google Calendar" link for one job.
function calendarLink(job: Job) {
  const day = job.date!.replaceAll("-", "");
  let dates: string;
  if (job.time) {
    const [h, m] = job.time.split(":").map(Number);
    const end = `${String(Math.min(h + 2, 23)).padStart(2, "0")}${String(m).padStart(2, "0")}00`; // guess: 2 hours
    dates = `${day}T${job.time.replaceAll(":", "").slice(0, 4)}00/${day}T${end}`;
  } else {
    const next = new Date(`${job.date}T12:00:00Z`);
    next.setUTCDate(next.getUTCDate() + 1);
    dates = `${day}/${next.toISOString().slice(0, 10).replaceAll("-", "")}`; // all-day event
  }
  const params = new URLSearchParams({
    action: "TEMPLATE",
    text: `${job.service}: ${job.name}`,
    dates,
    ctz: "America/Toronto",
    location: job.address,
    details: job.phone ? `Phone: ${job.phone}` : "",
  });
  return `https://calendar.google.com/calendar/render?${params}`;
}

export default async function SchedulePage({ searchParams }: PageProps<"/admin/schedule">) {
  const { supabase, user } = await requireAdmin();
  const { who } = await searchParams;
  const onlyMine = who === "me";

  // Every request that isn't closed, with its staff details attached.
  // "quote_details(...)" asks Supabase to join the matching quote_details row.
  const { data, error } = await supabase
    .from("quote_requests")
    .select("id, name, service, address, phone, status, quote_details(agreed_date, start_time, assigned_to)")
    .neq("status", "closed")
    .order("created_at", { ascending: true })
    .limit(300);

  const { data: teamRows } = await supabase.from("admins").select("user_id, display_name, active");
  const names = new Map((teamRows as TeamMember[] | null)?.map((m) => [m.user_id, m.display_name ?? "Admin"]));

  // Flatten the joined row into one simple object per job.
  let jobs: Job[] = (data ?? []).map((r) => {
    const d = Array.isArray(r.quote_details) ? r.quote_details[0] : r.quote_details;
    return {
      id: r.id, name: r.name, service: r.service, address: r.address, phone: r.phone, status: r.status,
      date: d?.agreed_date ?? null,
      time: d?.start_time ?? null,
      assignedTo: d?.assigned_to ?? null,
    };
  });
  if (onlyMine) jobs = jobs.filter((j) => j.assignedTo === user.id);

  const today = todayInToronto();
  // Sort by date, then time ("" sorts first, so all-day jobs come before timed ones).
  const byDateTime = (a: Job, b: Job) =>
    `${a.date}${a.time ?? ""}`.localeCompare(`${b.date}${b.time ?? ""}`);

  const upcoming = jobs.filter((j) => j.date && j.date >= today).sort(byDateTime);
  const overdue = jobs.filter((j) => j.date && j.date < today).sort(byDateTime);
  const needsDate = jobs.filter((j) => !j.date && (j.status === "contacted" || j.status === "quoted"));

  // Group upcoming jobs by day: { "2026-06-14": [job, job], ... }
  const days = new Map<string, Job[]>();
  for (const job of upcoming) days.set(job.date!, [...(days.get(job.date!) ?? []), job]);

  return (
    <section className="mx-auto max-w-5xl px-6 py-10">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold">Schedule</h1>
          <p className="mt-1 text-gray-500">Set a job&apos;s date, time and person in its Job details.</p>
        </div>
        <nav className="flex gap-2">
          {[{ href: "/admin/schedule", label: "Everyone", on: !onlyMine }, { href: "/admin/schedule?who=me", label: "Mine", on: onlyMine }].map((t) => (
            <Link key={t.label} href={t.href}
              className={`rounded-lg px-3 py-1.5 text-sm font-medium ${t.on ? "bg-brand text-white" : "bg-gray-100 text-gray-700 hover:bg-gray-200"}`}>
              {t.label}
            </Link>
          ))}
        </nav>
      </div>

      {error && <p className="mt-6 text-red-700">Couldn&apos;t load the schedule: {error.message}</p>}

      {overdue.length > 0 && (
        <div className="mt-8 rounded-xl border border-red-200 bg-red-50 p-5">
          <h2 className="font-semibold text-red-800">Date has passed, but the job isn&apos;t closed ({overdue.length})</h2>
          <p className="text-sm text-red-700">Close them (so they count in Reports) or give them a new date.</p>
          <JobList jobs={overdue} names={names} showDate />
        </div>
      )}

      {upcoming.length === 0 && <p className="mt-10 text-center text-gray-500">No upcoming jobs scheduled.</p>}

      {[...days].map(([day, dayJobs]) => (
        <div key={day} className="mt-8">
          <h2 className="text-lg font-semibold">
            {day === today ? "Today · " : ""}{formatDay(day)}
          </h2>
          <JobList jobs={dayJobs} names={names} />
        </div>
      ))}

      {needsDate.length > 0 && (
        <div className="mt-10">
          <h2 className="text-lg font-semibold">Needs a date ({needsDate.length})</h2>
          <p className="text-sm text-gray-500">Contacted or quoted, but not scheduled yet.</p>
          <JobList jobs={needsDate} names={names} />
        </div>
      )}
    </section>
  );
}

function JobList({ jobs, names, showDate = false }: { jobs: Job[]; names: Map<string, string>; showDate?: boolean }) {
  return (
    <ul className="mt-3 divide-y divide-gray-200 rounded-xl border border-gray-200 bg-white">
      {jobs.map((j) => (
        <li key={j.id} className="flex flex-col gap-2 px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
          <Link href={`/admin/requests/${j.id}`} className="group">
            <p className="font-semibold group-hover:text-brand">
              <span className="mr-2 inline-block w-20 text-gray-500">
                {showDate && j.date ? j.date.slice(5) : formatTime(j.time) || "Any time"}
              </span>
              {j.name} <span className="font-normal text-gray-500">· {j.service}</span>
            </p>
            <p className="text-sm text-gray-500 sm:ml-22">{j.address}</p>
          </Link>
          <div className="flex flex-wrap items-center gap-3 text-sm">
            <span className={j.assignedTo ? "text-gray-700" : "text-amber-700"}>
              {j.assignedTo ? names.get(j.assignedTo) ?? "Admin" : "Unassigned"}
            </span>
            <a href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(j.address)}`}
              target="_blank" rel="noreferrer" className="text-brand hover:underline">Maps</a>
            {j.date && (
              <a href={calendarLink(j)} target="_blank" rel="noreferrer" className="text-brand hover:underline">+ Calendar</a>
            )}
          </div>
        </li>
      ))}
    </ul>
  );
}
