import { requireOwner } from "@/lib/auth";
import { formatDate } from "../requests";
import { updateMember } from "./actions";
import AddMemberForm from "./AddMemberForm";

type Member = {
  user_id: string;
  email: string;
  display_name: string | null;
  role: "owner" | "staff";
  active: boolean;
  created_at: string;
};

// Owners only: see who has access, add people, and revoke access.
export default async function TeamPage() {
  const { supabase, user } = await requireOwner();
  const { data, error } = await supabase.rpc("list_team");
  const team = (data ?? []) as Member[];

  const button = "rounded-lg border border-gray-300 px-3 py-1.5 text-sm font-medium hover:border-gray-500";

  return (
    <section className="mx-auto max-w-5xl px-6 py-10">
      <h1 className="text-3xl font-bold">Team</h1>
      <p className="mt-1 text-gray-500">
        Revoking access works right away: their next click sends them to the login page.
      </p>
      {error && <p className="mt-6 text-red-700">Couldn&apos;t load the team: {error.message}</p>}

      <ul className="mt-6 divide-y divide-gray-200 rounded-xl border border-gray-200 bg-white">
        {team.map((m) => {
          const isMe = m.user_id === user.id;
          return (
            <li key={m.user_id} className="flex flex-col gap-3 px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
              <div className={m.active ? "" : "opacity-50"}>
                <p className="font-semibold">
                  {m.display_name ?? "No name"} {isMe && <span className="font-normal text-gray-500">(you)</span>}
                </p>
                <p className="text-sm text-gray-500">
                  {m.email} · <span className="capitalize">{m.role}</span> · added {formatDate(m.created_at)}
                  {!m.active && <strong className="text-red-700"> · access revoked</strong>}
                </p>
              </div>
              {/* You can't change yourself, so you can't lock yourself out by accident. */}
              {!isMe && (
                <div className="flex gap-2">
                  {m.active && (
                    <form action={updateMember.bind(null, m.user_id, true, m.role === "owner" ? "staff" : "owner")}>
                      <button type="submit" className={button}>Make {m.role === "owner" ? "staff" : "owner"}</button>
                    </form>
                  )}
                  <form action={updateMember.bind(null, m.user_id, !m.active, m.role)}>
                    <button type="submit" className={m.active ? `${button} text-red-600 hover:border-red-400` : button}>
                      {m.active ? "Revoke access" : "Restore access"}
                    </button>
                  </form>
                </div>
              )}
            </li>
          );
        })}
      </ul>

      <div className="mt-8">
        <AddMemberForm />
      </div>
    </section>
  );
}
