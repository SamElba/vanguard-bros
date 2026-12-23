import Link from "next/link";
import { headers } from "next/headers";
import { notFound } from "next/navigation";
import Stars from "@/components/Stars";
import { requireAdmin } from "@/lib/auth";
import type { Review } from "@/lib/reviews";
import { updateStatus } from "../../actions";
import { createReviewLink } from "../../reviews/actions";
import StatusBadge from "../../StatusBadge";
import {
  formatDate,
  statusLabels,
  todayInToronto,
  type QuoteDetails,
  type QuoteRequest,
  type TeamMember,
} from "../../requests";
import CloseJobForm from "./CloseJobForm";
import JobDetailsForm from "./JobDetailsForm";
import ReviewLink from "./ReviewLink";

const UUID_PATTERN = /^[0-9a-f-]{36}$/;

// The [id] folder name means this page works for any /admin/requests/<something>.
// Next.js gives us that <something> as params.id.
export default async function RequestPage({ params, searchParams }: PageProps<"/admin/requests/[id]">) {
  const { supabase } = await requireAdmin();
  const { id } = await params;
  if (!UUID_PATTERN.test(id)) notFound();

  const { data } = await supabase.from("quote_requests").select("*").eq("id", id).maybeSingle();
  if (!data) notFound(); // shows the 404 page
  const request = data as QuoteRequest;

  // The staff-only details (may not exist yet if nobody has filled them in).
  const { data: detailsRow } = await supabase
    .from("quote_details")
    .select("*")
    .eq("quote_id", id)
    .maybeSingle();
  const details = detailsRow as QuoteDetails | null;

  // Active team members, for the "Assigned to" menu.
  const { data: teamRows } = await supabase
    .from("admins")
    .select("user_id, display_name, active")
    .eq("active", true)
    .order("display_name");
  const team = (teamRows ?? []) as TeamMember[];

  // This job's review link, if one was made.
  const { data: reviewRow } = await supabase.from("reviews").select("*").eq("quote_id", id).maybeSingle();
  const review = reviewRow as Review | null;

  // Build the review link from the address you're on right now, so on your
  // computer it's http://localhost:3000/... and on the live site it's the real one.
  const h = await headers();
  const host = h.get("host") ?? "vanguard-bros.vercel.app";
  const origin = `${host.startsWith("localhost") ? "http" : "https"}://${host}`;

  // Show the close form if "Close request..." was clicked (?close=1) or it's already closed.
  const { close } = await searchParams;
  const showCloseForm = close === "1" || request.status === "closed";

  // The photo bucket is private, so we ask Supabase for temporary links (valid 1 hour).
  let photoUrls: string[] = [];
  if (request.photo_paths.length > 0) {
    const { data: signed } = await supabase.storage
      .from("quote-photos")
      .createSignedUrls(request.photo_paths, 60 * 60);
    photoUrls = (signed ?? []).flatMap((s) => (s.signedUrl ? [s.signedUrl] : []));
  }

  const mapsUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(request.address)}`;

  return (
    <section className="mx-auto max-w-3xl px-6 py-10">
      <Link href="/admin" className="text-sm text-gray-500 hover:text-brand">
        ← All requests
      </Link>

      <div className="mt-4 flex flex-wrap items-center gap-3">
        <h1 className="text-3xl font-bold">{request.name}</h1>
        <StatusBadge status={request.status} />
      </div>
      <p className="mt-1 text-gray-500">
        {request.service} · received {formatDate(request.created_at)}
      </p>

      {/* One-tap actions. On a phone, tel: and sms: open the dialer and messages app. */}
      <div className="mt-6 flex flex-wrap gap-2">
        {request.phone && (
          <a href={`tel:${request.phone}`} className="rounded-lg bg-brand px-4 py-2 text-sm font-semibold text-white hover:bg-brand-dark">
            Call {request.phone}
          </a>
        )}
        {request.phone && (
          <a href={`sms:${request.phone}`} className="rounded-lg border border-gray-300 px-4 py-2 text-sm font-semibold hover:border-brand">
            Text
          </a>
        )}
        {request.email && (
          <a href={`mailto:${request.email}`} className="rounded-lg border border-gray-300 px-4 py-2 text-sm font-semibold hover:border-brand">
            Email {request.email}
          </a>
        )}
        <a href={mapsUrl} target="_blank" rel="noreferrer" className="rounded-lg border border-gray-300 px-4 py-2 text-sm font-semibold hover:border-brand">
          Open in Maps
        </a>
      </div>

      <dl className="mt-8 grid gap-4 rounded-xl border border-gray-200 bg-white p-6 sm:grid-cols-2">
        <div>
          <dt className="text-sm text-gray-500">Prefers</dt>
          <dd className="font-medium capitalize">{request.contact_method}</dd>
        </div>
        <div>
          <dt className="text-sm text-gray-500">Address</dt>
          <dd className="font-medium">{request.address}</dd>
        </div>
        <div className="sm:col-span-2">
          <dt className="text-sm text-gray-500">About the job</dt>
          <dd className="whitespace-pre-line">{request.description || "No description given."}</dd>
        </div>
      </dl>

      {photoUrls.length > 0 && (
        <div className="mt-8">
          <h2 className="text-lg font-semibold">Photos</h2>
          <div className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-3">
            {photoUrls.map((url, i) => (
              <a key={url} href={url} target="_blank" rel="noreferrer">
                {/* eslint-disable-next-line @next/next/no-img-element -- temporary private links */}
                <img src={url} alt={`Photo ${i + 1}`} className="aspect-square w-full rounded-lg border border-gray-200 object-cover hover:opacity-90" />
              </a>
            ))}
          </div>
        </div>
      )}

      {/* Staff-only details, between the photos and the status. */}
      <div className="mt-8">
        <JobDetailsForm id={request.id} details={details} team={team} />
      </div>

      {/* Status buttons. Each is a tiny form that calls updateStatus with its own status.
          "Closed" is different: it opens the close form, which asks for the job's numbers. */}
      <div className="mt-8">
        <h2 className="text-lg font-semibold">Status</h2>
        <div className="mt-3 flex flex-wrap gap-2">
          {(["new", "contacted", "quoted"] as const).map((s) => (
            <form key={s} action={updateStatus.bind(null, request.id, s)}>
              <button
                type="submit"
                disabled={s === request.status}
                className="rounded-lg border border-gray-300 px-4 py-2 text-sm font-medium hover:border-brand disabled:border-brand disabled:bg-brand disabled:text-white"
              >
                {statusLabels[s]}
              </button>
            </form>
          ))}
          {request.status === "closed" ? (
            <span className="rounded-lg border border-gray-800 bg-gray-800 px-4 py-2 text-sm font-medium text-white">
              Closed
            </span>
          ) : (
            <Link
              href={`/admin/requests/${request.id}?close=1`}
              className="rounded-lg border border-gray-300 px-4 py-2 text-sm font-medium hover:border-gray-800"
            >
              Close request...
            </Link>
          )}
        </div>
      </div>

      {/* A finished job is a marketing opportunity: one click to show it off. */}
      {details?.outcome === "done" && (
        <Link
          href={`/admin/gallery/new?quote=${request.id}`}
          className="mt-6 inline-block rounded-lg border border-brand px-4 py-2 text-sm font-semibold text-brand hover:bg-green-50"
        >
          📸 Add this job to the gallery
        </Link>
      )}

      {/* Finished job: ask the customer for a review. */}
      {details?.outcome === "done" && (
        <div className="mt-6 rounded-xl border border-gray-200 bg-white p-6">
          <h2 className="text-lg font-semibold">⭐ Review</h2>
          {!review && (
            <form action={createReviewLink.bind(null, request.id)} className="mt-3">
              <p className="text-sm text-gray-500">Make a private link that only this customer can use to leave a review.</p>
              <button type="submit" className="mt-3 rounded-lg bg-brand px-4 py-2 text-sm font-semibold text-white hover:bg-brand-dark">
                Create review link
              </button>
            </form>
          )}
          {review && !review.submitted_at && (
            <>
              <p className="mt-1 text-sm text-gray-500">Not answered yet. Send them this link:</p>
              <ReviewLink url={`${origin}/review/${review.token}`} phone={request.phone} firstName={request.name.split(" ")[0]} />
            </>
          )}
          {review?.submitted_at && (
            <div className="mt-2">
              <Stars rating={review.rating ?? 0} />
              <p className="mt-1 text-gray-700">{review.body || "No comment."}</p>
              <Link href="/admin/reviews" className="mt-2 inline-block text-sm text-brand hover:underline">
                {review.approved ? "On the website" : "Waiting for approval"} →
              </Link>
            </div>
          )}
        </div>
      )}

      {showCloseForm && (
        <div className="mt-6">
          <CloseJobForm id={request.id} details={details} today={todayInToronto()} />
        </div>
      )}
    </section>
  );
}
