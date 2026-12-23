// Shared building blocks for the admin quote-request pages.

export const STATUSES = ["new", "contacted", "quoted", "closed"] as const;
export type Status = (typeof STATUSES)[number];

export const statusLabels: Record<Status, string> = {
  new: "New",
  contacted: "Contacted",
  quoted: "Quoted",
  closed: "Closed",
};

// Tailwind colours for each status badge.
export const statusColors: Record<Status, string> = {
  new: "bg-blue-100 text-blue-800",
  contacted: "bg-yellow-100 text-yellow-800",
  quoted: "bg-purple-100 text-purple-800",
  closed: "bg-gray-200 text-gray-700",
};

export function isStatus(value: unknown): value is Status {
  return STATUSES.includes(value as Status);
}

// One row of the quote_requests table, as the database sends it.
export type QuoteRequest = {
  id: string;
  created_at: string;
  name: string;
  contact_method: "phone" | "text" | "email";
  phone: string | null;
  email: string | null;
  address: string;
  service: string;
  description: string | null;
  photo_paths: string[];
  status: Status;
};

// The server runs in UTC, so always say which time zone to show dates in.
export function formatDate(iso: string) {
  return new Date(iso).toLocaleString("en-CA", {
    timeZone: "America/Toronto",
    dateStyle: "medium",
    timeStyle: "short",
  });
}

// The staff-only row for one request (quote_details table).
export type QuoteDetails = {
  quote_id: string;
  estimated_price: number | null;
  agreed_date: string | null; // "YYYY-MM-DD"
  start_time: string | null; // "09:30:00"
  assigned_to: string | null; // an admin's user_id
  final_price: number | null;
  internal_notes: string | null;
  outcome: "done" | "not_done" | null;
  completed_on: string | null;
  labour_hours: number | null;
  labour_cost: number | null;
  material_cost: number | null;
  other_cost: number | null;
  updated_at: string;
};

// What our forms' server actions send back.
export type FormState = { ok: boolean; message: string } | null;

const moneyFormat = new Intl.NumberFormat("en-CA", { style: "currency", currency: "CAD" });
export function formatMoney(amount: number | null | undefined) {
  return moneyFormat.format(amount ?? 0);
}

// Today's date in Toronto as "YYYY-MM-DD" (the server itself runs on UTC).
export function todayInToronto() {
  return new Date().toLocaleDateString("en-CA", { timeZone: "America/Toronto" });
}

// A team member, for "Assigned to" menus and the schedule.
export type TeamMember = { user_id: string; display_name: string | null; active: boolean };

// "14:30:00" -> "2:30 PM"
export function formatTime(time: string | null) {
  if (!time) return "";
  const [h, m] = time.split(":").map(Number);
  return `${h % 12 || 12}:${String(m).padStart(2, "0")} ${h < 12 ? "AM" : "PM"}`;
}

// "2026-06-14" -> "Sunday, June 14". (Noon UTC so the day never shifts.)
export function formatDay(day: string) {
  return new Date(`${day}T12:00:00Z`).toLocaleDateString("en-CA", {
    timeZone: "UTC",
    weekday: "long",
    month: "long",
    day: "numeric",
  });
}
