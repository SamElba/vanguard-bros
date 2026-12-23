import type { Metadata } from "next";
import { site } from "@/lib/site";
import QuoteForm from "./QuoteForm";


export const metadata: Metadata = {
  title: `Free quote | ${site.name}`,
  description: `Request a free lawn care quote from ${site.name}.`,
};

// Because this file is app/quote/page.tsx, it shows up at /quote.
export default function QuotePage() {
  return (
    <section className="mx-auto max-w-2xl px-6 py-16">
      <h1 className="text-3xl font-bold">Get your free quote</h1>
      <p className="mt-2 text-gray-600">
        Tell us a bit about your property and we&apos;ll get back to you within one business day.
      </p>
      <div className="mt-8">
        <QuoteForm />
      </div>
    </section>
  );
}
