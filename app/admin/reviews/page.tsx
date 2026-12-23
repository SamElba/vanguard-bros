import Link from "next/link";
import Stars from "@/components/Stars";
import { requireAdmin } from "@/lib/auth";
import type { Review } from "@/lib/reviews";
import { formatDate } from "../requests";
import { deleteReview, setReviewApproved } from "./actions";

export default async function AdminReviews() {
  const { supabase } = await requireAdmin();
  const { data, error } = await supabase.from("reviews").select("*").order("created_at", { ascending: false });
  const reviews = (data ?? []) as Review[];

  const toApprove = reviews.filter((r) => r.submitted_at && !r.approved);
  const live = reviews.filter((r) => r.submitted_at && r.approved);
  const waiting = reviews.filter((r) => !r.submitted_at);

  return (
    <section className="mx-auto max-w-5xl px-6 py-10">
      <h1 className="text-3xl font-bold">Reviews</h1>
      <p className="mt-1 text-gray-500">
        To ask for a review, open a finished job and press &quot;Create review link&quot;.
        Nothing shows on the website until you approve it.
      </p>
      {error && <p className="mt-6 text-red-700">Couldn&apos;t load reviews: {error.message}</p>}

      <ReviewList title="Waiting for your approval" reviews={toApprove} empty="No new reviews." />
      <ReviewList title="On the website" reviews={live} empty="None approved yet." />

      <h2 className="mt-10 text-lg font-semibold">Links sent, no answer yet ({waiting.length})</h2>
      <ul className="mt-3 space-y-2 text-sm">
        {waiting.map((r) => (
          <li key={r.id} className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-gray-200 bg-white px-4 py-2">
            <span>{r.name} · {r.service} · created {formatDate(r.created_at)}</span>
            {r.quote_id && <Link href={`/admin/requests/${r.quote_id}`} className="text-brand hover:underline">Open job</Link>}
          </li>
        ))}
      </ul>
    </section>
  );
}

function ReviewList({ title, reviews, empty }: { title: string; reviews: Review[]; empty: string }) {
  return (
    <div className="mt-10">
      <h2 className="text-lg font-semibold">{title} ({reviews.length})</h2>
      {reviews.length === 0 && <p className="mt-2 text-sm text-gray-500">{empty}</p>}
      <div className="mt-3 grid gap-4 sm:grid-cols-2">
        {reviews.map((r) => (
          <div key={r.id} className="rounded-xl border border-gray-200 bg-white p-5">
            <Stars rating={r.rating ?? 0} />
            <p className="mt-2 whitespace-pre-line text-gray-700">{r.body || <em className="text-gray-400">No comment</em>}</p>
            <p className="mt-2 text-sm text-gray-500">{r.name} · {r.service} · {formatDate(r.submitted_at!)}</p>
            <div className="mt-4 flex gap-2">
              <form action={setReviewApproved.bind(null, r.id, !r.approved)}>
                <button type="submit" className={`rounded-lg px-3 py-1.5 text-sm font-semibold ${r.approved ? "border border-gray-300 hover:border-gray-500" : "bg-brand text-white hover:bg-brand-dark"}`}>
                  {r.approved ? "Hide from website" : "Approve"}
                </button>
              </form>
              <form action={deleteReview.bind(null, r.id)}>
                <button type="submit" className="rounded-lg px-3 py-1.5 text-sm font-medium text-red-600 hover:bg-red-50">Delete</button>
              </form>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
