"use client";

import { useActionState } from "react";
import { saveJobDetails } from "../../actions";
import type { QuoteDetails, TeamMember } from "../../requests";

export const inputClass =
  "mt-1 w-full rounded-lg border border-gray-300 px-3 py-2 focus:border-brand focus:outline-none";
export const labelClass = "block text-sm font-medium text-gray-700";

type Props = { id: string; details: QuoteDetails | null; team: TeamMember[] };

// Staff-only: when the job happens, who does it, prices and private notes.
export default function JobDetailsForm({ id, details, team }: Props) {
  // .bind(null, id) pre-fills the first argument, so the action knows which request to save.
  const [state, action, pending] = useActionState(saveJobDetails.bind(null, id), null);

  return (
    <form action={action} className="space-y-4 rounded-xl border border-amber-200 bg-amber-50 p-6">
      <div>
        <h2 className="text-lg font-semibold">Job details</h2>
        <p className="text-sm text-gray-500">Only staff can see this. Customers never do.</p>
      </div>

      {/* When and who: this is what the Schedule page shows. */}
      <div className="grid gap-4 sm:grid-cols-3">
        <div>
          <label htmlFor="agreed_date" className={labelClass}>Job date</label>
          <input id="agreed_date" name="agreed_date" type="date"
            defaultValue={details?.agreed_date ?? ""} className={inputClass} />
        </div>
        <div>
          <label htmlFor="start_time" className={labelClass}>Start time</label>
          {/* The database sends "09:30:00", the time box wants "09:30". */}
          <input id="start_time" name="start_time" type="time" step={900}
            defaultValue={details?.start_time?.slice(0, 5) ?? ""} className={inputClass} />
        </div>
        <div>
          <label htmlFor="assigned_to" className={labelClass}>Assigned to</label>
          <select id="assigned_to" name="assigned_to" defaultValue={details?.assigned_to ?? ""} className={inputClass}>
            <option value="">Nobody yet</option>
            {team.map((m) => (
              <option key={m.user_id} value={m.user_id}>{m.display_name ?? "Unnamed admin"}</option>
            ))}
          </select>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <div>
          <label htmlFor="estimated_price" className={labelClass}>Estimated price ($)</label>
          <input id="estimated_price" name="estimated_price" inputMode="decimal"
            defaultValue={details?.estimated_price ?? ""} className={inputClass} />
        </div>
        <div>
          <label htmlFor="final_price" className={labelClass}>Final price ($)</label>
          <input id="final_price" name="final_price" inputMode="decimal"
            defaultValue={details?.final_price ?? ""} className={inputClass} />
        </div>
      </div>

      <div>
        <label htmlFor="internal_notes" className={labelClass}>Notes</label>
        <textarea id="internal_notes" name="internal_notes" rows={3} maxLength={5000}
          placeholder="Gate code, dog in the yard, customer wants Friday mornings..."
          defaultValue={details?.internal_notes ?? ""} className={inputClass} />
      </div>

      <div className="flex items-center gap-3">
        <button type="submit" disabled={pending}
          className="rounded-lg bg-brand px-4 py-2 text-sm font-semibold text-white hover:bg-brand-dark disabled:opacity-60">
          {pending ? "Saving..." : "Save details"}
        </button>
        {state && (
          <span className={`text-sm ${state.ok ? "text-green-700" : "text-red-700"}`}>{state.message}</span>
        )}
      </div>
    </form>
  );
}
