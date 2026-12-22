"use client";

import { useActionState, useState } from "react";
import { closeRequest } from "../../actions";
import type { QuoteDetails } from "../../requests";
import { inputClass, labelClass } from "./JobDetailsForm";

type Props = { id: string; details: QuoteDetails | null; today: string };

// Asks "was the job done?" and, if so, what it earned and cost. Feeds the Reports page.
export default function CloseJobForm({ id, details, today }: Props) {
  const [state, action, pending] = useActionState(closeRequest.bind(null, id), null);
  const [outcome, setOutcome] = useState(details?.outcome ?? "done");

  // A small helper so each money field is one line below.
  const field = (name: keyof QuoteDetails, label: string, value: number | string | null | undefined) => (
    <div>
      <label htmlFor={name} className={labelClass}>{label}</label>
      <input id={name} name={name} inputMode="decimal" defaultValue={value ?? ""} className={inputClass} />
    </div>
  );

  return (
    <form action={action} className="space-y-4 rounded-xl border border-gray-300 bg-white p-6">
      <h2 className="text-lg font-semibold">
        {details?.outcome ? "Job result" : "Close this request"}
      </h2>

      <fieldset className="flex flex-wrap gap-6">
        <label className="flex items-center gap-2">
          <input type="radio" name="outcome" value="done"
            checked={outcome === "done"} onChange={() => setOutcome("done")} />
          Job was done
        </label>
        <label className="flex items-center gap-2">
          <input type="radio" name="outcome" value="not_done"
            checked={outcome === "not_done"} onChange={() => setOutcome("not_done")} />
          Not done (declined, no answer, ...)
        </label>
      </fieldset>

      {outcome === "done" && (
        <>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="completed_on" className={labelClass}>Completed on</label>
              <input id="completed_on" name="completed_on" type="date" required
                defaultValue={details?.completed_on ?? details?.agreed_date ?? today} className={inputClass} />
            </div>
            {field("final_price", "Final price charged ($)", details?.final_price ?? details?.estimated_price)}
          </div>
          <div className="grid gap-4 sm:grid-cols-4">
            {field("labour_hours", "Labour hours", details?.labour_hours)}
            {field("labour_cost", "Labour cost ($)", details?.labour_cost)}
            {field("material_cost", "Materials ($)", details?.material_cost)}
            {field("other_cost", "Other: fuel, dump fees ($)", details?.other_cost)}
          </div>
        </>
      )}

      <div className="flex items-center gap-3">
        <button type="submit" disabled={pending}
          className="rounded-lg bg-gray-800 px-4 py-2 text-sm font-semibold text-white hover:bg-gray-900 disabled:opacity-60">
          {pending ? "Saving..." : details?.outcome ? "Update result" : "Close request"}
        </button>
        {state && (
          <span className={`text-sm ${state.ok ? "text-green-700" : "text-red-700"}`}>{state.message}</span>
        )}
      </div>
    </form>
  );
}
