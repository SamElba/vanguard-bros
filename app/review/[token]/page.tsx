import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { supabase } from "@/lib/supabase";
import { UUID_PATTERN } from "@/lib/reviews";
import { site } from "@/lib/site";
import ReviewForm from "./ReviewForm";

export const metadata: Metadata = {
  title: `Leave a review | ${site.name}`,
  robots: { index: false }, // private links: keep them out of Google
};

// Every link is different, so build this page fresh on each visit.
export const instant = false;

// The page a customer opens from the link you text them: /review/<token>
export default async function ReviewPage({ params }: PageProps<"/review/[token]">) {
  const { token } = await params;
  if (!UUID_PATTERN.test(token)) notFound();

  // Ask the database (through a safe function) what this link is for.
  const { data } = await supabase.rpc("get_review_request", { p_token: token });
  const request = (data as { name: string; service: string; submitted: boolean }[] | null)?.[0];
  if (!request) notFound();

  return (
    <section className="mx-auto max-w-xl px-6 py-16">
      {request.submitted ? (
        <div className="text-center">
          <h1 className="text-3xl font-bold">Thanks for your review!</h1>
          <p className="mt-3 text-gray-600">We really appreciate you taking the time.</p>
        </div>
      ) : (
        <>
          <h1 className="text-3xl font-bold">How did we do?</h1>
          <p className="mt-2 text-gray-600">
            Thanks for choosing {site.name} for your {request.service.toLowerCase()}. A quick review
            helps two students grow their business more than you&apos;d think.
          </p>
          <div className="mt-8">
            <ReviewForm token={token} defaultName={request.name} />
          </div>
        </>
      )}
    </section>
  );
}
