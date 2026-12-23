"use client";

import { useActionState, useState } from "react";
import { submitReview } from "./actions";

const inputClass = "mt-1 w-full rounded-lg border border-gray-300 px-3 py-2 focus:border-brand focus:outline-none";

export default function ReviewForm({ token, defaultName }: { token: string; defaultName: string }) {
  const [state, action, pending] = useActionState(submitReview.bind(null, token), null);
  const [rating, setRating] = useState(0);
  const [hover, setHover] = useState(0);

  if (state?.ok) {
    return (
      <div className="rounded-xl border border-green-200 bg-green-50 p-6 text-center">
        <p className="text-xl font-semibold text-green-800">Thank you!</p>
        <p className="mt-1 text-green-700">Your review was sent.</p>
      </div>
    );
  }

  return (
    <form action={action} className="space-y-5">
      <div>
        <p className="text-sm font-medium text-gray-700">Your rating</p>
        {/* 5 buttons. Hovering previews the stars, clicking picks them. */}
        <div className="mt-1 flex gap-1" onMouseLeave={() => setHover(0)}>
          {[1, 2, 3, 4, 5].map((n) => (
            <button
              key={n}
              type="button"
              onClick={() => setRating(n)}
              onMouseEnter={() => setHover(n)}
              aria-label={`${n} star${n > 1 ? "s" : ""}`}
              className={`text-4xl transition ${n <= (hover || rating) ? "text-amber-400" : "text-gray-300"}`}
            >
              ★
            </button>
          ))}
        </div>
        {/* The chosen number travels with the form in this hidden field. */}
        <input type="hidden" name="rating" value={rating} />
      </div>

      <div>
        <label htmlFor="body" className="block text-sm font-medium text-gray-700">Your review (optional)</label>
        <textarea id="body" name="body" rows={4} maxLength={1500} className={inputClass}
          placeholder="How was the work? Would you recommend us?" />
      </div>

      <div>
        <label htmlFor="name" className="block text-sm font-medium text-gray-700">Name to show</label>
        <input id="name" name="name" maxLength={60} defaultValue={defaultName} className={inputClass} />
        <p className="mt-1 text-xs text-gray-500">This is how your name appears on our website.</p>
      </div>

      {state && !state.ok && <p className="text-sm text-red-700">{state.message}</p>}

      <button type="submit" disabled={pending || rating === 0}
        className="w-full rounded-lg bg-brand px-6 py-3 font-semibold text-white hover:bg-brand-dark disabled:opacity-50">
        {pending ? "Sending..." : rating === 0 ? "Pick a star rating" : "Send review"}
      </button>
    </form>
  );
}
