"use client";

import { useActionState } from "react";
import { signIn } from "./actions";

const inputClass =
  "mt-1 w-full rounded-lg border border-gray-300 px-3 py-2 focus:border-brand focus:outline-none";

export default function LoginForm({ notice }: { notice?: string }) {
  // useActionState runs the server action when the form is submitted and gives us:
  //   state   - what the action returned last time (an error, or null)
  //   action  - the function to hand to the form
  //   pending - true while we're waiting for the server
  const [state, action, pending] = useActionState(signIn, null);
  const message = state?.error ?? notice;

  return (
    <form action={action} className="space-y-4">
      <div>
        <label htmlFor="email" className="block text-sm font-medium text-gray-700">Email</label>
        <input id="email" name="email" type="email" required autoComplete="email" className={inputClass} />
      </div>
      <div>
        <label htmlFor="password" className="block text-sm font-medium text-gray-700">Password</label>
        <input
          id="password" name="password" type="password" required
          autoComplete="current-password" className={inputClass}
        />
      </div>

      {message && <p className="rounded-lg bg-red-50 p-3 text-sm text-red-700">{message}</p>}

      <button
        type="submit"
        disabled={pending}
        className="w-full rounded-lg bg-brand px-6 py-3 font-semibold text-white hover:bg-brand-dark disabled:opacity-60"
      >
        {pending ? "Signing in..." : "Sign in"}
      </button>
    </form>
  );
}
