"use client";

import { useActionState } from "react";
import { addMember } from "./actions";

const inputClass = "mt-1 w-full rounded-lg border border-gray-300 px-3 py-2 focus:border-brand focus:outline-none";
const labelClass = "block text-sm font-medium text-gray-700";

export default function AddMemberForm() {
  const [state, action, pending] = useActionState(addMember, null);

  return (
    <form action={action} className="space-y-4 rounded-xl border border-gray-200 bg-white p-6">
      <h2 className="text-lg font-semibold">Add someone</h2>
      <ol className="list-decimal space-y-1 pl-5 text-sm text-gray-600">
        <li>In Supabase, go to Authentication → Users → Add user → Create new user. Enter their email and a temporary password, and tick &quot;Auto Confirm User&quot;.</li>
        <li>Fill in this form with the same email.</li>
        <li>Send them the password privately. They log in at /login.</li>
      </ol>
      <div className="grid gap-4 sm:grid-cols-3">
        <div>
          <label htmlFor="email" className={labelClass}>Email</label>
          <input id="email" name="email" type="email" required className={inputClass} />
        </div>
        <div>
          <label htmlFor="name" className={labelClass}>Display name</label>
          <input id="name" name="name" required maxLength={40} className={inputClass} />
        </div>
        <div>
          <label htmlFor="role" className={labelClass}>Role</label>
          <select id="role" name="role" defaultValue="staff" className={inputClass}>
            <option value="staff">Staff</option>
            <option value="owner">Owner (can manage the team)</option>
          </select>
        </div>
      </div>
      <div className="flex items-center gap-3">
        <button type="submit" disabled={pending}
          className="rounded-lg bg-brand px-4 py-2 text-sm font-semibold text-white hover:bg-brand-dark disabled:opacity-60">
          {pending ? "Adding..." : "Give access"}
        </button>
        {state && <span className={`text-sm ${state.ok ? "text-green-700" : "text-red-700"}`}>{state.message}</span>}
      </div>
    </form>
  );
}
